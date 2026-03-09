import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IProductPhotoRepository } from "../interface/product-photos-repository.interface";
import { ProductPhoto } from "../entities/product-photos.entity";
import { ProductVideo } from "../entities/product-video.entity";
import { IProductVideoRepository } from "../interface/product-videos-repository.interface";

@Injectable()
export class ProductVideosRepository extends BaseRepository<ProductVideo> implements IProductVideoRepository {

  constructor(@InjectRepository(ProductVideo) 
    private readonly productVideoRepository: Repository<ProductVideo>) {
      super(productVideoRepository);
    }

}