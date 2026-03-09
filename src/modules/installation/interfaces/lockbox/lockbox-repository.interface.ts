import { IBaseRepository } from "src/core/repository/interface";
import { Lockbox } from "../../entities/lockbox.entity";

export const ILockboxsRepositoryInterface = 'ILockboxsRepository';

export interface ILockboxsRepository extends IBaseRepository<Lockbox>  {


//   specific to advertisement
}
