import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscountModule } from '../discount/discount.module';
import { FileStoreModule } from '../file-store/file-store.module';
import { InstallationsModule } from '../installation/installation.module';
import { ListingsModule } from '../listing/listing.module';
import { PackageModule } from '../package/package.module';
import { ProductModule } from '../product/product.module';
import { UserModule } from '../user/user.module';
import { OrderController } from './controllers/order.controller';
import { AppointmentController } from './controllers/appointment.controller';
import { CartItem } from './entities/cart.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartItemsRepository } from './repositories/cart-item.repository';
import { OrdersRepository } from './repositories/order.repository';
import { OrderItemsRepository } from './repositories/orderitem.repository';
import { OrderService } from './services/order.service';
import { AppointmentService } from './services/appointment.service';
import { AffiliateService } from '../affiliate/services/affiliate.service';
import { OrderUtils } from './utils/order.util';
import { TotalCalUtils } from './utils/total-cal.util';
import { ServiceRegionsRepository } from './repositories/service-region.repository';
import { ServiceRegion } from './entities/service-region.entity';
import { GroupInstructionsRepository } from './repositories/group-instruction.repository';
import { GroupInstructionTypesRepository } from './repositories/group-instruction-type.repository ';
import { GroupInstructionType } from './entities/group-instruction-type.entity';
import { GroupInstruction } from './entities/group-instruction.entity';
import { InventoryModule } from '../inventory-item/inventory-item.module';
import { EmailModule } from '../email/email.module';
import { AffiliateModule } from '../affiliate/affiliate.module';
import { AppointmentInventoryItemsRepository } from './repositories/appointment-inventory-item.repository';
import { AppointmentServicesRepository } from './repositories/appointment-service.repository';
import { AppointmentsRepository } from './repositories/appointment.repository';
import { AppointmentInventoryItem } from './entities/appointment-inventory-item.entity';
import { AppointmentService as AppointmentServiceEntity } from './entities/appointment-service.entity';
import { Appointment } from './entities/appointment.entity';
import { AppointmentSchedule } from './entities/appointment-schedule-status.entity';
import { ContactModule } from '../contact/contact.module';
import { NoteModule } from "../note/note.module";
import { AppointmentScheduleRepository } from './repositories/appointment-schedule-status.repository';
import { SlackNotificationModule } from "../slack-notification/slack-notification.module";
import { FullyBookedDateRepository } from "./repositories/fully-booked-date.repository";
import { FullyBookedDate } from "./entities/fully-booked-date.entity";
import { AppointmentServiceStatus } from './entities/appointment-service-status.entity';
import { AzurePubSubModule } from '../azure-pubsub/azure-pubsub.module';
import { AppointmentRouteHistory } from './entities/appointment-route-history.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order,
      OrderItem,
      CartItem,
      ServiceRegion,
      GroupInstructionType,
      GroupInstruction,
      AppointmentInventoryItem,
      AppointmentServiceEntity,
      Appointment,
      AppointmentSchedule,
      FullyBookedDate,
      AppointmentServiceStatus,
      AppointmentRouteHistory
    ]),
    forwardRef(() => UserModule),
    forwardRef(() => FileStoreModule),
    forwardRef(() => ListingsModule),
    forwardRef(() => InstallationsModule),
    forwardRef(() => ProductModule),
    forwardRef(() => PackageModule),
    forwardRef(() => DiscountModule),
    forwardRef(() => InventoryModule),
    forwardRef(() => EmailModule),
    forwardRef(() => ContactModule),
    forwardRef(() => AffiliateModule),
    NoteModule,
    SlackNotificationModule,
    AzurePubSubModule
  ],
  providers: [
    OrderService,
    AppointmentService,
    AppointmentScheduleRepository,
    FullyBookedDateRepository,
    {
      provide: OrdersRepository.name,
      useClass: OrdersRepository,
    },
    {
      provide: OrderItemsRepository.name,
      useClass: OrderItemsRepository,
    },
    {
      provide: CartItemsRepository.name,
      useClass: CartItemsRepository,
    },
    {
      provide: OrderUtils.name,
      useClass: OrderUtils,
    },
    {
      provide: TotalCalUtils.name,
      useClass: TotalCalUtils,
    },
    {
      provide: ServiceRegionsRepository.name,
      useClass: ServiceRegionsRepository,
    },
    {
      provide: GroupInstructionsRepository.name,
      useClass: GroupInstructionsRepository,
    },
    {
      provide: GroupInstructionTypesRepository.name,
      useClass: GroupInstructionTypesRepository,
    },
    {
      provide: AppointmentInventoryItemsRepository.name,
      useClass: AppointmentInventoryItemsRepository,
    },
    {
      provide: AppointmentServicesRepository.name,
      useClass: AppointmentServicesRepository,
    },
    {
      provide: AppointmentsRepository.name,
      useClass: AppointmentsRepository,
    }
  ],
  exports: [
    OrderService,
    AppointmentScheduleRepository,
    FullyBookedDateRepository,
    {
      provide: OrdersRepository.name,
      useClass: OrdersRepository,
    },
    {
      provide: OrderItemsRepository.name,
      useClass: OrderItemsRepository,
    },
    {
      provide: CartItemsRepository.name,
      useClass: CartItemsRepository,
    },
    {
      provide: OrderUtils.name,
      useClass: OrderUtils,
    },
    {
      provide: TotalCalUtils.name,
      useClass: TotalCalUtils,
    },
    {
      provide: ServiceRegionsRepository.name,
      useClass: ServiceRegionsRepository,
    },
    {
      provide: GroupInstructionsRepository.name,
      useClass: GroupInstructionsRepository,
    },
    {
      provide: GroupInstructionTypesRepository.name,
      useClass: GroupInstructionTypesRepository,
    },
    {
      provide: AppointmentInventoryItemsRepository.name,
      useClass: AppointmentInventoryItemsRepository,
    },
    {
      provide: AppointmentServicesRepository.name,
      useClass: AppointmentServicesRepository,
    },
    {
      provide: AppointmentsRepository.name,
      useClass: AppointmentsRepository,
    },

  ],
  controllers: [OrderController, AppointmentController],
})
export class OrderModule { }