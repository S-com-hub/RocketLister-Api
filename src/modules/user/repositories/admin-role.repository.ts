import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Admin } from "../entities/admin.entity";
import { AdminRole } from "../entities/admin-role.entity";
import { IAdminRoleRepository } from "../interfaces/customer/admin-role-repository.interface";

@Injectable()
export class AdminRolesRepository extends BaseRepository<AdminRole> implements IAdminRoleRepository {

  constructor(@InjectRepository(AdminRole) private readonly adminRoleRepository: Repository<AdminRole>) {
    super(adminRoleRepository);
  }

  
  async removeAdminRole(admin_id:number, role:string): Promise<any> {
    return await this.adminRoleRepository
    .createQueryBuilder()
    .delete()
    .where("admin_id = :admin_id ", {admin_id})
    .andWhere("role= :role",{role})
    .execute()
  }
}