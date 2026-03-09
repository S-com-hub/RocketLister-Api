import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GroupInstruction } from "../entities/group-instruction.entity";
import { IGroupInstructionRepository } from "../interface/group-instruction-repository.interface";

@Injectable()
export class GroupInstructionsRepository extends BaseRepository<GroupInstruction> implements IGroupInstructionRepository {

  constructor(@InjectRepository(GroupInstruction) 
    private readonly photoRepository: Repository<GroupInstruction>) {
      super(photoRepository);
    }

}