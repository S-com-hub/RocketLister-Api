import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe
} from "@nestjs/common";
import {FileInterceptor} from "@nestjs/platform-express";
import {IPagination, Pager} from "src/core/pagination";
import {ISort} from "src/core/sort/decorators/interfaces/sort.interface";
import {Sorter} from "src/core/sort/decorators/sort.decorator";
import {JwtAuthGuard} from "src/modules/auth/guards/jwtAuth.guard";
import PackageCreateDto from "../dto/createPackage.dto";
import InsertProductVarientPackageDto from "../dto/insertProductVarientPackage";
import PackageListFilterDto from "../dto/packagelist-filter.dto";
import PackageUpdateDto from "../dto/updatePackage.dto";
import {PackageService} from "../services/package.service";

@Controller('package')
export class PackageController {
  constructor(private packageService: PackageService) {
  }

  @UseGuards(JwtAuthGuard)
  @Get('')
  @HttpCode(200)
  async getCustomerPackages(
    @Query('squarefoot') squarefoot: number,
    @Query('discount_code') discount_code: string,
    @Query('zip_code') zip_code: string,
    @Query('market_id') market_id: number,
    @Query('customer_id') customer_id: number,
    @Query('brokerage_id') brokerage_id: number,
    @Query('brokerage_package') brokerage_package: boolean,
    @Query('search') search: string,
    @Request() req,
  ) {
    return this.packageService.getCustomerPackages(req.user && req.user.userId, squarefoot, discount_code, zip_code, market_id, customer_id, brokerage_id, brokerage_package, search);
  }

  @UseGuards(JwtAuthGuard)
  @Delete("package-varient/:packageId")
  @HttpCode(201)
  async removePackageProductVarient(
    @Param('packageId') packageId: number,
    @Query('package_varient_id') package_varient_id: number,
  ) {
    return this.packageService.removePackageVarient(packageId, package_varient_id);
  }


  @UseGuards(JwtAuthGuard)
  @Get('package-varient/:package_id')
  @HttpCode(200)
  async getPackageList(
    @Param('package_id') package_id: number,
    @Query('market_id') market_id: number,
    @Query('discount_id', ParseIntPipe) discount_id: number,
    @Query('squarefoot') squarefoot: number,
    @Query('search') search: string,
    @Pager() pagination: IPagination,
  ) {
    
    return this.packageService.getPackageVarientByPackageId(package_id, market_id, discount_id, squarefoot, search, pagination);
  }

  @UseGuards(JwtAuthGuard)
  @Post('package-varient/:package_id')
  @HttpCode(201)
  async addProductVarientToPackage(
    @Param('package_id') package_id: number,
    @Body() insertProductVarientPackageDto: InsertProductVarientPackageDto
  ) {
    return this.packageService.addProductVarientToPackage(insertProductVarientPackageDto, package_id);
  }


  @UseGuards(JwtAuthGuard)
  @Post('')
  @HttpCode(200)
  async createPackage(
    @Body() packageCreateDto: PackageCreateDto
  ) {
    return this.packageService.createPackage(packageCreateDto);
  }


  @UseGuards(JwtAuthGuard)
  @Put(':packageId')
  @HttpCode(201)
  async updatePackage(
    @Param('packageId') packageId: number,
    @Body() packageUpdateDto: PackageUpdateDto,
    @Request() req
  ) {
    return this.packageService.updatePackage(packageId, packageUpdateDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('package-type')
  @HttpCode(200)
  async getPackageType(
    @Request() req
  ) {
    return this.packageService.getPackageType(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':packageId')
  @HttpCode(200)
  async getPackageById(
    @Param("packageId") packageId: number,
  ) {
    return this.packageService.getPackageById(packageId);
  }


  @UseGuards(JwtAuthGuard)
  @Delete(":packageId")
  @HttpCode(201)
  async deleteCustomPackage(
    @Param('packageId') packageId: number
  ) {
    return this.packageService.deleteCustomPackage(packageId);
  }


}
