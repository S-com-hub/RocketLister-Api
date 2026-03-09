import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Photo } from "../../user/entities/photo.entity";
import { IPhotoRepository } from "../../user/interfaces/customer/photo-repository.interface";
import { Market } from "../entities/markets.entity";
import { IMarketRepository } from "../interface/markets-repository.interface";
import { ProductType } from "../entities/product-addon-type.entity";
import { IProductTypeRepository } from "../interface/product-addon-type-repository.interface";

@Injectable()
export class ProductTypesRepository extends BaseRepository<ProductType> implements IProductTypeRepository {

  constructor(@InjectRepository(ProductType) 
    private readonly productTypeRepository: Repository<ProductType>) {
      super(productTypeRepository);
    }

}