import { Body, ClassSerializerInterceptor, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query, Request, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { Sorter } from "src/core/sort/decorators/sort.decorator";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { CreateDiscountCodeDTO } from "../dto/createDiscountCode.dto";
import { UpdateDiscountCodeDTO } from "../dto/updateDiscountCode.dto";
import { DiscountService } from "../services/discount.service";
import { GetDiscountsDto } from "../dto/getDiscounts.dto";

@Controller('discountcode')
export class DiscountController {
    constructor( private discountService:DiscountService,) { }

    @UseGuards(JwtAuthGuard)
    @Get('')
    @HttpCode(200)
    async getDiscountCodeList(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query() query: GetDiscountsDto
    ) {
        return await this.discountService.getDiscountCodeList(req.user.userId, pagination, query.code, query.filter ? query.filter.date : undefined);
    }

    @UseGuards(JwtAuthGuard)
    @Get('listing')
    @HttpCode(200)
    async getListingList(
        // @Param('id') ids: string, 
        @Pager() pagination: IPagination,
        @Query() query: any,
        @Query('ids') ids: number[],
    ) {
        return await this.discountService.getListing(ids,pagination, query.search,query.filter ? query.filter.date : undefined);
    }


    @UseGuards(JwtAuthGuard)
    @Post('')
    @HttpCode(200)
    async createDiscountCode(
        @Request() req,
        @Body() createDiscountCodeDto: CreateDiscountCodeDTO
    ) {
        return await this.discountService.createDiscountCode(createDiscountCodeDto, req.user.userId);
    }

 
    @UseGuards(JwtAuthGuard)
    @Put('/:discount_id')
    @HttpCode(200)
    async updateDiscountCode(
        @Request() req,
        @Param("discount_id") discount_id, 
        @Body() updateDiscountCodeDTO: UpdateDiscountCodeDTO
    ) {
        return await this.discountService.updateDiscountCode(updateDiscountCodeDTO, req.user.userId, discount_id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('/validate/:discount_code')
    @HttpCode(200)
    async validateDiscountCode(
        @Request() req,
        @Param("discount_code") discount_code, 
        @Query('zipcode') zipcode: string,
    ) {
        return await this.discountService.validateDiscountCode(discount_code, zipcode, req.user.userId);
    }

  
    @UseGuards(JwtAuthGuard)
    @Delete('/:discount_id')
    @HttpCode(200)
    async deleteDiscountCode(
        @Request() req,
        @Param("discount_id") discount_id, 
    ) {
        return await this.discountService.deleteDiscountCode(discount_id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('/package/:discount_id')
    @HttpCode(200)
    async getDiscountcodePackageServiceByPackageId(
        @Request() req,
        @Param("discount_id") discount_id, 
        @Query('package_id') package_id: number,
        @Query('market_id') market_id: number,
        @Query('squarefoot') squarefoot: number,
        @Query('search') search: string,
        @Pager() pagination: IPagination,
    ) {
        return await this.discountService.getDiscountcodePackageServiceByPackageId(package_id, discount_id, market_id,  squarefoot, search, pagination);
    }


    @UseGuards(JwtAuthGuard)
    @Get('/product/:discount_id')
    @HttpCode(200)
    async getDiscountcodeServicesByDiscountId(
        @Request() req,
        @Param("discount_id") discount_id, 
        @Query('market_id') market_id: number,
        @Query('squarefoot') squarefoot: number,
        @Query('search') search: string,
        @Pager() pagination: IPagination,
    ) {
        return await this.discountService.getDiscountcodeServicesByDiscountId(discount_id, market_id,  squarefoot, search, pagination);
    }


    

    @UseGuards(JwtAuthGuard)
    @Get('/:discount_id')
    @HttpCode(200)
    async getDiscountCodeByID(
        @Request() req,
        @Param("discount_id") discount_id, 
    ) {
        return await this.discountService.getDiscountCodeByID(discount_id);
    }


    

    
}