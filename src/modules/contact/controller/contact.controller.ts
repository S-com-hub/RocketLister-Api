import {
    Body,
    Controller,
    Get,
    HttpCode,
    Param,
    Post,
    UseGuards,
    Req,
    Put,
    Query,
    Delete, Patch,
    UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { IPagination, Pager } from "src/core/pagination";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { CreateContactDTO } from "../dto/createContact.dto";
import { UpdateContactDTO } from "../dto/updateContact.dto";
import { ContactService } from "../services/contact.service";
import { Request } from 'express';
import { SetPrimaryContactDTO } from "../dto/setPrimaryContact.dto";
import { CreateEnquiryDTO } from "../dto/createEnquiry.dto";
import { RequestQuoteDTO } from "../dto/requestQuote.dto";

@Controller("contact")
export class ContactController {
    constructor(private readonly contactService: ContactService) {
    }

    @UseGuards(JwtAuthGuard)
    @Post('')
    @HttpCode(201)
    async createContact(@Body() createContactDTO: CreateContactDTO) {
        return await this.contactService.addContact(createContactDTO);
    }

    @UseGuards(JwtAuthGuard)
    @Put('/:contact_id')
    @HttpCode(201)
    async updateContact(@Param("contact_id") contact_id: number, @Body() updateContactDTO: UpdateContactDTO) {
        return await this.contactService.updateContact(contact_id, updateContactDTO);
    }

    @UseGuards(JwtAuthGuard)
    @Patch('set-primary')
    @HttpCode(201)
    async sepPrimaryContact(@Body() primaryContactDTO: SetPrimaryContactDTO) {
        return await this.contactService.setPrimaryContact(primaryContactDTO);
    }

    // get all listings
    @UseGuards(JwtAuthGuard)
    @Get('')
    @HttpCode(200)
    async getContactList(
        @Pager() pagination: IPagination,
        @Req() req: Request,
        @Query('userId') userId: number,
        @Query('brokerageId') brokerageId: number,
        @Query('titleCompanyId') titleCompanyId: number,
    ) {
        return await this.contactService.getContact(
            pagination,
            userId || brokerageId || titleCompanyId ? userId : req.user['userId'],
            brokerageId,
            titleCompanyId
        );
    }

    // get all listings
    @UseGuards(JwtAuthGuard)
    @Get('/:contactId')
    @HttpCode(200)
    async getContactById(@Param('contactId') contactId: number) {
        return await this.contactService.getContactById(contactId);
    }

    // get all listings
    @UseGuards(JwtAuthGuard)
    @Delete('/:contactId')
    @HttpCode(200)
    async deleteContactById(@Param('contactId') contactId: number) {
        return await this.contactService.deleteContact(contactId);
    }

    @Post('create-enquiry')
    @HttpCode(201)
    async createEnquiry(@Body() createEnquiryDTO: CreateEnquiryDTO) {
        return await this.contactService.createEnquiry(createEnquiryDTO);
    }

    @Post('request-quote')
    @UseInterceptors(FileInterceptor('file'))
    @HttpCode(201)
    async requestQuote(@Body() requestQuoteDTO: RequestQuoteDTO) {
        return await this.contactService.requestQuote(requestQuoteDTO);
    }

}
