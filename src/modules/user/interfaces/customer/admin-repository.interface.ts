import {IBaseRepository} from 'src/core/repository/interface';
import { Admin } from '../../entities/admin.entity';
export const AdminRepositoryInterface = 'IAdminRepository';

export interface IAdminRepository extends IBaseRepository<Admin>  {}
