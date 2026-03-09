import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomersRepository } from './repositories/customer.repository';
import { Customer } from "./entities/customer.entity";
import { CustomerController } from "./controllers/customer.controller";
import { CustomerService } from './services/customer.service';
import { UserUtils } from './utils/user.util';
import {FileStoreModule} from '../file-store/file-store.module'
import { PickupLocationsRepository } from './repositories/pickup-location.repository';
import { PickupLocation } from './entities/pickup-location.entity';
import { BrokeragesRepository } from './repositories/brokerage.repository';
import { Brokerage } from './entities/brokerage.entity';
import { CustomerPaymentService } from './services/customer-payment.service';
import { Photo } from './entities/photo.entity';
import { PhotosRepository } from './repositories/photo.repository';
import { CustomerPaymentMethodsRepository } from './repositories/customer-payment-method.repository';
import { CustomerPaymentMethod } from './entities/customer-payment-method.entity';
import { CustomerAuthorizeProfileRepository } from './repositories/customer-authorize-profile.repository';
import { CustomerAuthorizeProfile } from './entities/customer-authorize-profile.entity';
import { AdminsRepository } from './repositories/admin.repository';
import { AdminRolesRepository } from './repositories/admin-role.repository';
import { AdminRole } from './entities/admin-role.entity';
import { Admin } from './entities/admin.entity';
import { AdminController } from './controllers/admin.controller';
import { AdminService } from './services/admin.service';
import { ProductModule } from '../product/product.module';
import { PackageModule } from '../package/package.module';
import { AuthModule } from '../auth/auth.module';
import { BrokerService } from './services/broker.service';
import { TitleCompanysRepository } from './repositories/title-company.repository';
import { TitleCompanyHasCustomersRepository } from './repositories/title-company-has-customer.repository';
import { TitleCompanyHasCustomer } from './entities/title-company-has-customer.entity';
import { TitleCompany } from './entities/title-company.entity';
import { TitleCompanyService } from './services/title-company.service';
import { CustomerBillingAddress } from './entities/customer-billing-address.entity';
import { CustomerBillingAddressesRepository } from './repositories/customer-billing-address.repository';
import { ContactModule } from '../contact/contact.module';
import { UserPaymentUtils } from './utils/user.payment.util';
import { ConfigModule } from '@nestjs/config';
import { MarketingLeads } from "./entities/marketing-lead.entity";
import { MarketingLeadRepository } from './repositories/marketing-lead.repository';
import { ListingsRepository } from '../listing/repositories/listing.repository';
import { Listing } from '../listing/entities/listing.entity';
import { NoteModule } from '../note/note.module';
import { ServiceRegion } from '../order/entities/service-region.entity';
import { ServiceRegionsRepository } from '../order/repositories/service-region.repository';
import { OrderModule } from '../order/order.module';
import { EmailModule } from '../email/email.module';
import { CustomerMarketingAltRepository } from "./repositories/customer-marketing-alt.repository";
import { CustomerMarketingAlt } from "./entities/customer-marketing-alt.entity";
import { CustomerMetadata } from "./entities/customer_metadata.entity";
import { CustomerMetadataRepository } from "./repositories/customer_metadata.repository";

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([Customer,MarketingLeads, PickupLocation, Brokerage, Photo, CustomerPaymentMethod, 
    Admin, AdminRole, TitleCompanyHasCustomer, TitleCompany, CustomerBillingAddress, CustomerAuthorizeProfile,Listing,ServiceRegion,
    CustomerMarketingAlt, CustomerMetadata]),
    forwardRef(() => AuthModule),
    forwardRef(() =>ProductModule),
    forwardRef(() => OrderModule),
    FileStoreModule,
    ContactModule,
    NoteModule,
    EmailModule

  ],
  providers: [    UserUtils,
    CustomerService,
    CustomerPaymentService,
    AdminService,
    BrokerService,
    TitleCompanyService,
    {
      provide: PickupLocationsRepository.name,
      useClass: PickupLocationsRepository,
    },
    {
      provide: CustomersRepository.name,
      useClass: CustomersRepository,
    },
    {
      provide:  MarketingLeadRepository.name,
      useClass: MarketingLeadRepository,
    },
    {
      provide: BrokeragesRepository.name,
      useClass: BrokeragesRepository,
    },
    {
      provide: PhotosRepository.name,
      useClass: PhotosRepository,
    },
    {
      provide: CustomerPaymentMethodsRepository.name,
      useClass: CustomerPaymentMethodsRepository,
    },
    {
      provide: CustomerAuthorizeProfileRepository,
      useClass: CustomerAuthorizeProfileRepository,
    },
    {
      provide: AdminsRepository.name,
      useClass: AdminsRepository,
    },
    {
      provide: AdminRolesRepository.name,
      useClass: AdminRolesRepository,
    },
    {
      provide: TitleCompanysRepository.name,
      useClass: TitleCompanysRepository,
    },
    {
      provide: TitleCompanysRepository.name,
      useClass: TitleCompanysRepository,
    },
    {
      provide: TitleCompanyHasCustomersRepository.name,
      useClass: TitleCompanyHasCustomersRepository,
    },
    {
      provide: CustomerBillingAddressesRepository.name,
      useClass: CustomerBillingAddressesRepository,
    },
    {
      provide: UserPaymentUtils.name,
      useClass: UserPaymentUtils,
    },
    {
      provide: ListingsRepository.name,
      useClass: ListingsRepository,
    },
    {
      provide: ServiceRegionsRepository.name,
      useClass: ServiceRegionsRepository,
    },
    CustomerMarketingAltRepository,
    CustomerMetadataRepository,
  ],
  exports: [
    UserUtils,
    CustomerService,
    CustomerPaymentService,
    AdminService,
    BrokerService,
    TitleCompanyService,
    TypeOrmModule,
    
    {
      provide: CustomersRepository.name,
      useClass: CustomersRepository,
    },
    {
      provide:  MarketingLeadRepository.name,
      useClass: MarketingLeadRepository,
    },
    {
        provide: PickupLocationsRepository.name,
        useClass: PickupLocationsRepository,
    },
    {
      provide: BrokeragesRepository.name,
      useClass: BrokeragesRepository,
    },
    {
      provide: PhotosRepository.name,
      useClass: PhotosRepository,
    },
    {
      provide: CustomerPaymentMethodsRepository.name,
      useClass: CustomerPaymentMethodsRepository,
    },
    {
      provide: CustomerAuthorizeProfileRepository,
      useClass: CustomerAuthorizeProfileRepository,
    },
    {
      provide: AdminsRepository.name,
      useClass: AdminsRepository,
    },
    {
      provide: AdminRolesRepository.name,
      useClass: AdminRolesRepository,
    },
    {
      provide: TitleCompanysRepository.name,
      useClass: TitleCompanysRepository,
    },
    {
      provide: TitleCompanyHasCustomersRepository.name,
      useClass: TitleCompanyHasCustomersRepository,
    },
    {
      provide: CustomerBillingAddressesRepository.name,
      useClass: CustomerBillingAddressesRepository,
    },
    {
      provide: ListingsRepository.name,
      useClass: ListingsRepository,
    },
    CustomerMarketingAltRepository,
    CustomerMetadataRepository,
  ],
  controllers: [CustomerController, AdminController],
})
export class UserModule {}