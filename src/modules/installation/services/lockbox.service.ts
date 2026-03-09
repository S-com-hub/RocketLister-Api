import {
  BadRequestException,
  Inject,
  InternalServerErrorException,
} from "@nestjs/common";
import { MessageResponseDTO } from "../dto/messegeResponse.dto";
import { CreateLockboxDTO } from "../dto/lockbox/createLockbox.dto";
import { LockboxUpdateRequestDTO } from "../dto/lockbox/lockboxUpdateRequest.dto";
import { Lockbox } from "../entities/lockbox.entity";
import { LockboxesRepository } from "../repositories/lockbox/lockbox.repository";
import { IPagination } from "src/core/pagination";

import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import { PricingZipCodesRepository } from "src/modules/product/repositories/pricing-zip-code.repository";

export class LockboxesService {
  constructor(
    @Inject(LockboxesRepository.name)
    private readonly lockboxRepo: LockboxesRepository,
    @Inject(CustomersRepository.name)
    private readonly customerRepository: CustomersRepository,
    @Inject(PricingZipCodesRepository.name)
    private readonly pricingZipCodeRepository: PricingZipCodesRepository,

  ) { }

  // find all lockboxs
  async findAllLockboxes(
    userIds: number | number[],
    marketId: number,
    pagination: IPagination,
    label: string
  ) {

    const result = await this.lockboxRepo.getStockInventoryOnLockbox(userIds, marketId, pagination);
    const list = result.map((data) => ({ ...data, label }));
    const totalCount = result.length;
    const totalPages = Math.ceil(totalCount / pagination.limit);
    const skip = (Number(pagination.page) - 1) * pagination.limit;
  
    return {
      list,
      _meta: { ...pagination, totalCount, totalPages, skip },
    };
  }

  async findAllLockboxForCustomer(
    userId: number,
    zipCode: string,
    pagination: IPagination
  ): Promise<any[]> {
    try {
      const zipCodeExist = await this.pricingZipCodeRepository.getOne({ zip_code: zipCode });
      if (!zipCodeExist) throw new Error(`Zip code ${zipCode} does not exist.`);
      const marketId = zipCodeExist.market_id;
  
      const parentCustomer = await this.customerRepository.getOneById(userId);
      const childCustomers = await this.customerRepository.getAll({ trans_coord: userId });
  
      const allUserIds = [
        userId,
        ...(parentCustomer?.trans_coord ? [parentCustomer.trans_coord] : []),
        ...childCustomers[0].map((child) => child.id),
      ];
  
      const allLockboxes = await this.findAllLockboxes(allUserIds, marketId, pagination, '');
  
      const lockboxForCustomer = allLockboxes.list.map((data) => {
        if (data.customer_id === userId) {
          return { ...data, label: 'customer' };
        } else if (data.customer_id === parentCustomer?.trans_coord) {
          return { ...data, label: 'parent' };
        } else {
          return { ...data, label: 'child' };
        }
      });
      return lockboxForCustomer;
    } catch (error) {
      console.error(error);
      throw new Error('An error occurred while fetching lockboxes.');
    }
  }
  
  // create lockbox
  async createLockbox(createLockboxDTO: CreateLockboxDTO) {
    return await this.lockboxRepo
      .create(createLockboxDTO)
      .catch((e) => {
      });
  }


  // find lockbox by ID
  async findByLockboxId(id: number): Promise<Lockbox | undefined> {

    // getOneById is used when finding by primary key -
    //  if there is a where clause in the query we need to pass id inside a object
    let result = await this.lockboxRepo.getOneById(id);

    return result;
    // return await this.lockboxRepo.getOne(id);
  }



  // // update lockbox
  async updateLockbox(
    id: number,
    requestData: LockboxUpdateRequestDTO
  ): Promise<Lockbox> {
    try {
      const lockbox: Lockbox =
        await this.lockboxRepo.getOneById(id)

      if (!lockbox) {
        throw new BadRequestException("Lockbox in not Exists");
      }
      return await this.lockboxRepo.updateAndGetEntity(id, requestData);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error.message);
    }
  }



  // // delete lockbox
  async deleteLockbox(id: number): Promise<MessageResponseDTO> {
    const lockbox = await this.lockboxRepo.getOneById(id);
    if (!lockbox) {
      throw new BadRequestException("Lockbox does not exists!");
    }
    await this.lockboxRepo.softDelete(id);
    const messageResponseDTO = new MessageResponseDTO();
    messageResponseDTO.message = "Successfully deleted";
    return messageResponseDTO;
  }



}
