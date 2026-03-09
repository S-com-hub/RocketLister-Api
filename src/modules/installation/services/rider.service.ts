import {
    BadRequestException,
    Inject,
    InternalServerErrorException,
} from "@nestjs/common";
import { MessageResponseDTO } from "../dto/messegeResponse.dto";
import { CreateRiderDTO } from "../dto/rider/createRider.dto";
import { CreateRiderTypeDTO } from "../dto/rider/createRiderType.dto";
import { RiderTypeUpdateRequestDTO } from "../dto/rider/riderTypeUpdateRequest.dto";
import { RiderUpdateRequestDTO } from "../dto/rider/riderUpdateRequest.dto";
import { RiderType } from "../entities/rider-type.entity";
import { Rider } from "../entities/rider.entity";
import { RiderTypesRepository } from "../repositories/rider/rider-type.repository";
import { RidersRepository } from "../repositories/rider/rider.repository";
import { IPagination } from "src/core/pagination";
import { In, IsNull } from "typeorm";
import {
    InventoryItemTypeHasPhotosRepository
} from "../../inventory-item/repositories/inventory-item-type-has-photo-repository.repository";

import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import { PricingZipCodesRepository } from "src/modules/product/repositories/pricing-zip-code.repository";
import { StorageLocationRepository } from "src/modules/inventory-item/repositories/storage-location.repository";

export class RidersService {
    constructor(
        @Inject(RidersRepository.name)
        private readonly riderRepo: RidersRepository,
        @Inject(RiderTypesRepository.name)
        private readonly riderTypeRepo: RiderTypesRepository,
        @Inject(InventoryItemTypeHasPhotosRepository.name)
        private readonly inventoryItemTypeHasPhotosRepository: InventoryItemTypeHasPhotosRepository,
        @Inject(CustomersRepository.name)
        private readonly customerRepository: CustomersRepository,
        @Inject(PricingZipCodesRepository.name)
        private readonly pricingZipCodeRepository: PricingZipCodesRepository,
        @Inject(StorageLocationRepository)
        private readonly storageLocationRepository: StorageLocationRepository,

    ) {
    }

    // find all riders
    async findAllRiders() {
        return await this.riderRepo.getAll();
    }

    async findAllRiderTypesForCustomer(userId: number, zip_code, pagination: IPagination) {
        try {
            const zipCodeExist = await this.pricingZipCodeRepository.getOne({ zip_code });
            const market_id = zipCodeExist.market_id;

            const parentCustomer = await this.customerRepository.getOneById(userId);
            const childCustomers = await this.customerRepository.getAll({ trans_coord: userId });
            const childCustomerIds = childCustomers[0]?.map((item) => item.id) || [];

            const allCustomerIds = [userId, parentCustomer.trans_coord, ...childCustomerIds];
            let filter = { customer_id: allCustomerIds, is_deleted: 0 };

            const riderTypeList: RiderType[] = await this.riderTypeRepo.getRiderType(filter, market_id);

            if (riderTypeList.length === 0) {
                return [];
            }
            const riderTypeIds = riderTypeList.map((rider) => rider.id);

            const [stockData, imageData] = await Promise.all([
                this.riderTypeRepo.getStockInventoryOnRider(riderTypeIds),
                this.inventoryItemTypeHasPhotosRepository.getAll({
                    item_type_id: In(riderTypeIds),
                    item_type: 'rider',
                }),
            ]);

            const uniqueStockMap = stockData.reduce((acc, stock) => {
                acc.set(stock.rider_type_id, (acc.get(stock.rider_type_id) || 0) + 1);
                return acc;
            }, new Map<number, number>());

            const imageMap = imageData[0]?.reduce((acc, image) => {
                if (!acc[image.item_type_id]) {
                    acc[image.item_type_id] = image.filename;
                }
                return acc;
            }, {} as Record<number, string>);

            const updatedRiderTypeList = riderTypeList.map((riderType) => {

                const riderCustomerId = Number(riderType.customer_id);

                let label = 'customer';
                if (riderCustomerId === parentCustomer.trans_coord) {
                    label = 'parent';
                }

                if (childCustomerIds.includes(riderCustomerId)) {
                    label = 'child';
                }

                return {
                    ...riderType,
                    stock: uniqueStockMap.get(riderType.id) || 0,
                    image: imageMap[riderType.id] || '',
                    label: label,
                };
            });


            pagination.totalPages = Math.ceil(riderTypeList.length / pagination.limit);
            pagination.totalCount = riderTypeList.length;
            return updatedRiderTypeList;
            return {
                list: updatedRiderTypeList,
                _meta: pagination,
            };
        } catch (error) {
            console.error(error);
            throw new Error('Failed to fetch rider types for customer');
        }
    }

    async findAllRentalRiderTypes(userId: number, pagination: IPagination, marketId: number = null) {

        let filter = [
            { customer_id: IsNull(), is_deleted: 0 },
            {
                'riders': {
                    'inventory_item': {
                        is_deleted: 0
                    }
                }
            }
        ];
        let result = await this.riderTypeRepo.getAll(filter, null, ["riders", "riders.inventory_item", "riders.inventory_item.inventory_item_has_photo"], null, pagination);
        let riderTypeList: RiderType[] = result[0];
        if (riderTypeList.length == 0) {
            filter.forEach(f => {
                f.is_deleted = 1;
            })
            result = await this.riderTypeRepo.getAll(filter, null, ["riders", "riders.inventory_item", "riders.inventory_item.inventory_item_has_photo"], null, pagination);
        }
        riderTypeList = result[0];

        // optimize code
        const riderTypeIds = riderTypeList.map((sign) => sign.id);
        const [stockData, imageData] = await Promise.all([
            this.riderTypeRepo.getStockInventoryOnRentalRider(riderTypeIds, marketId),
            this.inventoryItemTypeHasPhotosRepository.getAll({
                item_type_id: In(riderTypeIds),
                item_type: 'rider',
            }),
        ]);
        const uniqueStockMap = stockData.reduce((acc, stock) => {
            acc.set(stock.rider_type_id, (acc.get(stock.rider_type_id) || 0) + 1);
            return acc;
        }, new Map<number, number>());

        const imageMap = imageData[0]?.reduce((acc, image) => {
            if (!acc[image.item_type_id]) {
                acc[image.item_type_id] = image.filename;
            }
            return acc;
        }, {} as Record<number, string>);

        const updatedRiderTypeList = riderTypeList.map((riderType) => {
            return {
                ...riderType,
                stock: uniqueStockMap.get(riderType.id) || 0,
                image: imageMap[riderType.id] || "none"
            };
        });

        pagination.totalPages = Math.floor(result[1] / pagination.limit);
        pagination.totalCount = result[1];
        return {
            list: updatedRiderTypeList,
            _meta: pagination,
        };

    }


    // create rider
    async createRider(createRiderDTO: CreateRiderDTO) {
        return await this.riderRepo.create(createRiderDTO);
    }

    // create riderType
    async createRiderType(createRiderTypeDTO: CreateRiderTypeDTO) {
        return await this.riderTypeRepo.create(createRiderTypeDTO);
    }

    // find rider by ID
    async findByRiderId(id: number): Promise<Rider | undefined> {

        // getOneById is used when finding by primary key -
        //  if there is a where clause in the query, we need to pass id inside a object
        let result = await this.riderRepo.getOneById(id);

        return result;
        // return await this.riderRepo.getOne(id);
    }

    // find riderType by ID
    async findByRiderTypeId(id: number): Promise<RiderType | undefined> {

        // getOneById is used when finding by primary key -
        //  if there is a where clause in the query we need to pass id inside a object
        let result = await this.riderTypeRepo.getOneById(id);

        return result;
        // return await this.riderTypeRepo.getOne(id);
    }

    // // update rider
    async updateRider(
        id: number,
        requestData: RiderUpdateRequestDTO
    ): Promise<Rider> {
        try {
            const rider: Rider =
                await this.riderRepo.getOneById(id);

            if (!rider) {
                throw new BadRequestException("Rider in not Exists");
            }
            return await this.riderRepo.updateAndGetEntity(id, requestData);
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    // // update riderType
    async updateRiderType(
        id: number,
        requestData: RiderTypeUpdateRequestDTO
    ): Promise<RiderType> {
        try {
            const riderType: RiderType =
                await this.riderTypeRepo.getOneById(id);

            if (!riderType) {
                throw new BadRequestException("RiderType in not Exists");
            }
            return await this.riderTypeRepo.updateAndGetEntity(id, requestData);
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }

    // // delete rider
    async deleteRider(id: number): Promise<MessageResponseDTO> {
        const rider = await this.riderRepo.getOneById(id);
        if (!rider) {
            throw new BadRequestException("Rider does not exists!");
        }
        await this.riderRepo.softDelete(id);
        const messageResponseDTO = new MessageResponseDTO();
        messageResponseDTO.message = "Successfully deleted";
        return messageResponseDTO;
    }

    // // delete riderType
    async deleteRiderType(id: number): Promise<MessageResponseDTO> {
        const riderType = await this.riderTypeRepo.getOneById(id);
        if (!riderType) {
            throw new BadRequestException("RiderType does not exists!");
        }
        await this.riderTypeRepo.softDelete(id);
        const messageResponseDTO = new MessageResponseDTO();
        messageResponseDTO.message = "Successfully deleted";
        return messageResponseDTO;
    }

}
