import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { SquareFoot } from "../entities/squarefoot.entity";
import { ISquareFootRepository } from "../interface/squarefoot-repository.interface";
import { ProductVariantTime } from "../entities/product-variant-time.entity";

@Injectable()
export class SquareFootsRepository extends BaseRepository<SquareFoot> implements ISquareFootRepository {

  constructor(@InjectRepository(SquareFoot)
  private readonly squareFootRepository: Repository<SquareFoot>) {
    super(squareFootRepository);
  }

  private getSquareFootRangeQuery(squarefoot: number) {
    return this.squareFootRepository
      .createQueryBuilder('squarefoot_new')
      .where(':sf >= squarefoot_new.min_range AND :sf <= squarefoot_new.max_range', { sf: squarefoot });
  }

  async getSquarefoot(squarefoot: number): Promise<SquareFoot | null> {
    const query = this.getSquareFootRangeQuery(squarefoot);
    return query.getOne();
  }

}