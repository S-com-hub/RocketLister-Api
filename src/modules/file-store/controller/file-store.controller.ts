import {
    Body,
    Controller,
    HttpCode,
    ParseIntPipe,
    Post,
    Query,
    UploadedFile,
    UseGuards,
    UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { FileStoreService } from "../services/file-store.service";
import { JwtAuthGuard } from "../../auth/guards/jwtAuth.guard";
import { FileUploadResponse } from "../interfaces/file-store.interfaces";

@UseGuards(JwtAuthGuard)
@Controller('file')
export class FileStoreController {
    constructor(
        private fileStoreService: FileStoreService,
    ) {
    }

    @UseInterceptors(FileInterceptor('file'))
    @Post()
    @HttpCode(201)
    async uploadProductImage(
        @UploadedFile() file: Express.Multer.File,
    ): Promise<FileUploadResponse> {
        return this.fileStoreService.uploadFile(file);
    }

    @Post('vimeo-details')
    async vimeoDetails(
      @Body('video_id', ParseIntPipe) videoId: number,
    ) {
        return this.fileStoreService.getVideoDetailsById(videoId);
    }
}
