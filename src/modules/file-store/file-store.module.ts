import {forwardRef, Module} from '@nestjs/common';
import { FileStoreService } from './services/file-store.service';
import {FileStoreController} from "./controller/file-store.controller";
import { FileUtils } from "./utils/file.utils";
import { File } from "./entities/file.entity";
import {TypeOrmModule} from "@nestjs/typeorm";
import {UserModule} from "../user/user.module";
import { HttpModule } from "@nestjs/axios";

@Module({
  imports: [TypeOrmModule.forFeature([File]), forwardRef(() => UserModule),
    HttpModule
  ],
  controllers: [FileStoreController],
  providers: [
    FileStoreService,
    {
      provide: FileUtils.name,
      useClass: FileUtils
    }
  ],
  exports: [
    TypeOrmModule,
    FileStoreService,
    {
      provide: FileUtils.name,
      useClass: FileUtils
    }
  ]
})
export class FileStoreModule {}
