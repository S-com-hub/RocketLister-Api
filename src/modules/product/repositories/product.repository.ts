import {Repository} from "typeorm";
import {BaseRepository} from "src/core/repository";
import {Injectable} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {Product} from "../entities/product.entity";
import {IProductRepository} from "../interface/product-repository.interface";
import {IPagination} from "src/core/pagination";
import { InventoryItem } from "../../inventory-item/entities/inventory-item.entity";
import { InstallProducts, RemovalProducts } from "../../order/constant/order.const";

@Injectable()
export class ProductsRepository
  extends BaseRepository<Product>
  implements IProductRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>
  ) {
    super(productRepository);
  }


  async getAlcartProductList(marketId: number, squarefoot: number, discountId: number, searchText: string, pagination: IPagination): Promise<any> {

    const limit = Number(pagination.limit);
    const offset = (Number(pagination.page) - 1) * limit;

    let selectQuery = ['product', 'product_photos', 'product_variant_price', 'product_type', 'product_videos'];

    if (discountId) {
      selectQuery.push("product_variant_discount")
    }

    let commonQuery = this.productRepository
      .createQueryBuilder('product')
      .select(selectQuery)
      .leftJoin('product.product_photos', 'product_photos')
      .leftJoin('product.product_videos', 'product_videos')
      .leftJoin('product.product_variant_price', 'product_variant_price')
      .leftJoin('product_variant_price.squarefoot', 'product_variant_price_squarefoot')
      .leftJoin('product.product_type', 'product_type')
      .leftJoinAndSelect('product.parent_product', 'parent_product')

    let filterValue: any = {}

    let filterQuery = "product.company_id= 2 AND product.is_deleted= 0 ";

    let searchQuery = " product.name LIKE :searchText "

    // let productQuery =" OR ( product_variant_price.product_id IS NULL ) "

    const marketFilter = "(product_variant_price.market_id = :marketId) ";

    const squarefootFilter = "((:squarefoot >= product_variant_price_squarefoot.min_range " +
      "AND (:squarefoot <= product_variant_price_squarefoot.max_range OR product_variant_price_squarefoot.max_range = 0 ) ) OR product_variant_price_squarefoot.id IS NULL)";

    const discountQuery = "(product_variant_discount.discount_id = :discountId OR (product_variant_discount.product_variant_id=product_variant_price.id OR product_variant_discount.product_variant_id IS NULL))";


    if (marketId) {
      if (filterQuery.length > 0) {
        filterQuery += " AND " + marketFilter
      } else {
        filterQuery += marketFilter
      }
      filterValue.marketId = marketId
    }

    if (squarefoot) {
      if (filterQuery.length > 0) {
        filterQuery += " AND " + squarefootFilter
      } else {
        filterQuery += squarefootFilter
      }

      filterValue.squarefoot = squarefoot
    }

    if (discountId) {

      commonQuery = commonQuery.leftJoin('product_variant_price.product_variant_discount', 'product_variant_discount')
      if (filterQuery.length > 0) {
        filterQuery += " AND " + discountQuery
      } else {
        filterQuery += discountQuery
      }
      filterValue.discountId = discountId
    }

    if (searchText) {
      if (filterQuery.length > 0) {
        filterQuery += " AND " + searchQuery
      } else {
        filterQuery += searchQuery
      }
      filterValue.searchText = `%${searchText}%`
    }

    // filterQuery+=productQuery

    const total = await commonQuery
      .where(filterQuery, filterValue)
      .orderBy("product.addon_type_id")
      .getCount();

    const data = await commonQuery
      .where(filterQuery, filterValue)
      .orderBy("product.addon_type_id")
      .skip(offset).take(limit)
      .getMany();

    return {data, total}


  }

  async getProductForInventory(serviceType: 'installation'|'removal', inventoryItem: InventoryItem) {
    if (!inventoryItem) return null;
    const isRentalRider = inventoryItem.type === 'rider' && inventoryItem.owner_id === null;
    let productCode;

    switch (serviceType) {
      case 'installation':
        productCode = InstallProducts[isRentalRider ? 'rental_rider' : inventoryItem.type];
        break;
      case "removal":
        productCode = RemovalProducts[isRentalRider ? 'rental_rider' : inventoryItem.type];
    }

    return this.getOne({code: productCode});
  }

}
