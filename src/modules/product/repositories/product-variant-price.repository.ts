import { In, IsNull, Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ProductVariantPrice } from "../entities/product-variant-price.entity";
import { IProductVariantPriceRepository } from "../interface/product-variant-price-repository.interface";
import { IPagination } from "src/core/pagination";
import { SquareFootsRepository } from "./squarefoot.repository";
import { PackageHasProductVariantsRepository } from "../../package/repositories/package-has-product-variant.repository";
import { ProductVariantTime } from "../entities/product-variant-time.entity";
import { Product } from "../entities/product.entity";

@Injectable()
export class ProductVariantPricesRepository extends BaseRepository<ProductVariantPrice> implements IProductVariantPriceRepository {
    constructor(
        @InjectRepository(ProductVariantPrice)
        private readonly productVariantPriceRepository: Repository<ProductVariantPrice>,
        @Inject(PackageHasProductVariantsRepository.name)
        private readonly packageHasProductVariantRepository: PackageHasProductVariantsRepository,
        @Inject(SquareFootsRepository.name)
        private readonly squareFootRepository: SquareFootsRepository,
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
    ) {
        super(productVariantPriceRepository);
    }


    async getPackageProductVariants(packageId: number, marketId: number, squareFoot: number): Promise<ProductVariantPrice[]> {
        const [pkgHasProductVariant] = await this.packageHasProductVariantRepository.getAll({ package_id: packageId });
        const pvpIds = pkgHasProductVariant.map((item) => item.product_variant_id);
        return await this.productVariantPriceRepository.find({
            where: [
                { id: In(pvpIds), market_id: marketId, squarefoot_id: squareFoot },
                { id: In(pvpIds), market_id: marketId, squarefoot_id: IsNull() },
            ],
            relations: ['product', 'product_variant_time'],
        })
    }

    async getProductVarientList(market: number, discountId: number, product_id: number, squarefoot: number, searchText: string, pagination: IPagination) {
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
            "product_variant_price", "market", "product", "squarefoot",
        ];

        if (discountId) {
            selectQuery.push("product_variant_discount");
        }

        let commonQuery = this.productVariantPriceRepository
            .createQueryBuilder('product_variant_price')
            .select(selectQuery)
            .leftJoin('product_variant_price.market', 'market')
            .leftJoin('product_variant_price.product', 'product')
            .leftJoin('product_variant_price.squarefoot', 'squarefoot')
        // let queryRelated = "";
        let filterValue: any = {};

        let filterQuery = "product.is_deleted = 0 ";

        const marketFilter = "product_variant_price.market_id= :market";

        let squarefootFilter: string;

        if (squarefoot == 800) {
            squarefootFilter = "product_variant_price.per_photo= 1";
        } else if (squarefoot == 900) {
            squarefootFilter = "product_variant_price.flat_rate= 1";
        } else if (squarefoot == 5) {
            squarefootFilter = "squarefoot.id IN (:...squarefootIds)";
        } else {
            squarefootFilter = "squarefoot.id = :squarefoot";
        }

        const discountQuery = "(product_variant_discount.discount_id= :discountId OR " +
            "(product_variant_discount.product_variant_id = product_variant_price.id OR product_variant_discount.product_variant_id IS NULL))";

        const productQuery = "product_variant_price.product_id= :product_id";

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

            commonQuery = commonQuery.leftJoin('product_variant_price.product_variant_discount', 'product_variant_discount');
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


        // if(discountId&&market){
        //   commonQuery = commonQuery.leftJoin('product_variant_price.product_variant_discount', 'product_variant_discount')

        //   queryRelated= "product_variant_price.market_id= :market AND"+
        //   " (product_variant_discount.discountId = :discountId AND product_variant_discount.discountId IS NULL)";
        //   filterValue={market, discountId}
        // }else if(discountId){
        //   commonQuery = commonQuery.leftJoin('product_variant_price.product_variant_discount', 'product_variant_discount')

        //   queryRelated= "product_variant_discount.discountId = :discountId AND product_variant_discount.discountId IS NULL";
        //   filterValue={discountId}
        // }else if(market){
        //   queryRelated= "product_variant_price.market_id= :market";
        //   filterValue={market}
        // }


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

    async getProductVarient(market: number, discountId: number, product_id: number, squarefoot: number) {
        let selectQuery = [
            "product_variant_price", "product", "product_variant_time"
        ];

        if (discountId) {
            selectQuery.push("product_variant_discount");
        }

        let commonQuery = this.productVariantPriceRepository
            .createQueryBuilder('product_variant_price')
            .select(selectQuery)
            .leftJoin('product_variant_price.market', 'market')
            .leftJoin('product_variant_price.product', 'product')
            .leftJoin('product_variant_price.squarefoot', 'squarefoot')
            .leftJoin(
                'product_variant_price.product_variant_time',
                'product_variant_time'
            );
        let filterValue: any = {};

        let filterQuery = "";

        const marketFilter = "product_variant_price.market_id= :market";

        let squarefootFilter = "(squarefoot.id= :squarefoot OR squarefoot.id IS NULL)";

        const discountQuery = "(product_variant_discount.discount_id= :discountId OR " +
            "(product_variant_discount.product_variant_id = product_variant_price.id OR product_variant_discount.product_variant_id IS NULL))";

        const productQuery = "product_variant_price.product_id= :product_id";

        if (market) {
            filterQuery += marketFilter;
            filterValue.market = market;
        }

        if (squarefoot) {
            if (filterQuery.length > 0) {
                filterQuery += " AND " + squarefootFilter;
            } else {
                filterQuery += squarefootFilter;
            }

            filterValue.squarefoot = squarefoot;
        }

        if (discountId) {

            commonQuery = commonQuery.leftJoin('product_variant_price.product_variant_discount', 'product_variant_discount');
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

        return await commonQuery
            .where(filterQuery, filterValue)
            .orderBy("product.name")
            .getOne();
    }


    async getProductVarientListV2(market: number, discountId: number, product_id: number, squarefoot: number, searchText: string, pagination: IPagination) {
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
            "product_variant_price", "market", "product", "squarefoot",
        ];

        if (discountId) {
            selectQuery.push("product_variant_discount");
        }

        let commonQuery = this.productRepo
            .createQueryBuilder('product')
            .select(selectQuery)
            .leftJoin('product.product_variant_price', 'product_variant_price')
            .leftJoin('product_variant_price.market', 'market')
            .leftJoin('product_variant_price.squarefoot', 'squarefoot')
        // let queryRelated = "";
        let filterValue: any = {};

        let filterQuery = "product.is_deleted = 0 AND product.company_id = 2";

        const marketFilter = "product_variant_price.market_id= :market";

        let squarefootFilter: string;

        if (squarefoot == 800) {
            squarefootFilter = "product_variant_price.per_photo= 1";
        } else if (squarefoot == 900) {
            squarefootFilter = "product_variant_price.flat_rate= 1";
        } else if (squarefoot == 5) {
            squarefootFilter = "squarefoot.id IN (:...squarefootIds)";
        } else {
            squarefootFilter = "squarefoot.id = :squarefoot";
        }

        const discountQuery = "(product_variant_discount.discount_id= :discountId OR " +
            "(product_variant_discount.product_variant_id = product_variant_price.id OR product_variant_discount.product_variant_id IS NULL))";

        const productQuery = "product_variant_price.product_id= :product_id";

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

            commonQuery = commonQuery.leftJoin('product_variant_price.product_variant_discount', 'product_variant_discount');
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
