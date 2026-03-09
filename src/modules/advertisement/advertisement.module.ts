import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AdvertisementController } from "./controller/advertisement.controller";
import { Advertisement } from "./entities/advertisement.entity";
import { AdvertisementsRepository } from "./repositories/advertisement.repository";
import { AdvertisementsService } from "./services/advertisement.service";
import { FileStoreModule } from "../file-store/file-store.module";
import { FileStoreService } from "../file-store/services/file-store.service";
import { Announcement } from "./entities/announcements.entity";
import { AnnouncementsRepository } from "./repositories/announcement.repository";
import { AnnouncementsService } from "./services/announcement.service";
import { AnnouncementController } from "./controller/announcement.controller";
import {UserModule} from "../user/user.module";
import { HttpModule } from "@nestjs/axios";

@Module({
  imports: [TypeOrmModule.forFeature([Advertisement, Announcement]),
    FileStoreModule,
    UserModule,
    HttpModule
  ],
  providers: [
    AdvertisementsService,
    FileStoreService,
    AnnouncementsService,
    {
      provide: AnnouncementsRepository.name,
      useClass: AnnouncementsRepository,
    },
    {
      provide: AdvertisementsRepository.name,
      useClass: AdvertisementsRepository,
    }
   
  ],
  controllers: [AdvertisementController, AnnouncementController]
})
export class AdvertisementsModule {}
