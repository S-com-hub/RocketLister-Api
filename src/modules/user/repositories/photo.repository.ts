import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Photo } from "../entities/photo.entity";
import { IPhotoRepository } from "./../interfaces/customer/photo-repository.interface";

@Injectable()
export class PhotosRepository extends BaseRepository<Photo> implements IPhotoRepository {

  constructor(@InjectRepository(Photo) 
    private readonly photoRepository: Repository<Photo>) {
      super(photoRepository);
    }

}