import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Post,
    Put,
    Query,
    Req,
    UploadedFile,
    UseGuards,
    UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "src/modules/user/decorator/roles.decorator";
import { Role } from "src/modules/user/enum/role.enum";
import { RolesGuard } from "src/modules/user/guard/roles.guard";
import { CreateProductDTO } from "../dto/createProduct.dto";
import { CreateProductVatiantDTO } from "../dto/createProductVarient.dto";
import { InsertZipCodePrice } from "../dto/insertZipcodePrice.dto";
import { UpdateZipCodePrice } from "../dto/updateZipCodePrice.dto";
import { ProductService } from "../services/product.service";
import { ZipCodeService } from "../services/zipcode.service";
import { Request } from 'express';
import { Product } from "../entities/product.entity";
import { ProductVariantPrice } from "../entities/product-variant-price.entity";
import { PricingZipCode } from "../entities/pricing-zip-code.entity";
import { ProductType } from "../entities/product-addon-type.entity";
import { PaginatedDataDTO } from "../../../core/pagination/dtos/paginated-data.dto";
import { DeleteResult } from "typeorm";
import { SquareFoot } from "../entities/squarefoot.entity";
import { ProductVariantTime } from "../entities/product-variant-time.entity";
import { ProductCountDto } from "../dto/createProductCount.dto";
import { EnServiceTimeBudget } from "../entities/en-service-time-budget.entity";

@Controller('product')
export class ProductController {
    constructor(
        private productService: ProductService,
        private zipCodeService: ZipCodeService,
    ) {
    }

    @UseGuards(JwtAuthGuard)
    @Get('')
    @HttpCode(200)
    async getProductList(
        @Pager() pagination: IPagination,
        @Req() req: Request,
        @Query('squarefoot') squarefoot: number,
        @Query('discount_code') discount_code: string,
        @Query('zip_code') zip_code: string,
        @Query('market') market: number,
        @Query('name') name: string,
        @Query('address') address: string,
        @Query('state') state: string,
        @Query('city') city: string,

    ): Promise<PaginatedDataDTO<Product>> {
        return this.productService.getProductList(req.user && req.user['userId'], squarefoot, discount_code, zip_code, pagination, market, name, address, state, city);
    }

    @Get('squarefoot')
    @HttpCode(200)
    async getSquareFootRange(): Promise<SquareFoot[]> {
        return this.productService.getSquareFootRange();
    }

    @UseGuards(JwtAuthGuard)
    @Get('product-varient')
    @HttpCode(200)
    async getProductVarientList(
        @Query('discount_id') discount_id: number,
        @Pager() pagination: IPagination,
        @Query('market') market: number,
        @Query('product_id') product_id: number,
        @Query('squarefoot') squarefoot: number,
        @Query('search') search: string,
    ): Promise<PaginatedDataDTO<ProductVariantPrice>> {
        return this.productService.getProductVarientList(market, discount_id, product_id, squarefoot, search, pagination);
    }

    @UseGuards(JwtAuthGuard)
    @Get('product-varient-v2')
    @HttpCode(200)
    async getProductVarientListV2(
        @Query('discount_id') discount_id: number,
        @Pager() pagination: IPagination,
        @Query('market') market: number,
        @Query('product_id') product_id: number,
        @Query('squarefoot') squarefoot: number,
        @Query('search') search: string,
    ): Promise<PaginatedDataDTO<Product>> {
        return this.productService.getProductVarientListV2(market, discount_id, product_id, squarefoot, search, pagination);
    }

    @UseGuards(JwtAuthGuard)
    @Get('product-varient-time')
    @HttpCode(200)
    async getProductVarientTimeList(
        @Query('discount_id') discount_id: number,
        @Pager() pagination: IPagination,
        @Query('market') market: number,
        @Query('product_id') product_id: number,
        @Query('squarefoot') squarefoot: number,
        @Query('search') search: string,
    ): Promise<PaginatedDataDTO<Product>> {
        return this.productService.getProductVarientTimeList(market, discount_id, product_id, squarefoot, search, pagination);
    }

    @UseGuards(JwtAuthGuard)
    @Get('product-count')
    @HttpCode(200)
    async getProductCountList(
        @Pager() pagination: IPagination,
        @Query('product_id') product_id: number,
        @Query('squarefoot') squarefoot: number,
        @Query('search') search: string,
    ): Promise<PaginatedDataDTO<EnServiceTimeBudget >> {
        return this.productService.getProductCountList(  product_id, squarefoot, search, pagination);
    }

    @UseInterceptors(FileInterceptor('image'))
    @Post('photo')
    @HttpCode(201)
    async uploadProductImage(
        @UploadedFile() image: Express.Multer.File,
    ): Promise<any> {
        return this.productService.uploadProductImage(image);
    }

    @UseInterceptors(FileInterceptor('video'))
    @Post('video')
    @HttpCode(201)
    async uploadProductVideo(
        @UploadedFile() video: Express.Multer.File,
    ): Promise<any> {
        return this.productService.uploadProductVideo(video);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post('')
    @HttpCode(201)
    async createProduct(@Body() createProductDTO: CreateProductDTO): Promise<Product> {
        return this.productService.createProduct(createProductDTO);
    }


    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put(':product_id')
    @HttpCode(201)
    async updateProduct(@Body() createProductDTO: CreateProductDTO, @Param("product_id") product_id: number): Promise<Product> {
        return this.productService.updateProduct(createProductDTO, product_id);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post('product-variant')
    @HttpCode(201)
    async createProductVariant(@Body() createProductVatiantDTO: CreateProductVatiantDTO,): Promise<ProductVariantPrice> {
        return this.productService.addProductVarientPrice(createProductVatiantDTO);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post('time-variant')
    @HttpCode(201)
    async createProductTimeVariant(@Body() createProductVatiantDTO: CreateProductVatiantDTO,): Promise<ProductVariantTime> {
        return this.productService.addProductVarientTime(createProductVatiantDTO);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post('product-count')
    @HttpCode(201)
    async createProductCount(@Body() productCountDto: ProductCountDto,): Promise<EnServiceTimeBudget> {
        return this.productService.addProductCount(productCountDto);
    }
    
    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put('product-variant/:product_variant_id')
    @HttpCode(201)
    async updateProductVariant(
        @Body() createProductVatiantDTO: CreateProductVatiantDTO,
        @Param("product_variant_id") product_variant_id: number
    ): Promise<ProductVariantPrice> {
        return this.productService.updateProductVarientPrice(createProductVatiantDTO, product_variant_id);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put('time-variant/:product_variant_id')
    @HttpCode(201)
    async updateTimeVariant(
        @Body() createProductVatiantDTO: CreateProductVatiantDTO,
        @Param("product_variant_id") product_variant_id: number
    ): Promise<ProductVariantTime> {
        return this.productService.updateProductVarientTime(createProductVatiantDTO, product_variant_id);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put('product-count/:product_variant_id')
    @HttpCode(201)
    async updateProductCount(
        @Body() productCountDto: ProductCountDto,
        @Param("product_variant_id") product_variant_id: number
    ): Promise<EnServiceTimeBudget> {
        return this.productService.updateProductCount(productCountDto, product_variant_id);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete('product-variant/:product_variant_id')
    @HttpCode(201)
    async deleteProductVariant(@Param("product_variant_id") product_variant_id: number): Promise<DeleteResult> {
        return this.productService.deleteProductVarientPrice(product_variant_id);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete('time-variant/:product_variant_id')
    @HttpCode(201)
    async deleteProductVariantTime(@Param("product_variant_id") product_variant_id: number): Promise<DeleteResult> {
        return this.productService.deleteProductVarientTime(product_variant_id);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete('product-count/:product_variant_id')
    @HttpCode(201)
    async deleteProductCount(@Param("product_variant_id") product_variant_id: number): Promise<DeleteResult> {
        return this.productService.deleteProductCount(product_variant_id);
    }

    @UseGuards(JwtAuthGuard)
    @Put('')
    @HttpCode(201)
    async insertOrderCart(@Body() createProductDTO: CreateProductDTO,): Promise<Product> {
        return this.productService.createProduct(createProductDTO);
    }


    @UseGuards(JwtAuthGuard)
    @Delete('')
    @HttpCode(201)
    async validateDiscountCode(@Body() body: any): Promise<Product> {
        return this.productService.createProduct(body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('product-photos')
    @HttpCode(201)
    async addProductPhotos(@Body() body: any): Promise<void> {
        return this.productService.addProductPhotos(body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('product-videos')
    @HttpCode(201)
    async addProductVideos(@Body() body: any): Promise<Product> {
        return this.productService.addProductVideos(body);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('product-photos')
    @HttpCode(201)
    async deleteProductPhotos(@Body() body: any): Promise<void> {
        return this.productService.deleteProductPhotos(body);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('product-videos')
    @HttpCode(201)
    async deleteProductVideos(@Body() body: any): Promise<void> {
        return this.productService.deleteProductVideos(body);
    }

    @UseGuards(JwtAuthGuard)
    @Get('product-featured')
    @HttpCode(201)
    async getProductFeatured(): Promise<Product[]> {
        return this.productService.getFeaturedProduct();
    }

    @Get('markets')
    @HttpCode(200)
    async getMarketList() {
        return this.productService.getMarketList();
    }

    @Get('product-type')
    @HttpCode(200)
    async getProductType(): Promise<ProductType[]> {
        return this.productService.getProductType();
    }


    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseGuards(JwtAuthGuard)
    @Get('zipcode')
    @HttpCode(200)
    async getAllZipcodePrice(
        @Pager() pagination: IPagination,
        @Query('market') market: number,
        @Query('brokerageId') brokerageId: number,
        @Query('customerId') customerId: number,
        @Query('search') searchText: string,
    ): Promise<PaginatedDataDTO<PricingZipCode>> {
        return this.zipCodeService.getAllZipcodePrice(pagination, market, brokerageId, customerId, searchText);
    }


    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseGuards(JwtAuthGuard)
    @Post('zipcode')
    @HttpCode(200)
    async insertZipcodePrice(
        @Body() insertZipCodePrice: InsertZipCodePrice,
        @Query('brokerageId') brokerageId: number,
        @Query('customerId') customerId: number,
    ): Promise<void> {
        return this.zipCodeService.insertZipCodePrice(insertZipCodePrice, brokerageId, customerId);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseGuards(JwtAuthGuard)
    @Put('zipcode/:zipcodeId')
    @HttpCode(200)
    async updateZipcodePrice(
        @Param('zipcodeId') zipcodeId: number,
        @Body() updateZipCodePrice: UpdateZipCodePrice,
    ): Promise<void> {
        return this.zipCodeService.updateZipcodePrice(updateZipCodePrice, zipcodeId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseGuards(JwtAuthGuard)
    @Get('zipcode/:zipcodeId')
    @HttpCode(200)
    async getZipCodeById(@Param('zipcodeId') zipcodeId: number): Promise<PricingZipCode> {
        return this.zipCodeService.getZipCodeById(zipcodeId);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseGuards(JwtAuthGuard)
    @Delete('zipcode/:zipcodeId')
    @HttpCode(200)
    async deleteZipcodePrice(@Param('zipcodeId') zipcodeId: number): Promise<void> {
        return this.zipCodeService.deleteZipcodePrice(zipcodeId);
    }

    @UseGuards(JwtAuthGuard)
    @Get('zipcode-price/:zipcode')
    @HttpCode(200)
    async getZipCodePrice(
        @Param('zipcode') zipcode: string,
        @Query('address') address: string,
        @Query('state') state: string,
        @Query('city') city: string,
        @Req() req: Request): Promise<PricingZipCode> {
        return this.zipCodeService.getZipCodePrice(zipcode, req.user ? req.user['userId'] : null, address, state, city);
    }

    @UseGuards(JwtAuthGuard)
    @Get('product-varient/:product_varient_id')
    @HttpCode(200)
    async getProductVarientById(
        @Param('product_varient_id') product_varient_id: number,
    ): Promise<ProductVariantPrice> {
        return this.productService.getProductVarientById(product_varient_id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('time-varient/:time_varient_id')
    @HttpCode(200)
    async getProductVarientTimeById(
        @Param('time_varient_id') product_varient_id: number,
    ): Promise<ProductVariantTime> {
        return this.productService.getProductVarientTimeById(product_varient_id);
    }
    @UseGuards(JwtAuthGuard)
    @Get('product-count/:time_varient_id')
    @HttpCode(200)
    async getProductCountById(
        @Param('time_varient_id') product_varient_id: number,
    ): Promise<EnServiceTimeBudget> {
        return this.productService.getProductCountById(product_varient_id);
    }

    @UseGuards(JwtAuthGuard)
    @Get(':product_id')
    @HttpCode(200)
    async getProduct(
        @Param("product_id") product_id: number
    ): Promise<Product> {
        return this.productService.getProductById(product_id);
    }
}
