import { BadRequestException, forwardRef, Inject, InternalServerErrorException } from "@nestjs/common";
import { FileStoreService } from "src/modules/file-store/services/file-store.service";
import { ListingUpdateRequestDTO } from "../dto/listingUpdateRequest.dto";
import { CreateListingDTO } from "../dto/createListing.dto";
import { MessageResponseDTO } from "../dto/messegeResponse.dto";
import { Listing } from "../entities/listing.entity";
import { ListingsRepository } from "../repositories/listing.repository";
import { ListingHasInventoryItemsRepository } from "../repositories/listing-has-inventory-items.repository";
import { ListingNeedServicesRepository } from "../repositories/listing-needs-service.repository";
import { AppointmentsRepository } from '../../order/repositories/appointment.repository';
import { OrderService } from "../../order/services/order.service";
import { OrderUtils } from "../../order/utils/order.util";
import { AppointmentServicesRepository } from '../../order/repositories/appointment-service.repository';
import { AppointmentScheduleRepository } from '../../order/repositories/appointment-schedule-status.repository';
import { ListingPhotoRepository } from '../repositories/listing-photo.repository'
import { ListingHistoryStatusRepository } from '../repositories/listing_status_history.repository'
import { MediaUrlRepository } from '../repositories/media-url.repository'
import { CustomersRepository } from '../../user/repositories/customer.repository'
import { AdminsRepository } from "../../user/repositories/admin.repository"
import { GroupInstructionsRepository } from "../../order/repositories/group-instruction.repository"
import moment from "moment";
import {
  Between,
  DataSource,
  In,
  IsNull,
  LessThanOrEqual,
  Like,
  MoreThanOrEqual,
  Not,
  QueryRunner,
  Repository
} from "typeorm";
import { EnListingLinkRepository } from "../repositories/en-listing-link.repository";
import { ServiceScheduleRepository } from "../repositories/service-schedule.repository"
import { ListingWorkflowsRepository } from "../repositories/listing-workflow.repository"
import {
  InventoryItemTypeHasPhotosRepository
} from "../../inventory-item/repositories/inventory-item-type-has-photo-repository.repository";
import { InventoryItemTypeHasPhoto } from "src/modules/inventory-item/entities/inventory-item-type-has-photo.entity";
import { NoteService } from "../../note/services/note.service";
import { OrderItemsRepository } from "../../order/repositories/orderitem.repository";
import { OrdersRepository } from "../../order/repositories/order.repository";
import { EmailService } from "src/modules/email/services/email.service";
import { Order } from "src/modules/order/entities/order.entity";
import { OrderItem } from "src/modules/order/entities/order-item.entity";
import { CustomerPaymentService } from "src/modules/user/services/customer-payment.service";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";
import { Customer } from "src/modules/user/entities/customer.entity";
import configuration from "../../../core/config/configuration";
import { SlackNotificationServices } from "../../slack-notification/services/slack-notification.service";
import { Appointment } from "src/modules/order/entities/appointment.entity";
import { GroupInstructionTypes } from "../../order/enums/group-instruction-type.enum";
import { ContactCustomerEmailsRepository } from "../../contact/repositories/en-customer-email.repository";
import { ServiceRegionsRepository } from "../../order/repositories/service-region.repository";
import { CustomerAuthorizeProfileRepository } from "../../user/repositories/customer-authorize-profile.repository";
import { ListingHistoryStatus } from "../entities/listing_status_history.entity";
import {
  InventoryItemLocationsRepository
} from "src/modules/inventory-item/repositories/inventory-item-location.repository";
import { ListingFlyerRepository } from "../repositories/listing-flyer.repository";
import * as fs from "node:fs";
import { createCanvas, loadImage, registerFont } from "canvas";
import * as os from "node:os";
import { CanvasService } from "./canvas.service";
import * as process from "node:process";
import { Product } from "src/modules/product/entities/product.entity";
import { OtherServiceCodes, ProductCodes, productCodes } from "src/modules/order/enums/products-code.enum";
import { InventoryItemsRepository } from "../../inventory-item/repositories/inventory-item.repository";
import { InventoryProducts, RemovalProducts } from "../../order/constant/order.const";
import { ProductVariantTimeRepository } from "../../product/repositories/product-variant-time.repository";
import {
  InventoryItemStagingRepository
} from "src/modules/inventory-item/repositories/inventory-item-staging.repository";
import { InventoryStagingStatuses } from "src/modules/inventory-item/enums/inventory-staging-statuses.enum";
import { Status } from "../enums/status.enum";
import { BillingStatus } from "../enums/billing_status.enum";
import { ListingWorkflowStepsRepository } from "../repositories/listing-workflow-step.repository";
import { ProductsRepository } from "src/modules/product/repositories/product.repository";
import { AppointmentServiceStatuses } from "../../order/enums/appointment-service-statuses";
import { AppointmentServiceStatus } from "../../order/entities/appointment-service-status.entity";
import { AppointmentScheduleStatuses } from "src/modules/order/enums/appointment-schedule-statuses";
import { InjectRepository } from "@nestjs/typeorm";
import { AppointmentRouteHistory } from "src/modules/order/entities/appointment-route-history.entity";
import { AzurePubSubService } from "src/modules/azure-pubsub/services/azure-pubsub.service";
import { AppointmentSchedule } from "src/modules/order/entities/appointment-schedule-status.entity";
import { ListingHasInventoryItem } from "../entities/listing-has-inventory-items.entity";
import { ListingWorkflowService } from "./listing-workflow.service";
import { GroupInstruction } from "../../order/entities/group-instruction.entity";
import { ListingInventoryItemService } from "./listing-inventory-item.service";
import { InventoryItemService } from "../../inventory-item/services/inventory-item.service";
import { AccessTimeUtil } from "src/modules/order/utils/AccessTimeUtil";

export class ListingsService {
  constructor(
    private readonly fileStoreService: FileStoreService,
    @Inject(ListingsRepository.name)
    private readonly listingsRepository: ListingsRepository,
    @Inject(ListingHasInventoryItemsRepository)
    private readonly listingHasInventoryItemsRepository: ListingHasInventoryItemsRepository,
    @Inject(ListingNeedServicesRepository.name)
    private readonly listingNeedServiceRepository: ListingNeedServicesRepository,
    @Inject(AppointmentsRepository.name)
    private readonly appointmentRepo: AppointmentsRepository,
    @Inject(AppointmentServicesRepository.name)
    private readonly appointmentServicesRepository: AppointmentServicesRepository,
    @Inject(forwardRef(() => OrderUtils.name))
    private readonly orderUtils: OrderUtils,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
    @Inject(ListingPhotoRepository)
    private readonly listingPhotoRepository: ListingPhotoRepository,
    @Inject(MediaUrlRepository)
    private readonly mediaUrlRepository: MediaUrlRepository,
    @Inject(CustomersRepository)
    private readonly customersRepository: CustomersRepository,
    @Inject(AppointmentScheduleRepository)
    private readonly appointmentScheduleRepository: AppointmentScheduleRepository,
    @Inject(AdminsRepository.name)
    private readonly adminsRepository: AdminsRepository,
    @Inject(GroupInstructionsRepository)
    private readonly groupInstructionsRepository: GroupInstructionsRepository,
    @Inject(EnListingLinkRepository)
    private readonly enListingLinkRepository: EnListingLinkRepository,
    @Inject(ServiceScheduleRepository)
    private readonly serviceScheduleRepository: ServiceScheduleRepository,
    @Inject(ListingWorkflowsRepository)
    private readonly listingWorkflowsRepository: ListingWorkflowsRepository,
    @Inject(OrderItemsRepository)
    private readonly orderItemsRepository: OrderItemsRepository,
    @Inject(InventoryItemTypeHasPhotosRepository.name)
    private readonly itemTypePhotoRepo: InventoryItemTypeHasPhotosRepository,
    @Inject(NoteService)
    private readonly noteService: NoteService,
    private readonly emailService: EmailService,
    @Inject(OrdersRepository)
    private readonly ordersRepository: OrdersRepository,
    private readonly customerPaymentService: CustomerPaymentService,
    @Inject(SlackNotificationServices)
    private readonly slackNotificationServices: SlackNotificationServices,
    @Inject(ServiceRegionsRepository)
    private readonly serviceRegionsRepository: ServiceRegionsRepository,
    @Inject(ContactCustomerEmailsRepository)
    private readonly contactCustomerEmailsRepository: ContactCustomerEmailsRepository,
    @Inject(ServiceRegionsRepository.name)
    private readonly serviceRegionRepo: ServiceRegionsRepository,
    @Inject(CustomerAuthorizeProfileRepository)
    private readonly customerAuthProfileRepo: CustomerAuthorizeProfileRepository,
    @Inject(ListingHistoryStatusRepository)
    private readonly listingHistoryStatusRepository: ListingHistoryStatusRepository,
    @Inject(InventoryItemLocationsRepository.name)
    private readonly inventoryItemLocationsRepository: InventoryItemLocationsRepository,
    @Inject(ListingFlyerRepository)
    private readonly listingFlyerRepo: ListingFlyerRepository,
    private readonly canvasService: CanvasService,
    @Inject(InventoryItemsRepository.name)
    private readonly inventoryItemRepo: InventoryItemsRepository,
    @Inject(ProductVariantTimeRepository)
    private readonly productVariantTimeRepository: ProductVariantTimeRepository,
    @Inject(InventoryItemStagingRepository)
    private readonly itemStagingRepo: InventoryItemStagingRepository,
    @Inject(ListingWorkflowStepsRepository)
    private readonly listingWorkflowStepsRepository: ListingWorkflowStepsRepository,
    private dataSource: DataSource,
    @Inject(ProductsRepository.name)
    private readonly productsRepository: ProductsRepository,
    @InjectRepository(AppointmentRouteHistory)
    private readonly appointmentRouteHistoryRepository: Repository<AppointmentRouteHistory>,
    private readonly pubsub: AzurePubSubService,
    private readonly listingWFService: ListingWorkflowService,
    private readonly listingInventoryService: ListingInventoryItemService,
    private readonly inventoryItemService: InventoryItemService,
  ) {
  }

  // find all listings
  async findAllListings(filters) {
    let whereOpt: any = {
      is_deleted: 0
    };

    try {
      if (filters.customer_name) {
        whereOpt.customer = { name: Like(`%${filters.customer_name}%`) }
      }

      if (filters.customer_email) {
        whereOpt.customer = { email: Like(`%${filters.customer_email}%`) }
      }

      if (filters.order_start_date && filters.order_end_date) {
        let startDate = new Date(filters.order_start_date);
        let endDate = new Date(`${filters.order_end_date}T23:59:00Z`);

        startDate.setHours(0, 0, 0, 0);
        let startEpoch = Math.floor(startDate.getTime() / 1000);

        //endDate.setHours(23, 59, 0, 0);
        let endEpoch = Math.floor(endDate.getTime() / 1000);

        whereOpt.created_ts = Between(startEpoch, endEpoch);
      } else if (filters.order_start_date) {
        let date = new Date(filters.order_start_date);
        date.setHours(0, 0, 0, 0);
        let startEpoch = Math.floor(date.getTime() / 1000);
        whereOpt.created_ts = MoreThanOrEqual(startEpoch);
      } else if (filters.order_end_date) {
        let date = new Date(filters.order_end_date);
        date.setHours(23, 0, 0, 0);
        let endEpoch = Math.floor(date.getTime() / 1000);
        whereOpt.created_ts = LessThanOrEqual(endEpoch);
      }

      if (filters.listing_id) {
        whereOpt.id = filters.listing_id;
      }

      let [data, count] = await this.listingsRepository.getAll(whereOpt, null, ['customer'], null, {
        page: 0,
        limit: 50
      });

      return data;
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error.message);
    }
  }

  // create Listing
  async create(createListingDTO: CreateListingDTO) {
    return await this.listingsRepository
      .create(createListingDTO)
      .catch((e) => {
        console.error(e);
      });
  }

  // find Listing by ID
  async findByListingId(id: number): Promise<Listing | undefined> {
    return await this.listingsRepository.getOneById(id);
  }

  async getSubOrderIds(listingId: number) {
    const childOrder = await this.listingsRepository.getAll({ parent_order: listingId, order_class: 'child_order', });
    return childOrder[0].map((order: any) => {
      return order.id
    });
  }

  // update Listing
  async updateListing(
    id: number,
    requestData: ListingUpdateRequestDTO
  ): Promise<Listing> {
    try {
      const listing: Listing =
        await this.listingsRepository.getOneById(id)

      if (!listing) {
        throw new InternalServerErrorException("Listing not found");
      }
      return await this.listingsRepository.updateAndGetEntity(id, requestData);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error);
    }
  }

  // upload image
  async uploadListingImage(image: Express.Multer.File): Promise<any> {
    try {
      const newFileName: any = await this.fileStoreService.uploadImage(image);
      return { image_url: newFileName.file_url };
    } catch (error) {
    }
  }

  // delete Listing
  async deleteListing(id: number): Promise<MessageResponseDTO> {
    const Listing = await this.listingsRepository.getOneById(id);
    if (!Listing) {
      throw new BadRequestException("Listing does not exists!");
    }
    await this.listingsRepository.softDelete(id);
    const messageResponseDTO = new MessageResponseDTO();
    messageResponseDTO.message = "Successfully deleted";
    return messageResponseDTO;
  }


  async findInventoryList(id: number): Promise<any> {
    try {
      const childOrders = await this.listingsRepository.getAll({ parent_order: id, order_class: 'child_order', });
      const filteredOrders = childOrders[0].map((order: any) => {
        return order.id
      });
      const listingIds = [...filteredOrders, +id];

      const inventoryAppt = await this.appointmentServicesRepository.getInventoryAppointments(listingIds);

      let resultItems = [];
      inventoryAppt.map(async (service) => {
        const inventoryItemId = service.inventoryItem?.id;
        const id = service.id;

        if (inventoryItemId && !resultItems.some((item) => item.inventory_item_id === inventoryItemId)) {
          const itemType = service.inventoryItem.type;
          let additionalInfo = {};

          if (itemType === 'post') {
            additionalInfo = { ...additionalInfo, description: service?.inventoryItem?.post?.post_type?.description }
          }

          if (itemType === "lockbox") {
            additionalInfo = {
              lockboxType: service?.inventoryItem?.lockbox?.type,
            };
          }

          additionalInfo['appointment_data'] = {
            appointment: service.appointment,
            id: service.id,
            removed_ts: service.removed_ts,
            completed_ts: service.completed_ts,
            service_type: service.service_type,
            product: service.product,
            service_status: service.appointmentServiceStatuses.find(status => status.end_datetime === null),
          };

          additionalInfo['filename'] = '';

          resultItems.push({
            id,
            inventory_item_id: inventoryItemId,
            itemType,
            ...additionalInfo,
          })
        } else if (['sign_install', 'rider_install', 'lockbox_install', 'sign_removal', 'rider_removal', 'lockbox_removal'].includes(service.service_type)) {
          const id = service.id;
          let itemType;
          switch (service.service_type) {
            case 'sign_install':
            case 'sign_removal':
              itemType = 'sign';
              break;
            case 'rider_install':
            case 'rider_removal':
              itemType = 'rider';
              break;
            case 'lockbox_install':
            case 'lockbox_removal':
              itemType = 'lockbox';
              break;
          }

          if (!resultItems.some((item) => item.itemType === itemType)) {
            let additionalInfo = {};
            additionalInfo['appointment_data'] = {
              appointment: service.appointment,
              id: service.id,
              removed_ts: service.removed_ts,
              completed_ts: service.completed_ts,
              service_type: service.service_type
            };

            resultItems.push({
              id,
              inventory_item_id: null,
              itemType,
              ...additionalInfo,
            })
          }
        }
      })

      for (const item of resultItems) {
        if (item.inventory_item_id) {
          const apptService = inventoryAppt.find((service) => service.inventoryItem?.id === item.inventory_item_id);
          item['filename'] = await this.getItemTypePhotoFilename(apptService.inventoryItem, item.itemType);
        }
      }

      return resultItems;
    } catch (error) {
      console.error(error);
      console.error(error)
      throw new InternalServerErrorException(error);
    }
  }

  async findInventoryItemName(appointmentServiceIds: number[]) {
    const itemsName = [];
    const filter = { id: In(appointmentServiceIds), removed_ts: IsNull() };
    const inventoryItems = await this.appointmentServicesRepository.getAll(filter, null, [
      "inventoryItem",
      "inventoryItem.rider",
      "inventoryItem.rider.rider_type",
      "inventoryItem.post",
      "inventoryItem.post.post_type",
      "inventoryItem.sign",
      "inventoryItem.sign.sign_type",
      "inventoryItem.lockbox",
      "inventoryItem.windchain",
      "inventoryItem.flyertube",
      "inventoryItem.flyerbox",
    ]);

    if (inventoryItems[1] > 0) {
      inventoryItems[0].forEach((item) => {
        const type = item?.inventoryItem?.type;

        if (type === 'windchain' || type === 'flyer_tube' || type === 'flyer_box') {
          itemsName.push(type);
        }

        if (type === 'lockbox') {
          const lockboxType = item?.inventoryItem?.lockbox?.type;
          if (lockboxType) {
            itemsName.push(`${type}-${lockboxType}`);
          }
        }

        if (type === 'post' || type === 'sign' || type === 'rider') {
          const typeDescription = item?.inventoryItem[type]?.[`${type}_type`]?.description;
          if (typeDescription) {
            itemsName.push(`${type}-${typeDescription}`);
          }
        }
      });
    }

    return itemsName;
  }

  async getProductIds(
    product: Product[],
    code: string | string[]
  ): Promise<number | { productId: number; isDistanceCharge: number } | number[] | null> {
    if (typeof code === 'string') {
      const productItem = product.find((item) => item.code === code);
      if (!productItem) return null;
      return code === productCodes.installation
        ? { productId: productItem.id, isDistanceCharge: productItem.distance_charge }
        : productItem.id;
    }
    if (Array.isArray(code)) {
      return product
        .filter((item) => code.includes(item.code))
        .map((item) => item.id);
    }
    return null;
  }

  async removeInventory(listingId: number, body: any): Promise<any> {
    try {
      await this.orderUtils.validateDate(body.removalDate);
      const removalDate = body.removalDate;
      let filters = {
        parent_listing: listingId,
        scheduled_date: removalDate,
        is_active: true,
      };
      let appointment = await this.appointmentRepo.getAppointment(filters);
      if (Array.isArray(appointment)) {
        appointment = appointment[0];
      }

      const removalProductCodes = Object.values(RemovalProducts);
      const productList = await this.orderUtils.getProductList(
        [productCodes.removal,
        productCodes.rl_removal,
        productCodes.sign_removal,
        productCodes.rider_removal,
        productCodes.lockbox_removal,
        productCodes.key_transfer,
        ...removalProductCodes,
        ]);

      // const productIds = productList[0].filter((item) => item?.distance_charge).map((item) => item.id);
      const listing = await this.listingsRepository.getOneById(listingId);

      const customerEmailArray = [];
      const customersEmail = await this.contactCustomerEmailsRepository.getAll({ customer_id: listing?.customer_id }, null,
        [
          'contactEmail'
        ]);

      if (customersEmail[1] > 0) {
        customersEmail[0].map((customer) => {
          if (customer?.email_intent === 'order_status' || customer?.email_intent === "all") {
            customerEmailArray.push(customer?.contactEmail?.email)
          }
        })
      }
      const customer = await this.customersRepository.getOneById(listing?.customer_id);
      const appointmentServiceIds = body.appointment_service_id.filter((item: any) => typeof item === 'number');
      const nameByIds = await this.findInventoryItemName(appointmentServiceIds);
      const removalServiceRegion = await this.serviceRegionRepo.getRemovalServiceRegion(listing.lat, listing.lng);
      let appointmentCreated: Appointment;
      if (appointment) {
        appointmentCreated = appointment;
      } else {
        const newListing = await this.listingsRepository.create({
          ...listing,
          id: undefined,
          parent_order: listing.id,
          order_class: 'child_order',
          original_order: listing.id,
          first_order: 0,
          service_region_id: removalServiceRegion ? removalServiceRegion.id : listing.service_region_id,
        });

        const result:{ appointmentCreated: Appointment; scheduleData: AppointmentSchedule } =
          await this.orderUtils.createAppointmentForListing(
            newListing, body.removalDate, true, AppointmentScheduleStatuses.ACTIVE);

        appointmentCreated = result.appointmentCreated;
        await this.pubsub.publish('nest-api', 'needs-scheduling', [result?.scheduleData]);
      }

      if (body.instructions) {
        await this.orderUtils.insertInstruction(
          appointmentCreated.listing_id,
          "Customer Removal Instructions: \n " + body.instructions,
          GroupInstructionTypes.INVENTORY
        )
      }
      //log in sub-order
      await this.noteService.createListingLog('Customer requested removal', appointmentCreated.listing_id, listing?.customer_id);
      //log in parent order
      await this.noteService.createListingLog(`Customer requested removal. This is scheduled under listing # ${appointmentCreated.listing_id}`, listing.id, listing?.customer_id)

      for (let i = 0; i < appointmentServiceIds.length; i++) {
        // let serviceType = 'removal';
        const appointmentServiceId = appointmentServiceIds[i];
        const OriginalAppointmentService = await this.appointmentServicesRepository.getOneById(appointmentServiceId);

        //find product by itemType
        let inventoryItem = await this.inventoryItemRepo.getOne({ id: OriginalAppointmentService.inventory_item_id }, null, ['lockbox']);
        let isRentalRider = inventoryItem.type === 'rider' && inventoryItem.owner_id === null;
        let productCode = isRentalRider ? RemovalProducts['rental_rider'] : RemovalProducts[inventoryItem.type];
        let product_id = await this.getProductIds(productList[0], productCode) as number
        const calculatedServiceTime = await this.productVariantTimeRepository.getServiceTimeForProduct(product_id, listing.square_footage);

        const appointmentService = await this.orderUtils.createAppointmentServiceForListing(
          appointmentCreated.id,
          product_id,
          OriginalAppointmentService.inventory_item_id,
          calculatedServiceTime
        );
        if (inventoryItem.type === 'lockbox') {
          await this.handleLockboxKeyTransfer(inventoryItem, body, appointmentCreated, productList, calculatedServiceTime, appointmentService);
        }
        await this.listingHasInventoryItemsRepository.update({ inventory_item_id: OriginalAppointmentService.inventory_item_id, end_ts: IsNull() }, { end_ts: Math.floor(Date.now() / 1000) });
      }

      const inventoryName = body.appointment_service_id.filter((item: any) => typeof item === 'string');

      let RlRemovalScheduled = false;
      for (let i = 0; i < inventoryName.length; i++) {
        let product_id = await this.getProductIds(productList[0], productCodes.rl_removal) as number
        const inventoryname = inventoryName[i];
        const typeSpecificProduct = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number

        if (!typeSpecificProduct) {
          switch (inventoryname) {
            case 'sign':
              product_id = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number
              break;
            case 'rider':
              product_id = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number
              break;
            case 'lockbox':
              product_id = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number
            case 'lockbox - SentriLock':
              product_id = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number
              break;
            case 'lockbox - Supra':
              product_id = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number
              break;
            case 'lockbox - Construction':
              product_id = await this.getProductIds(productList[0], RemovalProducts[inventoryname]) as number
              break;
          }
        } else {
          product_id = typeSpecificProduct;
        }

        if (!product_id) throw new Error('Product id not found');

        if (product_id == await this.getProductIds(productList[0], productCodes.rl_removal) as number && !RlRemovalScheduled) {
          const calculatedServiceTime = await this.productVariantTimeRepository.getServiceTimeForProduct(product_id, listing.square_footage);

         const appointmentService = await this.orderUtils.createAppointmentServiceForListing(
            appointmentCreated.id,
            product_id,
            null,
            calculatedServiceTime
          );
          if (inventoryname === 'lockbox - SentriLock' || inventoryname === 'lockbox - Supra' || inventoryname === 'lockbox - Construction') {
            await this.handleLockboxKeyTransfer(inventoryname, body, appointmentCreated, productList, calculatedServiceTime, appointmentService,false);
          }
          RlRemovalScheduled = true;
        } else if (product_id != await this.getProductIds(productList[0], productCodes.rl_removal) as number) {
        const calculatedServiceTime = await this.productVariantTimeRepository.getServiceTimeForProduct(product_id, listing.square_footage);
         const appointmentService = await this.orderUtils.createAppointmentServiceForListing(
            appointmentCreated.id,
            product_id,
            null,
            calculatedServiceTime
          );
            if (inventoryname === 'lockbox - SentriLock' || inventoryname === 'lockbox - Supra' || inventoryname === 'lockbox - Construction') {
            await this.handleLockboxKeyTransfer(inventoryname, body, appointmentCreated, productList, calculatedServiceTime, appointmentService,false);
          }
        }

        let note = "RL Removal - " + inventoryname;
        await this.orderUtils.insertInstruction(appointmentCreated.listing_id, note, 2, null);
      }
      const mergedArray = [...nameByIds, ...inventoryName];
      const uniqueMergedArray = [...new Set(mergedArray)];
      try {
        if (uniqueMergedArray.length > 0) {
          const subject = `Inventory Removal Request - ${listing?.address} `
          const adminSubject = `Customer Removal Request -  ${listing?.address} (WO# ${listing?.id})`
          customerEmailArray.push(customer?.email);
          await this.emailService.removeInventory(customerEmailArray, listing, body.removalDate, uniqueMergedArray, body.instructions, subject);
          await this.emailService.removeInventory(configuration().emails.removalsInbox, listing, body.removalDate, uniqueMergedArray, body.instructions, adminSubject);
        }
      } catch (error) {
        console.error(error);
      }
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error)
    }
  }
  async handleLockboxKeyTransfer(inventoryItem, body, appointmentCreated, productList, calculatedServiceTime, appointmentService, typeIsNum = true) {
    const lockboxKeyTransfer = typeIsNum ? body.lockboxKeyTransfer?.[`lockbox - ${inventoryItem?.lockbox?.type}`]: body.lockboxKeyTransfer[inventoryItem];
    if (lockboxKeyTransfer !== "no key transfer") {
      await this.orderUtils.createAppointmentServiceForListing(
        appointmentCreated.id,
        await this.getProductIds(productList[0], RemovalProducts['key_transfer']) as number,
        null,
        calculatedServiceTime,
        typeIsNum ?`${inventoryItem?.lockbox?.type} #${inventoryItem?.lockbox?.serial_number} - ${lockboxKeyTransfer}`: `${inventoryItem} - ${lockboxKeyTransfer}`
      );
    }
    if (lockboxKeyTransfer === "no key transfer" && appointmentService) {
      await this.appointmentServicesRepository.update(
        appointmentService.id,
        { instructions: lockboxKeyTransfer }
      );
    }
  }

  async getPhotosListById(id: number) {
    try {
      const listingPromise = this.listingsRepository.getOneById(id);
      const idsPromise = this.getSubOrderIds(id);

      const [listing, ids] = await Promise.all([listingPromise, idsPromise]);

      ids.push(+id);

      const [customer, workflowStatus, listingPhotos, mediaUrl, packageList] = await Promise.all([
        await this.customersRepository.getOne(
          { id: listing.customer_id }, null, [
          "markets",
          "discount",
          "brokerages",
          "discount.product_variant_discount",
          "discount.product_variant_discount.product_variant_price",
          "discount.package_product_variant_discount",
          "discount.package_product_variant_discount.package_product_variant_price",
          "discount.package_product_variant_discount.package_product_variant_price.product_variant_price",
          "discount.package_product_variant_discount.package_product_variant_price.product_variant_price.product",
          "discount.package_product_variant_discount.package_product_variant_price.packages",
          "packages",
          "packages.package_type",
          "packages.package_has_product_variant",
          "packages.package_has_product_variant.product_variant_price",
          "packages.package_has_product_variant.product_variant_price.product",
          "contactCustomerEmail",
          "contactCustomerEmail.contactEmail",
          "contactCustomerEmail.contactEmail.contact",
          "contactCustomerEmail.contactEmail.contact.contactPhone",
          "marketing_alts"
        ]),
        this.listingWorkflowsRepository.getAll({ listing_id: id }, null, [
          "listingWorkflowSteps",
          "listingWorkflowSteps.workflowStep",
          "listingWorkflowSteps.workflowStep.workflow"
        ]),
        this.listingPhotoRepository.getAllWithThumbs(id),
        this.mediaUrlRepository.getAll({ listing_id: id, is_deleted: 0 }, null, ['media_type']),
        this.orderItemsRepository.getAll(
          { listing_id: In(ids) }, null,
          [
            'product',
            'product.product_type',
            'product.product_photos',
            'product.product_videos',
            'product.product_variant_price',
            'product.product_variant_price.squarefoot',
            'product.product_variant_price.package_has_product_variant',
          ])
      ]);
      const workflow = workflowStatus[0].map(data => ({
        workflow_id: data?.workflow_id,
        listingWorkflowStep: data.getCurrentStep()
      }));

      const flyer = await this.getListingFlyer(listing.id);

      const updatedListing = {
        ...listing,
        customer_logo: customer?.photo_filename,
        customer_name: customer?.name,
        customer_email: customer?.email,
        customer_phone: customer?.phone,
        customer_website_url: customer?.website_url,
        customer_license_number: customer?.license_number,
        customer_photo_filename: customer?.photo_filename,
        customer_logo_filename: customer?.logo_filename,
        is_invoice_customer: customer?.is_invoice_customer,
        listing_flyer: flyer,
      };

      const result = {
        installation: [],
        property: [],
        removal: [],
        videos: [],
        branded: [],
        reshoot: [],
        virtual_staging: [],
        virtual_twilight: [],
        floor_plan: [],
        internal: [],
        updatedListing,
        workflow,
        productList: packageList[0],
        customer: customer
      };

      listingPhotos.forEach(listingPhoto => {
        const photoClass = listingPhoto.photo_class;

        if (photoClass === 'installation') {
          result.installation.push(listingPhoto);
        } else if (photoClass === 'removal') {
          result.removal.push(listingPhoto);
        } else if (photoClass === 'branded') {
          result.branded.push(listingPhoto);
        } else if (photoClass === 'reshoot') {
          result.reshoot.push(listingPhoto);
        } else if (photoClass === 'virtual_staging') {
          result.virtual_staging.push(listingPhoto);
        } else if (photoClass === 'virtual_twilight') {
          result.virtual_twilight.push(listingPhoto);
        } else if (photoClass === 'floor_plan') {
          result.floor_plan.push(listingPhoto);
        } else if (photoClass === 'internal') {
          result.internal.push(listingPhoto);
        } else {
          result.property.push(listingPhoto);
        }
      });

      mediaUrl[0].forEach(media => {
        result.videos.push(media);
      });

      return result;
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error.message);
    }
  }

  async downloadMlsAndHighResolution(listing_id: number, res, propertyClass: string, keyName: string) {
    try {
      const isMlsDownload = keyName === 'mlsDownload';
      const fetchMethod = isMlsDownload
        ? 'getAllMlsImageUrl'
        : 'getHighResolutionImageUrl';
      const photo = await this.listingPhotoRepository[fetchMethod](listing_id, propertyClass);
      if (photo.length === 0) {
        const messageType = isMlsDownload ? 'MLS-ready' : 'high-resolution';
        res.setHeader('Content-Type', 'application/json');
        return res.status(200).send({
          message: `We currently do not have ${messageType} images on file for this listing.`,
        });
      }
      const mlsUrl = photo?.map((item) => ({
        url: process.env.REACT_APP_AWS_IMAGE_URL_KEY + item.filename.substring(1),
        originalName: item.originalName
      }));
      return this.orderService.downloadImage(mlsUrl, res);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error.message);
    }
  }


  async updateListingData(
    id: number,
    requestData: any,
  ): Promise<Listing> {
    try {
      const listing = await this.listingsRepository.getOneById(id);
      if (!listing) {
        throw new BadRequestException("listing is not Exists");
      }
      if (requestData.status === 'closed') {
        const data = await this.listingsRepository.updateAndGetEntity(id, requestData);
        const systemId = await this.adminsRepository.getSystemId();
        const note = 'Customer has chosen to close listing';
        await this.noteService.createListingLog(note, listing.id, listing?.customer_id, systemId);

        const listingHistory = new ListingHistoryStatus();
        listingHistory.listing_id = listing.id;
        listingHistory.admin_id = systemId;
        listingHistory.status_ts = Math.floor(Date.now() / 1000);
        listingHistory.status = 'closed';
        await this.listingHistoryStatusRepository.create(listingHistory);

        return data;
      }

      return await this.listingsRepository.updateAndGetEntity(id, requestData);
    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error);
    }
  }

  /**
   * For given listing id, check if all assigned inventory is scheduled for a
   * removal in the same listing tree(check child accounts as well).
   * Considers product appointment services as well.
   * @param id
   */
  async checkInstalledItem(id: number) {
    try {
      let inventory_item_ids = [];
      let appointment_ids = [];
      //get sub-order id's
      const childOrders = await this.listingsRepository.getAll({ parent_order: id, order_class: 'child_order', });
      const filteredOrders = childOrders[0].map((order: any) => {
        return order.id
      });
      const listingIds = [...filteredOrders, +id];
      //get all appointments
      const appointments = await this.appointmentRepo.getAll({ listing_id: In(listingIds) })
      if (appointments[1] > 0) {
        appointment_ids.push(...appointments[0].map((item) => item.id));
      }
      //get all inventory at listings
      const inventoryItemsLocation = await this.inventoryItemLocationsRepository.getAll({ listing_id: In(listingIds), end_ts: null })
      if (inventoryItemsLocation[1] > 0) {
        inventory_item_ids.push(...inventoryItemsLocation[0].map((item) => item.inventory_item_id));
      }
      if (inventory_item_ids.length === 0) return true
      //get all removal services for listing appointments and inventory items
      const removalProductCodes = Object.values(RemovalProducts);
      const productList = await this.orderUtils.getProductList(removalProductCodes);
      const productIds = productList[0].filter((item) => item?.distance_charge).map((item) => item.id);
      const item = await this.appointmentServicesRepository.getAll({ appointment_id: In(appointment_ids),product_id: In(productIds), inventory_item_id: In(inventory_item_ids) })
      return item[1] > 0;

    } catch (error) {
      console.error(error)
      throw new InternalServerErrorException(error);
    }
  }

  //TODO: not used right now,  previously used with closed listing status
  async removeInventoryItemFromAppointment(listing) {
    try {
      const systemId = await this.adminsRepository.getSystemId();
      const criteria1 = {
        listing_id: listing.id,
        completed_ts: null,
        cancelled_ts: null,
      };
      const allAppointments = await this.appointmentRepo.getAll(criteria1);
      if (allAppointments[1] > 0) {
        for (const appt of allAppointments[0]) {
          let service_type = [];
          const criteria2 = {
            appointment_id: appt?.id,
            completed_ts: null,
            removed_ts: null,
          };
          const apptService = await this.appointmentServicesRepository.updateAll(criteria2, {
            removed_ts: Math.floor(Date.now() / 1000),
            removed_by_admin_id: systemId,
          });

          const apptServices = await this.appointmentServicesRepository.getAll(criteria2);

          if (apptServices[1] > 0) {
            service_type = apptServices[0].map((data) => data.service_type);
          }
          const note = `Service (${service_type.join(', ')}) removed from appointment on ${appt.scheduled_date}.`;
          await this.noteService.createListingLog(note, listing.id, listing?.customer_id, systemId);
        }
      }
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  //TODO: not used right now, previously used with closed listing status
  async removeInventoryItemFromListing(listingId) {
    await this.listingHasInventoryItemsRepository.updateAll({ listing_id: listingId }, { end_ts: Math.floor(Date.now() / 1000) });
  }

  async getAppointmentByID(id: number): Promise<any> {
    try {
      const mmLink = ['door_hange', 'property_flyer', 'website', 'branded_virtual_tour', 'unbranded_virtual_tour'];
      const validTypes: string[] = [productCodes.installation, productCodes.removal, productCodes.rl_removal];
      const productList = await this.orderUtils.getProductList(validTypes);
      // Fetch child orders and prepare listingIds
      const childOrderPromise = this.listingsRepository.getAll({ parent_order: id, order_class: 'child_order' });
      const [childOrder] = await Promise.all([childOrderPromise]);
      const listingIds = [...childOrder[0].map(order => order.id), +id];

      //  const filter = { listing_id: In(listingIds), appointment_services: { removed_ts: IsNull() } };
      const filter = { listing_id: In(listingIds), appointment_services: { appointmentServiceStatuses: { end_datetime: IsNull(), status: Not('removed') } } };

      const appointmentDetailPromise = this.appointmentRepo.getAll(filter, null, [
        "listing",
        "appointment_services",
        "appointment_services.appointmentServiceStatuses",
        "appointment_services.product",
        "appointment_services.inventoryItem",
        "appointment_services.inventoryItem.rider",
        "appointment_services.inventoryItem.rider.rider_type",
        "appointment_services.inventoryItem.post",
        "appointment_services.inventoryItem.sign",
        "appointment_services.inventoryItem.lockbox",
        "appointment_services.inventoryItem.windchain",
        "appointment_services.inventoryItem.flyertube",
        "appointment_services.inventoryItem.flyerbox",
        "appointment_services.product.product_type",
      ]);

      // Fetch group instructions and marketing material
      const instructionFilter = { listing_id: In(listingIds) };
      const groupInstructionsPromise = this.groupInstructionsRepository.getAll(instructionFilter, null, [
        "groupInstructionType"
      ]);
      const mmPromise = this.enListingLinkRepository.getAll(instructionFilter, null, null);

      const [appointmentDetail, groupInstructions, mm] = await Promise.all([
        appointmentDetailPromise,
        groupInstructionsPromise,
        mmPromise
      ]);
      const appointmentsData = await Promise.all(appointmentDetail[0].map(async (appointment) => {
        const schedule_status = await this.appointmentScheduleRepository.getScheduleStatus(appointment?.id);
        const photographerNameData = await this.serviceScheduleRepository.getAll(
          { date: appointment?.scheduled_date, service_region_id: appointment.listing['service_region_id'] },
          null,
          ['admin']
        );
        let pName: any;
        if (photographerNameData[1] > 0) {
          photographerNameData[0].map((data) => {
            pName = data?.admin
          })
        }
        const appointment_services = await Promise.all(appointment.appointment_services.map(async (data) => {
          const shouldProcess =
            (data?.service_type && validTypes.includes(data.service_type)) ||
            (!data?.service_type &&
              (await this.getProductIds(productList[0], validTypes) as number[]).includes(data.product_id)) ||
            (data.product?.product_type.name === 'Installation') ||
            (data.product?.product_type.name === 'Removal');

          const result =
            shouldProcess && data?.inventoryItem
              ? await this.findDescriptionAndType(data.inventoryItem)
              : undefined;

          return {
            id: data?.id,
            service_type: data?.service_type,
            typeInstallRemoval: result,
            completed_ts: data?.completed_ts,
            removed_ts: data?.removed_ts,
            cancelled_ts: appointment?.cancelled_ts,
            arrived_ts: appointment?.arrived_ts,
            appt_completed_ts: appointment.completed_ts,
            inventory_item_id: data.inventory_item_id,
            service_note: data?.instructions,
            product: data?.product,
            incomplete_ts: data?.incomplete_ts,
            resolved_ts: data?.resolved_ts,
            incomplete_note: data?.incomplete_note,
            appointmentServiceStatuses: data?.appointmentServiceStatuses,

          };
        }));

        return {
          ETA: appointment?.arrival_time_ts,
          schedule_status: schedule_status,
          scheduled_date: appointment?.scheduled_date,
          scheduled_time: appointment?.scheduled_time,
          appointment_services: appointment_services,
          pName: pName?.name,
          appointment_id: appointment?.id,
          completed_ts: appointment?.completed_ts,
          cancelled_ts: appointment?.cancelled_ts,
        };
      }));

      // Process group instructions
      const groupInstruction = groupInstructions[0].map(data => ({
        id: data?.id,
        note: data?.note,
        name: data?.groupInstructionType?.name
      }));

      // Process marketing material
      // const marketingMaterial = mm[0].filter(data => mmLink.includes(data.link_type));
      const orderItems = await this.orderItemsRepository.getAll(instructionFilter)
      const marketingMaterial = [];
      if (orderItems[1] > 0) {
        for (const item of orderItems[0]) {
          if (item.description === 'Virtual Tour' || item.description === 'Virtual Tour Slideshow') {
            marketingMaterial.push({ branded_url: `${configuration().rl_dashboard_url}/anon/website/virtual_tour/${item.listing_id}` });
            marketingMaterial.push({ unbranded_url: `${configuration().rl_dashboard_url}/anon/website/virtual_tour/${item.listing_id}?view=mls` });
          } else if (item.description === 'Single Property Website') {
            marketingMaterial.push({ website: `${configuration().rl_dashboard_url}/anon/website/${item.listing_id}` });
          }
        }
      }
      return { appointmentsData, groupInstruction, marketingMaterial };

    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error);
    }
  }



  /**
   * Returns array of appointment Ids. Note that this only looks for incomplete appointments.
   * @param listingId
   */
  async getAllAppointmentsIncludingSubOrders(listingId: number, allAppointments: boolean = false, queryRunner: QueryRunner=null) {
    const childOrders = await this.getSubOrderIds(listingId);
    const listingIds = [...childOrders, listingId];
    let allAppts;
    if(queryRunner){
         allAppts = await queryRunner.manager.findBy(Appointment, {
           listing_id: In(listingIds),
           completed_ts: IsNull()
          });
          if (allAppointments) {
            return allAppts;
          }
      } else {
          allAppts = await this.appointmentRepo.getAll({ listing_id: In(listingIds), completed_ts: IsNull() })
          if (allAppointments) {
            return allAppts[0];
          }
      }

    return  queryRunner ? allAppts.map((appt) => appt.id) : allAppts[0].map((appt) => appt.id);
  }

  //TODO move to inventory item service
  async findDescriptionAndType(data) {
    if (data?.type === 'post' || data?.type === 'sign' || data?.type === 'rider') {
      let description: string;
      let filename: string;

      filename = await this.getItemTypePhotoFilename(data, data.type);
      if (data.type === 'sign' && data.sign) {
        description = data?.sign?.sign_type?.description;
      } else if (data.type === 'post' && data.post) {
        description = data.post?.post_type?.description;
      } else if (data.type === 'rider' && data.rider) {
        description = data.rider?.rider_type?.description;
      }

      return {
        type: data?.type,
        description: description,
        filename: filename
      };
    } else if (data?.type === 'lockbox' && data.lockbox) {
      let serial_number: string;
      let lockboxType: string;
      serial_number = data?.lockbox?.serial_number;
      lockboxType = data?.lockbox?.type

      return {
        type: data?.type,
        serial_number: serial_number,
        lockboxType: lockboxType
      }

    } else {
      return { type: data?.type }
    }

  }

  //TODO move to inventory item service
  async getItemTypePhotoFilename(inventoryItem, itemType) {
    let itemImage: InventoryItemTypeHasPhoto;
    if (['post', 'rider', 'sign'].includes(itemType)) {
      itemImage = await this.itemTypePhotoRepo.getOne({
        item_type_id: inventoryItem[itemType][itemType + "_type_id"],
        item_type: itemType
      })
    }

    if (itemImage && itemImage[1] > 0) {
      return itemImage[0][0]?.filename ?? "";
    }

  }
  async manageSchedulingStatus(
    listingId: number,
    data: any,
  ): Promise<any> {
    try {
      await this.orderUtils.validateDate(data?.access_access_date);
      const listing = await this.listingsRepository.getOneById(listingId);
      const systemId = await this.adminsRepository.getSystemId();
      const customer = await this.customersRepository.getOneById(listing?.customer_id);
      const appt = await this.appointmentRepo.getOneById(data.appointment_id);
      const updateBillingStatus = { billing_status: 'needs billing' };

      if (data?.fee_amount) {
        await this.handleFeeAmount(data, listingId, updateBillingStatus);
      }

      switch (data.action) {
        case 'On Hold':
          await this.handleOnHoldStatus(data, listingId, systemId, listing);
          break;
        case 'Cancel':
          await this.handleCancelStatus(data, listingId, systemId, listing, customer);
          break;
        case 'Rescheduled':
          await this.handleRescheduledStatus(data, listingId, systemId, listing, appt);
          break;
        default:
          throw new Error('Invalid status');
      }

      const message = await this.slackNotificationMessage(customer, listing, data, appt)
      const { isToday, isTomorrow } =  await AccessTimeUtil.isTodayOrTomorrow(appt.scheduled_date);

      if (isToday) {
        //send urgent notification
        await this.slackNotificationServices.SlackNotificationFunction(message, 'urgent_rescheduling')
      } else {
        await this.slackNotificationServices.SlackNotificationFunction(message, 'rescheduling')
      }

      const emailContacts = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(listing.customer_id, ['all', 'order_status']);
      const emails = emailContacts.map((item) => item.contactEmail.email);
      const requestedDate = data.access_access_date || '';

      const fromDate =  await AccessTimeUtil.mmddyyyyFormate(appt.scheduled_date);
      const toDate: string = data.access_access_date ? await AccessTimeUtil.mmddyyyyFormate(data.access_access_date) : "";
      const marketPhone = await this.getMarketPhoneNumber(listing.market_id);
      await this.emailService.sendScheduleUpdateConfirmation(emails, listing, requestedDate, data.action, fromDate, toDate, marketPhone);

    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error);
    }
  }
  async slackNotificationMessage(customer: Customer, listing: Listing, data: { access_access_date: any; action: string; access_special_instructions: any; appointment_id: any; access_access_time_choice_1: any; access_access_time_choice_2: any; }, appt: Appointment) {
    const scheduleDate = await AccessTimeUtil.mmddyyyyFormate(appt.scheduled_date);
    const acccesDate = await this.datefunction(data.access_access_date)
    const access_date = await AccessTimeUtil.mmddyyyyFormate(acccesDate)
    const serviceRegionName = await this.serviceRegionsRepository.getOneById(listing?.service_region_id)
    let listingLink = `${process.env.BASE_URL}/admin/listing/detail/${listing.id}`;
    let customerLink = `${process.env.BASE_URL}/admin/customer/detail/${customer.id}`;
    let statusText = '';

    if (data.action == 'Cancel') {
      statusText = 'cancelled';
    } else if (data.action == 'On Hold') {
      statusText = 'put on hold';
    } else if (data.action == 'Rescheduled') {
      statusText = 'rescheduled';
    }

    const customerNote = data.access_special_instructions ? `\nCustomer Note: ${data.access_special_instructions}` : ``;
    const scheduledTime = appt.scheduled_time ? await AccessTimeUtil.convertTo12HourFormat(appt.scheduled_time) : `Anytime`

    return `Customer <${customerLink}|${customer?.name}> has *${statusText}* appointment #<${listingLink}|${data.appointment_id}> \n` +
      `*Original Route:* ${serviceRegionName?.name}\n` +
      (data.action === 'Rescheduled' ?
        `From: ${scheduleDate} @ ${scheduledTime}\n` +
        `To: ${access_date}\n` +
        `Selected Times: ${data.access_access_time_choice_1}, ${data.access_access_time_choice_2}` +
        `${customerNote}`
        :
        `From: ${scheduleDate} @ ${scheduledTime}`
      );
  }

  async handleFeeAmount(data: { fee_amount: number; product_id: number; appointment_id: number; }, id: number, updateBillingStatus: QueryDeepPartialEntity<Listing>) {
    const transactionItems = await this.orderItemsRepository.getAll({ listing_id: id }, null, ['order', 'order.customerPaymentMethods']);
    const { userId, payment_description, payment_transaction_id, payment_method, anet_payment_profile_id, payment_method_company_id } = this.extractPaymentDetails(transactionItems);
    const transactionCustomer = await this.customersRepository.getOneById(userId);

    const authProfile = await this.customerAuthProfileRepo.getOne({ customer_id: userId, company_id: payment_method_company_id });
    if (authProfile) {
      transactionCustomer.anet_customer_profile_id = authProfile.auth_profile_id;
    }

    const orderCreated = await this.createOrder(userId, data?.fee_amount);
    await this.createOrderItem(orderCreated?.id, id, data?.product_id, data?.fee_amount, null, "Same Day Cancellation Fee");

    if (!transactionCustomer?.is_invoice_customer && anet_payment_profile_id) {
      await this.paymentProfile(orderCreated, anet_payment_profile_id, transactionCustomer, updateBillingStatus, id, data?.fee_amount, data?.appointment_id, payment_description);
    } else {
      const message = `Customer rescheduled appointment id ${data?.appointment_id}. Need to charge ${data?.fee_amount}`;
      await this.updateListingBilling(id, updateBillingStatus, message);
    }
  }

  extractPaymentDetails(transactionItems: [OrderItem[], number] | { order: { customer_id: number; payment_description: any; payment_transaction_id: string; payment_method: string; customerPaymentMethods: { anet_payment_profile_id: any; }; }; }[][]) {
    const details: any = {};
    transactionItems[0].forEach((item: { order: { customer_id: number; payment_description: string; payment_transaction_id: string; payment_method: string; customerPaymentMethods: { anet_payment_profile_id: any; }; }; }) => {
      details.userId = item?.order?.customer_id;
      details.payment_description = item?.order?.payment_description;
      details.payment_transaction_id = item?.order?.payment_transaction_id;
      details.payment_method = item?.order?.payment_method;
      details.anet_payment_profile_id = item?.order?.customerPaymentMethods[0]?.anet_payment_profile_id;
      details.payment_method_company_id = item?.order?.customerPaymentMethods[0]?.company_id;
    });
    return details;
  }
  async handleOnHoldStatus(data: { appointment_id: number; status: string; }, id: number, systemId: number, listing: Listing) {
    const allApptIds = await this.getAllAppointmentsIncludingSubOrders(listing.id);

    await this.updateScheduleStatus(allApptIds as number[], AppointmentScheduleStatuses.ON_HOLD, "", systemId, id, listing);
    // await this.listingsRepository.update(id, { status: data.status });
    await this.noteService.createListingLog('Customer selected to place this order On Hold.', id, listing?.customer_id);
  }

  async handleCancelStatus(data: { appointment_id: number; }, id: number, systemId: number, listing: Listing, customer: Customer) {
  const queryRunner = this.dataSource.createQueryRunner();
  try {
      const apptUpdateData = {cancelled_ts: Math.floor(Date.now() / 1000), cancelled_by_admin_id: systemId};
      const updateBillingStatus = { billing_status: BillingStatus.REFUNDED };

      await queryRunner.connect();
      await queryRunner.startTransaction();

      const childOrders = await this.getSubOrderIds(listing.id);
      const listingIds = [...childOrders, listing.id];

      await queryRunner.manager.update(Appointment, { listing_id: In(listingIds), completed_ts: IsNull(), cancelled_ts: IsNull() }, apptUpdateData)
      const allAppts = await queryRunner.manager.findBy(Appointment,{
          listing_id: In(listingIds), cancelled_ts: Not(IsNull()), completed_ts: IsNull()
      });
      const allApptIds = allAppts.map((appt) => appt.id);
      await this.updateScheduleStatus(allApptIds, AppointmentScheduleStatuses.CANCELLED, "", systemId, id, listing,queryRunner);
      let [orderItems, orderCount] = await this.orderItemsRepository.getAll({listing_id: id,refund_ts: null},null,['order']);
      if (orderCount > 0) {
          const transaction = orderItems[0]?.order;
          const refundPrice = orderItems.reduce((sum, item) => sum + item.price, 0);
          if (customer?.is_invoice_customer) {
            const refundOrder = await this.createOrder(transaction.customer_id,-refundPrice,transaction.payment_description,'Invoice Refund',"",queryRunner);
            for (const item of orderItems) {
              await this.createOrderItem(refundOrder.id,id,item.product_id,-item.price,item.package_id,item.description,queryRunner);
            }
          } else {
            const statusInfo = await this.customerPaymentService.checkTransactionStatus(transaction?.payment_transaction_id);
            if (statusInfo.action === 'REFUND') {
              const refundPayment = await this.customerPaymentService.refundTransaction(transaction?.payment_transaction_id,transaction?.payment_description,refundPrice);
              const refundOrder = await this.createOrder(transaction.customer_id,-refundPrice,transaction.payment_description,'Authorize.NET Refund',refundPayment?.transactionResponse?.transId,queryRunner);
              for (const item of orderItems) {
                await this.createOrderItem( refundOrder.id,id,item.product_id,-item.price,item.package_id,item.description,queryRunner );
              }
              await queryRunner.manager.update(OrderItem,{ id: In(orderItems.map((item) => item.id)) },{ refund_ts: Math.floor(Date.now() / 1000) });
            } else if (statusInfo.action === 'VOID') {
              await this.customerPaymentService.voidTransaction(transaction?.payment_transaction_id);
              await this.noteService.createTransactionalListingLog(
                queryRunner,
                `Created void transaction for transaction ID: ${transaction?.payment_transaction_id}`,
                id,
                listing?.customer_id
              );
              await queryRunner.manager.update(Order,{ id: transaction?.id }, { payment_method: 'VOID' });
            }
          }
      }
      await queryRunner.manager.update(Listing, id, { status: 'cancelled' });
      await this.noteService.createTransactionalListingLog(queryRunner,'Customer selected to cancel this order.', id, listing?.customer_id);
      const apptService = await this.appointmentServicesRepository.getAll({ appointment_id: data.appointment_id }, null, ['inventoryItem', 'product']);
      let message = [];
      if (apptService[1] > 0) {
        apptService[0].forEach((item) => {
          if (item?.product_id) {
            message.push(item?.product.name);
          } else {
            if (item?.service_type === 'installation') {
              let type: string, concat: string;
              if (item?.inventoryItem) {
                type = item?.inventoryItem?.type
              }
              concat = item?.service_type + ' - ' + type
              message.push(concat)
            }
            if (item?.service_type !== 'installation') {
              message.push(item?.service_type)
            }
          }
        })
      }
      const services = message.join(', ');
      const mess = `The appointment #${data?.appointment_id} was cancelled. Please refund the services for this appointment.(${services}) `
      await this.updateListingBilling(id, updateBillingStatus, mess,true,queryRunner)
      await queryRunner.commitTransaction();
  } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error("Error while Cancel Listing:", error);
      throw new InternalServerErrorException(error);
  } finally {
      await queryRunner.release();
  }
}
  async datefunction(date) {
    // const newDatee = new Date(date);
    // const year = newDatee.getUTCFullYear();
    // const month = ('0' + (newDatee.getUTCMonth() + 1)).slice(-2);
    // const day = ('0' + newDatee.getUTCDate()).slice(-2);

    // return `${year}-${month}-${day}`;
    return moment(date).format('YYYY-MM-DD');
  }

  async handleRescheduledStatus(data: { access_access_date: any; access_access_time_choice_2: string; access_access_time_choice_1: any; appointment_confirmation: any; access_special_instructions: string; appointment_id: number; }, id: number, systemId: number, listing: Listing, appt: Appointment) {
    const access = data.access_access_date;
    const accessTime = await AccessTimeUtil.parseTime(data.access_access_time_choice_2);

    const apptUpdateData = {
      scheduled_date: access,
      scheduled_time: accessTime,
      arrived_ts: null,
    };

    const listingUpdateData = {
      access_date: access,
      access_time: `${data.access_access_time_choice_1},${data.access_access_time_choice_2}`,
      access_time_date_more_important: data.appointment_confirmation || ''
    };

    if (data.access_special_instructions) {
      await this.orderUtils.insertInstruction(listing.id, data.access_special_instructions, GroupInstructionTypes.RESCHEDULE);
      await this.noteService.createListingLog("Reschedule instruction created: \n" + data.access_special_instructions, listing.id);
    }

    const updateAllAppt = await this.appointmentRepo.updateAllAppt({ id: data.appointment_id }, apptUpdateData)
    // await this.appointmentsRepository.updateAll({ id: data.appointment_id, completed_ts: null }, apptUpdateData);
    await this.listingsRepository.update(id, listingUpdateData);
    await this.updateScheduleStatus([data.appointment_id],AppointmentScheduleStatuses.RESCHEDULE, "", systemId, id, listing);
    const appointmentRouteHistory = new AppointmentRouteHistory();
    appointmentRouteHistory.appointment_id = appt.id;
    appointmentRouteHistory.previous_schedule_date = appt.scheduled_date ?? null;
    appointmentRouteHistory.previous_schedule_time = appt.scheduled_time ?? null;
    appointmentRouteHistory.new_schedule_date = access;
    appointmentRouteHistory.new_schedule_time = accessTime ?? null;
    appointmentRouteHistory.service_region_id = listing?.service_region_id ?? null;
    appointmentRouteHistory.updated_by = 'customer';
    appointmentRouteHistory.updated_by_id = listing?.customer_id ?? null;
    await this.appointmentRouteHistoryRepository.save(appointmentRouteHistory);
    await this.noteService.createListingLog(`Customer selected to reschedule appt# ${data.appointment_id} for this order.`, id, listing?.customer_id);
  }

  async createOrder(userId: number, fee_amount: number, payment_description = "", payment_method = "", transId = "",queryRunner:QueryRunner=null) {

    let order = new Order();
    order.customer_id = userId;
    order.payment_description = payment_description;
    order.payment_method = payment_method;
    order.payment_transaction_id = transId;
    order.total = fee_amount;
    order.discount_code = null;
    order.discount_amount = 0;
    order.discount_id = 0;
    order.created_ts = Math.floor(Date.now() / 1000);
    order.company_id = 2;

    if(queryRunner){
      return await queryRunner.manager.save(Order,order);
    }else {
      return await this.ordersRepository.create(order);
    }
  }

  async createOrderItem(orderCreatedId: number, listingId: number, productId: number, price = 0, package_id = null, description = "", queryRunner: QueryRunner = null) {

    let newOrderItem = new OrderItem();
    newOrderItem.transaction_id = orderCreatedId;
    newOrderItem.listing_id = listingId;
    newOrderItem.package_id = package_id;
    newOrderItem.product_id = productId;
    newOrderItem.price = price;
    newOrderItem.description = description;

    if(queryRunner){
      return await queryRunner.manager.save(newOrderItem);
    }else {
      return await this.orderItemsRepository.create(newOrderItem);
    }
  }


  async paymentProfile(orderCreated: Order, anet_payment_profile_id: string, customer: Customer, updateBillingStatus: QueryDeepPartialEntity<Listing>, listingId: number, fee_amount: number, appointment_id: number, payment_description: string) {
    try {
      let paymentResponse: any = await this.customerPaymentService.callPaymentFromCustomerProfile(
        customer.anet_customer_profile_id,
        anet_payment_profile_id,
        orderCreated,
        customer,
        listingId
      );

      const {
        response: {
          transactionResponse: {
            transId,
            accountNumber,
            accountType,
          },
        },
      } = paymentResponse;

      orderCreated.payment_transaction_id = transId;
      orderCreated.payment_method = "Authorize.NET Credit Card";
      const expDateMatch = payment_description.match(/\(Exp\. (\d{2})\/(\d{2})\)/);
      if (expDateMatch) {
        const exp_month = expDateMatch[1];
        const exp_year = expDateMatch[2];
        orderCreated.payment_description = "Credit Card ending in " + accountNumber.substring(accountNumber.length - 4) + " (Exp. " + exp_month + "/" + exp_year + ")";
      }

      await this.ordersRepository.updateAndGetEntity(
        orderCreated.id,
        orderCreated
      );
    } catch (error) {
      const cardMatch = payment_description.match(/ending in (\d{4})/);
      const last4Digits = cardMatch[1];
      const message = ` Customer rescheduled appointment id ${appointment_id}. Need to charge ${fee_amount} .The ${last4Digits} card was declined by authorize. Contact customer for payment `
      await this.updateListingBilling(listingId, updateBillingStatus, message)
      console.error("err :" + error)
    }
  }

  async updateListingBilling(id: number, updateBillingStatus: QueryDeepPartialEntity<Listing>, message: string, listingFlag = true, queryRunner: QueryRunner = null) {
    if (listingFlag) {
      if (queryRunner) {
        await queryRunner.manager.update(Listing, id, updateBillingStatus);
      } else {
        await this.listingsRepository.update(id, updateBillingStatus);
      }
    }
    if(queryRunner){
      await this.orderUtils.insertTransactionalInstruction(queryRunner, id, message, GroupInstructionTypes.BILLING);
    }else{
      await this.orderUtils.insertInstruction(id, message, GroupInstructionTypes.BILLING);
    }

  }

  async updateScheduleStatus(aptIds: number[], status: string, note: string, systemId: number, id: number, listing: Listing, queryRunner: QueryRunner = null) {
    try {
      const created_ts = Math.floor(Date.now() / 1000);
       for (const apptId of aptIds) {
         const appointmentSchedule = new AppointmentSchedule();
         appointmentSchedule.created_by_admin_id = systemId;
         appointmentSchedule.note = note;
         appointmentSchedule.status = status;
         appointmentSchedule.created_ts = created_ts;
         appointmentSchedule.appointment_id = apptId;

       if(queryRunner){
              await  queryRunner.manager.save(AppointmentSchedule,appointmentSchedule);
              const appt = await this.appointmentRepo.getOneById(apptId)
              if (appt) {
                let notes = `Appointment status has been changed. Appointment #${apptId} on '${appt?.scheduled_date}' at '${appt?.scheduled_time}' \n Status updated to: '${status}': '${note}`;
                await this.noteService.createTransactionalListingLog(queryRunner,notes, id, listing?.customer_id)
              }
            }
       else {
            await this.appointmentScheduleRepository.create(appointmentSchedule);
            const appt = await this.appointmentRepo.getOneById(apptId)
            if (appt) {
              let notes = `Appointment status has been changed. Appointment #${apptId} on '${appt?.scheduled_date}' at '${appt?.scheduled_time}' \n Status updated to: '${status}': '${note}`;
              await this.noteService.createListingLog(notes, id, listing?.customer_id)
            }
          }
        }
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  async getMarketPhoneNumber(market_id: number) {
    switch (market_id) {
      case 16: //Denver
        return "(720)310-8150";
      case 4: // Las Vegas
        return "(702)509-1512";
      case 3: //Phx
      case 6: // Tucson
        return "1-855-RKT-PICS";
    }
  }

  async messageSend(id, data) {
    try {
      const listing = await this.listingsRepository.getOneById(id);
      await this.noteService.createListingMessage(data.note, id, listing?.customer_id)
      await this.emailService.sendMessageNote(data);

    } catch (error) {
      console.log("err :" + error)
      throw new InternalServerErrorException(error);
    }
  }

  async getListingFlyer(listingId: number) {
    return await this.listingFlyerRepo.getOne({ listing_id: listingId });
  }

  chunkArray(array, chunkSize) {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  async getBrandedPhotosZip(
    listingId: number, templateData:
      { primaryContact: any, secondaryContact: any, brokerageLogo: string, primaryColor: string, secondaryColor: string, template: 'default' | 'colister' }
  ) {
    const { property, reshoot, virtual_staging, virtual_twilight, updatedListing } = await this.getPhotosListById(listingId);
    const photos = property.concat(reshoot, virtual_staging, virtual_twilight);
    const tempFolderPath = os.tmpdir();

    const jpegPaths = photos.map((photo) => {
      return { url: process.env.REACT_APP_AWS_IMAGE_URL_KEY + photo.standard_resolution.substring(1), original_filename: photo.original_filename };
    });

    const jpegChunks = this.chunkArray(jpegPaths, 10);
    try {
      const archiver = require('archiver');

      const zipOutputPath = `${tempFolderPath}/${updatedListing.id}_temp_output.zip`;
      const zip = archiver('zip', { zlib: { level: 0 } });
      const zipOutput = fs.createWriteStream(zipOutputPath);
      zip.pipe(zipOutput);

      let combinedImages = [];

      for (const chunk of jpegChunks) {
        let result = await this.combineImages(templateData, chunk, tempFolderPath);
        combinedImages = combinedImages.concat(result);
      }
      for (const image of combinedImages) {
        zip.file(image.out_path, { name: image.original_filename });
      }

      await zip.finalize();
      combinedImages.map((i) => {
        try {
          fs.unlinkSync(i.out_path)
        } catch (error) {
          if (error.code !== 'ENOENT') {
            throw error;
          }
        }
      });

      return {
        zipOutput: zipOutputPath,
        downloadName: updatedListing.address + "_branded_photos.zip"
      };
    } catch (e) {
      console.error(e);
    }
  }

  async combineImages({ template, brokerageLogo, primaryContact, secondaryContact, primaryColor }, propImages: any[], tempDirectory): Promise<any[]> {
    let pngPath = "https://listerimages.s3.us-west-1.amazonaws.com/icons/BrandedPhotoAssets/banner_1_transparent_primary_color.png";
    if (template === 'colister') {
      pngPath = 'https://listerimages.s3.us-west-1.amazonaws.com/icons/BrandedPhotoAssets/co_lister_banner_no_icons.png';
    }

    const baseImage = await loadImage(pngPath);
    const primaryImage = primaryContact.photo_filename ? await loadImage(primaryContact.photo_filename) : null;
    const secondaryImage = secondaryContact.photo_filename ? await loadImage(secondaryContact.photo_filename) : null;
    const brokerageImage = brokerageLogo ? await loadImage(brokerageLogo) : null;

    registerFont("./src/core/assets/fonts/PublicSans.ttf", { family: 'customFont' })
    registerFont("./src/core/assets/fonts/PublicSans.ttf", { family: 'customFontBold', weight: '600' })

    const imagePromises: Promise<any>[] = propImages.map((image, index) => {
      return new Promise(async (resolve, reject): Promise<any> => {
        try {
          const propImage = await loadImage(image.url);
          const outPath = `${tempDirectory}/${index}_branded_` + image.original_filename;

          const canvas = createCanvas(baseImage.width, baseImage.height);
          const ctx = canvas.getContext('2d');

          const scaleFactor = baseImage.width / propImage.width;
          const scaledWidth = propImage.width * scaleFactor;
          const scaledHeight = propImage.height * scaleFactor;

          ctx.drawImage(propImage, 0, 0, scaledWidth, scaledHeight);
          //ctx.drawImage(baseImage, 0, 0);

          if (template === 'default') {
            // Draw colored square to include primary color
            this.canvasService.addSquare(ctx,
              { w: baseImage.width, h: baseImage.height - 1039 },
              { x: 0, y: 1039 }, primaryColor);

            ctx.drawImage(baseImage, 0, 0);

            // Add images and logos
            if (primaryImage) {
              const targetWidth = 250;
              const targetHeight = 300;

              let scaleFactor: number;
              if (primaryImage.width >= primaryImage.height) {
                scaleFactor = targetWidth / primaryImage.width;
              } else {
                scaleFactor = targetHeight / primaryImage.height;
              }

              let scaledWidth = scaleFactor * primaryImage.width;
              let scaledHeight = scaleFactor * primaryImage.height;

              let offsetY = 0;
              let offsetX = 0;
              if (targetHeight > scaledHeight) {
                offsetY = (targetHeight - scaledHeight) / 2;
              }
              if (targetWidth > scaledWidth) {
                offsetX = (targetWidth - scaledWidth) / 2
              }

              let imagePosition = {
                x: 40 + offsetX,
                y: 980 + offsetY
              }

              const borderWidth = 7;
              // this.canvasService.addSquare(ctx,
              //   {w: scaledWidth + (borderWidth *2), h: scaledHeight + (borderWidth *2)},
              //   {x: imagePosition.x - borderWidth, y: imagePosition.y - borderWidth}, 'white'
              // )
              ctx.drawImage(primaryImage, imagePosition.x, imagePosition.y, scaledWidth, scaledHeight);
            }

            if (brokerageImage) {
              const targetWidth = 425;
              const targetHeight = 150;

              let scaleFactor = targetHeight / brokerageImage.height;

              let scaledWidth = scaleFactor * brokerageImage.width;
              let scaledHeight = scaleFactor * brokerageImage.height;

              if (scaledWidth > targetWidth) {
                scaleFactor = targetWidth / brokerageImage.width;
                scaledWidth = scaleFactor * brokerageImage.width;
                scaledHeight = scaleFactor * brokerageImage.height;
              }

              let offsetY = 3;
              if (targetHeight > scaledHeight) {
                offsetY = (targetHeight - scaledHeight) / 2;
              }

              ctx.drawImage(brokerageImage, (baseImage.width / 2) - (scaledWidth / 2), (baseImage.height - scaledHeight) - offsetY, scaledWidth, scaledHeight);
            }

            // Add Text
            if (primaryContact.name) {
              this.canvasService.addDefaultTemplateText(ctx, { x: 315, y: 1110 }, primaryContact.name, 'primary_name');
            }

            if (primaryContact.phone) {
              this.canvasService.addDefaultTemplateText(ctx, { x: 1300, y: 1230 }, primaryContact.phone, 'primary_phone');
            }

            if (primaryContact.email) {
              this.canvasService.addDefaultTemplateText(ctx, { x: 315, y: 1180 }, primaryContact.email, 'primary_email');
            }

            if (primaryContact.website_url) {
              this.canvasService.addDefaultTemplateText(ctx, { x: 315, y: 1220 }, primaryContact.website_url, 'primary_website');
            }

            if (primaryContact.license_number) {
              this.canvasService.addDefaultTemplateText(ctx, { x: 315, y: 1260 }, 'LIC# ' + primaryContact.license_number.toUpperCase(), 'primary_license');
            }
          } else {
            //CoLister template actions
            this.canvasService.addCoListerGradient(ctx, primaryColor, { w: baseImage.width, y: baseImage.height },
              { x: 0, y: 975 });
            ctx.drawImage(baseImage, 0, 0);

            this.canvasService.addCoListerPrimaryInfo(ctx, primaryContact, primaryImage);
            this.canvasService.addCoListerSecondaryInfo(ctx, secondaryContact, secondaryImage);
            this.canvasService.addCoListerBrokerageLogo(ctx, brokerageImage, baseImage);
          }

          const out = fs.createWriteStream(outPath);
          const stream = canvas.createJPEGStream();
          stream.pipe(out);
          out.on('finish', () => {
            resolve({ out_path: outPath, original_filename: image.original_filename });
            return { out_path: outPath, original_filename: image.original_filename }
          })
        } catch (e) {
          console.error(e);
          reject(e);
        }
      }).catch((e) => {
        console.error(e)

        throw new InternalServerErrorException(e);
      });
    })
    return await Promise.all(imagePromises);
  }


}

