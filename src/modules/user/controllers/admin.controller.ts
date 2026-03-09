import { Body, ClassSerializerInterceptor, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query, Request, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { Sorter } from "src/core/sort/decorators/sort.decorator";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "../decorator/roles.decorator";
import { CreateAdminDTO } from "../dto/createAdmin.dto";
import { UpdateAdminDTO } from "../dto/updateAdmin.dto";
import { Role } from "../enum/role.enum";
import { RolesGuard } from "../guard/roles.guard";
import { AdminService } from "../services/admin.service";
import { CustomerService } from "../services/customer.service";


@Controller('admin')
export class AdminController {
    constructor(private userService: CustomerService,
        private adminService:AdminService,) { }

    @Roles(Role.Owner,Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('')
    @HttpCode(200)
    async getUser(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string,
        @Query('status') status: string
        ) {
        return this.adminService.getAdminList(req.user.userId, pagination, name, status);
    }

    @Roles(Role.Owner,Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post('')
    @HttpCode(201)
    async getUserList(
        @Body() createAdminDTO: CreateAdminDTO,
        @Request() req) {
        return this.adminService.registerAdmin(createAdminDTO, req.user.userId);
    }

    @Roles(Role.Owner,Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put(':adminId')
    @HttpCode(201)
    async updateAdminUser(
        @Body() createAdminDTO: UpdateAdminDTO,
        @Param("adminId") adminId,
        @Request() req) {
        return this.adminService.updateAdminUser(createAdminDTO, adminId, req.user.userId);
    }

    
    
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get(':adminId')
    @HttpCode(200)
    async getAdminUser(
        @Param("adminId") adminId,
        @Request() req) {
       return this.adminService.getAdminUserById(req.user.userId, adminId);
    }
   

    //@UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image'))
    @Post('profile-image')
    @HttpCode(201)
    async customerLogoUpload(
        @UploadedFile() image: Express.Multer.File,
    ) {
        return this.userService.uploadCustomerImage(image);
    }
    
}