import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
  Request,
  Res,
  Query, HttpException,
  UseGuards
} from "@nestjs/common";
import { Response } from "express";
import { ListingUpdateRequestDTO } from "../dto/listingUpdateRequest.dto";
import { CreateListingDTO } from "../dto/createListing.dto";
import { ListingsService } from "../services/listing.service";
import { FileInterceptor } from "@nestjs/platform-express/multer";
import { OrderService } from "src/modules/order/services/order.service";
import * as fs from "node:fs";
import { BrandedPhotoContactDto } from "../dto/brandedPhotoContact.dto";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";

@UseGuards(JwtAuthGuard)
@Controller("listing")
export class ListingController {

  constructor(private readonly listingsService: ListingsService, private readonly orderService: OrderService
  ) { }
  // create listing
  @Post()
  create(@Body() createListingDTO: CreateListingDTO) {
    return this.listingsService.create(createListingDTO);
  }

  // get all listings
  @Get()
  findAll(
    @Query('customer_name') customer_name: string,
    @Query('customer_email') customer_email: string,
    @Query('order_start_date') order_start_date: string,
    @Query('order_end_date') order_end_date: string,
    @Query('listing_id') listing_id: number,
  ) {
    //todo update this to use filters
    let filters = {
      customer_name, customer_email,
      order_start_date, order_end_date,
      listing_id
    }
    return this.listingsService.findAllListings(filters);
  }

  @Get('/:id/branded-photos-zip')
  async downloadBrandedPhotos(
    @Res() res: Response,
    @Param('id') id: number,
    @Query('template') template: 'default'|'colister',
    @Query('brokerage_logo') brokerageLogo: string,
    @Query('primary_contact') primaryContact: BrandedPhotoContactDto,
    @Query('secondary_contact') secondaryContact: BrandedPhotoContactDto,
    @Query('primary_color') primaryColor: string,
    @Query('secondary_color') secondaryColor: string,
  ) {
    try {
      const {zipOutput, downloadName} = await this.listingsService.getBrandedPhotosZip(
        id, { primaryContact, secondaryContact, brokerageLogo, primaryColor, secondaryColor, template });

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);

      const zipStream = fs.createReadStream(zipOutput);
      zipStream.pipe(res);

      zipStream.on('end', () => {
        fs.unlinkSync(zipOutput);
      });

      zipStream.on('error', (err) => {
        console.error('Error streaming ZIP file:', err);
      });
    } catch (e) {
      console.log(e);
      throw new HttpException('error', 400)
    }
  }



  // get listing by id
  @Get("/:id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.listingsService.findByListingId(id);
  }

  // update listing by id
  @Patch(":id")
  update(
    @Param("id") id: number,
    @Body() listingUpdateRequestDTO: ListingUpdateRequestDTO
  ) {
    return this.listingsService.updateListing(+id, listingUpdateRequestDTO);
  }

  // headshot
  @UseInterceptors(FileInterceptor("image"))
  @Post("adImg")
  @HttpCode(201)
  async customerHeadShotUpload(@UploadedFile() image: Express.Multer.File) {

    return this.listingsService.uploadListingImage(image);
  }

  // delete
  @Delete(":id")
  remove(@Param("id") id: number) {
    return this.listingsService.deleteListing(+id);
  }

  @Get("/:id/inventory")
  findAllInventory(@Param("id") id: number) {
    return this.listingsService.findInventoryList(id);
  }

  @Post("/:id/remove-inventory")
  removeInventory(
    @Param("id") listingId: number,
    @Body() body: any,
    @Request() req: any
  ) {
    return this.listingsService.removeInventory(listingId, body)
  }

  @Get("/:listing_id/get-photos")
  @HttpCode(200)
  async getPhotosList(@Param("listing_id") id: number) {
    return this.listingsService.getPhotosListById(id);

  }

  @Get('/:listing_id/mls-high-resolution')
  @HttpCode(200)
  async mlsAndHighResolution( 
  @Param("listing_id") listing_id: number,
  @Res() res: any,
  @Query('propertyClass') propertyClass?: string,
  @Query('keyName') keyName?:string,
  ) 
  {
     return this.listingsService.downloadMlsAndHighResolution(listing_id,res,propertyClass,keyName);
  }

  @Get("/:listing_id/get-transactions")
  @HttpCode(200)
  async getTransactions(@Param("listing_id") id: number) {
    return this.orderService.getTransactionById(id);

  }

  @Patch("/:id/update-listing")
  updateListing(@Param("id") id: number, @Body() body: any,) {
    return this.listingsService.updateListingData(id, body)
  }

  @Get('/:listing_id/installed-item')
  checkInstalledItem(@Param("listing_id") id: number){
    return this.listingsService.checkInstalledItem(id)
  }


  @Get("/:listing_id/get-appointment")
  @HttpCode(200)
  async getAppointmentDetail(@Param("listing_id") id: number) {
    return this.listingsService.getAppointmentByID(id);
  }

  @Post("/:listing_id/manage-sceduling")
  @HttpCode(200)
  async manageSchduling(@Param("listing_id") id: number ,@Body() body: any) {
    return  this.listingsService.manageSchedulingStatus(id ,body);
  }

  @Post("/:listing_id/message-send")
  @HttpCode(200)
  messageSend(@Param("listing_id") id: number ,@Body() body: any) {
    return  this.listingsService.messageSend(id ,body);
  }

}
