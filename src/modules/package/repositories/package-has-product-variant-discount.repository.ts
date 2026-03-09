import { Repository, In } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { PackageHasProductVariantDiscount } from "../entities/package_has_product_varient_discount.entity";
import {
  IPackageHasProductVariantDiscountRepository
} from "../interface/package-has-product-variant-discount.iterface";
import { IPagination } from "src/core/pagination";

@Injectable()
export class PackageHasProductVariantDiscountsRepository extends BaseRepository<PackageHasProductVariantDiscount> implements IPackageHasProductVariantDiscountRepository {

  constructor(@InjectRepository(PackageHasProductVariantDiscount) private readonly packageHasProductVariantDiscountRepository: Repository<PackageHasProductVariantDiscount>) {
    super(packageHasProductVariantDiscountRepository);
  }

  getByVariantsAndDiscount(pkgHasVariantIds: number[], discountId: number): Promise<[PackageHasProductVariantDiscount[], number]> {
    return this.packageHasProductVariantDiscountRepository.findAndCount({
      where: {
        package_product_variant_id: In(pkgHasVariantIds),
        discount_id: discountId
      }
    })
  }

  async getPackageProductVarientDiscountList(package_id: number, discountId: number, market: number, squarefoot: number, search: string, pagination: IPagination) {
    const limit = Number(pagination.limit);
    const offset = (Number(pagination.page) - 1) * limit;
    let selectQuery = [
      "package_has_product_varient_discount", "package_product_variant_price", "product_variant_price", "market", "product", "squarefoot"
    ];

    let commonQuery = this.packageHasProductVariantDiscountRepository
      .createQueryBuilder('package_has_product_varient_discount')
      .select(selectQuery)
      .leftJoin('package_has_product_varient_discount.package_product_variant_price', 'package_product_variant_price')
      .leftJoin('package_product_variant_price.product_variant_price', 'product_variant_price')
      .leftJoin('product_variant_price.product', 'product')
      .leftJoin('product_variant_price.market', 'market')
      .leftJoin('product_variant_price.squarefoot', 'squarefoot')

    let queryRelated = ""
    let filterValue: any = {}

    const marketFilter = " AND (product_variant_price.market_id= :market_id ) ";

    const squarefootFilter = " AND (product_variant_price.squarefoot_id= :squarefoot OR product_variant_price.squarefoot_id IS NULL)";

    const discountQuery = " AND (package_has_product_varient_discount.discount_id= :discountId) ";

    const searchQuery = " AND product.name LIKE :search";


    if (package_id) {
      queryRelated = " package_product_variant_price.package_id= :package_id";
      filterValue.package_id = package_id;
    }

    if (market) {
      queryRelated += marketFilter
      filterValue.market_id = market
    }

    if (squarefoot) {
      queryRelated += squarefootFilter
      filterValue.squarefoot = squarefoot
    }

    if (discountId) {
      queryRelated += discountQuery
      filterValue.discountId = discountId
    }

    if (search) {
      queryRelated += searchQuery
      filterValue.search = `%${search}%`
    }

    const data = await commonQuery
      .where(queryRelated, filterValue)
      .skip(offset).take(limit)
      .orderBy("product.name")
      .getMany();

    const total = await commonQuery
      .where(queryRelated, filterValue)
      .skip(offset).take(limit).orderBy("product.name").getCount();

    return {data, total}

  }


}