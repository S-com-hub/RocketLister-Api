import {
    BadRequestException,
    Inject,
    InternalServerErrorException,
} from "@nestjs/common";
import {IPagination} from "src/core/pagination";
import {PaginatedDataDTO} from "src/core/pagination/dtos/paginated-data.dto";
import {FileStoreService} from "src/modules/file-store/services/file-store.service";
import {Like, Not} from "typeorm";
import {CreateAnnouncementDTO} from "../dto/createAnnouncement.dto";
import {MessageResponseDTO} from "../dto/messegeResponse.dto";
import {UpdateAnnouncementDTO} from "../dto/updateAnnouncement.dto";
import {Announcement} from "../entities/announcements.entity";
import {AnnouncementsRepository} from "../repositories/announcement.repository";

export class AnnouncementsService {
    constructor(
        private readonly fileStoreService: FileStoreService,
        @Inject(AnnouncementsRepository.name)
        private readonly announcementsRepo: AnnouncementsRepository
    ) {
    }

    // find all advertisements
    async findAllAnnouncements(pagination: IPagination, title: string, status: number): Promise<any> {
        try {
            const filters: any = {};
            let sort: any = {is_inactive: "ASC"};
            let sortBycretedTs:any={id:"DESC"};

            if (title) {
                filters.title = Like(`%${title}%`);
            }

            if (status || status == 0) {
                filters.is_inactive = status;
            }

            const result = await this.announcementsRepo.getAll(filters, null, null, sort, pagination);
            const latestAnnouncement = await this.announcementsRepo.getAll({ is_inactive: 0 }, null, null, sortBycretedTs, { limit: 1 });

            const announcements: Announcement[] = result[0];
            const announcementLatest: Announcement[] = latestAnnouncement[0];

            pagination.totalPages = Math.floor(result[1] / pagination.limit);
            pagination.totalCount = result[1];

            return {
                list: announcements,
                lastCreatedAnnouncement: announcementLatest,
                _meta: pagination,
            };
        } catch (error) {

            throw error
        }
    }

    // create advertisement
    async create(createAnnouncementDTO: CreateAnnouncementDTO, admin_id: number) {
        createAnnouncementDTO.submitted_ts = new Date().toISOString();
        createAnnouncementDTO.all_emp = 0
        createAnnouncementDTO.for_customer = 1
        createAnnouncementDTO.admin_id = admin_id;
        createAnnouncementDTO.group_id = 3;
        const announcement = await this.announcementsRepo.create(createAnnouncementDTO);
        if (announcement.is_inactive === 0) {
            await this.announcementsRepo.updateAll({id: Not(announcement.id)}, {is_inactive: 1})
        }
        return announcement;
    }

    // find advertisement by ID
    async findByAnnouncementId(id: number): Promise<Announcement | undefined> {
        // getOneById is used when finding by primary key -
        //  if there is a where clause in the query we need to pass id inside a object
        let result = await this.announcementsRepo.getOneById(id);
        return result;
        // return await this.advertisementRepo.getOne(id);
    }

    // // update advertisement
    async updateAnnouncement(
        id: number,
        requestData: UpdateAnnouncementDTO
    ): Promise<any> {
        try {
            const announcement: Announcement = await this.announcementsRepo.getOneById(id);
            const announcementActive: Announcement = await this.announcementsRepo.getOne({is_inactive: 0});

            if (!announcement) {
                throw new BadRequestException("Announcement in not Exists");
            }

            if (announcementActive && requestData.is_inactive == 0) {
                await this.announcementsRepo.update(announcementActive.id, {is_inactive: 1});
            }


            return await this.announcementsRepo.updateAndGetEntity(id, requestData);
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException(error.message);
        }
    }


    // // delete advertisement
    async deleteAnnouncements(id: number): Promise<MessageResponseDTO> {
        const announcement = await this.announcementsRepo.getOneById(id);
        if (!announcement) {
            throw new BadRequestException("Announcement does not exists!");
        }
        await this.announcementsRepo.remove(id);
        const messageResponseDTO = new MessageResponseDTO();
        messageResponseDTO.message = "Successfully deleted";
        return messageResponseDTO;
    }


    async findByAdvertisementActive(): Promise<Announcement> {
        // getOneById is used when finding by primary key -
        //  if there is a where clause in the query, we need to pass id inside an object
        let result = await this.announcementsRepo.getOne({is_inactive: 0});
        
        return result;
        // return await this.advertisementRepo.getOne(id);
    }
}
