import { Injectable, CanActivate, ExecutionContext, Inject, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../enum/role.enum';
import { AdminsRepository } from '../repositories/admin.repository';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector,
    @Inject(AdminsRepository.name)
    private readonly adminRepository: AdminsRepository,
    ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>("roles", [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    
    if(request.user){

      const admin = await this.adminRepository.getOne({id:request.user.userId},null,["admin_roles"]);
    
    
      if(admin){
      return requiredRoles.some((role) => admin.admin_roles.some(item => item.role === role));   
      }else{
          throw new ForbiddenException("You don't have access to this api")
      }
    }else{
      throw new ForbiddenException("You don't have access to this api")
    }
  }
}