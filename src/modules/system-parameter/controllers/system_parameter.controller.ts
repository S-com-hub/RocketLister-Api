import { Body, ClassSerializerInterceptor, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query, Delete, Request, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { Sorter } from "src/core/sort/decorators/sort.decorator";
import { AffiliateService } from "src/modules/affiliate/services/affiliate.service";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { ApiKeyGuard } from "src/modules/auth/guards/api-key.guard";
import { Roles } from "src/modules/user/decorator/roles.decorator";
import { Role } from "src/modules/user/enum/role.enum";
import { RolesGuard } from "src/modules/user/guard/roles.guard";
import { SystemParameterService } from "../services/system_parameter.service";

@Controller('system-parameter')
export class SystemParameterController {
    constructor(
        private systemParameterService: SystemParameterService,
    ) { }

    @UseGuards(ApiKeyGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/all')
    @HttpCode(200)
    async getSystemParameters(
        @Request() req,
        ) {
        return this.systemParameterService.getSystemParameterMap();
    }
}