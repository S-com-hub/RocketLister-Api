import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Market } from '../product/entities/markets.entity';
import { AffiliateConfig } from '../../constants/affiliate.constant';
import { AffiliateRepository } from './repositories/affiliate.repository';
import { AffiliateReferralRepository } from './repositories/affiliate-referral.repository';
import { AffiliateTransactionRepository } from './repositories/affiliate-transaction.repository';
import {LandingPageRepository} from './repositories/landing-page.repository';
import {LandingPageAssetRepository} from './repositories/landing-page-asset.repository';
import {LandingPageBindingRepository} from './repositories/landing-page-binding.repository';
import {LandingPageComponentRepository} from './repositories/landing-page-component.repository';
import {LandingPageComponentBindingRepository} from './repositories/landing-page-component-binding.repository';
import { CustomersRepository } from '../user/repositories/customer.repository';
import { BrokeragesRepository } from '../user/repositories/brokerage.repository';
import { TitleCompanysRepository } from '../user/repositories/title-company.repository';
import { MarketsRepository } from '../product/repositories/market.repository';
import { SystemParameterRepository } from '../system-parameter/repositories/system_parameter.repository';
import { Affiliate } from './entities/affiliate.entity';
import { AffiliateReferral } from './entities/affiliate-referral.entity'; 
import { AffiliateTransaction } from './entities/affiliate-transaction.entity';
import { LandingPage } from './entities/landing-page.entity';
import { LandingPageAsset } from './entities/landing-page-asset.entity';
import { LandingPageBinding } from './entities/landing-page-binding.entity';
import { LandingPageComponent } from './entities/landing-page-component.entity';
import { LandingPageComponentBinding } from './entities/landing-page-component-binding.entity';
import { AffiliateController } from './controllers/affiliate.controller';
import { AffiliateService } from './services/affiliate.service';
import { SystemParameterService } from '../system-parameter/services/system_parameter.service';
import { ListingsRepository } from '../listing/repositories/listing.repository';
import { Listing } from '../listing/entities/listing.entity';
import { AuthModule } from '../auth/auth.module';
import { NoteModule } from '../note/note.module';
import { UserModule } from 'src/modules/user/user.module';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from '../email/email.module';
import { FileStoreModule } from '../file-store/file-store.module';
import { SystemParameterModule } from '../system-parameter/system_parameter.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      Affiliate,AffiliateReferral,AffiliateTransaction,
      LandingPage, LandingPageAsset, LandingPageBinding, LandingPageComponent, LandingPageComponentBinding,
      Listing
    ]),
    NoteModule,
    EmailModule,
    FileStoreModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    SystemParameterModule
  ],
  controllers: [AffiliateController],
  providers: [    
    AffiliateService,
    AffiliateRepository,
    AffiliateReferralRepository,
    AffiliateTransactionRepository,
    LandingPageRepository,
    LandingPageAssetRepository,
    LandingPageBindingRepository,
    LandingPageComponentRepository,
    LandingPageComponentBindingRepository,
    CustomersRepository,
    BrokeragesRepository,
    TitleCompanysRepository,
    {
      provide: ListingsRepository.name,
      useClass: ListingsRepository,
    },
    SystemParameterService
  ],
  exports: [
    AffiliateService,
    TypeOrmModule,
    AffiliateRepository,
    AffiliateReferralRepository,
    AffiliateTransactionRepository,
    LandingPageRepository,
    LandingPageAssetRepository,
    LandingPageBindingRepository,
    LandingPageComponentRepository,
    LandingPageComponentBindingRepository,
    {
      provide: ListingsRepository.name,
      useClass: ListingsRepository,
    },
  ],
})
export class AffiliateModule {}