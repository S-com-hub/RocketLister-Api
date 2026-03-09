import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileStoreModule } from '../file-store/file-store.module';
import { InstallationsModule } from '../installation/installation.module';
import { ListingsModule } from '../listing/listing.module';
import { UserModule } from '../user/user.module';
import { InventoryItemController } from './controllers/inventory-item.controller';
import { InventoryItemService } from './services/inventory-item.service';
import { InventoryItem } from './entities/inventory-item.entity';
import { InventoryItemHasPhoto } from './entities/inventory-item-has-photo.entity';
import { InventoryItemLocation } from './entities/inventory-item-location.entity';
import { InventoryItemTypeHasPhoto } from './entities/inventory-item-type-has-photo.entity';
import { InventoryItemHasPhotosRepository } from './repositories/inventory-item-has-photo-repository.repository';
import { InventoryItemLocationsRepository } from './repositories/inventory-item-location.repository';
import { InventoryItemTypeHasPhotosRepository } from './repositories/inventory-item-type-has-photo-repository.repository';
import { InventoryItemsRepository } from './repositories/inventory-item.repository';
import { InventoryItemStagingRepository } from "./repositories/inventory-item-staging.repository";
import { InventoryItemStaging } from "./entities/inventory-item-staging.entity";
import { StorageLocationRepository } from './repositories/storage-location.repository';
import { StorageLocation } from './entities/storage_location.entity';
import { NoteModule } from '../note/note.module';
import {OrderModule} from "../order/order.module";
import {ProductModule} from "../product/product.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([InventoryItem, InventoryItemHasPhoto, InventoryItemLocation, InventoryItemTypeHasPhoto, InventoryItemStaging,StorageLocation]),
    forwardRef(() => UserModule),
    FileStoreModule,
    forwardRef(() => ListingsModule),
    forwardRef(() => InstallationsModule),
    forwardRef(() => OrderModule),
    NoteModule
  ],
  providers: [
    InventoryItemService,
    InventoryItemStagingRepository,
    StorageLocationRepository,
    {
      provide: InventoryItemHasPhotosRepository.name,
      useClass: InventoryItemHasPhotosRepository,
    },
    {
      provide: InventoryItemLocationsRepository.name,
      useClass: InventoryItemLocationsRepository,
    },
    {
      provide: InventoryItemTypeHasPhotosRepository.name,
      useClass: InventoryItemTypeHasPhotosRepository,
    },
    {
      provide: InventoryItemsRepository.name,
      useClass: InventoryItemsRepository,
    }
  ],
  exports: [
    InventoryItemService,
    InventoryItemStagingRepository,
    StorageLocationRepository,
    {
      provide: InventoryItemHasPhotosRepository.name,
      useClass: InventoryItemHasPhotosRepository,
    },
    {
      provide: InventoryItemLocationsRepository.name,
      useClass: InventoryItemLocationsRepository,
    },
    {
      provide: InventoryItemTypeHasPhotosRepository.name,
      useClass: InventoryItemTypeHasPhotosRepository,
    },
    {
      provide: InventoryItemsRepository.name,
      useClass: InventoryItemsRepository,
    }
  ],
  controllers: [InventoryItemController],
})
export class InventoryModule { }