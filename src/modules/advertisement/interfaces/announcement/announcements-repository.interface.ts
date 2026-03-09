import { IBaseRepository } from "src/core/repository/interface";
import { Announcement } from "../../entities/announcements.entity";

export const IAnnouncementsRepositoryInterface = 'IAnnouncementsRepository';

export interface IAnnouncementsRepository extends IBaseRepository<Announcement>  {


}
