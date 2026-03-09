import {
  Injectable,
  Inject,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  ForbiddenException
} from '@nestjs/common';
import {classToPlain, plainToClass} from 'class-transformer';
import {IPagination} from 'src/core/pagination';
import {PaginatedDataDTO} from 'src/core/pagination/dtos/paginated-data.dto';
import {ValidationException} from 'src/core/validation';
import {In, Like} from 'typeorm';
import {CreateAdminDTO} from '../dto/createAdmin.dto';
import {UpdateAdminDTO} from '../dto/updateAdmin.dto';
import {AdminRole} from '../entities/admin-role.entity';
import {Admin} from '../entities/admin.entity';
import {AdminRolesRepository} from '../repositories/admin-role.repository';
import {AdminsRepository} from '../repositories/admin.repository';
import {CustomersRepository} from '../repositories/customer.repository';
import {UserUtils} from '../utils/user.util';

@Injectable()
export class AdminService {


  constructor(
    @Inject(AdminsRepository.name)
    private readonly adminRepository: AdminsRepository,
    @Inject(AdminRolesRepository.name)
    private readonly adminRoleRepository: AdminRolesRepository,
    private readonly userUtils: UserUtils,
    @Inject(CustomersRepository.name)
    private readonly customerRepository: CustomersRepository,
  ) {
  }


  async registerAdmin(createAdminDTO: CreateAdminDTO, userId: number) {
    try {
      const adminRequest: Admin = await this.adminRepository.getOne({id: userId}, null, ["admin_roles"]);
      if (adminRequest) {
        const roleRequest = adminRequest.admin_roles[0].role;
        const roleChange = createAdminDTO.role


        const data = classToPlain(createAdminDTO);
        let adminRegister = plainToClass(Admin, data);

        adminRegister.group_id = 2;
        adminRegister.password_hash = await this.userUtils.encryptPassword(createAdminDTO.password_hash);
        adminRegister.is_disabled = 0;
        adminRegister.is_deleted = 0;
        adminRegister.logged = 0;
        adminRegister.is_logged = 0;
        adminRegister.time_access = 1;
        adminRegister.company_id = 2;
        adminRegister.on_report = 1;
        adminRegister.reimburse = 0;
        adminRegister.install_reimbursement = 9;
        adminRegister.admin_group = 1;
        adminRegister.on_report = 1;
        adminRegister.billing_privileges = 0;


        const adminExist = await this.adminRepository.getOne({username: adminRegister.username, company_id: 2});
        if (adminExist) {
          throw new BadRequestException("Username already exists");
        }

        if (roleRequest === "owner" && roleChange === "super_admin" || roleChange === "admin") {
          return await this.createAdminUser(adminRegister, createAdminDTO.role);

          // const adminRoleSaved: AdminRole = await this.adminRoleRepository.update({admin_id:adminSaved.id,role:roleRequest}, adminRole);

        } else if (roleRequest === "super_admin" && roleChange === "admin") {
          return await this.createAdminUser(adminRegister, createAdminDTO.role);

        } else {
          throw new ForbiddenException()
        }


      }
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        throw new ValidationException(["Username already exists"]);
      } else if (error.status === 400) {
        throw new BadRequestException(error.message);
      } else {
        throw new InternalServerErrorException(error.message);
      }
    }

  }

  public async updatePassword(admin: Admin, password: string): Promise<any> {
    const newPassword = await this.userUtils.encryptPassword(password)
    return await this.adminRepository.update(admin.id, {
      password_hash: newPassword
    });
  }

  async createAdminUser(admin: Admin, role: string) {
    try {
      const newUser: Admin = await this.adminRepository.create(admin);

      const adminRole = new AdminRole();
      adminRole.role = role;
      adminRole.admin_id = newUser.id;

      const adminRoleSaved: AdminRole = await this.adminRoleRepository.create(adminRole);


      if (newUser) {
        return {newUser, ...adminRoleSaved}
      }
    } catch (error) {
      throw error
    }

  }

  async getAdminList(userId: number, pagination: IPagination, name: string, status: string): Promise<PaginatedDataDTO<Admin>> {
    try {
      const admin: Admin = await this.adminRepository.getOne({id: userId}, null, ["admin_roles"]);
      if (admin) {
        //todo fix how role is determined
        const role = admin.admin_roles[0].role;
        let filter = {name: "", status: null};
        let adminQuery = null;


        if (role === 'owner') {
          adminQuery = "( admin_roles.role ='owner' OR admin_roles.role ='super_admin' OR admin_roles.role ='admin' )";
        } else if (role === 'super_admin' || role === 'admin') {
          adminQuery = "admin_roles.role = 'admin' ";
        }


        if (name) {
          adminQuery += " AND ( admin.name LIKE :name OR admin.email LIKE :name OR admin.username LIKE :name OR admin.personal_phone LIKE :name)"
          filter.name = `%${name}%`
        }

        if (status) {
          adminQuery += " AND admin.is_disabled = :status"
          filter.status = status
        }

        if (adminQuery) {

          const result = await this.adminRepository.getAdminList(adminQuery, filter, pagination);
          //const result: [AdminRole[], number] = await this.adminRoleRepository.getAll(searchCriteria,["admin","role"],["admin"]);


          pagination.totalPages = Math.floor(result.total / pagination.limit);
          pagination.totalCount = result.total;
          pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
          return {
            list: result.data,
            _meta: pagination,
          };
        } else {
          return null
        }
      }

    } catch (error) {
      throw error

    }
  }

  async updateAdminUser(updateAdminDTO: UpdateAdminDTO, adminId: number, userId: number) {
    try {
      const adminRequest: Admin = await this.adminRepository.getOne({id: userId}, null, ["admin_roles"]);


      if (adminRequest) {
        const roleRequest = adminRequest.admin_roles[0].role;
        let adminChange: Admin = await this.adminRepository.getOne({id: adminId}, null, ["admin_roles"]);
        if (adminChange) {
          const roleChange = adminChange.admin_roles[0].role;

          if (updateAdminDTO.email) {
            adminChange.email = updateAdminDTO.email
          }

          if (updateAdminDTO.username && adminChange.username != updateAdminDTO.username) {
            let adminUserNameExsit: Admin = await this.adminRepository.getOne({username: updateAdminDTO.username});
            if (adminUserNameExsit) {
              throw new BadRequestException("User name already exsists")
            }

            adminChange.username = updateAdminDTO.username
          }

          if (updateAdminDTO.password_hash) {
            adminChange.password_hash = await this.userUtils.encryptPassword(updateAdminDTO.password_hash)
          }

          if (updateAdminDTO.name) {
            adminChange.name = updateAdminDTO.name
          }

          if (updateAdminDTO.emergency_address) {
            adminChange.emergency_address = updateAdminDTO.emergency_address
          }

          if (updateAdminDTO.emergency_email) {
            adminChange.emergency_email = updateAdminDTO.emergency_email
          }

          if (updateAdminDTO.emergency_name) {
            adminChange.emergency_name = updateAdminDTO.emergency_name
          }

          if (updateAdminDTO.emergency_phone) {
            adminChange.emergency_phone = updateAdminDTO.emergency_phone
          }

          if (updateAdminDTO.is_disabled || updateAdminDTO.is_disabled == 0) {
            adminChange.is_disabled = updateAdminDTO.is_disabled
          }

          if (updateAdminDTO.personal_address) {
            adminChange.personal_address = updateAdminDTO.personal_address
          }

          if (updateAdminDTO.personal_email) {
            adminChange.personal_email = updateAdminDTO.personal_email
          }

          if (updateAdminDTO.personal_phone) {
            adminChange.personal_phone = updateAdminDTO.personal_phone
          }

          if (updateAdminDTO.profile_image) {
            adminChange.profile_image = updateAdminDTO.profile_image
          }

          let marketArr = [];
          if (roleRequest === "owner" && roleChange === "super_admin" || roleChange === "admin") {

            if (updateAdminDTO.role === "owner") {
              throw new ForbiddenException()
            }

            const adminSaved: Admin = await this.adminRepository.create(adminChange);

            //why are we removing roles?
            //update to simply add or remove super_admin role
            const adminDeleted = await this.adminRoleRepository.removeAdminRole(adminSaved.id, roleChange);
            if (adminDeleted.affected > 0) {
              const adminDeleted = await this.adminRoleRepository.create({
                admin_id: adminSaved.id,
                role: updateAdminDTO.role
              });
            }


          } else if (roleRequest === "super_admin" && roleChange === "admin") {
            const adminSaved: Admin = await this.adminRepository.create(adminChange);

          } else {
            throw new ForbiddenException()
          }

          const adminSaved: Admin = await this.adminRepository.getOneById(adminChange.id, null, ["admin_roles"]);

          return adminSaved;

        } else {
          throw new NotFoundException()
        }
      }

    } catch (error) {
      throw error;
    }
  }


  async registerBrokerage(discount_code: string) {

  }


  async getAdminUserById(userId: number, adminId: any) {
    try {
      const adminLogged: Admin = await this.adminRepository.getOne({id: userId}, null, ["admin_roles"]);
      //const roleRequest = adminLogged.admin_roles[0].role;
      const roleRequest = await this.userUtils.getRoleForAdmin(adminLogged.admin_roles);

      const adminCheck: Admin = await this.adminRepository.getOne({id: adminId}, null, ["admin_roles"]);
      // const roleChecked = adminCheck.admin_roles[0].role;
      const roleChecked = await this.userUtils.getRoleForAdmin(adminCheck.admin_roles);

      let filter = {};
      let adminQuery = null;

      adminQuery = ` admin.id= ${adminId}`
      filter = {adminId: adminId}

      if (roleRequest === 'super_admin') {
        if (userId == adminId) {

        } else if (roleChecked != "admin") {
          throw new ForbiddenException("Dont have permission for this api");
        }
      }

      if (!roleRequest || roleRequest === 'admin') {
        if (userId == adminId) {
        } else {
          throw new ForbiddenException("Dont have permission for this api")
        }
      }
      const admin: Admin = await this.adminRepository.getAdminById(adminQuery, filter);

      if (admin) {
        return admin
      } else {
        throw new NotFoundException("User not found.")
      }
    } catch (error) {
      throw error
    }
  }


}