import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EnServiceTimeBudget } from "../entities/en-service-time-budget.entity";
import { SquareFootsRepository } from "./squarefoot.repository";
import { IPagination } from "src/core/pagination";

@Injectable()
export class EnServiceTimeBudgetRepository extends BaseRepository<EnServiceTimeBudget> {

  constructor(@InjectRepository(EnServiceTimeBudget)
  private readonly enServiceTimeBudgetRepository: Repository<EnServiceTimeBudget>,
    @Inject(SquareFootsRepository.name)
    private readonly squareFootRepository: SquareFootsRepository,
  ) {
    super(enServiceTimeBudgetRepository);
  }

  async getProductCountList(product_id: number, squarefoot: number, searchText: string, pagination: IPagination) {
    const limit = Number(pagination.limit);
    const offset = (Number(pagination.page) - 1) * limit;

    const [squarefootEntries] = await this.squareFootRepository.getAll();
    let squarefootIds: number[] = null;
    const withoutMaxRange = squarefootEntries.filter((item) => !item.max_range).find((item) => item.id == squarefoot);
    if (withoutMaxRange) {
      squarefootIds = [
        withoutMaxRange.id,
        ...squarefootEntries.filter((item) => item.min_range > withoutMaxRange.min_range).map((item) => item.id),
      ];
    }

    let selectQuery = [
      "en_service_time_budget", "product", "squarefoot",
    ];

    let commonQuery = this.enServiceTimeBudgetRepository
      .createQueryBuilder('en_service_time_budget')
      .select(selectQuery)
      .leftJoin('en_service_time_budget.product', 'product')
      .leftJoin('en_service_time_budget.squarefoot', 'squarefoot')
    // let queryRelated = "";
    let filterValue: any = {};

    let filterQuery = "product.is_deleted = 0 ";
    let squarefootFilter: string;

    if (squarefoot == 900) {
      squarefootFilter = "en_service_time_budget.flat_rate= 1";
    } else if (squarefoot == 5) {
      squarefootFilter = "squarefoot.id IN (:...squarefootIds)";
    } else {
      squarefootFilter = "squarefoot.id = :squarefoot";
    }
    const productQuery = "en_service_time_budget.product_id= :product_id";

    const searchQuery = "product.name LIKE :searchText";

    if (squarefoot) {
      if (filterQuery.length > 0) {
        filterQuery += " AND " + squarefootFilter;
      } else {
        filterQuery += squarefootFilter;
      }

      filterValue.squarefoot = squarefoot;
      filterValue.squarefootIds = squarefootIds;
    }

    if (product_id) {
      if (filterQuery.length > 0) {
        filterQuery += " AND " + productQuery;
      } else {
        filterQuery += productQuery;
      }

      filterValue.product_id = product_id;
    }

    if (searchText) {
      if (filterQuery.length > 0) {
        filterQuery += " AND " + searchQuery;
      } else {
        filterQuery += searchQuery;
      }

      filterValue.searchText = `%${searchText}%`;
    }

    const data = await commonQuery
      .where(filterQuery, filterValue)
      .skip(offset).take(limit)
      .orderBy("product.name")
      .getMany();
    const total = await commonQuery
      .where(filterQuery, filterValue)
      .skip(offset).take(limit).orderBy("product.name").getCount();
    return { data, total };
  }
}