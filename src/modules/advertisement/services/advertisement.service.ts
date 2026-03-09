import {BadRequestException, Inject, InternalServerErrorException,} from "@nestjs/common";
import {IPagination} from "src/core/pagination";
import {PaginatedDataDTO} from "src/core/pagination/dtos/paginated-data.dto";
import {ISort} from "src/core/sort/decorators/interfaces/sort.interface";
import {FileStoreService} from "src/modules/file-store/services/file-store.service";
import {Like} from "typeorm";
import {AdvertisementUpdateRequestDTO} from "../dto/advertisementUpdateRequest.dto";
import {CreateAdvertisementDTO} from "../dto/createAdvertisement.dto";
import {MessageResponseDTO} from "../dto/messegeResponse.dto";
import {Advertisement} from "../entities/advertisement.entity";
import {AdvertisementsRepository} from "../repositories/advertisement.repository";

export class AdvertisementsService {
  constructor(
    // @InjectRepository(Advertisement)
    // // /private advertisementsRepository: Repository<Advertisement>,
    // private advertisementsRepository: AdvertisementsRepository,
    private readonly fileStoreService: FileStoreService,
    @Inject(AdvertisementsRepository.name)
    private readonly advertisementRepo: AdvertisementsRepository
  ) {
  }

  // find all advertisements
  async findAllAdvertisements(sort: ISort, pagination: IPagination, title: string, status: number): Promise<PaginatedDataDTO<Advertisement>> {
    try {
      const filters: any = {};

      if (title) {
        filters.title = Like(`%${title}%`);
      }

      if (status || status == 0) {
        filters.status = status;
      }

      if (status != 0) {
        sort.status = "DESC"
      }

      const result = await this.advertisementRepo.getAll(filters, null, null, sort, pagination);
      const advertisementList: Advertisement[] = result[0];

      pagination.totalPages = Math.floor(result[1] / pagination.limit);
      pagination.totalCount = result[1];

      return {
        list: advertisementList,
        _meta: pagination,
      };
    } catch (error) {

      throw error
    }
  }

  // create advertisement
  async create(createAdvertisementDTO: CreateAdvertisementDTO) {


    const advertisementActive: Advertisement =
      await this.advertisementRepo.getOne({status: 1});

    if (advertisementActive && createAdvertisementDTO.status) {
      await this.advertisementRepo.update(advertisementActive.id, {status: 0});
    }

    return await this.advertisementRepo
      .create(createAdvertisementDTO)
      .catch((e) => {
      });

    // return await this.advertisementsRepository.create(createAdvertisementDTO)
  }

  // find advertisement by ID
  async findByAdvertisementId(id: number): Promise<Advertisement | undefined> {
    // getOneById is used when finding by primary key -
    //  if there is a where clause in the query we need to pass id inside a object
    return await this.advertisementRepo.getOneById(id);
    // return await this.advertisementRepo.getOne(id);
  }

  // // update advertisement
  async updateAdvertisement(
    id: number,
    requestData: AdvertisementUpdateRequestDTO
  ): Promise<any> {
    try {
      const advertisement: Advertisement =
        await this.advertisementRepo.getOneById(id);


      const advertisementActive: Advertisement =
        await this.advertisementRepo.getOne({status: 1});


      if (!advertisement) {
        throw new BadRequestException("Advertisement in not Exists");
      }

      if (advertisementActive && requestData.status) {
        await this.advertisementRepo.update(advertisementActive.id, {status: 0});
      }


      return await this.advertisementRepo.updateAndGetEntity(id, requestData);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error.message);
    }
  }

  // // upload image
  async uploadAdvertisementImage(image: Express.Multer.File): Promise<any> {
    try {
      const newFileName: any = await this.fileStoreService.uploadImage(image);
      const response = {image_url: newFileName.file_url};

      return response;
    } catch (error) {
    }
  }

  // // delete advertisement
  async deleteAdvertisement(id: number): Promise<MessageResponseDTO> {
    const advertisement = await this.advertisementRepo.getOneById(id);
    if (!advertisement) {
      throw new BadRequestException("Advertisement does not exists!");
    }
    await this.advertisementRepo.remove(id);
    const messageResponseDTO = new MessageResponseDTO();
    messageResponseDTO.message = "Successfully deleted";
    return messageResponseDTO;
  }


  async findByAdvertisementActive(): Promise<Advertisement> {
    // getOneById is used when finding by primary key -
    //  if there is a where clause in the query we need to pass id inside a object
    return await this.advertisementRepo.getOne({status: 1});
    // return await this.advertisementRepo.getOne(id);
  }
}
