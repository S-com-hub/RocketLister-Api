import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
    InternalServerErrorException
} from '@nestjs/common';
import configuration from 'src/core/config/configuration';
import * as crypto from 'crypto';
import { FileUploadResponse, S3UploadResult } from "../interfaces/file-store.interfaces";
import { File } from "../entities/file.entity";
import { FileUtils } from "../utils/file.utils";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";
import {Photo} from "../../user/entities/photo.entity";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

@Injectable()
export class FileStoreService {
    constructor(
        @InjectRepository(File)
        private fileRepository: Repository<File>,
        @Inject(FileUtils.name)
        private readonly fileUtils: FileUtils,
        @InjectRepository(Photo)
        private photoRepo: Repository<Photo>,
        private readonly httpService: HttpService
    ) {
    }

    private readonly bucketName = configuration().aws.s3.avatarBucketName;

    private getS3() {
        return new S3Client({
            region: configuration().aws.s3.region,
            credentials: {
                accessKeyId: configuration().aws.s3.accessKeyId,
                secretAccessKey: configuration().aws.s3.secretAccessKey,
            }
        });
    }

    private buildS3ObjectUrl(bucket: string, key: string) {
        const region = configuration().aws.s3.region;

        // us-east-1 has a slightly different "classic" endpoint; this works broadly:
        return region === 'us-east-1'
          ? `https://${bucket}.s3.amazonaws.com/${encodeURIComponent(key).replace(/%2F/g, '/')}`
          : `https://${bucket}.s3.${region}.amazonaws.com/${encodeURIComponent(key).replace(/%2F/g, '/')}`;
    }

    async upload(
      file: Express.Multer.File,
      bucketName: string = this.bucketName,
      subDirectory: string = null
    ): Promise<S3UploadResult> {
        if (file.size > 20 * 1024 * 1024) {
            throw new BadRequestException('Maximum file size is 20MB');
        }

        const timestamp: string = Date.now().toString();
        const hashedFileName: string = crypto.createHash('md5').update(timestamp).digest('hex');

        const extension: string = file.originalname.substring(
            file.originalname.lastIndexOf('.'),
            file.originalname.length,
        );

        const key = subDirectory
          ? `${subDirectory}/${hashedFileName}${extension}`
          : `${hashedFileName}${extension}`;

        const s3 = this.getS3();
        try {
            await s3.send(
              new PutObjectCommand({
                  Bucket: bucketName,
                  Key: key,
                  Body: file.buffer,
                  ContentType: file.mimetype,
                  ACL: 'public-read',
              })
            )

            return {Bucket: bucketName, Key: key, Location: this.buildS3ObjectUrl(bucketName, key)};
        } catch (err: any) {
            throw new InternalServerErrorException(err?.message ?? 'S3 Upload Failed');
        }
    }

    async uploadFile(file: Express.Multer.File, bucketName: string = this.bucketName): Promise<FileUploadResponse> {
        try {
            const sendData = await this.upload(file, configuration().aws.s3.fileBucketName, 'files');

            let fileObj = new File();
            fileObj.filename = await this.fileUtils.getS3UrlSlug(sendData.Location, 'files');
            fileObj.original_filename = file.originalname;
            fileObj.mime_type = file.mimetype;
            fileObj.file_size = file.size;
            fileObj.added_ts = Math.floor(Date.now() / 1000);
            fileObj.file_class = "mls_input_form";

            const fileUploaded = this.fileRepository.save(fileObj);

            return { file_url: sendData.Location, file_url_slug: fileObj.filename};
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error || "Error occurred while file uploading!")
        }
    }

    async uploadImage(file: Express.Multer.File, bucketName: string = configuration().aws.s3.imageBucketName): Promise<any> {
        if (!(file.mimetype.includes('jpeg') || file.mimetype.includes('png')|| file.mimetype.includes('jpg'))) {
            throw new BadRequestException('File type not supported');
        }

        try {
            const uploadResponse = await this.upload(file, bucketName, 'photos');

            const urlSlug = await this.fileUtils.getS3UrlSlug(uploadResponse.Location, 'photos');

            let newPhoto = await this.photoRepo.save({
                filename: urlSlug,
                original_filename: file.originalname,
                mime_type: file.mimetype,
                file_size: file.size,
                width: 1200,
                height: 1200,
                added_ts: Math.floor(Date.now() / 1000),
                photo_class: 'agent_upload',
                added_by_admin_id: null
            });

            return {file_url: uploadResponse.Location, file_url_slug: urlSlug};
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error || "Error occurred while image uploading!")
        }
    }

    async uploadVideo(file: Express.Multer.File, bucketName: string = this.bucketName): Promise<S3UploadResult> {
        const timestamp: string = Date.now().toString();
        const hashedFileName: string = crypto.createHash('md5').update(timestamp).digest('hex');

        const extension: string = file.originalname.substring(
            file.originalname.lastIndexOf('.'),
            file.originalname.length,
        );
        const key: string = `${hashedFileName}${extension}`;

        try {
            const s3 = this.getS3();
            await s3.send(
              new PutObjectCommand({
                  Bucket: bucketName,
                  Key: key,
                  Body: file.buffer,
                  ContentType: file.mimetype,
                  ACL: 'public-read',
              })
            )

            return {Bucket: bucketName, Key: key, Location: this.buildS3ObjectUrl(bucketName, key)}
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error || "Error occured while image uploading!")
        }
    }

    async delete(filename: string, bucketName: string = this.bucketName): Promise<any> {
        try {
            const s3 = this.getS3();
            await s3.send(
              new DeleteObjectCommand({
                  Bucket: bucketName, Key: filename
              })
            )
        } catch (error: any) {
            throw new InternalServerErrorException(error?.message || "Error occured while image deleting!")
        }
    }

    async getVideoDetailsById(videoId: number): Promise<any> {
        try {
            const vimeoApiUrl = 'https://api.vimeo.com';
            const response$ = this.httpService.get(
              `${vimeoApiUrl}/videos/${videoId}`,
              {
                  headers: {
                      Authorization: `Bearer ${process.env.VIMEO_ACCESS_TOKEN}`,
                  },
              },
            );

            const response = await firstValueFrom(response$);
            return response.data;
        } catch (error) {
            console.error('Vimeo error response:', {
                status: error.response?.status,
                data: error.response?.data,
                headers: error.response?.headers,
            });
            throw new HttpException(
              {
                  message: 'Failed to fetch Vimeo video details',
                  error: error.response?.data ?? error.message,
              },
              error.response?.status ?? HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }
}
