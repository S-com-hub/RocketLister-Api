import {
  BadRequestException,
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from "@nestjs/common";
import { instanceToPlain, plainToClass } from "class-transformer";
import { IPagination } from "src/core/pagination";
import { PaginatedDataDTO } from "src/core/pagination/dtos/paginated-data.dto";
import { Listing } from "src/modules/listing/entities/listing.entity";
import { ListingsRepository } from "src/modules/listing/repositories/listing.repository";
import { CustomersRepository } from "src/modules/user/repositories/customer.repository";
import { CartDto } from "../dto/cartOrder.dto";
import { CreateOrderDTO } from "../dto/createOrder.dto";
import { CartItem } from "../entities/cart.entity";
import { Order } from "../entities/order.entity";
import { OrderItem } from "../entities/order-item.entity";
import { CartItemsRepository } from "../repositories/cart-item.repository";
import { OrdersRepository } from "../repositories/order.repository";
import { OrderItemsRepository } from "../repositories/orderitem.repository";
import { OrderUtils } from "../utils/order.util";
import { CustomerPaymentService } from "src/modules/user/services/customer-payment.service";
import { BillingStatus } from "src/modules/listing/enums/billing_status.enum";
import { Status } from "src/modules/listing/enums/status.enum";
import { ZipCodeService } from "src/modules/product/services/zipcode.service";
import { CustomerPaymentMethodsRepository } from "src/modules/user/repositories/customer-payment-method.repository";
import { AuthorizeResponse } from "../enums/order.enum";
import NodeGeocoder from "node-geocoder";
import { ServiceRegionsRepository } from "../repositories/service-region.repository";
import { GroupInstructionTypesRepository } from "../repositories/group-instruction-type.repository ";
import { EmailService } from "src/modules/email/services/email.service";
import { DiscountCodesRepository } from "../../discount/repositories/discount-code.repository";
import { PackagesRepository } from "../../package/repositories/package.repository";
import { DataSource, In, LessThanOrEqual, MoreThanOrEqual, QueryRunner } from "typeorm";
import { ProductVariantPricesRepository } from "../../product/repositories/product-variant-price.repository";
import { SquareFootsRepository } from "../../product/repositories/squarefoot.repository";
import { PackageHasProductVariantsRepository } from "../../package/repositories/package-has-product-variant.repository";
import {
  PackageHasProductVariantDiscountsRepository
} from "../../package/repositories/package-has-product-variant-discount.repository";
import {
  ProductVariantHasDiscountsRepository
} from "../../product/repositories/product-variant-has-discount.repository";
import { PackageHasProductVariant } from "../../package/entities/package-has-product-variant.entity";
import { Product } from "../../product/entities/product.entity";
import { Package } from "../../package/entities/package.entity";
import { PostInstallDate } from "src/modules/listing/enums/post_install_date.enum";
import { CustomerAuthorizeProfileRepository } from "../../user/repositories/customer-authorize-profile.repository";
import { CustomerPaymentMethod } from "src/modules/user/entities/customer-payment-method.entity";
import { ListingFileRepository } from "../../listing/repositories/listing-file.repository";
import { productCodes, ProductCodes } from "src/modules/order/enums/products-code.enum";
import { AccessTimeUtil } from 'src/modules/order/utils/AccessTimeUtil';
import { ListingHasInventoryItemsRepository } from "../../listing/repositories/listing-has-inventory-items.repository";
import { AppointmentsRepository } from '../repositories/appointment.repository';
import { AppointmentServicesRepository } from "../repositories/appointment-service.repository";
import JSZip from 'jszip';
import fetch from 'node-fetch';
import { OrderItemDTO } from "../dto/orderItemData.dto";
import { PackageOrderItemDto } from "../dto/packageOrderItem.dto";
import { NoteService } from "../../note/services/note.service";
import { ProductsRepository } from "../../product/repositories/product.repository";
import { CustomerAuthorizeProfile } from "src/modules/user/entities/customer-authorize-profile.entity";
import { GroupInstructionTypes } from "../enums/group-instruction-type.enum";
import { Customer } from "src/modules/user/entities/customer.entity";
import { SlackNotificationServices } from "src/modules/slack-notification/services/slack-notification.service";
import { FullyBookedDateRepository } from "../repositories/fully-booked-date.repository";
import { DiscountCode } from "../../discount/entities/discount-code.entity";
import { ListingFile } from "../../listing/entities/listing-file.entity";
import { AppointmentService } from "../entities/appointment-service.entity";
import { ListingHasInventoryItem } from "../../listing/entities/listing-has-inventory-items.entity";
import { Appointment } from "../entities/appointment.entity";
import { PricingZipCodesRepository } from "src/modules/product/repositories/pricing-zip-code.repository";
import { ListingFlyerRepository } from "../../listing/repositories/listing-flyer.repository";
import { MarketingLeadRepository } from "src/modules/user/repositories/marketing-lead.repository";
import { ListingsService } from "src/modules/listing/services/listing.service";
import { AffiliateService } from "src/modules/affiliate/services/affiliate.service";
import { AzurePubSubService } from "src/modules/azure-pubsub/services/azure-pubsub.service";
import { AppointmentSchedule } from "../entities/appointment-schedule-status.entity";
import { CustomerMetadataRepository } from "../../user/repositories/customer_metadata.repository";
import { AppointmentScheduleStatuses } from "../enums/appointment-schedule-statuses";

const googleMapOptions = {
  provider: "google",
  apiKey: "AIzaSyDoUWCuNupwwoUvdomHMxixBpv6llm-M7Y", // for Mapquest, OpenCage, Google Premier
  formatter: null, // 'gpx', 'string', ...
};

@Injectable()
export class OrderService {
  constructor(
    @Inject(OrderItemsRepository.name)
    private readonly orderItemsRepository: OrderItemsRepository,
    @Inject(OrdersRepository.name)
    private readonly ordersRepository: OrdersRepository,
    @Inject(PackagesRepository.name)
    private readonly packageRepository: PackagesRepository,
    @Inject(SquareFootsRepository.name)
    private readonly squareFootRepository: SquareFootsRepository,
    @Inject(ProductVariantPricesRepository)
    private readonly productVariantPricesRepository: ProductVariantPricesRepository,
    @Inject(ListingsRepository.name)
    private readonly listingRepository: ListingsRepository,
    @Inject(CartItemsRepository.name)
    private readonly cartItemRepository: CartItemsRepository,
    @Inject(CustomersRepository.name)
    private readonly customerRepository: CustomersRepository,
    @Inject(CustomerPaymentMethodsRepository.name)
    private readonly customerPaymentMethodsRepository: CustomerPaymentMethodsRepository,
    @Inject(forwardRef(() => OrderUtils.name))
    private readonly orderUtils: OrderUtils,
    private readonly customerPaymentService: CustomerPaymentService,
    private zipCodeService: ZipCodeService,
    @Inject(ServiceRegionsRepository.name)
    private readonly serviceRegionsRepository: ServiceRegionsRepository,
    @Inject(GroupInstructionTypesRepository.name)
    private readonly groupInstructionTypesRepository: GroupInstructionTypesRepository,
    @Inject(DiscountCodesRepository.name)
    private readonly discountCodesRepository: DiscountCodesRepository,
    @Inject(CustomerPaymentMethodsRepository.name)
    private readonly customerPaymentRepository: CustomerPaymentMethodsRepository,
    @Inject(PackageHasProductVariantsRepository.name)
    private readonly packageHasProductVariantRepository: PackageHasProductVariantsRepository,
    @Inject(ProductVariantHasDiscountsRepository.name)
    private readonly productVariantHasDiscountRepository: ProductVariantHasDiscountsRepository,
    @Inject(PackageHasProductVariantDiscountsRepository.name)
    private readonly packageHasProductVariantDiscountRepository: PackageHasProductVariantDiscountsRepository,
    private readonly emailService: EmailService,
    @Inject(CustomerAuthorizeProfileRepository)
    private readonly customerAuthorizeProfileRepository: CustomerAuthorizeProfileRepository,
    @Inject(ListingFileRepository)
    private readonly listingFileRepository: ListingFileRepository,
    @Inject(ListingHasInventoryItemsRepository)
    private readonly listingHasInventoryItemsRepository: ListingHasInventoryItemsRepository,
    @Inject(AppointmentsRepository.name)
    private readonly appointmentsRepository: AppointmentsRepository,
    @Inject(AppointmentServicesRepository.name)
    private readonly appointmentServicesRepository: AppointmentServicesRepository,
    private readonly noteService: NoteService,
    @Inject(ProductsRepository.name)
    private readonly productRepo: ProductsRepository,
    @Inject(SlackNotificationServices)
    private readonly slackNotificationServices: SlackNotificationServices,
    @Inject(FullyBookedDateRepository)
    private readonly bookedDateRepo: FullyBookedDateRepository,
    @Inject(PricingZipCodesRepository.name)
    private readonly pricingZipCodeRepository: PricingZipCodesRepository,
    @Inject(ListingFlyerRepository)
    private readonly listingFlyerRepo: ListingFlyerRepository,
    @Inject(MarketingLeadRepository.name)
    private readonly marketingLeadRepository: MarketingLeadRepository,
    private dataSource: DataSource,
    @Inject(forwardRef(() => ListingsService))
    private readonly listingsService: ListingsService,
    private readonly affiliateService: AffiliateService,
    private readonly pubsub: AzurePubSubService,
    @Inject(CustomerMetadataRepository)
    private readonly customerMetadataRepository: CustomerMetadataRepository,
  ) {
  }

  async getAll(
    pagination: IPagination,
    userId: number,
    status: string,
    relations?: string[],
    searchTerm?: string,
  ): Promise<PaginatedDataDTO<Listing>> {
    let customerIds = [];
    let childAccounts = await this.customerRepository.getChildAccountsForCustomer(userId);

    if (childAccounts) {
      childAccounts.forEach((child) => {
        customerIds.push(child.id);
      })
    }
    customerIds.push(userId);

    const result = await this.listingRepository.getOrders(pagination, customerIds, status, searchTerm);
    const orderList: Listing[] = result[0];

    pagination.totalPages = Math.floor(result[1] / pagination.limit);
    pagination.totalCount = result[1];
    return {
      list: orderList,
      _meta: pagination,
    };
  }

  async getAllByCustomerId(
    pagination: IPagination,
    customerId: number,
    status: string
  ): Promise<PaginatedDataDTO<Listing>> {
    if (customerId) {
      const customerExists = await this.customerRepository.getOne({
        id: customerId,
      });
      if (customerExists) {
        //let findString = `customer_id =${customerId}`;
        let findString: any = {
          customer_id: customerId
        };
        if (status && status.split(",").length > 0) {
          status.split(",").map((statu) => {
            if (status.split(",").length == 1) {
              // findString += ` AND status='${statu}' `;
              findString = { ...findString, status: statu };
            }
            /*else if (index === 0) {
              findString += ` AND (status='${statu}' `;
            } else if (status.split(",").length === index + 1) {
              findString += ` OR status='${statu}') `;
            } else {
              findString += `OR status='${statu}'`;
            }*/
          });
        }

        const result = await this.listingRepository.getAll(
          findString,
          null,
          null,
          { created_ts: "ASC" },
          pagination
        );
        const orderList: Listing[] = result[0];

        pagination.totalPages = Math.floor(result[1] / pagination.limit);
        pagination.totalCount = result[1];
        return {
          list: orderList,
          _meta: pagination,
        };
      } else {
        throw new NotFoundException("Customer not found");
      }
    } else {
      throw new NotFoundException("Customer Id not found");
    }
  }

  // noinspection JSUnusedGlobalSymbols
  async deleteOrder(id: number) {
    const deleteResponse = await this.ordersRepository.softDelete(id);
    if (!deleteResponse.affected) {
      throw new HttpException("Order not found", HttpStatus.NOT_FOUND);
    }
  }

  async saveCartItem(cartOrder: CartDto, userId: number) { // async getAllOrders(paginationDto: PaginationDto, filteringDto: FilteringDto): Promise<PaginatedOrdersResultDto> {
    try {
      const cartItem = new CartItem();
      cartItem.data = JSON.stringify(cartOrder.data);
      cartItem.customer_id = userId;
      cartItem.created_ts = Math.floor(Date.now() / 1000);
      const cartData = await this.cartItemRepository.create(cartItem);
      return { data: cartData };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getCartItem(userId: number) {
    try {
      const cartData = await this.cartItemRepository.getAll({
        customer_id: userId,
      });
      return { data: cartData };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAvailableCredits(userId: number): Promise<number> {
    const affiliate = await this.affiliateService.getAffiliateByCustomerId(userId);
    let availableCredits = 0;
    if (affiliate) {
      availableCredits = affiliate.credit_balance;
    }
    return availableCredits;
  }

  async orderCheckout(userId: any, createOrderDTO: CreateOrderDTO) {
    let additionalItemsTotal: number = 0;
    let pkgProductsTotal: number = 0;
    let discountTotal: number = 0;
    let creditTotal: number = 0;
    let phpvs: PackageHasProductVariant[];
    let products: (Product & { packageId?: number })[] = [];
    let serviceTimeTotal: number = 0;
    let pkg: Package;
    let PkgDefaultProducts: Product[];
    let oneRiderTypeSelected: boolean = false;
    const riderTypes: string[] = ['new_flyer_box/flyer_tube_rental', 'new_rental_rider', 'new_wind_chain']
    const postTypes: string[] = ['new_standard_post', 'new_over_the_wall', 'new_h-frame/luxury'];
    let unselectedPackageProductIds: Product[] = [];
    let isFirstOrder: Boolean = false;
    let roomName: string[];
    let removedFromPackage: boolean;
    let removedFromPackageProduct: Product[] = [];
    let unselectPhpvs = []
    let unselectPkgPrice: number = 0;
    let hasValidCode: boolean;
    let hasValidUnselectPkg: boolean;
    let discount;
    let needsScheduledData:AppointmentSchedule[]

    if (createOrderDTO?.listing?.access_date) {
      await this.orderUtils.validateDate(createOrderDTO.listing?.access_date);
    }
    if (createOrderDTO?.listing?.post_install_date) {
      await this.orderUtils.validateDate(createOrderDTO.listing.post_install_date);
    }
    if (createOrderDTO.discount_code) {
      discount = await this.discountCodesRepository.getOne({ code: createOrderDTO.discount_code }, null, ["titleCompany"]);
    }

    const sqFoot = await this.squareFootRepository.getOne([
      {
        min_range: LessThanOrEqual(createOrderDTO.square_foot),
        max_range: MoreThanOrEqual(createOrderDTO.square_foot)
      },
      { min_range: LessThanOrEqual(createOrderDTO.square_foot), max_range: 0 }
    ]);

    let pkgInitialPrice = 0;

    // Check if ala carte or package
    if (createOrderDTO.package_id) {
      pkg = await this.packageRepository.getOneById(
        createOrderDTO.package_id,
        null,
        ['package_has_product_variant', 'package_has_product_variant.product_variant_price', 'package_has_product', 'package_has_product.products'],
      );

      const includedIds = createOrderDTO.package_order_items.map((item) => item.product_variant_id);
      const includedProductIds = createOrderDTO.package_order_items.map((item) => item.product_id);
      PkgDefaultProducts = pkg.package_has_product?.map((item) => item.products) || [];
      products = PkgDefaultProducts.filter((item) => includedProductIds.includes(item.id)) || [];
      const packageProductIds = products.map(product => product.id);

      products.forEach((item) => {
        item.packageId = pkg.id;
      });

      [phpvs] = await this.packageHasProductVariantRepository.getAll(
        { package_id: pkg.id },
        null,
        ['product_variant_price', 'product_variant_price.product']
      );

      const [phpvds] = discount ? await this.packageHasProductVariantDiscountRepository.getByVariantsAndDiscount(
        phpvs.map((item) => item.id),
        discount.id
      ) : [null];

      const zipcodeMarket = await this.zipCodeService.getZipCodePrice(createOrderDTO.zip_code, userId);
      let market_id = zipcodeMarket.markets.id;

      const pkgProducts = await this.productVariantPricesRepository.getPackageProductVariants(pkg.id, market_id, sqFoot.id);
      pkgProductsTotal = pkgProducts.reduce((acc, curr) => {
        if (includedIds.includes(curr.id)) {
          serviceTimeTotal += curr.product_variant_time?.service_time || 0;
        }
        const phpv = phpvs?.find((item) => item.product_variant_id == curr.id);
        unselectPhpvs.push(phpv);
        const phpvd = phpvds?.find((item) => item.package_product_variant_id == phpv.id);
        pkgInitialPrice += phpv?.price;

        discountTotal += phpvd?.price ? (phpv?.price || curr.price) - phpvd.price : 0;
        let packageProductPrice = Number((phpvd?.price || phpv?.price || curr.price))
        if (postTypes.includes(curr.product.code)) {
          let postItem = createOrderDTO.package_order_items.find((item) => item.code === curr.product.code);
          packageProductPrice += postItem?.meta?.additionalCost ?? 0;
        }
        if (curr.product.code === ProductCodes.PrintedMarketingFlyer) {
          let flyerItem = createOrderDTO.package_order_items.find((item) => item.code === curr.product.code);
          packageProductPrice = flyerItem.qty * packageProductPrice;
        }

        //Update price for each package product
        let productKey = products.findIndex(item => item.code === curr.product.code);
        if (productKey >= 0) {
          products[productKey].price = packageProductPrice;
        } else {
          unselectedPackageProductIds.push({ ...curr.product, price: packageProductPrice });
          let otherPostSelected = createOrderDTO.additional_order_items.some(item => postTypes.includes(item.code));
          if (postTypes.includes(curr.product.code) && !otherPostSelected) {
            products.push({ ...curr.product, price: packageProductPrice, packageId: pkg.id });
          } else if (curr.product.code !== ProductCodes.UnlimitedPhotos && !postTypes.includes(curr.product.code)) {
            products.push({ ...curr.product, price: packageProductPrice, packageId: pkg.id });
          }
        }

        if (curr.product.code === ProductCodes.UnlimitedPhotos && !includedIds.includes(curr.id)) {
          return acc;
        }

        //Do something with post counts in package included item
        if (postTypes.includes(curr.product.code)) {
          let postItem = createOrderDTO.package_order_items.find((item) => item.code === curr.product.code);
          if (postItem && postItem.qty > 1) {
            //add a product for each additional post
            let additionalCost = 0;
            for (let i = 1; i < postItem.qty; i++) {
              products.push({ ...curr.product, price: packageProductPrice, packageId: pkg.id });
              additionalCost += packageProductPrice;
            }
            packageProductPrice += additionalCost;
          }
        }

        return acc + packageProductPrice;
      }, 0);

      hasValidCode = createOrderDTO.additional_order_items?.some(item => postTypes.includes(item.code));
      hasValidUnselectPkg = unselectPhpvs?.some(item => postTypes.includes(item?.product_variant_price?.product?.code));

      unselectPkgPrice = hasValidCode && hasValidUnselectPkg
        ? unselectPhpvs
          .filter(phpv => !packageProductIds.includes(phpv.product_variant_price.product_id) && postTypes.includes(phpv.product_variant_price.product.code))
          .reduce((sum, phpv) => sum + phpv.price, 0)
        : 0;
    } else { // If ala carte
      console.log('# Is Ala Carte');
    }

    // Check if additional items are added
    let mls_entry = null;
    if (createOrderDTO.additional_order_items?.length) {
      const productVariantIds = createOrderDTO.additional_order_items.map((item) => item.product_variant_id);
      const [pvs] = await this.productVariantPricesRepository.getAll({ id: In(productVariantIds) }, null, ['product']);
      const pushedProductIds = new Set();

      if (pvs.length) {
        products.push(...pvs
          .filter((item) => !pushedProductIds.has(item.product.id))
          .map((item) => item.product)
        );
      }

      mls_entry = createOrderDTO.additional_order_items.find((item) => item.code == ProductCodes.MLSEntry);
      const [pvhd] = discount ? await this.productVariantHasDiscountRepository.getAll({
        product_variant_id: In(productVariantIds),
        discount_id: discount.id
      }) : [null];

      const [productVariantPrices] = await this.productVariantPricesRepository.getAll({ id: In(productVariantIds) }, null, ['product', 'product_variant_time']);
      let inventoryCharged = false;

      additionalItemsTotal = productVariantPrices.reduce((acc, curr) => {
        const pvhdPrice = Number((pvhd?.find((item) => item.product_variant_id == curr.id)?.price) || 0);

        serviceTimeTotal += curr.product_variant_time?.service_time || 0;
        let currPrice = pvhdPrice || curr.price;

        if (postTypes.includes(curr.product.code)) {
          let postItem = createOrderDTO.additional_order_items.find((item) => item.code === curr.product.code);
          currPrice += postItem?.meta?.additionalCost;
        }
        // if customer select more than one rider type then price will applied for one only , rest will be zero price

        // if (riderTypes.includes(curr.product.code)) {
        //   if (!oneRiderTypeSelected) {
        //     discountTotal += pvhdPrice ? curr.price - pvhdPrice : 0;
        //     oneRiderTypeSelected = true;
        //   } else {
        //     currPrice = 0;
        //   }
        // } else {
        //   discountTotal += pvhdPrice ? curr.price - pvhdPrice : 0;
        // }
        discountTotal += pvhdPrice ? curr.price - pvhdPrice : 0;

        const waPhotos = phpvs?.find(item =>
          item.product_variant_price?.product?.code === 'wide_angle_photos' &&
          item.product_variant_price?.market_id === createOrderDTO.market_id &&
          (
            item.product_variant_price?.squarefoot_id === sqFoot.id ||
            item.product_variant_price?.squarefoot_id === null
          )
        );
        if (curr.product.code === 'luxury_photos' && waPhotos) {
          currPrice -= waPhotos.price;
        }

        const matterport = productVariantPrices.find(p => p.product.code === 'matterport');
        if (!createOrderDTO.package_id && curr.product.code === '2d_floorplan' && matterport) {
          currPrice /= 2;
        }

        if (['new_virtual_staging', 'new_virtual_twilight', 'drone_photo_lot_lines', ProductCodes.PrintedMarketingFlyer].includes(curr.product.code)) {
          const productInfo = createOrderDTO.additional_order_items.find((item) => item.code === curr.product.code);
          currPrice = currPrice * productInfo.qty;
        }

        //Only charge for 1 installation service
        if ([ProductCodes.InstallLockboxOnly.toString(), ProductCodes.InstallRiderOnly.toString(), ProductCodes.InstallSignOnly.toString()].includes(curr.product.code)) {
          if (!inventoryCharged) {
            inventoryCharged = true;
          } else {
            currPrice = 0;
          }
        }

        // update products with this price
        let productKey = products.findIndex(item => item.code === curr.product.code);
        products[productKey].price = currPrice;

        //Do something with post counts in package included item
        if (postTypes.includes(curr.product.code)) {
          let postItem = createOrderDTO.additional_order_items.find((item) => item.code === curr.product.code);
          if (postItem && postItem.qty > 1) {
            //add a product for each post
            let additionalCost = 0;
            for (let i = 1; i < postItem.qty; i++) {
              products.push({ ...curr.product, price: currPrice });
              additionalCost += currPrice;
            }
            currPrice += additionalCost;
          }
        }

        return acc + currPrice;
      }, 0);
    }

    discountTotal += discount?.amount || 0;
    creditTotal = createOrderDTO.credit_value || 0;
    const total = pkgProductsTotal + additionalItemsTotal + createOrderDTO.distance_charge - (discount?.amount || 0) - creditTotal - unselectPkgPrice;
    const { payment_details, listing, discount_code, zip_code } = createOrderDTO;
    const zipcodeMarket = await this.zipCodeService.getZipCodePrice(
      zip_code,
      userId
    );

    const orderOnBehalfOf = listing.order_on_behalf_of;
    let orderOnBehalfAccount: Customer;
    if (orderOnBehalfOf) {
      orderOnBehalfAccount = await this.customerRepository.getOne({ id: orderOnBehalfOf }, null, ['brokerages']);
    }
    delete listing.order_on_behalf_of;

    //Determine whether to mark as first order
    //Skip for add new appointment
    if (!createOrderDTO.parent_listing_id) {
      let firstOrderCustomerId = orderOnBehalfAccount ? orderOnBehalfAccount.id : userId;
      const firstOrder = await this.listingRepository.getAll({ customer_id: firstOrderCustomerId, first_order: 1 });
      isFirstOrder = firstOrder[1] <= 0;
    }

    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let order = new Order();
      order.customer_id = userId;
      order.payment_description = "";
      order.payment_method = "";
      order.payment_transaction_id = "";
      order.total = total;
      order.discount_code = discount_code;
      order.discount_amount = discountTotal;
      order.discount_id = discount?.id;
      order.created_ts = Math.floor(Date.now() / 1000);
      order.company_id = 2;
      if (discount && !discount?.recurrent) {
        console.error('Deactivating discount code: ' + discount?.code);
        await queryRunner.manager.update(DiscountCode, { id: discount.id }, { status: '0' })
        //await this.discountCodesRepository.update(discount.id, { status: '0' });
      }
      let orderCreated = await queryRunner.manager.save(Order, order);
      let transactionItems = [];
      let inventoryData: [signs?: any, riders?: any, lockboxes?: any] = [];
      //let orderCreated = await this.ordersRepository.create(order);
      if (orderCreated) {
        const customer = await this.customerRepository.getOneById(userId, null, ['brokerages', 'markets', 'marketingLeads', 'marketingLeads.admin']);
        let postInOrder = false;
        let needsMarketingWorkFlow = false;

        const data = instanceToPlain(listing);
        let listingModified = plainToClass(Listing, data);

        const geocoder = NodeGeocoder(googleMapOptions);

        if (listingModified.address) {
          const resGeo = await geocoder.geocode({
            address: listingModified.address,
            zipcode: listingModified.zip_code
          });
          if (resGeo.length > 0) {
            listingModified.lat = resGeo[0].latitude;
            listingModified.lng = resGeo[0].longitude;

            const serviceRegion =
              await this.serviceRegionsRepository.getServiceRegionv2(
                resGeo[0].latitude,
                resGeo[0].longitude
              );

            if (serviceRegion) {
              //@ts-ignore
              listingModified.service_region_id = serviceRegion.id;
            }
          } else {
            listingModified.lat = "0";
            listingModified.lng = "0";
          }
        }

        listingModified.customer_id = orderOnBehalfOf ? parseInt(orderOnBehalfOf) : customer.id;
        listingModified.status = Status.ACTIVE;
        listingModified.billing_status = customer.is_invoice_customer ?
          BillingStatus.NEEDS_INVOICE : BillingStatus.PAID;
        listingModified.billing_status_ts = Math.floor(
          Date.now() / 1000
        ).toString();
        listingModified.order_class = "";
        listingModified.at_fault = "";
        listingModified.is_hires = false;
        listingModified.coupon_code = "";
        listingModified.rider_text = "";
        listingModified.listing_ref = "";
        listingModified.manual_gps = 0;
        listingModified.flag = false;
        listingModified.marketing_alt = null;
        listingModified.occupancy = listingModified.occupancy || '';
        listingModified.market_id = zipcodeMarket.markets.id;
        listingModified.created_ts = Math.floor(Date.now() / 1000);
        listingModified.post_install_date = (listing.post_install_day === 'Different Day') ? listing.post_install_date : PostInstallDate.SAME_DAY;
        listingModified.package_id = createOrderDTO.package_id;
        isFirstOrder ? listingModified.first_order = 1 : listingModified.first_order = 0;
        listingModified.source = listingModified?.source ?? null;
        if (isFirstOrder && customer.marketingLeads) {
          await this.marketingLeadRepository.update(customer.marketingLeads.id, { status: "active" });
        }
        const referral_source_name = customer?.marketingLeads?.referral_source_name;

        const firstOrderCustomer = orderOnBehalfAccount ? orderOnBehalfAccount : customer;
        const salesChannelMessage =
          `First Order \n` +
          `customer name: ${firstOrderCustomer.name} \n` +
          `address: ${listingModified.address},${listingModified.city},${listingModified.state},${listingModified.zip_code} \n` +
          `brokerage: ${firstOrderCustomer?.brokerages[0]?.name}\n` +
          `market: ${zipcodeMarket?.markets?.name}\n` +
          `sales rep: ${firstOrderCustomer?.marketingLeads?.admin?.name ? firstOrderCustomer?.marketingLeads?.admin?.name : 'none'}\n` +
          `referral source : ${referral_source_name ? referral_source_name : firstOrderCustomer?.marketingLeads?.referral_source}\n`;

        if (!createOrderDTO.parent_listing_id) {
          isFirstOrder && await this.slackNotificationServices.SlackNotificationFunction(salesChannelMessage, 'sale_operations')
        }

        if (discount) {
          listingModified.coupon_code = discount.code;
        }

        const coListerProduct = products?.find(obj => obj.code == "new_co_lister");
        const coListerData = createOrderDTO.package_order_items.find(item => item.product_id === coListerProduct?.id) ??
          createOrderDTO.additional_order_items.find(item => item.product_id === coListerProduct?.id);
        const { mls_under_name, mls_under_id } = coListerData?.meta?.fields?.[0] ?? {}

        const { pr_description } = (createOrderDTO.package_order_items.find(item => item.code === "public_remarks") ??
          createOrderDTO.additional_order_items.find(item => item.code === "public_remarks"))?.meta?.fields?.[0] ?? {};

        listingModified.mls_under_name = mls_under_name;
        listingModified.mls_under_id = mls_under_id;

        let listingCreated = await queryRunner.manager.save(Listing, listingModified);
        await this.noteService.createTransactionalListingLog(queryRunner, "Order created through React.", listingCreated.id);

        if (createOrderDTO.send_confirmation_to_occupant) {
          await this.orderUtils.insertTransactionalInstruction(
            queryRunner,
            listingCreated.id,
            "Send appointment confirmation to occupant",
            GroupInstructionTypes.SCHEDULER
          )
        }

        if (createOrderDTO.contact_occupant_to_schedule) {
          await this.orderUtils.insertTransactionalInstruction(
            queryRunner,
            listingCreated.id,
            "Contact occupant to schedule appointment",
            GroupInstructionTypes.SCHEDULER
          )
        }

        if (listingCreated) {
          await queryRunner.manager.update(Listing, { id: listingCreated.id }, {
            parent_order: listingCreated.id,
            original_order: listingCreated.id
          });

          const zipCodeExist = await this.pricingZipCodeRepository.getOne({ zip_code: listingCreated.zip_code });
          createOrderDTO.cleanupInventory();
          if (createOrderDTO.lockbox) {
            await this.orderUtils.assignLockboxes(listingCreated, createOrderDTO.lockbox.items, queryRunner, zipCodeExist.market_id);
          }
          if (createOrderDTO.sign) {
            await this.orderUtils.assignSigns(listingCreated, createOrderDTO.sign.items, queryRunner, zipCodeExist.market_id);
          }
          if (createOrderDTO.rider) {
            await this.orderUtils.assignRiders(listingCreated, createOrderDTO.rider.items, queryRunner, zipCodeExist.market_id)
          }
          if (createOrderDTO.rental_riders) {
            await this.orderUtils.assignRentalRiders(listingCreated, createOrderDTO.rental_riders.items, queryRunner, zipCodeExist.market_id);
          }
          inventoryData['signs'] = createOrderDTO.sign.items;
          inventoryData['riders'] = createOrderDTO.rider.items;
          inventoryData['lockboxes'] = createOrderDTO.lockbox.items;
          inventoryData['rental_riders'] = createOrderDTO.rental_riders.items;
          inventoryData['posts'] = createOrderDTO.post;
          inventoryData['call_to_pickup_signs'] = createOrderDTO.sign.call_to_client_to_inventory_pickup;
          inventoryData['call_to_pickup_riders'] = createOrderDTO.rider.call_to_client_to_inventory_pickup;

          if (pkg) {
            //add package selection and price to transaction items
            let newOrderItem = new OrderItem();

            newOrderItem.transaction_id = orderCreated.id;
            newOrderItem.listing_id = createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id;
            newOrderItem.package_id = pkg.id;
            newOrderItem.product_id = null;
            newOrderItem.price = 0;
            newOrderItem.description = pkg.name ?? "";

            await queryRunner.manager.save(OrderItem, newOrderItem);
            transactionItems.push(newOrderItem);
          }
          if (products) {
            for (const product of products) {
              const inPackage = product.packageId;
              removedFromPackage = unselectedPackageProductIds.some((item) => item.id === product.id);
              let orderModified = new OrderItem();
              orderModified.transaction_id = orderCreated.id;
              orderModified.listing_id = createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id;
              orderModified.package_id = null;
              orderModified.product_id = product.id;
              orderModified.price = product.price;
              orderModified.description = product.name ? product.name : "";
              if (removedFromPackage) {
                removedFromPackageProduct.push(product);
              }

              if (product.code === 'new_virtual_staging' && !removedFromPackage) {
                let VSproduct: OrderItemDTO | PackageOrderItemDto;

                if (inPackage) {
                  VSproduct = createOrderDTO.package_order_items.find((item) => item.code === product.code);
                } else {
                  VSproduct = createOrderDTO.additional_order_items.find((item) => item.code === product.code);
                }
                //add quantity to orderItem description
                orderModified.description += " (" + VSproduct.qty + " room/s)";
                //create instruction
                let rooms = VSproduct.meta.fields.map((obj) => {
                  return Object.keys(obj).map((key) => obj[key]).join(", ");
                })
                roomName = rooms;
                let message = "Virtual staging ordered with " + VSproduct.meta.images[0].value + " option. \n Rooms: " + rooms;
                product.code = "room_" + VSproduct.qty;

                await this.orderUtils.insertTransactionalInstruction(queryRunner, listingCreated.id, message, 3, null);
                await this.orderUtils.insertWorkFlowSteps({ code: 'new_virtual_staging' }, listingCreated, queryRunner);
              }

              if (product.code === 'new_virtual_twilight' && !removedFromPackage) {
                let VTproduct: PackageOrderItemDto | OrderItemDTO;

                if (inPackage) {
                  VTproduct = createOrderDTO.package_order_items.find((item) => item.code === product.code);
                } else {
                  VTproduct = createOrderDTO.additional_order_items.find((item) => item.code === product.code);
                }
                //add quantity to orderItem description
                orderModified.description += " (" + VTproduct.qty + " photo/s)";
                //create editor instruction
                let message = "Virtual Twilights ordered with " + VTproduct.meta.images[0].value + " option. \n Quantity: " + VTproduct.qty;
                await this.orderUtils.insertTransactionalInstruction(queryRunner, listingCreated.id, message, 3, null);
              }

               if (product.code === 'drone_photo_lot_lines' && !removedFromPackage) {
                let droneProduct: PackageOrderItemDto | OrderItemDTO;

                if (inPackage) {
                  droneProduct = createOrderDTO.package_order_items.find(
                    (item) => item.code === product.code
                  );
                } else {
                  droneProduct = createOrderDTO.additional_order_items.find(
                    (item) => item.code === product.code
                  );
                }

                // add quantity to orderItem description
                orderModified.description += " (" + droneProduct.qty + " lot line/s)";

                // create editor instruction
                let message =
                 "Drone Property Lot Lines Ordered. \n Quantity: " + droneProduct.qty;

                await this.orderUtils.insertTransactionalInstruction(
                  queryRunner,
                  listingCreated.id,
                  message,
                  3,
                  null
                );
              }

              await queryRunner.manager.save(OrderItem, orderModified);
              transactionItems.push(orderModified);

              const {
                post_ordered,
                marketing_wf_needed,
                mls_credential_check,
                enable_flyer,
              } = await this.orderUtils.handleAdditionalServiceLogic(product.code, listingCreated, removedFromPackage,inventoryData['posts'], queryRunner );

              if (!postInOrder && post_ordered) {
                postInOrder = post_ordered;
              }

              if (enable_flyer) await queryRunner.manager.update(Listing, { id: listingCreated.id }, { is_flyer_enabled: true });

              if (!needsMarketingWorkFlow && marketing_wf_needed) {
                needsMarketingWorkFlow = marketing_wf_needed;
              }

              if (product.code === 'new_mls_entry' && !removedFromPackage) {
                let MLSProduct: OrderItemDTO | PackageOrderItemDto;

                if (product.packageId) {
                  MLSProduct = createOrderDTO.package_order_items.find((item) => item.code === product.code);
                } else {
                  MLSProduct = createOrderDTO.additional_order_items.find((item) => item.code === product.code);
                }
                let mlsEntryOption = MLSProduct.meta?.fields[0]?.mls_entry_option;

                let mlsUpload = MLSProduct.meta?.fields[0]?.mls_upload;
                if (mlsUpload) {
                  await queryRunner.manager.save(ListingFile, {
                    listing_id: listingCreated.id,
                    filename: mlsUpload,
                    display_order: 1
                  });
                }

                //handle 'other agent' selection
                if (mlsEntryOption === 'other') {
                  const otherAgentUsername = MLSProduct.meta?.fields[0]?.mls_other_agent_username;
                  const otherAgentPassword = MLSProduct.meta?.fields[0]?.mls_other_agent_password;
                  //update listing
                  if (otherAgentUsername && otherAgentPassword) {
                    await queryRunner.manager.update(Listing, { id: listingCreated.id }, {
                      mls_other_agent_username: otherAgentUsername,
                      mls_other_agent_password: otherAgentPassword
                    })
                  }
                } else if (mls_credential_check) {
                  const newUsername = MLSProduct.meta?.fields[0]?.mls_username;
                  const newPassword = MLSProduct.meta?.fields[0]?.mls_password;

                  let originalUsername, originalPassword, updateCustomerId;

                  if (orderOnBehalfOf) {
                    originalUsername = orderOnBehalfAccount.mls_login;
                    originalPassword = orderOnBehalfAccount.mls_password;
                    updateCustomerId = orderOnBehalfAccount.id;
                  } else {
                    originalUsername = customer.mls_login;
                    originalPassword = customer.mls_password;
                    updateCustomerId = customer.id;
                  }

                  let logMessage = "Customer details updated: "
                  let changes = {};

                  if (newUsername != originalUsername) {
                    changes['mls_login'] = newUsername;
                    logMessage += "\n MLS login: " + originalUsername + " -> " + newUsername;
                  }

                  if (newPassword != originalPassword) {
                    changes['mls_password'] = newPassword;
                    logMessage += "\n MLS password: " + originalPassword + " -> " + newPassword;
                  }

                  if (Object.keys(changes).length > 0) {
                    await this.noteService.createCustomerLog(logMessage, updateCustomerId, queryRunner, null);
                    await queryRunner.manager.update(Customer, { id: updateCustomerId }, changes);
                  }
                }
              }


              if (!removedFromPackage) {
                //insert workflow steps
                await this.orderUtils.insertWorkFlowSteps(product, listingCreated, queryRunner);

                //insert listing need service
                await this.orderUtils.insertListingNeedService(product, listingCreated, queryRunner);

                //insert inventory services
                await this.orderUtils.insertInventoryServices(
                  product,
                  listingCreated,
                  customer,
                  queryRunner
                );

              }
            }
          }
        }

        if (createOrderDTO.distance_charge) {
          let newOrderItem = new OrderItem();

          newOrderItem.transaction_id = orderCreated.id;
          newOrderItem.listing_id = createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id;
          newOrderItem.package_id = null;
          newOrderItem.product_id = null;
          newOrderItem.price = createOrderDTO.distance_charge;
          newOrderItem.description = "Distance Fee";

          await queryRunner.manager.save(OrderItem, newOrderItem);
        }

        if (discount) {
          await queryRunner.manager.save(OrderItem, {
            transaction_id: orderCreated.id,
            listing_id: createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id,
            package_id: null,
            product_id: null,
            price: -discount.amount,
            description: "Discount Code: " + discount.code
          });
        }

        if(creditTotal > 0) {
          await queryRunner.manager.save(OrderItem, {
            transaction_id: orderCreated.id,
            listing_id: createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id,
            package_id: null,
            product_id: null,
            price: -creditTotal,
            description: "Affiliate Credits (" + createOrderDTO.credits_used + ")"
          });
        }

        if (createOrderDTO.inventoryInstructions) {
          for (const ii of createOrderDTO.inventoryInstructions) {
            await this.orderUtils.insertTransactionalInstruction(
              queryRunner,
              listingCreated.id,
              `${ii.invType} not shown: ${ii.description}`,
              2,
              null
            );

            const productList = await this.orderUtils.getProductList([productCodes.sign, productCodes.lockbox, productCodes.rider]);
            switch (ii.invType) {
              case 'sign': {
                const id = await this.listingsService.getProductIds(productList[0], productCodes.sign)
                await this.orderUtils.insertListingNeedService({ code: 'sign_install', id: id }, listingCreated, queryRunner);
                break;
              }
              case 'rider': {
                const id = await this.listingsService.getProductIds(productList[0], productCodes.rider)
                await this.orderUtils.insertListingNeedService({ code: 'rider_install', id: id }, listingCreated, queryRunner);
                break;
              }
              case 'lockbox': {
                const id = await this.listingsService.getProductIds(productList[0], productCodes.lockbox)
                await this.orderUtils.insertListingNeedService({ code: 'lockbox_install', id: id }, listingCreated, queryRunner);
                break;
              }
            }
          }
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let post_install_date: string;
        if (listingModified.post_install_date != PostInstallDate.SAME_DAY) {
          post_install_date = listingModified.post_install_date;
        } else {
          post_install_date = listingModified.access_date;
        }

        if (needsMarketingWorkFlow) {
          const marketingWFStepCode = 'links_awaiting_mls';
          await this.orderUtils.addListingWorkflowStep(marketingWFStepCode, listingModified.id, queryRunner);
        }

        if (postInOrder) {
          const groupInstructionPostDateArray = ["scheduler"];
          await Promise.all(
            groupInstructionPostDateArray.map(
              async (groupInstructionPostDate) => {

                const instructionType =
                  await this.groupInstructionTypesRepository.getOne({
                    name: groupInstructionPostDate,
                  });

                let postSelections = "";
                createOrderDTO.post.map((post, i, row) => {
                  let postProduct = products.find((item) => item.code === post.post_type);
                  postSelections += postProduct.name + " (Color: " + post.color + ", Qty: " + post.qty + ")";

                  if (i + 1 !== row.length) {
                    postSelections += "\n";
                  }
                })
                await this.orderUtils.insertTransactionalInstruction(
                  queryRunner,
                  listingCreated.id,
                  "Schedule post install for " + post_install_date + "\n" + postSelections,
                  instructionType.id,
                  null
                );
              }
            )
          );
        }

        if (orderOnBehalfOf) {
          let logMessage = "Order placed by " + customer.name + " (" + customer.id + ") for " + orderOnBehalfAccount.name + " (" + orderOnBehalfAccount.id + ")";
          await this.noteService.createTransactionalListingLog(queryRunner, logMessage, listingCreated.id);
        }

        //all products that are attached to the package
        const packageServices = products.filter((product) => {
          return product.packageId;
        });

        //rest of products not associated to a package
        const aLaCarteServices = products
          .filter((product) => {
            return !product.packageId && product.is_addon;
          })
          .map((product) => {
            if (removedFromPackageProduct.length > 0 && removedFromPackageProduct.some(item => item.id === product.id)) {
              product.price = -product.price;
            }
            return product;
          });

          needsScheduledData = await this.orderUtils.insertAppointmentData(
          listingCreated,
          createOrderDTO.inventoryInstructions,
          roomName,
          createOrderDTO.rider,
          createOrderDTO.rental_riders,
          createOrderDTO.square_foot,
          createOrderDTO.market_id,
          createOrderDTO?.key_transfer_service_note,
          queryRunner,
        );

        if (createOrderDTO.parent_listing_id) {
          await queryRunner.manager.update(Listing, { id: listingCreated.id }, {
            parent_order: createOrderDTO.parent_listing_id,
            order_class: 'child_order',
            original_order: createOrderDTO.parent_listing_id
          })
        }

        let [time1, time2] = AccessTimeUtil.parse(listingCreated.access_time);
        const dateRequested = listingCreated.access_date;

        let isRealCommunityChild: boolean;
        if (orderOnBehalfAccount) {
          isRealCommunityChild = orderOnBehalfAccount.brokerages.some((broker) => broker.name === 'Real Community') &&
            orderOnBehalfAccount.trans_coord !== 0;
        } else {
          isRealCommunityChild = customer.brokerages.some((broker) => broker.name === 'Real Community') &&
            customer.trans_coord !== 0;
        }

        const tripFee = createOrderDTO.additional_order_items.find((item) => item.code === 'new_trip_fee');
        let customerName = orderOnBehalfAccount
          ? orderOnBehalfAccount.first_name + " " + orderOnBehalfAccount.last_name
          : customer.first_name + " " + customer.last_name;
        let customerEmail = orderOnBehalfAccount ? orderOnBehalfAccount.email : customer.email;
        const unselectedPackagePosts = unselectedPackageProductIds.filter(item => item.is_addon !== 0 && postTypes.includes(item.code) && !products.some(prd=> prd.id === item.id));
        const unselectedPackageProducts = unselectedPackageProductIds.filter(item => item.is_addon !== 0 && !unselectedPackagePosts.some(prd=> prd.id === item.id));
        const emailData = {
          customerFirstName: customer.first_name,
          customerName,
          customerEmail,
          dateRequested,
          firstChoiceTime: time1,
          secondChoiceTime: time2,
          backupContactOption: listingCreated.access_time_date_more_important,
          packagePrice: pkgProductsTotal,
          packageServices,
          unselectedPackagePosts,
          unselectedPackageProducts,
          aLaCarteServices,
          discount: discountTotal,
          orderTotal: orderCreated.total,
          serviceTimeHours: serviceTimeTotal,
          originalTotal: discountTotal + orderCreated.total,
          serviceTimeMinutes: 0,
          discountCode:discount?.code || null,
          packageName: pkg?.name,
          excludePricing: isRealCommunityChild,
          tripFee: tripFee?.price || null,
          distanceCharge: createOrderDTO.distance_charge || null,
          listing: {
            address: listingCreated.address,
            unit_number: listingCreated.unit_number,
            id: listingCreated.id,
            special_instructions: listingCreated.access_special
          },
        };

        const sendOrderEmail = orderOnBehalfAccount?.email || customer.email;

        const [cpms] = await this.customerPaymentRepository.getAll({ customer_id: customer.id });

        if (listingCreated && listing.post_install_day === 'Different Day') {

          const listingHasInventoryItem = await queryRunner.manager.findAndCount(ListingHasInventoryItem, { where: { listing_id: listingCreated.id } });
          if (listingHasInventoryItem[1] > 0) {
            const inventory_item_ids = await this.orderUtils.getInvenotryIds();
            const newListing = await queryRunner.manager.save(Listing, {
              ...listingCreated,
              id: undefined,
              parent_order: createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id,
              order_class: 'child_order',
              original_order: createOrderDTO.parent_listing_id ? createOrderDTO.parent_listing_id : listingCreated.id,
              access_date: listing.post_install_date
            });
            const { appointmentCreated, scheduleData } = await this.orderUtils.createAppointmentForListing(newListing, listing.post_install_date, false, AppointmentScheduleStatuses.NEEDS_SCHEDULED, queryRunner);
            needsScheduledData.push(scheduleData);

            const findAppointmentId = await queryRunner.manager.findOne(Appointment, { where: { listing_id: listingCreated.id } });
            const criteria: any = {
              appointment_id: findAppointmentId.id,
              product_id: In(inventory_item_ids)
            };

            await queryRunner.manager.update(AppointmentService, criteria, { appointment_id: appointmentCreated.id })
            await queryRunner.manager.update(ListingHasInventoryItem, { listing_id: listingCreated.id }, { listing_id: newListing.id })
            //check if prev appt is empty
            const [prevApptServices, count] = await queryRunner.manager.findAndCount(AppointmentService, { where: { appointment_id: findAppointmentId.id } });
            if (count == 0) {
              await queryRunner.manager.update(Appointment, { id: findAppointmentId.id }, {
                cancelled_by_admin_id: 47913,
                cancelled_ts: Math.floor(Date.now() / 1000)
              })
            }
          }
        }

        let filteredUnselected = unselectedPackageProductIds.filter(item => item.is_addon !== 0);
        if (filteredUnselected.length > 0) {
          let logMessage = "Customer removed the following services from the package:";
          filteredUnselected.forEach((item) => {
            logMessage += "\n" + item.name
          });

          await this.orderUtils.insertTransactionalInstruction(
            queryRunner,
            listingCreated.id,
            logMessage,
            GroupInstructionTypes.SCHEDULER
          );
        }
        const service_time = await this.orderUtils.getAppointmentServiceTime(queryRunner, listingCreated.id)
        if (!customer.is_invoice_customer) {
          if (!payment_details) {
            console.error("No payment details and not invoice customer. Id: " + customer.id);
            throw new BadRequestException("Payment details are required for non-invoice customers.");
          }
          //todo update below to utilize transEM, POSSIBLY
          await this.processPayment(payment_details, customer, orderCreated, listingCreated.id, queryRunner);

        }
        await queryRunner.commitTransaction();

        await this.customerMetadataRepository.setMetadata(customer, 'last_order_date', new Date().toLocaleString());
        await this.customerRepository.handleAccountStatusAtCheckout(customer);

        try {
          await this.sendOrderConfirmationEmails(emailData, sendOrderEmail, listingCreated, customer, discount);
        } catch (emailError) {
          console.error("Failed to send email:", emailError.message);
          throw new InternalServerErrorException("Order created, but confirmation email failed to send.");
        }

        if (customer.referral_from == 'affiliate') {
          try {
            const invoiceDiacount = discount ? discount.has_invoice_discount ? Number(discount.invoice_discount_amount) : 0 : 0;
            const transaction = await this.affiliateService.addAffiliateOrderTransaction(customer.id, listingCreated.id, orderCreated.total, discountTotal, invoiceDiacount);
            this.noteService.createListingLog(transaction.description, listingCreated.id);
          } catch (error) {
            console.error("Failed to add affiliate order transaction:", error.message);
            await this.noteService.createListingLog('Failed to add affiliate order transaction. Error: ' + error.message, listingCreated.id);
          }
        }

        await this.pubsub.publish('nest-api', 'needs-scheduling', needsScheduledData);

        if (createOrderDTO.credits_used > 0) {
          try {
            const affiliateCredit = await this.affiliateService.useAffiliateCredits(customer.id, listingCreated.id, createOrderDTO.credits_used);
            this.noteService.createListingLog(affiliateCredit.description, listingCreated.id);
          } catch (error) {
            console.error("Failed to use affiliate credit:", error.message);
            await this.noteService.createListingLog('Failed to use affiliate credit. Error: ' + error.message, listingCreated.id);
          }
        }
        await this.emailService.sendInternalOrderEmail(listingCreated, customer, { ...orderCreated, transaction_items: transactionItems }, orderOnBehalfAccount, inventoryData);
        return {
          message: "Payment Approved",
          order: {
            ...orderCreated,
            serviceTime: service_time,
          },
          payment_methods: cpms,
        };
      } else {
        console.error("order creation failed.");
      }
    } catch (error) {
      console.error("Transaction failed:", error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async sendOrderConfirmationEmails(emailData: any, sendOrderEmail: string, listingCreated: Listing, customer: Customer, discount: DiscountCode) {
    try {
      await this.emailService.sendOrderSummary(
        sendOrderEmail,
        emailData,
      );
    } catch (error) {
      console.error(error);
      await this.noteService.createListingLog('Error sending order confirmation email. "' + sendOrderEmail + '"', listingCreated.id)
    }

    try {
      await this.orderUtils.sendMailsToContacts(customer, emailData, sendOrderEmail);
    } catch (error) {
      console.error(error);
      await this.noteService.createListingLog('Error sending order confirmation to contacts. Error: "' + error + '"', listingCreated.id)
    }

    try {
      if (discount && discount.title_company_id && discount.titleCompany.email) {
        emailData.excludePricing = false;
        await this.emailService.sendOrderSummary(
          discount.titleCompany.email,
          emailData,
        )
      }
    } catch (error) {
      console.error(error);
      await this.noteService.createListingLog('Error sending order confirmation email to title company: ' + discount.titleCompany.name, listingCreated.id)
    }
  }

  async processPayment(paymentDetails: CreateOrderDTO["payment_details"], customer: Customer, orderCreated: Order, listingId: number, queryRunner: QueryRunner) {
    let paymentResponse: any = null;
    let customerAuthProfile: CustomerAuthorizeProfile;
    let card_details: CreateOrderDTO["payment_details"]['card_details'];
    let payment_profile_id: number, billing_address: object;

    let paymentProfile: CustomerPaymentMethod;
    if (!customer.is_invoice_customer) {
      card_details = paymentDetails?.card_details;
      payment_profile_id = paymentDetails?.payment_profile_id;
      billing_address = paymentDetails?.billing_address;

      if (payment_profile_id) {
        console.error("Payment profile selected. Id: " + payment_profile_id);
        paymentProfile = await this.customerPaymentMethodsRepository.getOneById(payment_profile_id);

        //Get Auth Profile using selected payment method customer
        customerAuthProfile = await this.customerAuthorizeProfileRepository.getRLAuthProfile(paymentProfile.customer_id);
      } else {
        //Get Auth profile using current user id
        customerAuthProfile = await this.customerAuthorizeProfileRepository.getRLAuthProfile(customer.id);
      }

      if (customerAuthProfile) {
        customer.anet_customer_profile_id = customerAuthProfile.auth_profile_id;
      } else {
        console.error('No customer Auth Profile found. Id: ' + customer.id);
      }
    }

    if (card_details?.opp_data) {
      if (customerAuthProfile) {
        if (card_details.remember_payment) {
          paymentResponse =
            await this.customerPaymentService.createCustomerPaymentProfile(
              customer,
              card_details,
              billing_address,
              orderCreated,
              listingId
            );
        } else {
          paymentResponse =
            await this.customerPaymentService.createAnAcceptPaymentTransaction(
              customer,
              card_details,
              billing_address,
              orderCreated,
              listingId
            );
        }
      } else {
        paymentResponse =
          await this.customerPaymentService.createAnAcceptPaymentTransaction(
            customer,
            card_details,
            billing_address,
            orderCreated,
            listingId
          );

      }
    }

    if (payment_profile_id) {
      if (paymentProfile) {
        paymentResponse =
          await this.customerPaymentService.callPaymentFromCustomerProfile(
            customer.anet_customer_profile_id,
            paymentProfile.anet_payment_profile_id,
            orderCreated,
            customer,
            listingId
          );
      } else {
        throw new BadRequestException("Payment Profile Not Found: " + payment_profile_id);
      }
    }

    //handle declined
    if (paymentResponse === null || paymentResponse.code !== AuthorizeResponse.RequestApproved) {
      console.error('Failed transaction');
      console.error(paymentResponse?.message);
      throw new InternalServerErrorException(paymentResponse?.message);
    }

    const {
      response: {
        transactionResponse: {
          transId,
          accountNumber,
        },
      },
    } = paymentResponse;

    orderCreated.payment_transaction_id = transId;
    orderCreated.payment_method = "Authorize.NET Credit Card";

    if (paymentProfile) {
      if (paymentProfile.customer_id !== orderCreated.customer_id) orderCreated.customer_id = paymentProfile.customer_id;
      orderCreated.payment_description = paymentProfile.description;
    } else {
      orderCreated.payment_description = "Credit Card ending in " + accountNumber.substring(accountNumber.length - 4) + " (Exp. " + card_details.exp_month + "/" + card_details.exp_year + ")";
    }

    await queryRunner.manager.update(Order,
      orderCreated.id,
      orderCreated
    );
    // const orderUpdated = await queryRunner.manager.findOne(Order, { where: { id: orderCreated.id } });
    // return { paymentResponse, orderUpdated };
  }

  async downloadImage(imageUrls, res: any) {
    try {
      const zip = new JSZip();

      const fetchImageData = async (imageUrl, index: number) => {
        try {
          const imageData = await fetch(imageUrl?.url).then(res => res.buffer());
          // @ts-ignore
           zip.file(imageUrl?.originalName, imageData, { binary: true });

        } catch (error) {
          console.error(`Error fetching image ${index + 1}:`, error);
        }
      };

      await Promise.all(imageUrls.map((imageUrl, index) => fetchImageData(imageUrl, index)));

      const content = await zip.generateAsync({ type: 'nodebuffer' });

      res.send(content);


    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
  async getTransactionById(id: number): Promise<any> {
    try {
      const data = await this.ordersRepository.getByListingId(id);
      return data;
    }
    catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error.message);

    }
  }


  async getFullyBookedDates() {
    const data = await this.bookedDateRepo.getAll({ 'is_deleted': 0 });
    return data[0];
  }

  async updateListingFlyer(flyerId, body) {
    try {
      return await this.listingFlyerRepo.update(flyerId, body);
    } catch (error) {
      throw new HttpException(error, HttpStatus.BAD_REQUEST);
    }
  }

  async getAllAppointments(
    pagination: IPagination,
    userId: number,
    status: string,
    searchTerm?: string,
  ): Promise<PaginatedDataDTO<Listing>>
  {
    type ListingWithChildAppointments = Listing & {
      childListings?: Listing[];
    };
    let customerIds = [];
    let childAccounts = await this.customerRepository.getChildAccountsForCustomer(userId);
    if (childAccounts) {
      childAccounts.forEach((child) => {
        customerIds.push(child.id);
      })
    }
    customerIds.push(userId);
    const statuses = status?.split(',') ?? ['*'];
    const parentQB = await this.listingRepository.buildParentListingQuery(customerIds, statuses);
    if (searchTerm) {
      await this.listingRepository.applySearchFilter(parentQB, searchTerm);
    }
    parentQB.orderBy('l.created_ts', 'DESC');
    const parents = await parentQB
      .skip(pagination.skip)
      .take(pagination.limit)
      .getMany() as ListingWithChildAppointments[];

    const total = await parentQB
      .clone()
      .select('COUNT(DISTINCT l.id)', 'cnt')
      .getRawOne()
      .then(r => Number(r.cnt));

    const parentIds = parents.map(p => p.id);
    const children = await this.listingRepository.fetchChildListings(parentIds);
    const childMap = new Map<number, any[]>();
    children.forEach(child => {
      if (!childMap.has(child.original_order)) {
        childMap.set(child.original_order, []);
      }
      childMap.get(child.original_order)!.push(child);
    });
    parents.forEach(parent => {
      parent.childListings = childMap.get(parent.id) ?? [];
    });
    const mergedResults = await Promise.all(
    parents.map(async listing => {
      const { childListings, appointments, ...rest } = listing;

      const mergedAppointments = [
        ...(Array.isArray(appointments)
          ? appointments
          : [appointments].filter(Boolean)),
        ...(childListings?.flatMap(child =>
          Array.isArray(child.appointments)
            ? child.appointments
            : [child.appointments].filter(Boolean)
        ) ?? [])
      ];
      const can_close = this.canCloseListing(listing, mergedAppointments);
      const aptsWithStatus = await Promise.all(
        mergedAppointments.map(async apt => {
          const enrichedAppointment = await this.enrichAppointmentServices(apt);
          return {
            ...enrichedAppointment,
            status: apt.getLatestStatus()
           };
        })
      );

      return {
        ...rest,
        can_close,
        appointments: aptsWithStatus
      };
    })
   );

    pagination.totalPages = Math.floor(total / pagination.limit);
    pagination.totalCount = total;

    return {
      list: mergedResults,
      _meta: pagination,
    };
  }

  private async enrichAppointmentServices (apt){
    if (!Array.isArray(apt.appointment_services)) return apt;
    const enrichedServices = apt.appointment_services.map((service:AppointmentService) => {
      const { appointmentServiceStatuses,...restService} = service;
      return {
        ...restService,
        appt_service_status: service.getStatus ? service.getStatus() : null
      };
    });

    return {
      ...apt,
      appointment_services: enrichedServices
    };
  };

  /**
   * Mirrors checkInstalledItem logic without additional DB queries.
   * Finds inventory items currently at the listing tree (end_ts === null across
   * parent + child listings) and returns true if no items are installed, or if
   * at least one installed item already has a Removal appointment service.
   */
  private canCloseListing(listing: Listing & { childListings?: Listing[] }, appointments: Appointment[]): boolean {
    const allAssignments = [
      ...(listing.listing_has_inventory_item ?? []),
      ...(listing.childListings?.flatMap(c => c.listing_has_inventory_item ?? []) ?? []),
    ];

    const activeItemIds = allAssignments
      .filter(i => i.end_ts === null)
      .map(i => i.inventory_item_id);

    if (activeItemIds.length === 0) return true;

    return appointments.some(apt =>
      apt.appointment_services?.some(ser =>
        activeItemIds.includes(ser.inventory_item_id) &&
        ser.product?.product_type?.name === 'Removal'
      )
    );
  }
}

