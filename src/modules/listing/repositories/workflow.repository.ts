import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Listing } from "../entities/listing.entity";
import { IListingsRepository } from "../interfaces/listing/listing-repository.interface";
import { Workflow } from "../entities/workflow.entity";

@Injectable()
export class WorkflowsRepository
  extends BaseRepository<Workflow>{

    constructor(@InjectRepository(Workflow) private readonly workflowRepository: Repository<Workflow>) {
      super(workflowRepository);
    }


  }
