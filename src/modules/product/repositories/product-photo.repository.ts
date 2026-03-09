import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IProductPhotoRepository } from "../interface/product-photos-repository.interface";
import { ProductPhoto } from "../entities/product-photos.entity";

@Injectable()
export class ProductPhotosRepository extends BaseRepository<ProductPhoto> implements IProductPhotoRepository {

  constructor(@InjectRepository(ProductPhoto) 
    private readonly productPhotoRepository: Repository<ProductPhoto>) {
      super(productPhotoRepository);
    }

}