import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { GroupInstruction } from "../entities/group-instruction.entity";
import { GroupInstructionType } from "../entities/group-instruction-type.entity";

@Injectable()
export class GroupInstructionTypesRepository extends BaseRepository<GroupInstructionType>  {

  constructor(@InjectRepository(GroupInstructionType) 
    private readonly groupInstructionTypeRepository: Repository<GroupInstructionType>) {
      super(groupInstructionTypeRepository);
    }

}