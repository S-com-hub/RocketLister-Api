import {Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UploadedFile, UseGuards, UseInterceptors} from "@nestjs/common";
import { IPagination, Pager } from "src/core/pagination";
import { ISort } from "src/core/sort/decorators/interfaces/sort.interface";
import { Sorter } from "src/core/sort/decorators/sort.decorator";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "src/modules/user/decorator/roles.decorator";
import { Role } from "src/modules/user/enum/role.enum";
import { CreateAnnouncementDTO } from "../dto/createAnnouncement.dto";
import { UpdateAnnouncementDTO } from "../dto/updateAnnouncement.dto";
import { AnnouncementsService } from "../services/announcement.service";
import { Request } from 'express';
import { FileInterceptor } from "@nestjs/platform-express";
import { FileStoreService } from "src/modules/file-store/services/file-store.service";

@Controller("announcement")
export class AnnouncementController {
  constructor(
    private readonly fileStoreService: FileStoreService,
    private readonly announcementsService: AnnouncementsService
  ) {}

  // create announcement
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createAnnouncementDTO: CreateAnnouncementDTO, @Req() req: Request) {
    return this.announcementsService.create(createAnnouncementDTO, req.user['userId']);
  }
  
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseInterceptors(FileInterceptor("image"))
  @Post('imageUpload')
  async uploadImgToAws(@UploadedFile() image: Express.Multer.File) {
    try {
      const newFileName = await this.fileStoreService.upload(image);
      const response = {image_url: newFileName.Location};
      return response;
    } catch (error) {
    }
  }

  // get all announcements
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(
    @Sorter() sort: ISort,
    @Pager() pagination: IPagination,
    @Query('search') search: string,
    @Query('status') status: number) {
    return this.announcementsService.findAllAnnouncements(pagination, search, status);
  }

  // get announcement by id
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Get("/:id")
  async findOne(@Param("id") id: number) {
    return this.announcementsService.findByAnnouncementId(id);
  }

  // // update announcement by id
  // we need to write Interceptor here
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateAnnouncementDTO: UpdateAnnouncementDTO
  ) {
    return this.announcementsService.updateAnnouncement(id, updateAnnouncementDTO);
  }


  // // delete
  @Roles(Role.Admin,Role.Owner,Role.SuperAdmin)
  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  async remove(@Param("id") id: number) {
    return this.announcementsService.deleteAnnouncements(+id);
  }
}
