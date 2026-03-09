import {  In, IsNull, Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ProductVariantTime } from "../entities/product-variant-time.entity";
import { IProductVariantTimeRepository } from "../interface/product-variant-time-repository.interface";
import { SquareFootsRepository } from "./squarefoot.repository";
import { IPagination } from "src/core/pagination";
import { Product } from "../entities/product.entity";

@Injectable()
export class ProductVariantTimeRepository extends BaseRepository<ProductVariantTime> implements IProductVariantTimeRepository {
    constructor(
        @InjectRepository(ProductVariantTime)
        private readonly productVariantTimeRepository: Repository<ProductVariantTime>,
        @Inject(SquareFootsRepository.name)
        private readonly squareFootRepository: SquareFootsRepository,
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
    ) {
        super(productVariantTimeRepository);
    }

    /**
     * @deprecated Does not handle 8000+ range. Use 'getServiceTimeForProduct' instead.
     * @param squarefoot
     * @param market_id
     * @param product_id
     */
    async getServiceTime(squarefoot: number, market_id: number, product_id: number[]) {
        if (!product_id || product_id.length === 0) return [];

        const query = this.productVariantTimeRepository.createQueryBuilder('pvt')
          .leftJoin('pvt.squarefoot', 'sqft')
          .select([
            'sqft.square_foot_range AS square_foot_range',
            'pvt.product_id AS product_id',
            'pvt.service_time AS service_time',
            'pvt.market_id AS market_id'
          ])
          .where('( :value >= sqft.min_range AND :value <= sqft.max_range ) OR pvt.squarefoot_id IS NULL',
            { value: squarefoot }
          )
          // .andWhere('pvt.market_id = :market_id', {market_id})
          .andWhere('pvt.product_id IN (:...productIds)', {productIds: product_id});

        return query.getRawMany();
    }

    async getServiceTimeForProduct(product_id: number, sqft: number) {
        const [results, count] = await this.getAll({product_id}, null, ['squarefoot'])

        if (results.length > 1) {
            //sqft logic
            for (const timeEntry of results) {
                const minSqft = timeEntry.squarefoot.min_range;
                const maxSqft = timeEntry.squarefoot.max_range;

                if (maxSqft == 0 && minSqft <= sqft) {
                    return timeEntry.service_time;
                }

                if (minSqft <= sqft && maxSqft >= sqft) {
                    return timeEntry.service_time;
                }
            }
        } else if (results.length == 1) {
            return results[0].service_time;
        }

        return 0;
    }

    async getProductVarientTimeList(market: number, discountId: number, product_id: number, squarefoot: number, searchText: string, pagination: IPagination) {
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
            "product_variant_time", "market", "product", "squarefoot",
        ];

        if (discountId) {
            selectQuery.push("product_variant_discount");
        }

        let commonQuery = this.productRepo
            .createQueryBuilder('product')
            .select(selectQuery)
            .leftJoin('product.product_variant_time', 'product_variant_time')
            .leftJoin('product_variant_time.market', 'market')
            .leftJoin('product_variant_time.squarefoot', 'squarefoot')
        // let queryRelated = "";
        let filterValue: any = {};

        let filterQuery = "product.is_deleted = 0 ";

        const marketFilter = "product_variant_time.market_id= :market";

        let squarefootFilter: string;

        if (squarefoot == 800) {
            squarefootFilter = "product_variant_time.per_photo= 1";
        } else if (squarefoot == 900) {
            squarefootFilter = "product_variant_time.flat_rate= 1";
        } else if (squarefoot == 5) {
            squarefootFilter = "squarefoot.id IN (:...squarefootIds)";
        } else {
            squarefootFilter = "squarefoot.id = :squarefoot";
        }

        const discountQuery = "(product_variant_discount.discount_id= :discountId OR " +
            "(product_variant_discount.product_variant_id = product_variant_time.id OR product_variant_discount.product_variant_id IS NULL))";

        const productQuery = "product_variant_time.product_id= :product_id";

        const searchQuery = "product.name LIKE :searchText";

        if (market) {
            if (filterQuery.length > 0) {
                filterQuery += " AND " + marketFilter;
            } else {
                filterQuery += marketFilter;
            }
            filterValue.market = market;
        }

        if (squarefoot) {
            if (filterQuery.length > 0) {
                filterQuery += " AND " + squarefootFilter;
            } else {
                filterQuery += squarefootFilter;
            }

            filterValue.squarefoot = squarefoot;
            filterValue.squarefootIds = squarefootIds;
        }

        if (discountId) {

            commonQuery = commonQuery.leftJoin('product_variant_time.product_variant_discount', 'product_variant_discount');
            if (filterQuery.length > 0) {
                filterQuery += " AND " + discountQuery;
            } else {
                filterQuery += discountQuery;
            }
            filterValue.discountId = discountId;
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
