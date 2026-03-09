import { Repository, EntityRepository } from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brokerage } from "../entities/brokerage.entity";
import { IBrokerageRepository } from "../interfaces/brokerage/brokerage-repository.interface";
import { Admin } from "../entities/admin.entity";
import { IAdminRepository } from "../interfaces/customer/admin-repository.interface";
import { IPaginatedEntity, IPagination } from "src/core/pagination";

@Injectable()
export class AdminsRepository extends BaseRepository<Admin> implements IAdminRepository {

  constructor(@InjectRepository(Admin) private readonly adminRepository: Repository<Admin>) {
    super(adminRepository);
  }


  async getAdminList(query: string, filter: any, pagination: IPagination): Promise<any> {

    const limit = Number(pagination.limit);
    const offset = (Number(pagination.page) - 1) * limit;


    const total = await this.adminRepository
      .createQueryBuilder('admin')
      .select(["admin", "admin_roles.role"])
      .leftJoin('admin.admin_roles', 'admin_roles')
      .where(query, filter).getCount();

    const data = await this.adminRepository
      .createQueryBuilder('admin')
      .select(["admin", "admin_roles.role"])
      .leftJoin('admin.admin_roles', 'admin_roles')
      .where(query, filter)
      .skip(offset).take(limit)
      .getMany();

    return { data, total }
  }


  async getAdminById(query: string, filter: any): Promise<any> {
    const data = await this.adminRepository
      .createQueryBuilder('admin')
      .select(["admin", "admin_roles.role"])
      .leftJoin('admin.admin_roles', 'admin_roles')
      .where(query, filter)
      .getOne();
    return data
  }

  async getSystemId(): Promise<number>{
    const data =  await this.getOne({ username: 'System' });
    return data.id;
  } 


}