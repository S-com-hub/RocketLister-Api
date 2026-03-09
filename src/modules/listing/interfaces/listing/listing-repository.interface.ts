import { IBaseRepository } from "src/core/repository/interface";
import { Listing } from "../../entities/listing.entity";

export const IListingRepositoryInterface = 'IAdvertisementsRepository';
export interface IListingsRepository extends IBaseRepository<Listing>  {


//   specific to listing
}
