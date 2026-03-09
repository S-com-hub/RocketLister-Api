import { Repository, EntityRepository } from "typeorm";
import { DiscountCode } from "../entities/discount-code.entity";
import { BaseRepository } from 'src/core/repository';
import { IDiscountCodeRepository } from "../interfaces/discount-code-repository.interface";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class DiscountCodesRepository extends BaseRepository<DiscountCode> implements IDiscountCodeRepository {

  constructor(@InjectRepository(DiscountCode) private readonly discountRepository: Repository<DiscountCode>) {
    super(discountRepository);
  }


  

}