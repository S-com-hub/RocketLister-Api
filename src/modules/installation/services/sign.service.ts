import {
  BadRequestException,
  Inject,
  InternalServerErrorException,
} from "@nestjs/common";
import { MessageResponseDTO } from "../dto/messegeResponse.dto";
import { CreateSignDTO } from "../dto/sign/createSign.dto";
import { CreateSignTypeDTO } from "../dto/sign/createSignType.dto";
import { SignTypeUpdateRequestDTO } from "../dto/sign/signTypeUpdateRequest.dto";
import { SignUpdateRequestDTO } from "../dto/sign/signUpdateRequest.dto";
import { SignType } from "../entities/sign-type.entity";
import { Sign } from "../entities/sign.entity";
import { ISignsRepository, ISignsRepositoryInterface } from "../interfaces/sign/sign-repository.interface";
import { ISignTypesRepository, ISignTypesRepositoryInterface } from "../interfaces/sign/sign-type-repository.interface";
import { SignTypesRepository } from "../repositories/sign/sign-type.repository";
import { SignsRepository } from "../repositories/sign/sign.repository";
import { IPagination } from "src/core/pagination";
import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import {
  InventoryItemTypeHasPhotosRepository
} from "../../inventory-item/repositories/inventory-item-type-has-photo-repository.repository";
import { PricingZipCodesRepository } from "src/modules/product/repositories/pricing-zip-code.repository";
import { In } from "typeorm";

export class SignsService {
  constructor(
    @Inject(SignsRepository.name)
    private readonly signRepo: SignsRepository,
    @Inject(SignTypesRepository.name)
    private readonly signTypeRepo: SignTypesRepository,
    @Inject(InventoryItemTypeHasPhotosRepository.name)
    private readonly itemTypePhotoRepo: InventoryItemTypeHasPhotosRepository,
    @Inject(CustomersRepository.name)
    private readonly customerRepository: CustomersRepository,
    @Inject(PricingZipCodesRepository.name)
    private readonly pricingZipCodeRepository: PricingZipCodesRepository,
  ) { }

  // find all signs
  async findAllSigns() {

    return await this.signRepo.getAll();
  }

  async findAllSignTypesForCustomer(userId: number, zip_code, pagination: IPagination) {
    try {
      const zipCodeExist = await this.pricingZipCodeRepository.getOne({ zip_code });
      const market_id = zipCodeExist.market_id;

      const parentCustomer = await this.customerRepository.getOneById(userId);
      const childCustomers = await this.customerRepository.getAll({ trans_coord: userId });
      const childCustomerIds = childCustomers[0]?.map((item) => item.id) || [];

      const allCustomerIds = [userId, parentCustomer.trans_coord, ...childCustomerIds];
      let filter = { customer_id: allCustomerIds, is_deleted: 0 };

      let signTypeList: SignType[] = await this.signTypeRepo.getSignType(filter, market_id);
      if (signTypeList.length === 0) {
        return [];
      }
      const signTypeIds = signTypeList.map((sign) => sign.id);

      const [stockData, imageData] = await Promise.all([
        this.signTypeRepo.getStockInventoryOnSign(signTypeIds),
        this.itemTypePhotoRepo.getAll({
          item_type_id: In(signTypeIds),
          item_type: 'sign',
        }),
      ]);

      const uniqueStockMap = stockData.reduce((acc, stock) => {
        acc.set(stock.sign_type_id, (acc.get(stock.sign_type_id) || 0) + 1);
        return acc;
      }, new Map<number, number>());

      const imageMap = imageData[0]?.reduce((acc, image) => {
        if (!acc[image.item_type_id]) {
          acc[image.item_type_id] = image.filename;
        }
        return acc;
      }, {} as Record<number, string>);

      const updatedSignTypeList = signTypeList.map((signType) => {

        const signCustomerId = Number(signType.customer_id);

        let label = 'customer';
        if (signCustomerId === parentCustomer.trans_coord) {
          label = 'parent';
        }

        if (childCustomerIds.includes(signCustomerId)) {
          label = 'child';
        }

        return {
          ...signType,
          stock: uniqueStockMap.get(signType.id) || 0,
          image: imageMap[signType.id] || '',
          label: label,
        };
      });

      pagination.totalPages = Math.ceil(signTypeList.length / pagination.limit);
      pagination.totalCount = signTypeList.length;
      return updatedSignTypeList;
      return {
        list: updatedSignTypeList,
        _meta: pagination,
      };

    } catch (error) {
      console.error(error);
      throw new Error('Failed to fetch sign types for customer');
    }
  }

  // create sign
  async createSign(createSignDTO: CreateSignDTO) {
    return await this.signRepo
      .create(createSignDTO)
      .catch((e) => {
      });
  }

  // create signType
  async createSignType(createSignTypeDTO: any) {
    return await this.signTypeRepo
      .create(createSignTypeDTO)
      .catch((e) => {
      });
  }

  // find sign by ID
  async findBySignId(id: number): Promise<Sign | undefined> {

    // getOneById is used when finding by primary key -
    //  if there is a where clause in the query we need to pass id inside a object
    let result = await this.signRepo.getOneById(id);

    return result;
    // return await this.signRepo.getOne(id);
  }

  // find signType by ID
  async findBySignTypeId(id: number): Promise<SignType | undefined> {

    // getOneById is used when finding by primary key -
    //  if there is a where clause in the query we need to pass id inside a object
    let result = await this.signTypeRepo.getOneById(id);

    return result;
    // return await this.signTypeRepo.getOne(id);
  }


  // // update sign
  async updateSign(
    id: number,
    requestData: SignUpdateRequestDTO
  ): Promise<any> {
    try {
      const sign: Sign =
        await this.signRepo.getOneById(id)

      if (!sign) {
        throw new BadRequestException("Sign in not Exists");
      }
      //  return await this.signRepo.updateAndGetEntity(id, requestData);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error.message);
    }
  }

  // // update signType
  async updateSignType(
    id: number,
    requestData: any
  ): Promise<SignType> {
    try {
      const signType: SignType =
        await this.signTypeRepo.getOneById(id)

      if (!signType) {
        throw new BadRequestException("Sign in not Exists");
      }
      return await this.signTypeRepo.updateAndGetEntity(id, requestData);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error.message);
    }
  }


  // // delete sign
  async deleteSign(id: number): Promise<MessageResponseDTO> {
    const sign = await this.signRepo.getOneById(id);
    if (!sign) {
      throw new BadRequestException("Sign does not exists!");
    }
    await this.signRepo.softDelete(id);
    const messageResponseDTO = new MessageResponseDTO();
    messageResponseDTO.message = "Successfully deleted";
    return messageResponseDTO;
  }

  // // delete signType
  async deleteSignType(id: number): Promise<MessageResponseDTO> {
    const signType = await this.signTypeRepo.getOneById(id);
    if (!signType) {
      throw new BadRequestException("SignType does not exists!");
    }
    await this.signTypeRepo.softDelete(id);
    const messageResponseDTO = new MessageResponseDTO();
    messageResponseDTO.message = "Successfully deleted";
    return messageResponseDTO;
  }

}
