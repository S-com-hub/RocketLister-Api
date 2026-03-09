import {forwardRef, Module} from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { InstallationController } from "./controller/installation.controller";
import { Flyerbox } from "./entities/flyer-box.entity";
import { Flyertube } from "./entities/flyer-tube.entity";
import { Lockbox } from "./entities/lockbox.entity";
import { PostType } from "./entities/post-type.entity";
import { Post } from "./entities/post.entity";
import { RiderType } from "./entities/rider-type.entity";
import { Rider } from "./entities/rider.entity";
import { SignType } from "./entities/sign-type.entity";

import { Sign } from "./entities/sign.entity";
import { Windchain } from "./entities/windchain.entity";
import { FlyerboxsRepository } from "./repositories/flyerbox-repository";
import { FlyertubesRepository } from "./repositories/flyertube-repository";

import { PostTypesRepository } from "./repositories/post/post-type.repository";
import { PostsRepository } from "./repositories/post/post.repository";
import { RiderTypesRepository } from "./repositories/rider/rider-type.repository";
import { RidersRepository } from "./repositories/rider/rider.repository";
import { SignTypesRepository } from "./repositories/sign/sign-type.repository";
import { SignsRepository } from "./repositories/sign/sign.repository";
import { WindchainsRepository } from "./repositories/windchain-repository";
import { PostsService } from "./services/post.service";
import { RidersService } from "./services/rider.service";
import { SignsService } from "./services/sign.service";
import { LockboxesService } from "./services/lockbox.service";
import { LockboxesRepository } from "./repositories/lockbox/lockbox.repository";
import {InventoryModule} from "../inventory-item/inventory-item.module";
import { UserModule } from '../user/user.module';
import { ProductModule } from "../product/product.module";
@Module({
  imports: [
    TypeOrmModule.forFeature([
      SignType, 
      PostType, 
      Post, 
      Sign, 
      RiderType, 
      Rider,
      Flyerbox,
      Flyertube,
      Windchain,
      Lockbox,
    ]),
      forwardRef(() => InventoryModule),
      forwardRef(() => UserModule),
      forwardRef(() => ProductModule),
  ],
  controllers: [InstallationController],
  providers: [
    PostsService,
    SignsService,
    RidersService,
    LockboxesService,
    {
      provide: PostsRepository.name,
      useClass: PostsRepository,
    },
    {
      provide: SignsRepository.name,
      useClass: SignsRepository,
    },
    {
      provide: RidersRepository.name,
      useClass: RidersRepository,
    },
    {
      provide: PostTypesRepository.name,
      useClass: PostTypesRepository,
    },
    {
      provide: SignTypesRepository.name,
      useClass: SignTypesRepository,
    },
    {
      provide: RiderTypesRepository.name,
      useClass: RiderTypesRepository,
    },
    {
      provide: FlyerboxsRepository.name,
      useClass: FlyerboxsRepository,
    },
    {
      provide: FlyertubesRepository.name,
      useClass: FlyertubesRepository,
    },
    {
      provide: WindchainsRepository.name,
      useClass: WindchainsRepository,
    },
    {
      provide: LockboxesRepository.name,
      useClass: LockboxesRepository,
    },
  ],
  exports:[
    PostsService,
    SignsService,
    RidersService,
    LockboxesService,
    {
      provide: PostsRepository.name,
      useClass: PostsRepository,
    },
    {
      provide: SignsRepository.name,
      useClass: SignsRepository,
    },
    {
      provide: RidersRepository.name,
      useClass: RidersRepository,
    },
    {
      provide: PostTypesRepository.name,
      useClass: PostTypesRepository,
    },
    {
      provide: SignTypesRepository.name,
      useClass: SignTypesRepository,
    },
    {
      provide: RiderTypesRepository.name,
      useClass: RiderTypesRepository,
    },
    {
      provide: FlyerboxsRepository.name,
      useClass: FlyerboxsRepository,
    },
    {
      provide: FlyertubesRepository.name,
      useClass: FlyertubesRepository,
    },
    {
      provide: WindchainsRepository.name,
      useClass: WindchainsRepository,
    },
    {
      provide: LockboxesRepository.name,
      useClass: LockboxesRepository,
    },
  ]
})
export class InstallationsModule {}
