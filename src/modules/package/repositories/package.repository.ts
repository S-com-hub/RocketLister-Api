import { Repository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Package } from "../entities/package.entity";
import { IPackageRepository } from "../interface/package-repository.interface";
import { writeFileSync } from "fs";

@Injectable()
export class PackagesRepository extends BaseRepository<Package> implements IPackageRepository {

  constructor(@InjectRepository(Package) private readonly packageRepository: Repository<Package>) {
    super(packageRepository);
  }


  async getValidPackageList({marketId, squarefoot, discountId, customerId, brokerageId, packageParent, search}: {
    marketId: number;
    squarefoot: number;
    discountId: number;
    customerId?: number;
    brokerageId?: number;
    packageParent?: string;
    search: string
  }): Promise<any> {
    let selectQuery = [
      'package',
      "parent_package",
      "package_type",
      'package_has_product',
      'products_package_has_product_variant',
      'package_has_product_products',
      'package_has_product_products_photos',
      "products_product_variant_price",
      "package_has_product_products_product_videos",
      "package_has_product_products_type"
    ];

    if (discountId) {
      selectQuery.push("package_product_variant_discount")
    }

    let commonQuery = this.packageRepository
      .createQueryBuilder('package')
      .select(selectQuery)
      .leftJoin('package.package_has_product', 'package_has_product')
      .leftJoin('package.package_type', 'package_type')
      .leftJoin('package.parent_package', 'parent_package')
      .leftJoin('package.package_has_product_variant', 'package_has_product_variant')
      .leftJoin('package_has_product.products', 'package_has_product_products')
      .leftJoin('package_has_product_products.product_type', 'package_has_product_products_type')
      .leftJoin('package_has_product_products.product_photos', 'package_has_product_products_photos')
      .leftJoin('package_has_product_products.product_videos', 'package_has_product_products_product_videos')
      .leftJoin('package_has_product_products.product_variant_price', 'products_product_variant_price')
      .leftJoin('products_product_variant_price.squarefoot', 'product_variant_price_squarefoot')
      .leftJoin('products_product_variant_price.package_has_product_variant', 'products_package_has_product_variant')


    let filterValue: any = {}
    const filterQuery = "( package.company_id= 2 AND products_product_variant_price.id = package_has_product_variant.product_variant_id " +
      "AND  products_package_has_product_variant.package_id = package_has_product.package_id )";

    const marketFilter = " AND (products_product_variant_price.market_id = :marketId OR products_product_variant_price.market_id IS NULL) ";

    const squarefootFilter = "AND ((:squarefoot >= product_variant_price_squarefoot.min_range  " +
      "AND (:squarefoot <= product_variant_price_squarefoot.max_range OR product_variant_price_squarefoot.max_range = 0) ) " +
      "OR product_variant_price_squarefoot.id IS NULL) ";


    const discountQuery = " AND (package_product_variant_discount.discount_id = :discountId " +
      "OR (products_package_has_product_variant.id = package_product_variant_discount.package_product_variant_id OR package_product_variant_discount.package_product_variant_id IS NULL)) ";

    const parentPackageQuery = " AND package.parent_package_id IS NULL ";

    let mainQuery = "";

    let data: any;

    mainQuery += filterQuery

    if (!customerId && !brokerageId) {
      mainQuery += parentPackageQuery
    }

    if (marketId) {

      mainQuery += marketFilter
      filterValue.marketId = marketId
    }

    if (squarefoot) {

      mainQuery += squarefootFilter
      filterValue.squarefoot = squarefoot
    }

    if (discountId) {
      commonQuery = commonQuery.leftJoin('products_package_has_product_variant.package_product_variant_discount', 'package_product_variant_discount')

      mainQuery += discountQuery
      filterValue.discountId = discountId
    }

    if (customerId) {
      commonQuery = commonQuery.leftJoin('package.customers', 'package_customers')
      mainQuery += " AND (package_customers.id = :customerId OR (package.parent_package_id IS NULL " + packageParent + ")) ";
      filterValue.customerId = customerId
    }

    if (brokerageId) {
      commonQuery = commonQuery.leftJoin('package.brokerages', 'package_brokerages')
      mainQuery += " AND (package_brokerages.id = :brokerageId OR (package.parent_package_id IS NULL " + (packageParent || "") + ")) ";
      filterValue.brokerageId = brokerageId;
    }

    if (search) {
      mainQuery += " AND package.name COLLATE UTF8_GENERAL_CI LIKE '%" + search + "%'";
    }

    //writeFileSync('tmp.sql', commonQuery.where(mainQuery, filterValue).getSql())

    data = await commonQuery
      .where(mainQuery, filterValue)
      .getMany();

    return data;

  }


}