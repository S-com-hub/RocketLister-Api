import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Photo } from "../../user/entities/photo.entity";
import { IPhotoRepository } from "../../user/interfaces/customer/photo-repository.interface";
import { Market } from "../entities/markets.entity";
import { IMarketRepository } from "../interface/markets-repository.interface";
import { ProductVariantHasDiscount } from "../entities/product-variant-has-discount.entity";
import { IProductVariantHasDiscountRepository } from "../interface/product-variant-has-discount.interface";
import { IPagination } from "src/core/pagination";

@Injectable()
export class ProductVariantHasDiscountsRepository extends BaseRepository<ProductVariantHasDiscount> implements IProductVariantHasDiscountRepository {

  constructor(@InjectRepository(ProductVariantHasDiscount) 
    private readonly productVariantHasDiscountRepository: Repository<ProductVariantHasDiscount>) {
      super(productVariantHasDiscountRepository);
    }


    async getProductVarientDiscountList(discountId:number, market:number,  squarefoot:number, search:string, pagination:IPagination){
      const limit =Number(pagination.limit);
      const offset=(Number(pagination.page)-1)*limit;
      let selectQuery=[ 
        "product_variant_has_discount", "product_variant_price", "market", "product", "squarefoot"
      ];
  
      let commonQuery = this.productVariantHasDiscountRepository
      .createQueryBuilder('product_variant_has_discount')
      .select(selectQuery)
      .leftJoin('product_variant_has_discount.product_variant_price', 'product_variant_price')
      .leftJoin('product_variant_price.product', 'product')
      .leftJoin('product_variant_price.market', 'market')
      .leftJoin('product_variant_price.squarefoot', 'squarefoot')
  
      let queryRelated=""
      let filterValue :any ={}
  
      const marketFilter =" product_variant_price.market_id= :market_id ";
  
      const squarefootFilter ="(product_variant_price.squarefoot_id= :squarefoot OR product_variant_price.squarefoot_id IS NULL)" ;
  
      const discountQuery=" product_variant_has_discount.discount_id= :discountId ";
  
      const searchQuery=" product.name LIKE :search";
  
  
  
      if(market){
       
        queryRelated +=marketFilter
        filterValue.market_id=market
      }
  
      if(squarefoot){
        if(queryRelated.length>0){
          queryRelated+=" AND "+squarefootFilter
        }else{
          queryRelated +=squarefootFilter
        }
        filterValue.squarefoot=squarefoot
      }
      
      if(discountId){
        if(queryRelated.length>0){
          queryRelated+=" AND "+discountQuery
        }else{
          queryRelated +=discountQuery
        }
        filterValue.discountId=discountId
      }
  
      if(search){
        if(queryRelated.length>0){
          queryRelated+=" AND "+searchQuery
        }else{
          queryRelated +=searchQuery
        }
        filterValue.search=`%${search}%`
      }
  
      const data = await commonQuery
      .where(queryRelated, filterValue)
      .skip(offset).take(limit)
      .orderBy("product.name")
      .getMany();
  
      const total = await commonQuery
      .where(queryRelated, filterValue)
      .skip(offset).take(limit).orderBy("product.name").getCount();
      
      return{data,total}
      
    }

}