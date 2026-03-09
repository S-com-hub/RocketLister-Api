import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PackageHasProductVariant } from "../entities/package-has-product-variant.entity";
import { IPackageHasProductVariantRepository } from "../interface/package-has-product-variant-repository.interface";
import { IPagination } from "src/core/pagination";
import { SquareFootsRepository } from "../../product/repositories/squarefoot.repository";

@Injectable()
export class PackageHasProductVariantsRepository extends BaseRepository<PackageHasProductVariant> implements IPackageHasProductVariantRepository {

    constructor(
        @InjectRepository(PackageHasProductVariant)
        private readonly packageHasProductVariant: Repository<PackageHasProductVariant>,
        @Inject(SquareFootsRepository.name)
        private readonly squareFootRepository: SquareFootsRepository,
    ) {
        super(packageHasProductVariant);
    }

    async getPackageProductVarientList(package_id: number, market: number, discountId: number, squarefoot: number, search: string, pagination: IPagination) {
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
            "package_has_product_variant", "product_variant_price", "market", "product", "squarefoot"
        ];


        if (discountId) {
            selectQuery.push("package_product_variant_discount");
        }

        let commonQuery = this.packageHasProductVariant
            .createQueryBuilder('package_has_product_variant')
            .select(selectQuery)
            .leftJoin('package_has_product_variant.product_variant_price', 'product_variant_price')
            .leftJoin('product_variant_price.market', 'market')
            .leftJoin('product_variant_price.product', 'product')
            .leftJoin('product_variant_price.squarefoot', 'squarefoot');

        let queryRelated = "";
        let filterValue: any = {};

        const marketFilter = " AND (product_variant_price.market_id= :market_id OR product_variant_price.market_id IS NULL) ";

        let squarefootFilter: string;
        if(withoutMaxRange){
            squarefootFilter =  " AND (product_variant_price.squarefoot_id IN (:...squarefootIds) OR product_variant_price.squarefoot_id IS NULL)";
        } else {
            squarefootFilter =  " AND (product_variant_price.squarefoot_id = :squarefoot OR product_variant_price.squarefoot_id IS NULL)";
        }

        const discountQuery = " AND (package_product_variant_discount.discount_id= :discountId " +
            "OR (package_product_variant_discount.package_product_variant_id = package_has_product_variant.id OR package_product_variant_discount.package_product_variant_id IS NULL)) ";

        const searchQuery = " AND product.name LIKE :search";

        if (package_id) {
            queryRelated = " package_has_product_variant.package_id= :package_id";
            filterValue.package_id = package_id;
        }

        if (market) {
            queryRelated += marketFilter;
            filterValue.market_id = market;
        }

        if (discountId) {
            commonQuery = commonQuery.leftJoin('package_has_product_variant.package_product_variant_discount', 'package_product_variant_discount');
            queryRelated += discountQuery;
            filterValue.discountId = discountId;
        }

        if (squarefoot) {
            queryRelated += squarefootFilter;
            filterValue.squarefoot = squarefoot;
            filterValue.squarefootIds = squarefootIds;
        }

        if (search) {
            queryRelated += searchQuery;
            filterValue.search = `%${search}%`;
        }

        
        const data = await commonQuery
            .where(queryRelated, filterValue)
            .skip(offset).take(limit)
            .orderBy("product.name")
            .getMany();

        const total = await commonQuery
            .where(queryRelated, filterValue)
            .skip(offset).take(limit).orderBy("product.name").getCount();

        return { data, total };
    }
}
