import {IBaseRepository} from 'src/core/repository/interface';
import { GroupInstruction } from '../entities/group-instruction.entity';
export const GroupInstructionRepositoryInterface = 'IGroupInstructionRepository';

export interface IGroupInstructionRepository extends IBaseRepository<GroupInstruction>  {
  
}
