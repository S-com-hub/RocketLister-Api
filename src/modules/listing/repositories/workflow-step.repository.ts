import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { Listing } from "../entities/listing.entity";
import { IListingsRepository } from "../interfaces/listing/listing-repository.interface";
import { Workflow } from "../entities/workflow.entity";
import { WorkflowStep } from "../entities/workflow-step.entity";

@Injectable()
export class WorkflowStepsRepository
  extends BaseRepository<WorkflowStep>{

    constructor(@InjectRepository(WorkflowStep) private readonly workflowStepRepository: Repository<WorkflowStep>) {
      super(workflowStepRepository);
    }


  }
