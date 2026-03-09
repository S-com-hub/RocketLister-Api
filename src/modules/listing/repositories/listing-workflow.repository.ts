import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { IListingsRepository } from "../interfaces/listing/listing-repository.interface";
import { ListingWorkflow } from "../entities/listing-workflow.entity";

@Injectable()
export class ListingWorkflowsRepository
  extends BaseRepository<ListingWorkflow>{

    constructor(@InjectRepository(ListingWorkflow) private readonly listingWorkflowRepository: Repository<ListingWorkflow>) {
      super(listingWorkflowRepository);
    }

      /**
   * Returns Listing by id
   * 
   * @param listingId {string} user email
   * @returns user exists or not
   */
  async isAlreadyExists(listingId: number): Promise<Boolean> {
    const result: number = await this.count({  id: Not(listingId), deletedAt: null });
    return result ? true : false;
  }
}
