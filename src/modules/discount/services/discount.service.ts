import {
    Injectable,
    Inject,
    BadRequestException,
    NotFoundException
} from '@nestjs/common';
import { CreateDiscountCodeDTO } from '../dto/createDiscountCode.dto';
import { UpdateDiscountCodeDTO } from '../dto/updateDiscountCode.dto';
import { DiscountCodesRepository } from '../repositories/discount-code.repository';
import { DiscountCode } from '../entities/discount-code.entity';
import {
    ProductVariantHasDiscountsRepository
} from 'src/modules/product/repositories/product-variant-has-discount.repository';
import {
    PackageHasProductVariantDiscountsRepository
} from 'src/modules/package/repositories/package-has-product-variant-discount.repository';
import { ProductVariantHasDiscount } from 'src/modules/product/entities/product-variant-has-discount.entity';
import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import { BrokeragesRepository } from 'src/modules/user/repositories/brokerage.repository';
import { IPagination } from 'src/core/pagination';
import { PaginatedDataDTO } from 'src/core/pagination/dtos/paginated-data.dto';
import { In, Like } from 'typeorm';
import {
    PackageHasProductVariantDiscount
} from 'src/modules/package/entities/package_has_product_varient_discount.entity';
import { ListingsRepository } from 'src/modules/listing/repositories/listing.repository';
import { OrdersRepository } from 'src/modules/order/repositories/order.repository';
import { PricingZipCodesRepository } from 'src/modules/product/repositories/pricing-zip-code.repository';
import moment from "moment";

@Injectable()
export class DiscountService {

    constructor(
        @Inject(DiscountCodesRepository.name)
        private readonly discountCodesRepository: DiscountCodesRepository,
        @Inject(ProductVariantHasDiscountsRepository.name)
        private readonly productVariantHasDiscountsRepository: ProductVariantHasDiscountsRepository,
        @Inject(PackageHasProductVariantDiscountsRepository.name)
        private readonly packageHasProductVariantDiscountsRepository: PackageHasProductVariantDiscountsRepository,
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(BrokeragesRepository.name)
        private readonly brokerageRepository: BrokeragesRepository,
        @Inject(ListingsRepository.name)
        private readonly listingsRepository: ListingsRepository,
        @Inject(OrdersRepository.name)
        private readonly ordersRepository: OrdersRepository,
        @Inject(PricingZipCodesRepository.name)
        private readonly pricingZipCodeRepository: PricingZipCodesRepository,
    ) { }

    async getDiscountCodeList(userId: any, pagination: IPagination, code: string, filterDate: { startDate?: number, endDate?: number }): Promise<any> {
        try {
            const filters: any = { is_deleted: 0 };
            const startDate = filterDate?.startDate;
            const endDate = filterDate?.endDate;
            if (code) {
                filters.code = Like(`%${code}%`);
            }
            const selectArray = [
                "product_variant_discount",
                "product_variant_discount.product_variant_price",
                "product_variant_discount.product_variant_price.product",
                "package_product_variant_discount",
                "package_product_variant_discount.package_product_variant_price",
                "package_product_variant_discount.package_product_variant_price.packages",
                "brokerage",
                "customer",
                "titleCompany"
            ];

            const result = await this.discountCodesRepository.getAll(filters, null, selectArray, null, pagination);
        
            const quantity = await this.listingsRepository.getDiscountCodeCount(startDate, endDate, code);
            const transformedData = quantity.reduce((acc, item) => {
                const { coupon_code, count } = item;
                acc[coupon_code.toUpperCase()] = count;
                return acc;
            }, {});

            if (result) {
                const discountCodeList: DiscountCode[] = result[0];
                pagination.totalPages = Math.floor(result[1] / pagination.limit);
                pagination.totalCount = result[1];
                return {
                    list: discountCodeList,
                    qty: transformedData,
                    _meta: pagination,
                };
            }
        } catch (error) {
            throw error;
        }
    }
    async getListing(ids:number[] , pagination?: IPagination,search?: string,filterDate?: { startDate?: number, endDate?: number }){
        try {
            const startDate = filterDate?.startDate;
            const endDate = filterDate?.endDate;
            let listingList;

            const listing=[];
            const result = await this.discountCodesRepository.getAll({id:In(ids)});
            
            const codes = result[0]?.map(item => item?.code);
               if (result[1]>0){
                 listingList = await this.listingsRepository.getListingList(startDate, endDate, codes,search);
               }
           
           
            if (listingList.length > 0) {
                const listingPromises = listingList.map(async (data) => {
                  const {listing_id, listing_address, listing_billing_status, listing_coupon_code,order_total,customer_name,order_date } = data;
                
                  return {
                    id:listing_id,
                    address: listing_address,
                    billing_status: listing_billing_status,
                    coupon_code: listing_coupon_code.toUpperCase(),
                    order_total: order_total,
                    customer_name:customer_name,
                    order_date:order_date,
                  };
                });
              
                const listings = await Promise.all(listingPromises);
                listing.push(...listings);
              }
              pagination.totalPages = Math.floor(listingList.length / pagination.limit);
              pagination.totalCount =listingList.length ;
             
              return {
                listing: listing,
                _meta: pagination,
            };
         
        } catch (error) {
            throw error;
        }
    }

    async createDiscountCode(createDiscountCode: CreateDiscountCodeDTO, userId: any) {

        try {
            if (createDiscountCode.code) {
                const discountCode = await this.discountCodesRepository.getOne({ code: createDiscountCode.code });
                if (discountCode) {
                    throw new NotFoundException('Code Already Used');
                }
            }

            let discountCreate = new DiscountCode();
            discountCreate.admin_id = userId;
            discountCreate.amount = createDiscountCode.amount;
            discountCreate.code = createDiscountCode.code;

            var expireTimeModified = new Date(createDiscountCode.expire_time);
            expireTimeModified.setHours(0, 0, 0, 0);
            discountCreate.expire_ts = !createDiscountCode.expire_time ? null : new Date(expireTimeModified).getTime() / 1000;
            discountCreate.recurrent = createDiscountCode.recurrent;
            discountCreate.is_common = createDiscountCode.is_common;
            discountCreate.market_id = createDiscountCode.market_id;
            discountCreate.status = '1';
            discountCreate.is_deleted = 0;
            discountCreate.created_ts = new Date().getTime() / 1000;
            discountCreate.has_invoice_discount = createDiscountCode.has_invoice_discount;
            discountCreate.invoice_discount_amount = createDiscountCode.invoice_discount_amount ? createDiscountCode.invoice_discount_amount : 0;

            if (createDiscountCode.customer_id) {
                const customer = await this.customerRepository.getOne({ id: createDiscountCode.customer_id });
                if (customer) {
                    discountCreate.customer_id = createDiscountCode.customer_id;
                } else {
                    throw new NotFoundException('Customer not found');
                }
            }

            if (createDiscountCode.brokerage_id) {
                const brokerage = await this.brokerageRepository.getOne({ id: createDiscountCode.brokerage_id });
                if (brokerage) {
                    discountCreate.brokerage_id = createDiscountCode.brokerage_id;
                } else {
                    throw new NotFoundException('Brokerage not found');
                }
            }

            if (createDiscountCode.title_company_id)
                discountCreate.title_company_id = createDiscountCode.title_company_id;

            const discountCodeCreated = await this.discountCodesRepository.create(discountCreate);

            if (createDiscountCode.products && createDiscountCode.products.length > 0) {

                const discountProduct = createDiscountCode.products;

                discountProduct.map(async product => {
                    let discountProductVariant = new ProductVariantHasDiscount();
                    discountProductVariant.price = product.discount_price;
                    discountProductVariant.product_variant_id = product.product_variant_id;
                    discountProductVariant.visibility = product.visibility;
                    discountProductVariant.discount_id = discountCodeCreated.id;
                    await this.productVariantHasDiscountsRepository.create(discountProductVariant);
                });
            }

            if (createDiscountCode.packageProduct && createDiscountCode.packageProduct.length > 0) {

                const discountPackageProduct = createDiscountCode.packageProduct;

                discountPackageProduct.map(async packageProduct => {
                    let discountPackageProductVariant = new PackageHasProductVariantDiscount();
                    discountPackageProductVariant.price = packageProduct.discount_price;
                    discountPackageProductVariant.package_product_variant_id = packageProduct.package_product_id;
                    discountPackageProductVariant.discount_id = discountCodeCreated.id;
                    await this.packageHasProductVariantDiscountsRepository.create(discountPackageProductVariant);
                });
            }

        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async updateDiscountCode(updateDiscountCode: UpdateDiscountCodeDTO, userId: any, discount_id: number) {

        try {
            let discountCodeExists = await this.discountCodesRepository.getOne({ id: discount_id });
            if (updateDiscountCode.code && discountCodeExists.code != updateDiscountCode.code) {
                const discountCode = await this.discountCodesRepository.getOne({ code: updateDiscountCode.code });
                if (discountCode) {
                    throw new NotFoundException('Code Already Used');
                }
            }
            if (discountCodeExists) {
                if (updateDiscountCode.customer_id) {
                    discountCodeExists.brokerage_id = null;
                    discountCodeExists.title_company_id = null;
                    const customer = await this.customerRepository.getOne({ id: updateDiscountCode.customer_id });
                    if (customer) {
                        discountCodeExists.customer_id = updateDiscountCode.customer_id;

                    } else {
                        throw new NotFoundException('Customer not found');
                    }
                } else if (updateDiscountCode.brokerage_id) {
                    discountCodeExists.customer_id = null;
                    discountCodeExists.title_company_id = null;
                    const brokerage = await this.brokerageRepository.getOne({ id: updateDiscountCode.brokerage_id });
                    if (brokerage) {
                        discountCodeExists.brokerage_id = updateDiscountCode.brokerage_id;
                    } else {
                        throw new NotFoundException('Brokerage not found');
                    }
                } else if (updateDiscountCode.title_company_id) {
                    discountCodeExists.brokerage_id = null;
                    discountCodeExists.title_company_id = null;

                    discountCodeExists.title_company_id = updateDiscountCode.title_company_id;
                }

                if (updateDiscountCode.amount)
                    discountCodeExists.amount = updateDiscountCode.amount;

                if (updateDiscountCode.is_common != null)
                    discountCodeExists.is_common = updateDiscountCode.is_common;

                if (updateDiscountCode.code)
                    discountCodeExists.code = updateDiscountCode.code;

                if (updateDiscountCode.recurrent || updateDiscountCode.recurrent == 0)
                    discountCodeExists.recurrent = updateDiscountCode.recurrent;

                if (updateDiscountCode.expire_time)
                    discountCodeExists.expire_ts = new Date(updateDiscountCode.expire_time).getTime() / 1000;

                if (updateDiscountCode.market_id)
                    discountCodeExists.market_id = updateDiscountCode.market_id;

                if (updateDiscountCode.has_invoice_discount || updateDiscountCode.has_invoice_discount == 0)
                    discountCodeExists.has_invoice_discount = updateDiscountCode.has_invoice_discount;

                if (updateDiscountCode.invoice_discount_amount || updateDiscountCode.invoice_discount_amount == 0)
                    discountCodeExists.invoice_discount_amount = updateDiscountCode.invoice_discount_amount ? updateDiscountCode.invoice_discount_amount : 0;
                
                if (updateDiscountCode.products && updateDiscountCode.products.length > 0) {

                    const discountProduct = updateDiscountCode.products;

                    await Promise.all(discountProduct.map(async product => {
                        let discountProductVariant = await this.productVariantHasDiscountsRepository.getOne({
                            product_variant_id: product.product_variant_id,
                            discount_id: discountCodeExists.id
                        });

                        if (discountProductVariant && discountProductVariant.id) {
                            if (product.discount_price)
                                discountProductVariant.price = product.discount_price;

                            if (product.visibility)
                                discountProductVariant.visibility = product.visibility;
                        } else {
                            discountProductVariant = new ProductVariantHasDiscount();
                            discountProductVariant.price = product.discount_price;
                            discountProductVariant.product_variant_id = product.product_variant_id;
                            discountProductVariant.visibility = product.visibility;
                            discountProductVariant.discount_id = discountCodeExists.id;
                        }

                        await this.productVariantHasDiscountsRepository.create(discountProductVariant);
                    }));
                }

                if (updateDiscountCode.packageProduct && updateDiscountCode.packageProduct.length > 0) {
                    const discountPackageProduct = updateDiscountCode.packageProduct;

                    await Promise.all(discountPackageProduct.map(async packageProduct => {

                        let discountPackageProductVariant = await this.packageHasProductVariantDiscountsRepository.getOne({
                            package_product_variant_id: packageProduct.package_product_id,
                            discount_id: discountCodeExists.id
                        });
                        if (discountPackageProductVariant && discountPackageProductVariant.id) {
                            if (packageProduct.discount_price !== null) {
                              discountPackageProductVariant.price = packageProduct.discount_price;
                            }
                        } else {
                            discountPackageProductVariant = new PackageHasProductVariantDiscount();
                            discountPackageProductVariant.price = packageProduct.discount_price;
                            discountPackageProductVariant.package_product_variant_id = packageProduct.package_product_id;
                            discountPackageProductVariant.discount_id = discountCodeExists.id;
                        }

                        await this.packageHasProductVariantDiscountsRepository.create(discountPackageProductVariant);
                    }));
                }


                const discountCode = await this.discountCodesRepository.create(discountCodeExists);

            } else {
                throw new NotFoundException("Sorry, Discount Code not found");
            }

        } catch (error) {
            throw error;
        }

    }

    async deleteDiscountCode(discount_id: number) {

        try {
            let discountCodeExists = await this.discountCodesRepository.getOne({ id: discount_id });
            if (discountCodeExists) {
                discountCodeExists.is_deleted = 1;

                const discountCode = await this.discountCodesRepository.update(discount_id, discountCodeExists);
            } else {
                throw new NotFoundException("Sorry, Discount Code not found");
            }
        } catch (error) {
            throw error;
        }
    }

    async validateDiscountCode(discount_code: string, zipcode: string, userId: any) {
        console.log('in validateDiscountCode');
        console.log(discount_code);
        // console.log(zipcode);
        // console.log(userId);
        const discountCode = await this.discountCodesRepository.getOne({ code: discount_code }, null, ["customer", "brokerage"]);
        console.log(discountCode);
        try {
            if (discountCode && discountCode.status && !discountCode.is_deleted) {
                if (zipcode) {
                    const zipCodeExist = await this.pricingZipCodeRepository.getOne({ zip_code: zipcode }, null, ["markets"]);
                    if (zipCodeExist) {
                        if (zipCodeExist.market_id != discountCode.market_id) {
                            throw new BadRequestException("Discount Code Not Found.");
                        }
                    } else {
                        throw new BadRequestException("We do not service that zip code. Please reach out to our office with any questions");
                    }
                } else {
                    throw new BadRequestException("We do not service that zip code. Please reach out to our office with any questions");
                }

                if (discountCode.status == '0') {
                    throw new BadRequestException("Discount Code Not Found.");
                }

                if (discountCode.expire_ts) {
                    var expireDate = new Date(discountCode.expire_ts * 1000);

                    if (!moment().isSameOrBefore(expireDate, 'day')) {
                        throw new BadRequestException("Discount Code Expired");
                    }
                }

                const userRequest = await this.customerRepository.getOne({ id: userId }, null, ["packages", "brokerages", "markets"]);

                let brokerageSelect = null;

                if (userRequest.brokerages && userRequest.brokerages.length > 0 && discountCode.brokerage_id) {

                    brokerageSelect = userRequest.brokerages.filter((brokerage: any) => {
                        return brokerage.id === discountCode.brokerage_id;
                    })[0]?.id;
                }

                if ((discountCode.customer_id && discountCode.customer_id != userId) || discountCode.brokerage_id && !brokerageSelect) {
                    throw new BadRequestException("Discount Code Not Found.");
                }

                //select discount market match with request user market
                if (!discountCode.brokerage_id && !discountCode.customer_id && !discountCode.title_company_id && discountCode.market_id) {
                    let marketSelectedSelect = null;
                    if (userRequest.markets && userRequest.markets.length > 0) {
                        marketSelectedSelect = userRequest.markets.filter((market: any) => {
                            return market.id === discountCode.market_id;
                        })[0]?.id;
                    }

                    if (!marketSelectedSelect) {
                        throw new BadRequestException("Discount Code Not Found.");
                    }
                }

                if (!discountCode.recurrent) {
                    const discountUsed = await this.ordersRepository.getOne({
                        customer_id: userId,
                        discount_id: discountCode.id
                    });
                    if (discountUsed) {
                        throw new BadRequestException("Discount Code has been used");
                    }
                }

                return discountCode;
            } else {
                throw new BadRequestException("Discount Code Not Found.");
            }

        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getDiscountCodeByID(discount_id: any) {
        try {

            const selectArray = [
                "product_variant_discount",
                "product_variant_discount.product_variant_price",
                "product_variant_discount.product_variant_price.market",
                "product_variant_discount.product_variant_price.squarefoot",
                "product_variant_discount.product_variant_price.product",
                "package_product_variant_discount",
                "package_product_variant_discount.package_product_variant_price",
                "package_product_variant_discount.package_product_variant_price.packages",
                "package_product_variant_discount.package_product_variant_price.packages.package_type",
                "package_product_variant_discount.package_product_variant_price.product_variant_price",
                "package_product_variant_discount.package_product_variant_price.product_variant_price.market",
                "package_product_variant_discount.package_product_variant_price.product_variant_price.squarefoot",
                "package_product_variant_discount.package_product_variant_price.product_variant_price.product",
                "brokerage",
                "customer",
                "titleCompany"
            ];

            const discountCode = await this.discountCodesRepository.getOne({ id: discount_id }, null, selectArray);
            if (discountCode) {
                return discountCode;
            } else {
                throw new BadRequestException("Discount code not found");
            }

        } catch (error) {
            throw error;
        }
    }

    //get discout code related
    async getDiscountcodePackageServiceByPackageId(package_id: number, discountId: number, market: number, squarefoot: number, search: string, pagination: IPagination) {
        try {

            const packageDiscountcodeList = await this.packageHasProductVariantDiscountsRepository.getPackageProductVarientDiscountList(package_id, discountId, market, squarefoot, search, pagination);
            pagination.totalPages = Math.floor(packageDiscountcodeList.total / pagination.limit);
            pagination.totalCount = packageDiscountcodeList.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            if (packageDiscountcodeList) {
                return {
                    list: packageDiscountcodeList.data,
                    _meta: pagination,
                };
            } else {
                throw new BadRequestException("Discount code not found");
            }

        } catch (error) {
            throw error;
        }
    }

    async getDiscountcodeServicesByDiscountId(discountId: number, market: number, squarefoot: number, search: string, pagination: IPagination) {
        try {
            const productDiscountcodeList = await this.productVariantHasDiscountsRepository.getProductVarientDiscountList(discountId, market, squarefoot, search, pagination);
            pagination.totalPages = Math.floor(productDiscountcodeList.total / pagination.limit);
            pagination.totalCount = productDiscountcodeList.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            if (productDiscountcodeList) {
                return {
                    list: productDiscountcodeList.data,
                    _meta: pagination,
                };
            } else {
                throw new BadRequestException("Discount code not found");
            }

        } catch (error) {
            throw error;
        }
    }
}
