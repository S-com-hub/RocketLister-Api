import { BadRequestException, Inject, InternalServerErrorException } from "@nestjs/common";
import { DataSource, In, IsNull, Not, QueryRunner, Repository } from "typeorm";
import { AppointmentsRepository } from "../repositories/appointment.repository";
import { AppointmentServicesRepository } from "../repositories/appointment-service.repository";
import { AdminsRepository } from "../../user/repositories/admin.repository";
import { CustomersRepository } from "../../user/repositories/customer.repository";
import { ListingsRepository } from "../../listing/repositories/listing.repository";
import { OrderItemsRepository } from "../repositories/orderitem.repository";
import { NoteService } from "../../note/services/note.service";
import { EmailService } from "../../email/services/email.service";
import { SlackNotificationServices } from "../../slack-notification/services/slack-notification.service";
import { CustomerPaymentService } from "../../user/services/customer-payment.service";
import { ServiceRegionsRepository } from "../repositories/service-region.repository";
import { ContactCustomerEmailsRepository } from "../../contact/repositories/en-customer-email.repository";
import { OrdersRepository } from "../repositories/order.repository";
import { OrderUtils } from "../utils/order.util";
import { AppointmentScheduleRepository } from "../repositories/appointment-schedule-status.repository";
import { GroupInstructionTypes } from "../enums/group-instruction-type.enum";
import { AppointmentScheduleStatuses } from "../enums/appointment-schedule-statuses";
import { BillingStatus } from "../../listing/enums/billing_status.enum";
import { Order } from "../entities/order.entity";
import { OrderItem } from "../entities/order-item.entity";
import { Appointment } from "../entities/appointment.entity";
import { Listing } from "../../listing/entities/listing.entity";
import { AppointmentSchedule } from "../entities/appointment-schedule-status.entity";
import { AccessTimeUtil } from "../utils/AccessTimeUtil";
import { ListingsService } from "src/modules/listing/services/listing.service";
import { Status } from "src/modules/listing/enums/status.enum";
import { OtherServiceCodes, ProductCodes } from "../enums/products-code.enum";
import { AppointmentServiceStatuses } from "../enums/appointment-service-statuses";
import { AppointmentServiceStatus } from "../entities/appointment-service-status.entity";
import { InventoryProducts } from "../constant/order.const";
import { GroupInstruction } from "../entities/group-instruction.entity";
import { ListingHasInventoryItem } from "src/modules/listing/entities/listing-has-inventory-items.entity";
import { ListingWorkflowService } from "src/modules/listing/services/listing-workflow.service";
import { ListingInventoryItemService } from "src/modules/listing/services/listing-inventory-item.service";
import { InventoryItemService } from "src/modules/inventory-item/services/inventory-item.service";
import { ListingWorkflowsRepository } from "src/modules/listing/repositories/listing-workflow.repository";
import { ProductsRepository } from "src/modules/product/repositories/product.repository";
import { InventoryStagingStatuses } from "src/modules/inventory-item/enums/inventory-staging-statuses.enum";
import { InventoryItemStagingRepository } from "src/modules/inventory-item/repositories/inventory-item-staging.repository";
import { AzurePubSubService } from "src/modules/azure-pubsub/services/azure-pubsub.service";
import { AppointmentRouteHistory } from "../entities/appointment-route-history.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Customer } from "src/modules/user/entities/customer.entity";

export class AppointmentService {
  constructor(
    @Inject(AppointmentsRepository.name)
    private readonly appointmentRepo: AppointmentsRepository,
    @Inject(AppointmentServicesRepository.name)
    private readonly appointmentServicesRepository: AppointmentServicesRepository,
    @Inject(AdminsRepository.name)
    private readonly adminsRepository: AdminsRepository,
    @Inject(CustomersRepository.name)
    private readonly customersRepository: CustomersRepository,
    @Inject(ListingsRepository.name)
    private readonly listingsRepository: ListingsRepository,
    @Inject(OrderItemsRepository.name)
    private readonly orderItemsRepository: OrderItemsRepository,
    private readonly noteService: NoteService,
    private readonly emailService: EmailService,
    @Inject(SlackNotificationServices)
    private readonly slackNotificationServices: SlackNotificationServices,
    private readonly customerPaymentService: CustomerPaymentService,
    @Inject(ServiceRegionsRepository.name)
    private readonly serviceRegionsRepository: ServiceRegionsRepository,
    @Inject(ContactCustomerEmailsRepository.name)
    private readonly contactCustomerEmailsRepository: ContactCustomerEmailsRepository,
    @Inject(OrdersRepository.name)
    private readonly ordersRepository: OrdersRepository,
    @Inject(OrderUtils.name)
    private readonly orderUtils: OrderUtils,
    private readonly appointmentScheduleRepository: AppointmentScheduleRepository,
    @Inject(ListingsService)
    private readonly listingsService: ListingsService,
    private dataSource: DataSource,
    private readonly listingWFService: ListingWorkflowService,
    private readonly listingInventoryService: ListingInventoryItemService,
    private readonly inventoryItemService: InventoryItemService,
    @Inject(ListingWorkflowsRepository)
    private readonly listingWorkflowsRepository: ListingWorkflowsRepository,
    @Inject(ProductsRepository.name)
    private readonly productsRepository: ProductsRepository,
    @Inject(InventoryItemStagingRepository)
    private readonly itemStagingRepo: InventoryItemStagingRepository,
    private readonly pubsub: AzurePubSubService,
    @InjectRepository(AppointmentRouteHistory)
    private readonly appointmentRouteHistoryRepository: Repository<AppointmentRouteHistory>,
  ) { }

  async cancelAllAppointments(appointmentId: number, data: any): Promise<any> {
    try {
      const appt = await this.appointmentRepo.getOneById(appointmentId);
      if (!appt) {
        throw new BadRequestException("Appointment not found");
      }

      const listing = await this.listingsRepository.getOneById(appt.listing_id);
      if (!listing) {
        throw new BadRequestException("Listing not found");
      }

      const systemId = await this.adminsRepository.getSystemId();
      const customer = await this.customersRepository.getOneById(listing?.customer_id);

      // Pass appointment_id in data object for the billing message
      const dataWithApptId = { ...data, appointment_id: appointmentId };
      await this.handleCancelStatus(dataWithApptId, listing.id, systemId, listing, customer);

      const message = await this.slackNotificationMessage(customer, listing, 'Cancel', appt);
      const { isToday } = await AccessTimeUtil.isTodayOrTomorrow(appt.scheduled_date);

      if (isToday) {
        await this.slackNotificationServices.SlackNotificationFunction(message, 'urgent_rescheduling');
      } else {
        await this.slackNotificationServices.SlackNotificationFunction(message, 'rescheduling');
      }

      const emailContacts = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(
        listing.customer_id,
        ['all', 'order_status']
      );
      const emails = emailContacts.map((item) => item.contactEmail.email);
      const fromDate = await AccessTimeUtil.mmddyyyyFormate(appt.scheduled_date);
      const marketPhone = await this.listingsService.getMarketPhoneNumber(listing.market_id);
      await this.emailService.sendScheduleUpdateConfirmation(
        emails,
        listing,
        '',
        'Cancel',
        fromDate,
        '',
        marketPhone
      );

      return { success: true, message: 'Appointment cancelled successfully' };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error);
    }
  }
  async onHoldAllAppointments(appointmentId: number, data: any): Promise<any> {
    try {
      const appt = await this.appointmentRepo.getOneById(appointmentId);
      if (!appt) {
        throw new BadRequestException("Appointment not found");
      }

      const listing = await this.listingsRepository.getOneById(appt.listing_id);
      if (!listing) {
        throw new BadRequestException("Listing not found");
      }

      const systemId = await this.adminsRepository.getSystemId();
      const customer = await this.customersRepository.getOneById(listing?.customer_id);

      // Pass appointment_id in data for consistency
      const dataWithApptId = { ...data, appointment_id: appointmentId };
      await this.handleOnHoldStatus(dataWithApptId, listing.id, systemId, listing);

      const message = await this.slackNotificationMessage(customer, listing, 'On Hold', appt);
      const { isToday } = await AccessTimeUtil.isTodayOrTomorrow(appt.scheduled_date);

      if (isToday) {
        await this.slackNotificationServices.SlackNotificationFunction(message, 'urgent_rescheduling');
      } else {
        await this.slackNotificationServices.SlackNotificationFunction(message, 'rescheduling');
      }

      const emailContacts = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(
        listing.customer_id,
        ['all', 'order_status']
      );
      const emails = emailContacts.map((item) => item.contactEmail.email);
      const fromDate = await AccessTimeUtil.mmddyyyyFormate(appt.scheduled_date);
      const marketPhone = await this.listingsService.getMarketPhoneNumber(listing.market_id);
      await this.emailService.sendScheduleUpdateConfirmation(
        emails,
        listing,
        '',
        'On Hold',
        fromDate,
        '',
        marketPhone
      );

      return { success: true, message: 'Appointment placed on hold successfully' };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error);
    }
  }

  async handleOnHoldStatus(data: { appointment_id: number }, id: number, systemId: number, listing: Listing) {
    // Update schedule status for ONLY the specific appointment
    await this.updateScheduleStatus([data.appointment_id], AppointmentScheduleStatuses.ON_HOLD, "", systemId, id, listing);
    await this.noteService.createListingLog(`Appointment #${data.appointment_id} placed On Hold.`, id, listing?.customer_id);
  }

  async handleCancelStatus(data: { appointment_id: number }, id: number, systemId: number, listing: Listing, customer: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const apptUpdateData = { cancelled_ts: Math.floor(Date.now() / 1000), cancelled_by_admin_id: systemId };
      const updateBillingStatus = { billing_status: BillingStatus.REFUNDED };

      await queryRunner.connect();
      await queryRunner.startTransaction();

      // Get child orders (sub-orders)
      const childOrders = await this.listingsService.getSubOrderIds(listing.id);
      const listingIds = [...childOrders, listing.id];

      // Cancel ONLY the specific appointment
      await queryRunner.manager.update(Appointment, { id: data.appointment_id, completed_ts: IsNull(), cancelled_ts: IsNull() }, apptUpdateData);

      // Update schedule status for the cancelled appointment
      await this.updateScheduleStatus([data.appointment_id], AppointmentScheduleStatuses.CANCELLED, "", systemId, id, listing, queryRunner);

      // Check if there are any remaining active appointments (not cancelled, not completed)
      const remainingActiveAppts = await queryRunner.manager.findBy(Appointment, {
        listing_id: In(listingIds),
        completed_ts: IsNull(),
        cancelled_ts: IsNull()
      });

      // Only cancel listing if NO active appointments remain
      const shouldCancelListing = remainingActiveAppts.length === 0;

      if (shouldCancelListing) {
        let [orderItems, orderCount] = await this.orderItemsRepository.getAll({ listing_id: id, refund_ts: null }, null, ['order']);

        if (orderCount > 0) {
          const transaction = orderItems[0]?.order;
          const refundPrice = orderItems.reduce((sum, item) => sum + item.price, 0);

          if (customer?.is_invoice_customer) {
            const refundOrder = await this.listingsService.createOrder(transaction.customer_id, -refundPrice, transaction.payment_description, 'Invoice Refund', "", queryRunner);
            for (const item of orderItems) {
              await this.listingsService.createOrderItem(refundOrder.id, id, item.product_id, -item.price, item.package_id, item.description, queryRunner);
            }
          } else {
            const statusInfo = await this.customerPaymentService.checkTransactionStatus(transaction?.payment_transaction_id);
            if (statusInfo.action === 'REFUND') {
              const refundPayment = await this.customerPaymentService.refundTransaction(transaction?.payment_transaction_id, transaction?.payment_description, refundPrice);
              const refundOrder = await this.listingsService.createOrder(transaction.customer_id, -refundPrice, transaction.payment_description, 'Authorize.NET Refund', refundPayment?.transactionResponse?.transId, queryRunner);
              for (const item of orderItems) {
                await this.listingsService.createOrderItem(refundOrder.id, id, item.product_id, -item.price, item.package_id, item.description, queryRunner);
              }
              await queryRunner.manager.update(OrderItem, { id: In(orderItems.map((item) => item.id)) }, { refund_ts: Math.floor(Date.now() / 1000) });
            } else if (statusInfo.action === 'VOID') {
              await this.customerPaymentService.voidTransaction(transaction?.payment_transaction_id);
              await this.noteService.createTransactionalListingLog(
                queryRunner,
                `Created void transaction for transaction ID: ${transaction?.payment_transaction_id}`,
                id,
                listing?.customer_id
              );
              await queryRunner.manager.update(Order, { id: transaction?.id }, { payment_method: 'VOID' });
            }
          }
        }

        await queryRunner.manager.update(Listing, id, { status: 'cancelled' });
        await this.noteService.createTransactionalListingLog(queryRunner, 'Customer selected to cancel this order - no active appointments remaining.', id, listing?.customer_id);
      } else {
        await this.noteService.createTransactionalListingLog(queryRunner, `Appointment #${data.appointment_id} cancelled - listing still has ${remainingActiveAppts.length} active appointment(s).`, id, listing?.customer_id);
      }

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
                type = item?.inventoryItem?.type;
              }
              concat = item?.service_type + ' - ' + type;
              message.push(concat);
            }
            if (item?.service_type !== 'installation') {
              message.push(item?.service_type);
            }
          }
        });
      }

      const services = message.join(', ');
      const mess = `The appointment #${data?.appointment_id} was cancelled. Please refund the services for this appointment.(${services}) `;
      await this.listingsService.updateListingBilling(id, updateBillingStatus, mess, shouldCancelListing, queryRunner);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error("Error while Cancel Listing:", error);
      throw new InternalServerErrorException(error);
    } finally {
      await queryRunner.release();
    }
  }
  async getOtherServices(listingId: number) {
    try {
      const filter = { listing_id: listingId, product: { distance_charge: 0 } };
      const [otherServices] = await this.orderItemsRepository.getAll(filter, null, ['product']);
      return otherServices;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  async onHoldAppointment(listingId: number, data: { appointmentId: number }) {
    try {
      const [listing, systemId] = await Promise.all([
        this.listingsRepository.getOneById(listingId),
        this.adminsRepository.getSystemId(),
      ]);
      const filter = { id: data.appointmentId, appointment_services: { appointmentServiceStatuses: { end_datetime: IsNull() } } };
      const [appointments, apptCount] = await this.appointmentRepo.getAll(filter, null,
        ['appointment_services', 'appointment_services.appointmentServiceStatuses', 'appointment_services.product']
      );
      const appointment = appointments[0];
      const appointmentServices = appointment.appointment_services || [];
      // await this.orderUtils.updateAppointmentServicesStatus(appointmentServices,Status.ON_HOLD);
      await this.updateScheduleStatus([data?.appointmentId], AppointmentScheduleStatuses.ON_HOLD, "", systemId, listingId, listing);
      await this.noteService.createListingLog('Customer selected to place this appointment On Hold.', listingId, listing?.customer_id);
      await this.pubsub.publish('nest-api-appt-status-update', 'needs-scheduling', { action: 'update_status', appointment: { status: AppointmentScheduleStatuses.ON_HOLD, id: data.appointmentId } });
      const emailContacts = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(listing.customer_id, ['all', 'order_status']);
      const emails = emailContacts.map((item) => item.contactEmail.email);
      const marketPhone = await this.listingsService.getMarketPhoneNumber(listing.market_id);
      await this.emailService.sendScheduleUpdateConfirmation(emails, listing, appointment?.scheduled_date, Status.ON_HOLD, null, null, marketPhone);
    } catch (error) {
      console.error('[onHoldAppointmentServices] Error:', error);
      throw new InternalServerErrorException(error);
    }
  }
  async cancelAppointment(
    listingId: number,
    data: { appointmentId: number },
    customerId: number
  ) {
    const [listing, systemId] = await Promise.all([
      this.listingsRepository.getOneById(listingId, null, [
        'listingWorkflows', 'listingWorkflows.listingWorkflowSteps',
        'listingWorkflows.listingWorkflowSteps.workflowStep',
        'appointments'
      ]),
      this.adminsRepository.getSystemId(),
    ]);
    let childOrder = listing?.order_class === 'child_order';
    const customer = await this.customersRepository.getOneById(listing?.customer_id);
    const filter = { id: data.appointmentId, appointment_services: { appointmentServiceStatuses: { end_datetime: IsNull() } } };
    const defaultAppointmentRelations = this.appointmentRepo.getDefaultRelations();
    const [appointments, apptCount] = await this.appointmentRepo.getAll(
      filter,
      null,
      defaultAppointmentRelations
    );
    const [listingWorkflows, lwfCount] = await this.listingWorkflowsRepository.getAll(
      { listing_id: listingId },
      null,
      ['listingWorkflowSteps']
    );
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const now = Math.floor(Date.now() / 1000);
      if (apptCount === 0) throw new Error('Appointment not found');

      const appointment = appointments[0];
      const appointmentServices = appointment.appointment_services || [];

      const cancelOtherServices = appointmentServices.some((service) =>
        [ProductCodes.LuxuryPhotos, ProductCodes.UnlimitedPhotos, ProductCodes.CommunityShots].includes(
          service?.product?.code as ProductCodes
        )
      );
      const apptUpdateData = {
        cancelled_ts: now,
        cancelled_by_admin_id: systemId,
      };
      await queryRunner.manager.update(
        Appointment,
        { listing_id: listingId, completed_ts: IsNull() },
        apptUpdateData
      );

      //Marking all services as 'removed'
      for (const appointmentService of appointmentServices) {
        if (appointmentService.inventory_item_id !== null) {
          await this.listingInventoryService.unassignInventoryItemFromListing(listing, appointmentService.inventoryItem, queryRunner);
          //check and update item staging
          await this.inventoryItemService.clearItemStaging(appointmentService.inventoryItem, queryRunner);
        }
        const currStatusEntry = appointmentService.getStatus();
        if (!currStatusEntry || currStatusEntry.status !== AppointmentServiceStatuses.REMOVED) {
          if (currStatusEntry) {
            //clear current status
            await queryRunner.manager.update(AppointmentServiceStatus, { id: currStatusEntry.id }, { end_datetime: new Date() })
          }
          const newStatusEntry = queryRunner.manager.create(AppointmentServiceStatus, {
            appointment_service_id: appointmentService.id,
            status: AppointmentServiceStatuses.REMOVED,
            added_datetime: new Date(),
            added_by_admin_id: 47727,
            is_problem: 0
          })
          await queryRunner.manager.save(AppointmentServiceStatus, newStatusEntry);
        }
      }

      //Mark appointment as 'cancelled'
      await this.updateScheduleStatus([data?.appointmentId], AppointmentScheduleStatuses.CANCELLED, "", systemId, listingId, listing, queryRunner);

      const productCodes = appointmentServices.map(s => InventoryProducts[s?.product?.code]);
      const [products] = await this.productsRepository.getAll({ code: In(productCodes) });
      const productIds = products.map(p => p.id);
      let [orderItems, orderCount] = await this.orderItemsRepository.getAll({
        listing_id: childOrder ? listing?.parent_order : listingId,
        product_id: In(appointmentServices.map((s) => s.product_id,).concat(productIds)),
        refund_ts: IsNull(),
      },
        null,
        ['order']
      );
      let otherServiceRefund = 0;
      if (cancelOtherServices) {
        const [WorkFlowProducts] = await this.productsRepository.getAll({
          code: In(OtherServiceCodes)
        });
        const workFlowProductIds = WorkFlowProducts?.map(p => p?.id);
        const [otherOrderItems, otherOrderCount] = await this.orderItemsRepository.getAll({ listing_id: listingId, product_id: In(workFlowProductIds) },
          null,
          ['order']
        );
        if (otherOrderCount > 0) {
          otherServiceRefund = otherOrderItems.reduce((sum, item) => sum + item.price, 0);
          orderItems = [...orderItems, ...otherOrderItems];
        }
      }

      if (orderCount > 0) {
        const transaction = orderItems[0]?.order;
        const refundPrice = orderItems.reduce((sum, item) => sum + item.price, 0);

        if (customer?.is_invoice_customer) {
          //create unprocessed transactions for invoice customers
          const totalRefund = cancelOtherServices
            ? otherServiceRefund + refundPrice
            : orderItems.reduce((sum, item) => sum + item.price, 0);
          const refundOrder = await this.listingsService.createOrder(
            transaction.customer_id,
            -totalRefund,
            transaction.payment_description,
            'Authorize.NET Refund',
            "",
            queryRunner
          );
          for (const item of orderItems) {
            await this.listingsService.createOrderItem(
              refundOrder.id,
              childOrder ? listing?.parent_order : listingId,
              item.product_id,
              -item.price,
              item.package_id,
              item.description,
              queryRunner
            );
          }
        } else {
          const statusInfo = await this.customerPaymentService.checkTransactionStatus(
            transaction?.payment_transaction_id
          );

          if (statusInfo.action === 'REFUND') {
            const totalRefund = cancelOtherServices
              ? otherServiceRefund + refundPrice
              : orderItems.reduce((sum, item) => sum + item.price, 0);

            const refundPayment = await this.customerPaymentService.refundTransaction(
              transaction?.payment_transaction_id,
              transaction?.payment_description,
              totalRefund
            );

            const refundOrder = await this.listingsService.createOrder(
              transaction.customer_id,
              -totalRefund,
              transaction.payment_description,
              'Authorize.NET Refund',
              refundPayment?.transactionResponse?.transId,
              queryRunner
            );

            for (const item of orderItems) {
              await this.listingsService.createOrderItem(
                refundOrder.id,
                childOrder ? listing?.parent_order : listingId,
                item.product_id,
                -item.price,
                item.package_id,
                item.description,
                queryRunner
              );
            }
            await queryRunner.manager.update(
              OrderItem,
              { id: In(orderItems.map((item) => item.id)) },
              { refund_ts: now }
            );
          } else if (statusInfo.action === 'VOID') {
            const listingWithChildAppointments = await this.listingsRepository.getListing(listing.id, true);
            const appointments = listingWithChildAppointments.appointments;
            const otherAppointments = appointments.filter(apt => apt.id !== data.appointmentId);

            if (otherAppointments.length > 0) {
              // if yes, update billing status to 'Needs_refund' and add billing instruction
              await queryRunner.manager.update(Listing, { id: listing.id },
                { billing_status: BillingStatus.NEEDS_REFUND, billing_status_ts: Math.floor(Date.now() / 1000).toString() })

              const billingInstruction = `Customer cancelled apt #${appointment.id} (${appointment.scheduled_date}). Auto refund cannot be implemented, please review and refund accordingly`;
              await queryRunner.manager.save(GroupInstruction, {
                listing_id: listing.id,
                type: GroupInstructionTypes.BILLING,
                created_ts: Math.floor(Date.now() / 1000),
                created_by: systemId,
                note: billingInstruction,
                customer_id: null,
                sticky: 0
              })
            } else {
              // ELSE void transaction
              await this.customerPaymentService.voidTransaction(transaction?.payment_transaction_id);
              await this.noteService.createTransactionalListingLog(
                queryRunner,
                `Created void transaction for transaction ID: ${transaction?.payment_transaction_id}`,
                listingId,
                listing?.customer_id
              );
              await queryRunner.manager.update(Order, { id: transaction?.id }, { payment_method: 'VOID' });
              await queryRunner.manager.update(
                OrderItem,
                { id: In(orderItems.map((item) => item.id)) },
                { refund_ts: now }
              );
            }
          }
        }
      }

      if (cancelOtherServices) {
        if (lwfCount > 0) {
          await this.listingWFService.autoCompleteListingWorkflows(listing, 'Appointment cancellation', queryRunner)
        }
      }
      await queryRunner.manager.update(
        ListingHasInventoryItem,
        { listing_id: listingId },
        { end_ts: now }
      );
      const [stagedItems, stagedCount] = await this.itemStagingRepo.getAll({
        inventory_item_id: In(appointmentServices.map((s) => s.inventory_item_id)),
      });
      if (stagedCount > 0) {
        for (const stagedItem of stagedItems) {
          if (stagedItem.stage === InventoryStagingStatuses.WAREHOUSE) {
            await this.itemStagingRepo.clearStaging(stagedItem.inventory_item_id, queryRunner);
          }
        }
      }

      const allAppointmentsWithSubOrders = await this.getAllAppointmentsIncludingSubOrders(listingId, true, queryRunner) as Appointment[];
      const allCancelled = allAppointmentsWithSubOrders.every(
        (appt) => appt.cancelled_ts !== null
      );
      let allParentCancelled = false;
      const parentListingId = listing?.parent_order;
      if (childOrder) {
        const parentAppointment = await queryRunner.manager.findBy(Appointment, {
          listing_id: parentListingId
        });
        allParentCancelled = parentAppointment.every(
          (appt) => appt.cancelled_ts !== null);
      }
      if (allCancelled) {
        await queryRunner.manager.update(Listing, { id: listingId }, { status: Status.CANCELLED });
        const msg = `The appointment #${data.appointmentId} was cancelled. Refund processed successfully.`;
        if (!customer?.is_invoice_customer) {
          await this.listingsService.updateListingBilling(
            listingId,
            { billing_status: BillingStatus.REFUNDED },
            msg,
            true,
            queryRunner
          );
        }
        if (allParentCancelled) {
          await queryRunner.manager.update(Listing, { id: parentListingId }, { status: Status.CANCELLED });
        }
      }
      await this.noteService.createTransactionalListingLog(queryRunner, `Customer selected to cancel appointment scheduled for ${appointment.scheduled_date}`, listing.id, customerId);

      await queryRunner.commitTransaction();
      const emailContacts = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(listing.customer_id, ['all', 'order_status']);
      const emails = emailContacts.map((item) => item.contactEmail.email);
      const marketPhone = await this.listingsService.getMarketPhoneNumber(listing.market_id);
      await this.emailService.sendScheduleUpdateConfirmation(emails, listing, appointment?.scheduled_date, 'Cancel', null, null, marketPhone);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('[cancelAppointmentService] Error:', error);
      throw new InternalServerErrorException(error?.message || 'Failed to cancel appointment service');
    } finally {
      await queryRunner.release();
    }
  }
  async reschedulingAppointment(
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
        await this.listingsService.handleFeeAmount(data, listingId, updateBillingStatus);
      }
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
      await this.listingsRepository.update(listingId, listingUpdateData);
      await this.updateScheduleStatus([data.appointment_id], AppointmentScheduleStatuses.RESCHEDULE, "", systemId, listingId, listing);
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
      await this.noteService.createListingLog(`Customer selected to reschedule appt# ${data.appointment_id} for this order.`, listingId, listing?.customer_id);

      const message = await this.slackNotificationMessage(customer, listing, 'Rescheduled', appt,data)
      const { isToday, isTomorrow } = await AccessTimeUtil.isTodayOrTomorrow(appt.scheduled_date);

      if (isToday) {
        //send urgent notification
        await this.slackNotificationServices.SlackNotificationFunction(message, 'urgent_rescheduling')
      } else {
        await this.slackNotificationServices.SlackNotificationFunction(message, 'rescheduling')
      }

      const emailContacts = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(listing.customer_id, ['all', 'order_status']);
      const emails = emailContacts.map((item) => item.contactEmail.email);
      const requestedDate = data.access_access_date || '';

      const fromDate = await AccessTimeUtil.mmddyyyyFormate(appt.scheduled_date);
      const toDate: string = data.access_access_date ? await AccessTimeUtil.mmddyyyyFormate(data.access_access_date) : "";
      const marketPhone = await this.listingsService.getMarketPhoneNumber(listing.market_id);
      await this.emailService.sendScheduleUpdateConfirmation(emails, listing, requestedDate, 'Rescheduled', fromDate, toDate, marketPhone);

    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(error);
    }
  }
    async slackNotificationMessage(customer: Customer, listing: Listing, action: string, appt: Appointment,data=null) {
    const scheduleDate = await AccessTimeUtil.mmddyyyyFormate(appt.scheduled_date);
    const acccesDate = await this.listingsService.datefunction(data.access_access_date)
    const access_date = await AccessTimeUtil.mmddyyyyFormate(acccesDate)
    const serviceRegionName = await this.serviceRegionsRepository.getOneById(listing?.service_region_id)
    let listingLink = `${process.env.BASE_URL}/admin/listing/detail/${listing.id}`;
    let customerLink = `${process.env.BASE_URL}/admin/customer/detail/${customer.id}`;
    let statusText = '';

    if (action == 'Cancel') {
      statusText = 'cancelled';
    } else if (action == 'On Hold') {
      statusText = 'put on hold';
    } else if (action == 'Rescheduled') {
      statusText = 'rescheduled';
    }

    const customerNote = data.access_special_instructions ? `\nCustomer Note: ${data.access_special_instructions}` : ``;
    const scheduledTime = appt.scheduled_time ? await AccessTimeUtil.convertTo12HourFormat(appt.scheduled_time) : `Anytime`

    return `Customer <${customerLink}|${customer?.name}> has *${statusText}* appointment #<${listingLink}|${data.appointment_id}> \n` +
      `*Original Route:* ${serviceRegionName?.name}\n` +
      (action === 'Rescheduled' ?
        `From: ${scheduleDate} @ ${scheduledTime}\n` +
        `To: ${access_date}\n` +
        `Selected Times: ${data.access_access_time_choice_1}, ${data.access_access_time_choice_2}` +
        `${customerNote}`
        :
        `From: ${scheduleDate} @ ${scheduledTime}`
      );
  }
  async getAllAppointmentsIncludingSubOrders(listingId: number, allAppointments: boolean = false, queryRunner: QueryRunner = null) {
    const childOrders = await this.listingsService.getSubOrderIds(listingId);
    const listingIds = [...childOrders, listingId];
    let allAppts;
    if (queryRunner) {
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

    return queryRunner ? allAppts.map((appt) => appt.id) : allAppts[0].map((appt) => appt.id);
  }
  async updateScheduleStatus(
    aptIds: number[],
    status: string,
    note: string,
    systemId: number,
    id: number,
    listing: Listing,
    queryRunner: QueryRunner = null
  ) {
    try {
      const created_ts = Math.floor(Date.now() / 1000);
      for (const apptId of aptIds) {
        const appointmentSchedule = new AppointmentSchedule();
        appointmentSchedule.created_by_admin_id = systemId;
        appointmentSchedule.note = note;
        appointmentSchedule.status = status;
        appointmentSchedule.created_ts = created_ts;
        appointmentSchedule.appointment_id = apptId;

        if (queryRunner) {
          await queryRunner.manager.save(AppointmentSchedule, appointmentSchedule);
          const appt = await this.appointmentRepo.getOneById(apptId);
          if (appt) {
            let notes = `Appointment status has been changed. Appointment #${apptId} on '${appt?.scheduled_date}' at '${appt?.scheduled_time}' \n Status updated to: '${status}': '${note}`;
            await this.noteService.createTransactionalListingLog(queryRunner, notes, id, listing?.customer_id);
          }
        } else {
          await this.appointmentScheduleRepository.create(appointmentSchedule);
          const appt = await this.appointmentRepo.getOneById(apptId);
          if (appt) {
            let notes = `Appointment status has been changed. Appointment #${apptId} on '${appt?.scheduled_date}' at '${appt?.scheduled_time}' \n Status updated to: '${status}': '${note}`;
            await this.noteService.createListingLog(notes, id, listing?.customer_id);
          }
        }
      }
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
}
