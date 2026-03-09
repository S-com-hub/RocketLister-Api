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
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express/multer";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { Sorter } from "src/core/sort/decorators/sort.decorator";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "src/modules/user/decorator/roles.decorator";
import { Role } from "src/modules/user/enum/role.enum";
import { BufferedFile } from "src/modules/user/interfaces/customer/file.interface";
import { AdvertisementUpdateRequestDTO } from "../dto/advertisementUpdateRequest.dto";
import { CreateAdvertisementDTO } from "../dto/createAdvertisement.dto";
import { AdvertisementsService } from "../services/advertisement.service";

@Controller("advertisement")
export class AdvertisementController {
  constructor(private readonly advertisementsService: AdvertisementsService) {}

  // create advertisement
   @Roles(Role.Owner)
   @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createAdvertisementDTO: CreateAdvertisementDTO) {
    return this.advertisementsService.create(createAdvertisementDTO);
  }

  // get all advertisements
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(
    @Sorter() sort: ISort,
    @Pager() pagination: IPagination,
    @Query('search') search: string,
    @Query('status') status: number) {
    return this.advertisementsService.findAllAdvertisements(sort , pagination, search, status);
  }

  // get advertisement by id
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Get("/:id")
  findOne(@Param("id") id: number) {
    return this.advertisementsService.findByAdvertisementId(id);
  }

  // // update advertisement by id
  // we need to write Interceptor here
  @Roles(Role.Owner)
  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  update(
    @Param("id") id: number,
    @Body() advertisementUpdateRequestDTO: AdvertisementUpdateRequestDTO
  ) {
    return this.advertisementsService.updateAdvertisement(
      +id,
      advertisementUpdateRequestDTO
    );
  }

  @Roles(Role.Owner)
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor("image"))
  @Post("adImg")
  @HttpCode(201)
  async customerHeadShotUpload(@UploadedFile() image: Express.Multer.File) {
    return this.advertisementsService.uploadAdvertisementImage(image);
  }

  // // delete
  @Roles(Role.Owner)
  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(@Param("id") id: number) {
    return this.advertisementsService.deleteAdvertisement(+id);
  }
}
