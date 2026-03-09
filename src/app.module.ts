import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './modules/user/user.module';
import { AffiliateModule } from './modules/affiliate/affiliate.module';
import configuration from './core/config/configuration';
import { AuthModule } from './modules/auth/auth.module';
import { CacheStoreModule } from './modules/cache-store/cache-store.module';
import { EmailModule } from './modules/email/email.module';
import { FileStoreModule } from './modules/file-store/file-store.module';
import { AdvertisementsModule } from './modules/advertisement/advertisement.module';
import { ListingsModule } from './modules/listing/listing.module';
import { InstallationsModule } from './modules/installation/installation.module';
import { OrderModule } from './modules/order/order.module';
import { ProductModule } from './modules/product/product.module';
import { PackageModule } from './modules/package/package.module';
import { DiscountModule } from './modules/discount/discount.module';
import { ContactModule } from './modules/contact/contact.module';
import { InventoryModule } from './modules/inventory-item/inventory-item.module';
import {NoteModule} from "./modules/note/note.module";
import {SlackNotificationModule} from "./modules/slack-notification/slack-notification.module"
import { SalesModule } from './modules/symfony-admin/sales/sales.module';
import { AzurePubSubModule } from './modules/azure-pubsub/azure-pubsub.module';
import { connect } from 'http2';
import { SentryModule } from '@sentry/nestjs/setup';
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [`${process.cwd()}/.env.${process.env.NODE_ENV}`,`${process.cwd()}/.env`], 
      load: [configuration], 
      isGlobal: true 
    }),
    SentryModule.forRoot(),
    TypeOrmModule.forRoot({
      type: configuration().database.type as any,
      host: configuration().database.host,
      port: configuration().database.port,
      username: configuration().database.user,
      password: configuration().database.password,
      database: configuration().database.schema,
      charset: configuration().database.charset,
      entities: ['dist/**/*.entity{.ts,.js}'],
      synchronize: false,
      migrations: ['./migrations/*{.ts,.js}'],
      extra: {
        charset: configuration().database.charset,
        connectionLimit: configuration().database.connectionLimit
      },
      // logging: !configuration().app.isProd,
      legacySpatialSupport: false,
      dateStrings: true,
      retryAttempts: 5,
      retryDelay: 3000
    }),
    AuthModule,
    UserModule,
    AffiliateModule,
    CacheStoreModule,
    EmailModule,
    FileStoreModule,
    AdvertisementsModule,
    InstallationsModule,
    ListingsModule,
    OrderModule,
    PackageModule,
    DiscountModule,
    ProductModule,
    ContactModule,
    InventoryModule,
    NoteModule,
    SlackNotificationModule,
    AzurePubSubModule,
    SalesModule
  ],
  controllers: [],
})
export class AppModule {}
