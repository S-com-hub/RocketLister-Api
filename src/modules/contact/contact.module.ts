import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
//import { UsersService } from './services/users.service';
import { PackageModule } from '../package/package.module';
import { UserModule } from '../user/user.module';
import { ProductModule } from '../product/product.module';
import { Contact } from './entities/en-contact.entity';
import { ContactCustomerEmail } from './entities/en-customer-email.entity';
import { ContactEmail } from './entities/en-contact-email.entity';
import { ContactPhone } from './entities/en-contact-phone.entity';
import { ContactService } from './services/contact.service';
import { ContactController } from './controller/contact.controller';
import { ContactEmailsRepository } from './repositories/en-contact-email.repository';
import { ContactPhonesRepository } from './repositories/en-contact-phone.repository';
import { ContactsRepository } from './repositories/en-contact.repository';
import { ContactCustomerEmailsRepository } from './repositories/en-customer-email.repository';
import { ContactTitleCompanyEmailsRepository } from './repositories/en-title-company-email.repository';
import { ContactBrokerageEmailsRepository } from './repositories/en-brokerage-email.repository';
import { FileStoreModule } from '../file-store/file-store.module';
import { ContactBrokerageEmail } from './entities/en-brokerage-email.entity';
import { ContactTitleCompanyEmail } from './entities/en-title-company-email.entity';
import { MarketingLeads } from '../user/entities/marketing-lead.entity';
import { MarketingLeadRepository } from '../user/repositories/marketing-lead.repository';
import { SlackNotificationModule } from '../slack-notification/slack-notification.module';
import { NoteModule } from '../note/note.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Contact, ContactCustomerEmail, ContactEmail, ContactPhone, ContactBrokerageEmail, ContactTitleCompanyEmail, MarketingLeads]),
    forwardRef(() => UserModule),
    FileStoreModule,
    NoteModule,
    SlackNotificationModule,
    EmailModule,
  ],
  providers: [
    ContactService,
    {
      provide: ContactBrokerageEmailsRepository.name,
      useClass: ContactBrokerageEmailsRepository,
    },
    {
      provide: ContactEmailsRepository.name,
      useClass: ContactEmailsRepository,
    },
    {
      provide: ContactPhonesRepository.name,
      useClass: ContactPhonesRepository,
    },
    {
      provide: ContactsRepository.name,
      useClass: ContactsRepository,
    },
    {
      provide: ContactCustomerEmailsRepository.name,
      useClass: ContactCustomerEmailsRepository,
    },

    {
      provide: ContactTitleCompanyEmailsRepository.name,
      useClass: ContactTitleCompanyEmailsRepository,
    },
    {
      provide: MarketingLeadRepository.name,
      useClass: MarketingLeadRepository,
    },
  ],
  exports: [
    ContactService,
    {
      provide: ContactEmailsRepository.name,
      useClass: ContactEmailsRepository,
    },
    {
      provide: ContactPhonesRepository.name,
      useClass: ContactPhonesRepository,
    },
    {
      provide: ContactsRepository.name,
      useClass: ContactsRepository,
    },
    {
      provide: ContactCustomerEmailsRepository.name,
      useClass: ContactCustomerEmailsRepository,
    },
    {
      provide: ContactBrokerageEmailsRepository.name,
      useClass: ContactBrokerageEmailsRepository,
    },
    {
      provide: ContactTitleCompanyEmailsRepository.name,
      useClass: ContactTitleCompanyEmailsRepository,
    },
    {
      provide: MarketingLeadRepository.name,
      useClass: MarketingLeadRepository,
    }

  ],
  controllers: [ContactController],
})
export class ContactModule { }