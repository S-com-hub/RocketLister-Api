import {
    Injectable,
    Inject,
    BadRequestException,
    NotFoundException
} from '@nestjs/common';
import { IPagination } from 'src/core/pagination';
import { PaginatedDataDTO } from 'src/core/pagination/dtos/paginated-data.dto';
import { BrokeragesRepository } from 'src/modules/user/repositories/brokerage.repository';
import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import { InsertZipCodePrice } from '../dto/insertZipcodePrice.dto';
import { UpdateZipCodePrice } from '../dto/updateZipCodePrice.dto';
import { CustomerHasPricingZipCode } from '../entities/pricing-zip-code-has-customer.entity';
import { PricingZipCode } from '../entities/pricing-zip-code.entity';
import { BrokerageHasPricingZipCode } from '../entities/pricing-zipcode-has-brokerage.entity';
import { MarketsRepository } from '../repositories/market.repository';
import { BrokerageHasPricingZipCodesRepository } from '../repositories/pricing-zip-code-brokerage.repository';
import { CustomerHasPricingZipCodesRepository } from '../repositories/pricing-zip-code-has-customer.repository';
import { PricingZipCodesRepository } from '../repositories/pricing-zip-code.repository';
import { ProductService } from './product.service';

@Injectable()
export class ZipCodeService {

    constructor(
        @Inject(MarketsRepository.name)
        private readonly marketRepository: MarketsRepository,
        @Inject(PricingZipCodesRepository.name)
        private readonly pricingZipCodeRepository: PricingZipCodesRepository,
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(BrokeragesRepository.name)
        private readonly brokerageRepository: BrokeragesRepository,
        @Inject(BrokerageHasPricingZipCodesRepository.name)
        private readonly brokerageHasPricingZipCodesRepository: BrokerageHasPricingZipCodesRepository,
        @Inject(CustomerHasPricingZipCodesRepository.name)
        private readonly customerHasPricingZipCodesRepository: CustomerHasPricingZipCodesRepository,
        @Inject(ProductService)
        private readonly productService:ProductService,
    ) {
    }

    async getZipCodePrice(zip_code: string, userId: number,address?:string,state?:string,city?:string): Promise<PricingZipCode> {
        try {
            const zipCodeExist = await this.pricingZipCodeRepository.getOne({ zip_code }, null, ["markets"]);
            let zipCodeSelected = null;

            if (zipCodeExist) {
                if (userId) {
                    const customerExist = await this.customerRepository.getOne({ id: userId }, null, ["pricing_zip_code", "brokerages"]);

                    if (customerExist && customerExist.pricing_zip_code && customerExist.pricing_zip_code.length > 0) {
                        zipCodeSelected = await this.pricingZipCodeRepository.getZipCodeByAssigne(zipCodeExist.id, userId, null);

                    } else if (customerExist && customerExist.brokerages.length > 0) {

                        const brokerageSelect = customerExist.brokerages.filter(async (brokerage: any) => {
                            const brokerageSelectMarket = await this.brokerageRepository.getOne({ id: brokerage.id });
                            return brokerageSelectMarket.market_id === zipCodeExist.market_id;
                        })[0].id;

                        const brokerageExist = await this.brokerageRepository.getOne({ id: brokerageSelect }, null, ["pricing_zip_code"]);

                        if (brokerageExist && brokerageExist.pricing_zip_code && brokerageExist.pricing_zip_code.length > 0) {

                            zipCodeSelected = await this.pricingZipCodeRepository.getZipCodeByAssigne(zipCodeExist.id, null, brokerageExist.id);
                        }
                    }

                    if (!zipCodeSelected) {
                        zipCodeSelected = zipCodeExist;
                    }
                }
                if(address){
                    const distanceFee = await this.productService.calculateDistanceFee(address, state, city, zip_code)
                    zipCodeSelected.price_modifier = distanceFee;
                    zipCodeExist.price_modifier = distanceFee;
                }
                return zipCodeSelected ? zipCodeSelected : zipCodeExist;
            } else {
                throw new NotFoundException("We do not service that zip code. Please reach out to our office with any questions");
            }
        } catch (error) {
            
            throw error;
        }
    }

    async insertZipCodePrice(insertZipCodePrice: InsertZipCodePrice, brokerageId: number, customerId: number) {
        try {
            if (insertZipCodePrice.zip_codes && insertZipCodePrice.zip_codes.length > 0) {

                if (brokerageId) {
                    const brokerageExist = await this.brokerageRepository.getOne({ id: brokerageId });
                    if (!brokerageExist) {
                        throw new BadRequestException("Brokerage not found");
                    }
                }

                if (customerId) {
                    const customerExist = await this.customerRepository.getOne({ id: customerId });
                    if (!customerExist) {
                        throw new BadRequestException("Customer not found");
                    }
                }

                Promise.all(insertZipCodePrice.zip_codes.map(async zipcode => {
                    if (zipcode.market) {
                        const marketExist = await this.marketRepository.getOne({ name: zipcode.market });

                        let zipCode = await this.pricingZipCodeRepository.getOne({ zip_code: zipcode.zipcode });
                        if (marketExist) {
                            if (!zipCode) {

                                zipCode = new PricingZipCode();
                                zipCode.market_id = marketExist.id;
                                zipCode.zip_code = zipcode.zipcode;
                                zipCode.price_modifier = zipcode.price;
                                zipCode.is_invalid = 0;
                                zipCode.notes = zipcode.note ? zipcode.note : "";
                            }

                            zipCode = await this.pricingZipCodeRepository.create(zipCode);

                            if (brokerageId) {
                                let brokerageHasPricingZipCode = await this.brokerageHasPricingZipCodesRepository.getOne({
                                    brokerage_id: brokerageId,
                                    pricing_zipcode_id: zipCode.id
                                });
                                if (brokerageHasPricingZipCode) {
                                    brokerageHasPricingZipCode.price = zipcode.price;
                                } else {
                                    brokerageHasPricingZipCode = new BrokerageHasPricingZipCode();
                                    brokerageHasPricingZipCode.brokerage_id = brokerageId;
                                    brokerageHasPricingZipCode.price = zipcode.price;
                                    brokerageHasPricingZipCode.pricing_zipcode_id = zipCode.id;
                                }

                                await this.brokerageHasPricingZipCodesRepository.create(brokerageHasPricingZipCode);

                            }

                            if (customerId) {
                                let customerHasPricingZipCode = await this.customerHasPricingZipCodesRepository.getOne({
                                    customer_id: customerId,
                                    pricing_zipcode_id: zipCode.id
                                });
                                if (customerHasPricingZipCode) {
                                    customerHasPricingZipCode.price = zipcode.price;
                                } else {
                                    customerHasPricingZipCode = new CustomerHasPricingZipCode();
                                    customerHasPricingZipCode.customer_id = customerId;
                                    customerHasPricingZipCode.price = zipcode.price;
                                    customerHasPricingZipCode.pricing_zipcode_id = zipCode.id;
                                }

                                await this.customerHasPricingZipCodesRepository.create(customerHasPricingZipCode);

                            }

                        }
                    }
                }));
            }
        } catch (error) {
            throw error;
        }
    }

    async updateZipcodePrice(updateZipCodePrice: UpdateZipCodePrice, zip_code_id: number) {
        try {
            if (updateZipCodePrice) {

                
                const zipCodeExist = await this.pricingZipCodeRepository.getOne({ id: zip_code_id });

                if (updateZipCodePrice.brokerageId) {
                    const brokerageExist = await this.brokerageRepository.getOne({ id: updateZipCodePrice.brokerageId });
                    if (!brokerageExist) {
                        throw new BadRequestException("Brokerage not found");
                    }
                }

                if (updateZipCodePrice.customerId) {
                    const customerExist = await this.customerRepository.getOne({ id: updateZipCodePrice.customerId });
                    if (!customerExist) {
                        throw new BadRequestException("Customer not found");
                    }
                }

                if (updateZipCodePrice.customerId) {
                    let customerHasPricingZipCode = await this.customerHasPricingZipCodesRepository.getOne({
                        customer_id: updateZipCodePrice.customerId,
                        pricing_zipcode_id: zipCodeExist.id
                    });
                    if (customerHasPricingZipCode) {
                        customerHasPricingZipCode.price = updateZipCodePrice.price;
                    } else {
                        customerHasPricingZipCode = new CustomerHasPricingZipCode();
                        customerHasPricingZipCode.customer_id = updateZipCodePrice.customerId;
                        customerHasPricingZipCode.price = updateZipCodePrice.price;
                        customerHasPricingZipCode.pricing_zipcode_id = zipCodeExist.id;
                    }

                    await this.customerHasPricingZipCodesRepository.create(customerHasPricingZipCode);

                } else if (updateZipCodePrice.brokerageId) {
                    let brokerageHasPricingZipCode = await this.brokerageHasPricingZipCodesRepository.getOne({
                        brokerage_id: updateZipCodePrice.brokerageId,
                        pricing_zipcode_id: zipCodeExist.id
                    });
                    if (brokerageHasPricingZipCode) {
                        brokerageHasPricingZipCode.price = updateZipCodePrice.price;
                    } else {
                        brokerageHasPricingZipCode = new BrokerageHasPricingZipCode();
                        brokerageHasPricingZipCode.brokerage_id = updateZipCodePrice.brokerageId;
                        brokerageHasPricingZipCode.price = updateZipCodePrice.price;
                        brokerageHasPricingZipCode.pricing_zipcode_id = zipCodeExist.id;
                    }

                    await this.brokerageHasPricingZipCodesRepository.create(brokerageHasPricingZipCode);

                } else if (zipCodeExist) {

                    let zipCodeInsert = new PricingZipCode();

                    if (updateZipCodePrice.price)
                        zipCodeInsert.price_modifier = updateZipCodePrice.price;

                    const response = await this.pricingZipCodeRepository.update(zip_code_id, zipCodeInsert);
                }
            }

        } catch (error) {
            throw error;
        }
    }

    async deleteZipcodePrice(zip_code_id: number) {
        try {

            const zipCodeExist = await this.pricingZipCodeRepository.getOne({ id: zip_code_id });
            if (zipCodeExist) {

                const response = await this.pricingZipCodeRepository.remove(zip_code_id);

                // await this.customerHasPricingZipCodesRepository.delete({zip_code_id});
                // await this.brokerageHasPricingZipCodesRepository.remove(zip_code_id)
            }

        } catch (error) {
            throw error;
        }
    }

    async getAllZipcodePrice(pagination: IPagination, market: number, brokerageId: number, customerId: number, searchText: string): Promise<PaginatedDataDTO<PricingZipCode>> {

        try {
            const filters: any = {};

            if (market) {
                filters.market = market;
            }

            const result = await this.pricingZipCodeRepository.getPricingZipCodeList(market, brokerageId, customerId, searchText, pagination);
            // 
            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };

        } catch (error) {
            throw error;
        }
    }

    async getZipCodeById(zipcodeId: any) {
        try {

            const zipCodeExist = await this.pricingZipCodeRepository.getOne({ id: zipcodeId });
            if (zipCodeExist) {

                return zipCodeExist;
            } else {
                throw new NotFoundException("Zip code nto found");
            }

        } catch (error) {
            throw error;
        }
    }

}
