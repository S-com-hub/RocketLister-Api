import {IBaseRepository} from 'src/core/repository/interface';
import { AdminRole } from '../../entities/admin-role.entity';
import { Admin } from '../../entities/admin.entity';
export const AdminRoleRepositoryInterface = 'IAdminRoleRepository';

export interface IAdminRoleRepository extends IBaseRepository<AdminRole>  {}
