import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Post,
    Put,
    Query,
    Request,
    UploadedFile,
    UseGuards,
    UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { RegisterRequestDTO } from "src/modules/auth/dto/registerRequest.dto";
import { UpdateCustomerRequestDTO } from "src/modules/auth/dto/UpdateCustomerRequest.dto";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "../decorator/roles.decorator";
import { CreateBrokerageDTO } from "../dto/createBrokerage.dto";
import { CreateTitleComapnyDTO } from "../dto/createTitleCompany.dto";
import { CustomerPaymentDTO } from "../dto/customerPayment.dto";
import { CustomerPickupLocationDTO } from "../dto/customerPickupLocation.dto";
import { Role } from "../enum/role.enum";
import { RolesGuard } from "../guard/roles.guard";
import { BrokerService } from "../services/broker.service";
import { CustomerPaymentService } from "../services/customer-payment.service";
import { CustomerService } from "../services/customer.service";
import { TitleCompanyService } from "../services/title-company.service";
import { Sorter } from '../../../core/sort/decorators/sort.decorator';

@Controller('user')
export class CustomerController {
    constructor(private customerService: CustomerService,
        private customerPaymentService: CustomerPaymentService,
        private brokerService: BrokerService,
        private titleCompanyService: TitleCompanyService,) {
    }

    // @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('customer')
    @HttpCode(200)
    async getUserList(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string,
        @Query('brokerageId') brokerageId: number,
        @Query('marketId') marketId: number,
    ) {
        return this.customerService.getUserList(req.user.userId, pagination, name, brokerageId, marketId);
    }

    //@UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image'))
    @Post('customer/headshot')
    @HttpCode(201)
    async customerHeadShotUpload(
        @UploadedFile() image: Express.Multer.File,
        @Body() body: any
    ) {
        return this.customerService.uploadCustomerProfileImage(image, "headshot", body.customer_id);
    }

    @UseInterceptors(FileInterceptor('image'))
    @Post('customer/marketing_alt/headshot')
    @HttpCode(201)
    async customerMarketingAltHeadShotUpload(
        @UploadedFile() image: Express.Multer.File,
        @Body() body: any
    ) {
        return this.customerService.uploadCustomerProfileImage(image, "marketing_alt", body.customer_id);
    }

    //@UseGuards(JwtAuthGuard)
    @UseInterceptors(FileInterceptor('image'))
    @Post('customer/logo')
    @HttpCode(201)
    async customerLogoUpload(
        @UploadedFile() image: Express.Multer.File,
        @Body() body: any
    ) {
        return this.customerService.uploadCustomerProfileImage(image, "logo", body.customer_id);
    }

    @UseGuards(JwtAuthGuard)
    @Get('customer/linkaccount')
    @HttpCode(200)
    async getLinkAccount(
        @Body() body: any,
        @Request() req
    ) {
        return this.customerService.getLinkAccount(req.user.userId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get('customer/linkaccount/subaccount/:customerId')
    @HttpCode(200)
    async getlinkAccountPayment(
        @Param("customerId") customerId,
        @Request() req) {
        return this.customerService.getLinkAccount(customerId)
        // return this.userService.getLinkAccountUserList(customerId);
    }

    @Roles(Role.Admin, Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get('customer/linkaccount/:customerId')
    @HttpCode(200)
    async getlinkAccount(
        @Param("customerId") customerId,
        @Request() req) {
        return this.customerService.getLinkAccount(customerId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post('customer/linkaccount')
    @HttpCode(201)
    async addLinkAccount(
        @Query('parentId') parentId: number,
        @Query('customerId') customerId: number,
        @Body() body: any,
        @Request() req
    ) {
        return this.customerService.addLinkAccountProfile(parentId, customerId, body);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete('customer/linkaccount')
    @HttpCode(201)
    async deleteLinkAccount(
        @Query('parentId') parentId: number,
        @Query('customerId') customerId: number,
        @Request() req
    ) {
        return this.customerService.removeLinkAccountProfile(parentId, customerId);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('customer/paymentprofile')
    @HttpCode(200)
    async getPaymentProfile(
        @Body() body: any,
        @Query('childAccountId') childAccountId: number,
        @Request() req,
        @Query('userId') userId?:string
    ) {
        if (userId) {
            return this.customerService.getPaymentProfile(+userId, childAccountId);
        } else {
            return this.customerService.getPaymentProfile(req.user.userId, childAccountId);
        }

    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('customer/paymentbilling/:cardId')
    @HttpCode(200)
    async getPaymentProfileAddress(
        @Param("cardId") cardId,
        @Request() req,
        @Query('id') id?:string,
    ) {
        if (id) {
            return  this.customerService.getCustomerBillingInformation(+id, cardId);
          
        } else {
            return this.customerService.getCustomerBillingInformation(req.user.userId, cardId);
        }
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('customer/token-user')
    @HttpCode(200)
    async getUserByToken(@Request() req) {
        return this.customerService.getUserById(req.user.userId, null);
    }

    @Roles(Role.Admin, Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('customer/:customerId')
    @HttpCode(200)
    async getUser(@Request() req, @Param("customerId") customerId) {

        return this.customerService.getUserById(req.user.userId, customerId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('customer')
    @HttpCode(201)
    async registerUser(
        @Body() registerRequestDTO: RegisterRequestDTO,
        @Request() req
    ) {
        return this.customerService.registerUser(registerRequestDTO, req.user.userId);
    }

    @Roles(Role.Admin, Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Delete('customer/:customerId')
    @HttpCode(200)
    async deleteCustomer(
        @Request() req,
        @Param("customerId") customerId,
    ) {
        return this.customerService.removeCustomer(customerId);
    }

    @Roles(Role.Admin, Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Put('customer/:customerId')
    @HttpCode(201)
    async updateUser(
        @Body() customerUpdateRequestDTO: UpdateCustomerRequestDTO,
        @Request() req,
        @Param("customerId") customerId,
    ) {
        return this.customerService.updateUser(req.user.userId, customerUpdateRequestDTO, customerId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('inventory/pickup')
    @HttpCode(201)
    async savePickUpLocation(
        @Body() body: CustomerPickupLocationDTO,
        @Request() req
    ) {
        return this.customerService.processInventoryPickupRequest(req.user.userId, body);
    }

    @Get('brokerage')
    @HttpCode(200)
    async getBrokerage(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Query('name') name: string,
        @Query('marketId') markeId: number,
    ) {
        return this.brokerService.getBrokerageList(name, markeId, pagination);
    }

    @UseInterceptors(FileInterceptor('image'))
    @Post('brokerage/logo')
    @HttpCode(201)
    async uploadBrokerageIcon(
        @UploadedFile() image: Express.Multer.File,
    ) {
        return this.brokerService.uploadBrokerageIcon(image);
    }

    @Roles(Role.Admin, Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get('brokerage/:brokerageId')
    @HttpCode(200)
    async getBrokerageById(
        @Param("brokerageId") brokerageId,
        @Request() req
    ) {
        return this.brokerService.getBrokerageById(brokerageId);
    }

    @Post('brokerage')
    @HttpCode(200)
    async saveBrokerage(
        @Body() createBrokerageDTO: CreateBrokerageDTO,
        @Request() req
    ) {
        return this.brokerService.createBrokerage(createBrokerageDTO);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete('brokerage/:brokerageId')
    @HttpCode(200)
    async deleteBrokerage(
        @Param("brokerageId") brokerageId,
        @Request() req
    ) {
        return this.brokerService.removeBrokerage(brokerageId);
    }

    @Get('brokerage/customer-list/:brokerageId')
    @HttpCode(200)
    async getBrokerageListById(
        @Param("brokerageId") brokerageId,
        @Request() req
    ) {
        return this.brokerService.getBrokerageListById(brokerageId);
    }

    @UseGuards(JwtAuthGuard)
    @Get('payment/merchant')
    @HttpCode(200)
    async getPaymentMerchantDetails(
        @Body() body: any,
        @Request() req
    ) {
        // return await this.customerPaymentService.getMerchantDetails();
    }

    @Roles(Role.Admin, Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put('brokerage/:brokerageId')
    @HttpCode(201)
    async updateBrokerage(
        @Body() updateBrokerageDTO: CreateBrokerageDTO,
        @Param("brokerageId") brokerageId,
        @Request() req
    ) {
        return this.brokerService.updateBrokerage(updateBrokerageDTO, brokerageId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('save-card')
    @HttpCode(201)
    async saveCardDetails(
        @Body() body: CustomerPaymentDTO,
        @Request() req,
        @Query('id') id?:string
    ) {
        if (id) {
            return await this.customerService.saveCustomerWithBillingInformation(+id, body);
        } else {
            return await this.customerService.saveCustomerWithBillingInformation(req.user.userId, body);
        }


    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Put('card/:cardId')
    @HttpCode(201)
    async updatePaymentCard(
        @Param("cardId") cardId,
        @Body() cardDetails: any,
        @Request() req,
        @Query('userId') userId?:string,
    ) {  
        if (userId) {
            await this.customerService.updateCustomerCardDetails(+userId, cardId, cardDetails);
        } else {
            await this.customerService.updateCustomerCardDetails(req.user.userId, cardId, cardDetails);
        }

    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Delete('card/:cardId')
    @HttpCode(201)
    async deletePaymentCard(
        @Param("cardId") cardId,
        @Request() req,
        @Query('userId') userId?:string,
    ) { 
        if (userId) {
            await this.customerService.deleteCustomerCardDetails(+userId, cardId);
        } else {
            await this.customerService.deleteCustomerCardDetails(req.user.userId, cardId);
        }

    }

    @Get('title-company/:titleCompanyId')
    @HttpCode(200)
    async getTitleCompanyById(
        @Param("titleCompanyId") titleCompanyId,
    ) {
        return await this.titleCompanyService.getTitleCompanyById(titleCompanyId);
    }

    @Get('title-company')
    @HttpCode(200)
    async getTitleCompanyList(
        @Sorter() sort: ISort,
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('name') name: string,
        @Query('marketId') marketId: number,
    ) {
        return await this.titleCompanyService.getTitleCompanyList(name, marketId, pagination);
    }

    @Post('title-company')
    @HttpCode(200)
    async createTitleCompany(
        @Body() createTitleComapnyDTO: CreateTitleComapnyDTO
    ) {
        return await this.titleCompanyService.createTitleCompany(createTitleComapnyDTO);
    }

    @UseInterceptors(FileInterceptor('image'))
    @Post('title-company/logo')
    @HttpCode(201)
    async uploadTitleCompanyIcon(
        @UploadedFile() image: Express.Multer.File,
    ) {
        return await this.titleCompanyService.uploadTitleCompanyIcon(image);
    }

    @UseGuards(JwtAuthGuard)
    @Put('title-company/:titleCompanyId')
    @HttpCode(200)
    async updateTitleCompany(
        @Param("titleCompanyId") titleCompanyId,
        @Body() createTitleCompanyDTO: CreateTitleComapnyDTO
    ) {
        return await this.titleCompanyService.updateTitleCompany(titleCompanyId, createTitleCompanyDTO);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('title-company/:titleCompanyId')
    @HttpCode(200)
    async deleteTitleCompany(
        @Param("titleCompanyId") titleCompanyId,
    ) {
        return await this.titleCompanyService.deleteTitleCompany(titleCompanyId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('customer/marketing-alt')
    @HttpCode(200)
    async addCustomerMarketingAlt(
        @Request() req,
        @Body() body
    ) {
        return await this.customerService.addMarketingAlt(req.user.userId, body);
    }

    @UseGuards(JwtAuthGuard)
    @Put('customer/marketing-alt/:altId')
    @HttpCode(200)
    async updateCustomerMarketingAlt(
        @Param("altId") altId,
        @Body() body
    ) {
        return await this.customerService.updateMarketingAlt(altId, body);
    }

    @UseGuards(JwtAuthGuard)
    @Delete('customer/marketing-alt/:altId')
    @HttpCode(200)
    async deleteCustomerMarketingAlt(
        @Param("altId") altId
    ) {
        return await this.customerService.updateMarketingAlt(altId, { is_deleted: true });
    }
}
