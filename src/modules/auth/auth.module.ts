import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import configuration from 'src/core/config/configuration';
import { jwtConstants } from './constants/constants';
import { AuthService } from './services/auth.service';
import { AffiliateService } from '../affiliate/services/affiliate.service';
import { AffiliateRepository } from '../affiliate/repositories/affiliate.repository';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ApiKeyStrategy } from './strategies/api-key.strategy';
import { AuthController } from './controllers/auth.controller';
import { UserModule } from '../user/user.module';
import { TokenService } from './services/token.service';
import { CacheStoreModule } from '../cache-store/cache-store.module';
import { EmailModule } from '../email/email.module';
import { AffiliateModule } from '../affiliate/affiliate.module';
import { AuthUtils } from './utils/auth.util';
import { AdminAuthService } from './services/admin-auth.service';
import { ContactModule } from '../contact/contact.module';
import { NoteModule } from '../note/note.module';
import {SlackNotificationModule} from "../slack-notification/slack-notification.module";
import { Affiliate } from '../affiliate/entities/affiliate.entity';
import { CustomersRepository } from '../user/repositories/customer.repository';
import { BrokeragesRepository } from '../user/repositories/brokerage.repository';
import { TitleCompanysRepository } from '../user/repositories/title-company.repository';
import { Customer } from '../user/entities/customer.entity';
import { InventoryModule } from '../inventory-item/inventory-item.module';
import { FileStoreModule } from '../file-store/file-store.module';
import { SystemParameterModule } from '../system-parameter/system_parameter.module';
import { SystemParameterService } from '../system-parameter/services/system_parameter.service';
import { Type } from 'class-transformer';

@Module({
  imports: [
    TypeOrmModule.forFeature([Affiliate, Customer]),
    forwardRef(() => UserModule),
    forwardRef(() => ContactModule),
    SlackNotificationModule,
    CacheStoreModule,
    PassportModule,
    EmailModule,
    InventoryModule,
    FileStoreModule,
    forwardRef(() => AffiliateModule),
    JwtModule.register({
      secret: jwtConstants.access_token_secret,
      signOptions: { expiresIn: jwtConstants.access_token_expires as JwtSignOptions['expiresIn'] },
    }),
    NoteModule,
    SystemParameterModule,
  ],
  providers: [
    AuthService, 
    AffiliateService,
    AdminAuthService,
    LocalStrategy, 
    JwtStrategy, 
    ApiKeyStrategy,
    TokenService, 
    AuthUtils,
    CustomersRepository,
    BrokeragesRepository,
    TitleCompanysRepository,
    AffiliateRepository,
    SystemParameterService
  ],
  exports: [
    AffiliateRepository,
    TypeOrmModule.forFeature([Affiliate]),
  ],
  controllers: [AuthController],
})
export class AuthModule { }
