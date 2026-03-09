import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ListingController } from "./controller/listing.controller";
import { Listing } from "./entities/listing.entity";
import { ListingsRepository } from "./repositories/listing.repository";
import { ListingsService } from "./services/listing.service";
import { FileStoreModule } from "../file-store/file-store.module";
import { ListingHasInventoryItemsRepository } from "./repositories/listing-has-inventory-items.repository";
import { ListingHasInventoryItem } from "./entities/listing-has-inventory-items.entity";
import { ListingNeedServicesRepository } from "./repositories/listing-needs-service.repository";
import { ListingWorkflowsRepository } from "./repositories/listing-workflow.repository";
import { WorkflowsRepository } from "./repositories/workflow.repository";
import { ListingNeedService } from "./entities/listing_needs_service.entity";
import { ListingWorkflow } from "./entities/listing-workflow.entity";
import { Workflow } from "./entities/workflow.entity";
import { WorkflowStepsRepository } from "./repositories/workflow-step.repository";
import { ListingWorkflowStepsRepository } from "./repositories/listing-workflow-step.repository";
import { ListingWorkflowStep } from "./entities/listing-workflow-step.entity";
import { WorkflowStep } from "./entities/workflow-step.entity";
import { Appointment } from '../order/entities/appointment.entity';
import { AppointmentSchedule } from '../order/entities/appointment-schedule-status.entity';
import {AppointmentScheduleRepository}  from '../order/repositories/appointment-schedule-status.repository';
import { AppointmentsRepository } from '../order/repositories/appointment.repository';
import { OrderModule } from "../order/order.module";
import { InventoryModule } from "../inventory-item/inventory-item.module";
import {ListingFile} from "./entities/listing-file.entity";
import {ListingFileRepository} from "./repositories/listing-file.repository";
import {ListingPhotoRepository} from "./repositories/listing-photo.repository"
import {ListingPhoto} from "./entities/listing_photo.entity"
import {ListingHistoryStatus} from "./entities/listing_status_history.entity"
import {MediaUrl} from "./entities/media_url.entity"
import {MediaUrlRepository} from "./repositories/media-url.repository"
import {Customer} from "../user/entities/customer.entity"
import {CustomersRepository} from "../user/repositories/customer.repository"
import {Admin}  from "../user/entities/admin.entity"
import { AdminsRepository } from "../user/repositories/admin.repository";
import { UserModule } from "../user/user.module";
import {GroupInstruction} from "../order/entities/group-instruction.entity"
import {GroupInstructionsRepository} from "../order/repositories/group-instruction.repository"
import {EnListingLink} from "./entities/en_listing_link.entity"
import {EnListingLinkRepository} from "./repositories/en-listing-link.repository";
import { ServiceSchedule } from "./entities/service_schedule.entity";
import {ServiceScheduleRepository} from "./repositories/service-schedule.repository";
import { EmailModule } from '../email/email.module';
import {NoteModule} from "../note/note.module";
import {OrderItemsRepository} from "../order/repositories/orderitem.repository";
import {OrderItem} from "../order/entities/order-item.entity";
import { Order } from "src/modules/order/entities/order.entity";
import { OrdersRepository } from "../order/repositories/order.repository";
import {SlackNotificationModule} from "../slack-notification/slack-notification.module";
import {ServiceRegionsRepository}  from "../order/repositories/service-region.repository"
import {ServiceRegion} from "../order/entities/service-region.entity"
import {ContactCustomerEmailsRepository} from "../contact/repositories/en-customer-email.repository";
import {ContactCustomerEmail} from "../contact/entities/en-customer-email.entity"
import { ListingHistoryStatusRepository } from "./repositories/listing_status_history.repository";
import { Thumb } from "./entities/thumb.entity";
import { ThumbRepository } from "./repositories/thumb.repository";
import {ListingFlyerRepository} from "./repositories/listing-flyer.repository";
import {ListingFlyer} from "./entities/listing-flyer.entity";
import { CanvasService } from "./services/canvas.service";
import { ProductModule } from "../product/product.module";
import { JwtAuthGuard } from "../auth/guards/jwtAuth.guard";
import { APP_GUARD } from "@nestjs/core";
import { AppointmentRouteHistory } from "../order/entities/appointment-route-history.entity";
import { AzurePubSubModule } from "../azure-pubsub/azure-pubsub.module";
import { ListingWorkflowService } from "./services/listing-workflow.service";
import { ListingInventoryItemService } from "./services/listing-inventory-item.service";
@Module({
  imports: [TypeOrmModule.forFeature([Listing, 
    ListingHasInventoryItem, 
    ListingNeedService,
    ListingWorkflow,
    Workflow,
    ListingWorkflowStep,
    WorkflowStep,
    ListingFile,
    ListingFlyer,
    Appointment,
    AppointmentSchedule,
    ListingPhoto,
    MediaUrl,
    Customer,
    Admin,
    GroupInstruction,
    EnListingLink,
    ServiceSchedule,
    OrderItem,
    Order,
    ServiceRegion,
    ContactCustomerEmail,
    ListingHistoryStatus,
    Thumb,
    AppointmentRouteHistory
  ]),
      FileStoreModule,
      forwardRef(() => OrderModule),
      forwardRef(() => UserModule),
      InventoryModule,
      NoteModule,
      SlackNotificationModule,
      forwardRef(() => EmailModule),
      forwardRef(() => ProductModule),
      AzurePubSubModule
  ],
  controllers: [ListingController],
  providers: [
    ListingsService,
    ListingWorkflowService,
    ListingInventoryItemService,
    ListingFileRepository,
    ListingFlyerRepository,
    ListingPhotoRepository,
    MediaUrlRepository,
    CustomersRepository,
    AdminsRepository,
    GroupInstructionsRepository,
    EnListingLinkRepository,
    ServiceScheduleRepository,
    OrderItemsRepository,
    OrdersRepository,
    ServiceRegionsRepository,
    ContactCustomerEmailsRepository,
    ListingHistoryStatusRepository,
    ThumbRepository,
    CanvasService,
    WorkflowsRepository,
    WorkflowStepsRepository,
    ListingWorkflowsRepository,
    ListingWorkflowStepsRepository,
    ListingHasInventoryItemsRepository,
    {
      provide: ListingsRepository.name,
      useClass: ListingsRepository,
    },
    {
      provide: ListingNeedServicesRepository.name,
      useClass: ListingNeedServicesRepository,
    },
    {
      provide: AppointmentsRepository.name,
      useClass: AppointmentsRepository,
    }
  ],
  exports: [
    ListingsService,
    ListingWorkflowService,
    ListingInventoryItemService,
    ListingFileRepository,
    ListingFlyerRepository,
    CanvasService,
    WorkflowsRepository,
    WorkflowStepsRepository,
    ListingWorkflowsRepository,
    ListingWorkflowStepsRepository,
    ListingHasInventoryItemsRepository,
    {
      provide: ListingsRepository.name,
      useClass: ListingsRepository,
    },
    {
      provide: ListingNeedServicesRepository.name,
      useClass: ListingNeedServicesRepository,
    },
    {
      provide: AppointmentsRepository.name,
      useClass: AppointmentsRepository,
    }

  ],
})
export class ListingsModule {}
