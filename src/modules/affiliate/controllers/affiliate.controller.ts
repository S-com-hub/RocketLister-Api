import { Body, ClassSerializerInterceptor, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Put, Query, Delete, Request, UploadedFile, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { Sorter } from "src/core/sort/decorators/sort.decorator";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "src/modules/user/decorator/roles.decorator";
import { Role } from "src/modules/user/enum/role.enum";
import { RolesGuard } from "src/modules/user/guard/roles.guard";
import { Affiliate } from "../entities/affiliate.entity";
import { AffiliateReferral } from "../entities/affiliate-referral.entity";
import { CreateAffiliateDTO } from "../dto/createAffiliate.dto";
import { UpdateAffiliateDTO } from "../dto/updateAffiliate.dto";
import { CreateAffiliateReferralDTO } from "../dto/createAffiliateReferral.dto";
import { UpdateAffiliateReferralDTO } from "../dto/updateAffiliateReferral.dto";
import { AffiliateService } from "../services/affiliate.service";
import { UpdateLandingPageBindingDTO } from "../dto/updateLandingPageBinding.dto";
import { UpdateLandingPageComponentBindingDTO } from "../dto/updateLandingPageComponentBinding.dto";
import { LandingPageBinding } from "../entities/landing-page-binding.entity";
import { LandingPage } from "../entities/landing-page.entity";
import { LandingPageAssetType } from "../../../enums/landing-page-asset-type.enum";
import { DefaultLandingPageComponentBindingDTO } from "../dto/defaultLandingPageComponentBinding.dto";
import { UpdatePasswordRequestDTO } from "src/modules/auth/dto/updatePasswordRequest.dto";


@Controller('affiliate')
export class AffiliateController {
    constructor(
        private affiliateService:AffiliateService,) { }


    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('')
    @HttpCode(200)
    async getAffiliateList(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string,
        @Query('market') market: number,
        @Query('affiliate_type') affiliate_type: string,
        @Query('affiliate_status') affiliate_status: string,
        ) {
        return this.affiliateService.getAffiliateList(pagination, name, market, affiliate_type, affiliate_status);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/links')
    @HttpCode(200)
    async getAffiliateLinks() {
        return this.affiliateService.getAffiliateLinks();
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/landing-page')
    @HttpCode(200)
    async getLandingPages(@Request() req) {
        const result = await this.affiliateService.getLandingPages();
        return result.list;
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/config')
    @HttpCode(200)
    async getAffiliateConfig(@Request() req) {
        return await this.affiliateService.getCurrentAffiliateConfig(true);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('/landing-page/:id')
    @HttpCode(200)
    async updateLandingPage(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return this.affiliateService.updateLandingPage(id, req.body);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Delete('/landing-page/:id')
    @HttpCode(200)
    async deleteLandingPage(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return this.affiliateService.deleteLandingPage(id);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('/landing-page')
    @HttpCode(200)
    async addLandingPage(@Request() req) {
        return this.affiliateService.addLandingPage(req.body);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/landing-page/list')
    @HttpCode(200)
    async getLandingPageList(
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string = '',
    ) {

        return this.affiliateService.getLandingPages(pagination, name);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get(':affiliateId/landing-page-asset')
    @HttpCode(200)
    async getLandingPageAssets(
        @Request() req,
        @Param("affiliateId") affiliateId: number,
        @Query('asset_type') assetType: LandingPageAssetType = LandingPageAssetType.image
    ) {
        return this.affiliateService.getLandingPageAssets(Number(affiliateId), assetType);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image'))
    @Post(':affiliateId/landing-page-asset')
    @HttpCode(200)
    async uploadLandingPageAsset(
        @Request() req,
        @Param("affiliateId") affiliateId: number,
        @Query('asset_type') assetType: LandingPageAssetType = LandingPageAssetType.image,
        @Query('name') name: string,
        @Query('title') title: string,
        @UploadedFile() image: Express.Multer.File
    ) {
        return this.affiliateService.uploadLandingPageAsset(affiliateId, assetType, image, name, title);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('video'))
    @Post(':affiliateId/landing-page-asset/video')
    @HttpCode(200)
    async uploadLandingPageVideoAsset(
        @Request() req,
        @Param("affiliateId") affiliateId: number,
        @Query('asset_type') assetType: LandingPageAssetType = LandingPageAssetType.image,
        @Query('name') name: string,
        @Query('title') title: string,
        @UploadedFile() video: Express.Multer.File
    ) {
        return this.affiliateService.uploadLandingPageAsset(affiliateId, LandingPageAssetType.video, video, name, title);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get(':affiliateId')
    @HttpCode(200)
    async getAffiliateById(@Request() req, @Param("affiliateId") affiliateId) {

        return this.affiliateService.getAffiliateById(affiliateId);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get(':affiliateId/public')
    @HttpCode(200)
    async getAffiliatePublicById(@Request() req, @Param("affiliateId") affiliateId) {

        return this.affiliateService.getAffiliatePublicById(affiliateId);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get(':affiliateId/landing-page')
    @HttpCode(200)
    async getAffiliateLandingPage(@Request() req, @Param("affiliateId") affiliateId) {

        return this.affiliateService.getAffiliateLandingPage(affiliateId);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/landing-page/0')
    @HttpCode(200)
    async getAffiliateLandingPageByContentId(@Request() req, @Query("content_id") content_id: string) {

        return this.affiliateService.getLandingPageByContentId(content_id);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/landing-page/:id')
    @HttpCode(200)
    async getAffiliateLandingPageById(@Request() req, @Param("id") id: number) {

        return this.affiliateService.getLandingPageById(id);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/landing-page/:id/components')
    @HttpCode(200)
    async getLandingPageComponents(@Request() req, @Param("id") id: number) {
        return this.affiliateService.getLandingPageComponents(id);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Post('/landing-page/:id/components')
    @HttpCode(200)
    async updateLandingPageComponents(@Request() req, @Param("id") id: number) {
        return this.affiliateService.updateLandingPageComponents(id, req.body?.components);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/landing-page/:name/binding')
    @HttpCode(200)
    async getDefaultLandingPageBinding(@Request() req, @Param("name") name: string) {
        return await this.affiliateService.getDefaultLandingPageBinding(name);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Put(':affiliateId/landing-page-binding')
    @HttpCode(200)
    async updateLandingPageBinding(
        @Request() req, 
        @Param("affiliateId") affiliateId,
        @Body() landing_page_binding: UpdateLandingPageBindingDTO
    ) {
        return this.affiliateService.updateLandingPageBinding(affiliateId, landing_page_binding);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Put(':affiliateId/landing-page-component-bindings')
    @HttpCode(200)
    async updateLandingPageComponentBindings(
        @Body() landing_page_component_bindings: UpdateLandingPageComponentBindingDTO[],
        @Request() req, 
        @Param("affiliateId") affiliateId
    ) {
        return this.affiliateService.updateLandingPageComponentBindings(affiliateId, landing_page_component_bindings);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post(':affiliateId/landing-page-binding')
    @HttpCode(200)
    async bindLandingPage(
        @Query('landing_page_id') landing_page_id: number,
        @Request() req, 
        @Param("affiliateId") affiliateId
    ) {
        return this.affiliateService.bindLandingPage(Number(affiliateId), Number(landing_page_id));
    }
    
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('customer/:customerId')
    @HttpCode(200)
    async getAffiliateByCustomerId(@Request() req, @Param("customerId") customerId) {

        return this.affiliateService.getAffiliateByCustomerId(customerId);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('brokerage/:brokerageId')
    @HttpCode(200)
    async getAffiliateByBrokerageId(@Request() req, @Param("brokerageId") brokerageId) {

        return this.affiliateService.getAffiliateByBrokerageId(brokerageId);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('title-company/:titleCompanyId')
    @HttpCode(200)
    async getAffiliateByTitleCompanyId(@Request() req, @Param("titleCompanyId") titleCompanyId) {

        return this.affiliateService.getAffiliateByTitleCompanyId(titleCompanyId);
    }


    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get(':affiliateId/referrals')
    @HttpCode(200)
    async getAffiliateReferrals(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string,
        @Query('status') status: string,
        @Param("affiliateId") affiliateId: number,
    )  {
        return this.affiliateService.getAffiliateReferrals(affiliateId, pagination, name, status);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get(':affiliateId/transactions')
    @HttpCode(200)
    async getAffiliateTransactions(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string,
        @Query('status') status: string,
        @Param("affiliateId") affiliateId: number,
    )  {
        return this.affiliateService.getAffiliateTransactions(affiliateId, pagination, name, status);
    }

    @UseInterceptors(ClassSerializerInterceptor)
    @Get('/link')
    @HttpCode(200)
    async getAffiliateByLink(@Param("affiliate_link") affiliateLink) {
        return this.affiliateService.getAffiliateByLink(affiliateLink);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Delete(':affiliateId')
    @HttpCode(200)
    async deleteAffiliate(
        @Request() req,
        @Param("affiliateId") affiliateId,
    ) {
        return this.affiliateService.removeAffiliate(affiliateId);
    }

   @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Delete('/referral/:affiliateReferralId')
    @HttpCode(200)
    async deleteAffiliateReferral(
        @Request() req,
        @Param("affiliateReferralId") affiliateReferralId,
    ) {
        return this.affiliateService.removeAffiliateReferral(affiliateReferralId);
    }

    @UseGuards(JwtAuthGuard)
    @Put(':affiliateId')
    @HttpCode(201)
    async updateAffiliate(
        @Body() updateAffiliateDTO: UpdateAffiliateDTO,
        @Param("affiliateId") affiliateId,
        @Request() req) {
        return this.affiliateService.updateAffiliate(updateAffiliateDTO, affiliateId);
    }

    @UseGuards(JwtAuthGuard)
    @Put('/referral/:affiliateReferralId')
    @HttpCode(201)
    async updateAffiliateReferral(
        @Body() updateAffiliateReferralDTO: UpdateAffiliateReferralDTO,
        @Param("affiliateReferralId") affiliateReferralId,
        @Request() req) {
        return this.affiliateService.updateAffiliateReferral(updateAffiliateReferralDTO, affiliateReferralId);
    }

    @Post('')
    @HttpCode(200)
    async saveAffiliate(
        @Body() createAffiliateDTO: CreateAffiliateDTO,
        @Request() req
    ) {
        return this.affiliateService.createAffiliate(createAffiliateDTO);
    }

    @Post('/referral')
    @HttpCode(200)
    async saveAffiliateReferral(
        @Body() createAffiliateReferralDTO: CreateAffiliateReferralDTO,
        @Request() req
    ) {
        return this.affiliateService.createAffiliateReferral(createAffiliateReferralDTO);
    }
 
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('/:affiliateId/send-credits')
    @HttpCode(200)
    async sendAffiliateCredits(
        @Body() body: any,
        @Param("affiliateId") affiliateId: number,
        @Request() req,
    ) {
        return this.affiliateService.transferAffiliateCredits(affiliateId, body.receivingCustomerId, Number(body.amount));
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('/transfer-credits')
    @HttpCode(200)
    async transferAffiliateCredits(
        @Body() body: any,
        @Param("affiliateId") affiliateId: number,
        @Request() req,
    ) {
        return this.affiliateService.transferAffiliateCredits(body.sendingAffiliateId, body.receivingCustomerId, Number(body.amount), true);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('/adjust-credits')
    @HttpCode(200)
    async adjustAffiliateCredits(
        @Body() body: any,
        @Request() req,
    ) {
        return this.affiliateService.adjustAffiliateCredits(body.affiliateId, Number(body.amount), body.description);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('update-password')
    @HttpCode(200)
    async updatePassword(@Request() req, @Body() body: UpdatePasswordRequestDTO) {
        return this.affiliateService.updatePassword(req.user.userId, body);
    }
}