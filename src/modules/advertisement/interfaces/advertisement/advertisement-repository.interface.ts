import { IBaseRepository } from "src/core/repository/interface";
import { Advertisement } from "../../entities/advertisement.entity";

export const IAdvertisementsRepositoryInterface = 'IAdvertisementsRepository';

export interface IAdvertisementsRepository extends IBaseRepository<Advertisement>  {

}
