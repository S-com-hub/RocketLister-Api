import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Brackets, Repository } from "typeorm";
import { Listing } from "../entities/listing.entity";
import { IListingsRepository } from "../interfaces/listing/listing-repository.interface";
import { IPagination } from "src/core/pagination";
import { AppointmentService } from "../../order/entities/appointment-service.entity";
import { Appointment } from "../../order/entities/appointment.entity";

type ListingWithChildAppointments = Listing & {
  childListings?: Listing[];
};
@Injectable()
export class ListingsRepository
  extends BaseRepository<Listing>
  implements IListingsRepository {

  constructor(@InjectRepository(Listing) private readonly listingRepository: Repository<Listing>) {
    super(listingRepository);
  }

  async getOrders(
    pagination: IPagination,
    userIds: number[],
    status: string,
    searchTerm: string,
  ): Promise<any> {
    let statuses = status?.split(',') ?? ["*"];

    const queryBuilder = this.listingRepository.createQueryBuilder('l')
      .select("l.id as listing_id, FROM_UNIXTIME(l.created_ts,'%Y-%m-%d') as order_date, l.status, l.address, l.state, l.zip_code, l.city, l.billing_status, l.access_date, c.name, l.unit_number")
      .leftJoin("customer", 'c', 'l.customer_id = c.id')
      .andWhere('l.customer_id IN (:...customerIds)', { customerIds: userIds })
      .andWhere('l.status IN (:...statuses)', { statuses })
      .andWhere("l.id = l.original_order")
      .groupBy('listing_id')
      .orderBy('l.created_ts', 'DESC');

    if (searchTerm) {
      queryBuilder.andWhere('l.address LIKE :searchTerm ', { searchTerm: `%${searchTerm}%` })
    }

    let countResults = await queryBuilder.getRawMany();

    let result = await queryBuilder.offset(pagination.skip)
      .limit(pagination.limit).getRawMany();
    let count = countResults.length;
    return [result, count];
  }

  async getDiscountCodeCount(startDate?: number, endDate?: number, code?: string) {
    const query = this.listingRepository
      .createQueryBuilder("listing")
      .select("COUNT(*)", "count")
      .addSelect("listing.coupon_code", "coupon_code");

    if (code) {
      query.where("listing.coupon_code in (select code from discount_code where code like :code)", {
        code: `%${code}%`
      });

    } else {
      query.where("listing.coupon_code in (select code from discount_code)");
    }
    if (startDate) {
      query.andWhere("listing.created_ts BETWEEN :startDate AND :endDate", {
        startDate: startDate,
        endDate: endDate,
      });
    }
    query.andWhere("listing.id = listing.original_order AND listing.status != 'cancelled'");
    return query.groupBy("listing.coupon_code")
      .getRawMany();
  };

  async getListingList(startDate?: number, endDate?: number, codeArray?, search?: string) {
    const query = this.listingRepository
      .createQueryBuilder("listing")
      .addSelect("customer.name", "customer_name")
      .addSelect("FROM_UNIXTIME(listing.created_ts,'%Y-%m-%d') as order_date")
      .addSelect("SUM(transaction_item.price)", "order_total");

    // Join customer table
    query.leftJoin("customer", "customer", "customer.id = listing.customer_id");

    // Join transaction_item table and sum the prices
    query.leftJoin("transaction_item", "transaction_item", "transaction_item.listing_id = listing.id");

    if (codeArray && codeArray.length > 0) {
      query.andWhere("listing.coupon_code IN (:...codes)", { codes: codeArray });
    }


    if (startDate) {
      query.andWhere("listing.created_ts BETWEEN  :startDate AND :endDate", {
        startDate: startDate,
        endDate: endDate,
      });
    }

    query.andWhere("listing.id = listing.original_order AND listing.status != 'cancelled'");

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where("customer.name LIKE :search", { search: `%${search}%` })
            .orWhere("listing.address LIKE :search", { search: `%${search}%` });
        }),
      );
    }
    query.groupBy("listing.id")
      .addGroupBy("customer.name");

    // Execute the query
    return await query.getRawMany();
  }

  async getFirstOrderList(start: number, length: number,
    date_min, date_max, listing_market: string, listing_sales_rep: string,
    listing_referral_source: string, sortDirection, sortColumn, sortColumnMap) {

    const sortColumnKey = sortColumnMap[sortColumn] || 'listing.id';
    let selectQuery = [
      "listing.address As address", "listing.id As id", "FROM_UNIXTIME(listing.created_ts,'%Y-%m-%d') as order_date",
      "customer.name As customer_name", "customer.id As customer_id",
      "marketing_lead.referral_source ", "marketing_lead.referral_source_name ",
      "admin.name As sales_rep",
      "MAX(appointment.scheduled_date) AS scheduled_date",
      "market.name As market",
      "GROUP_CONCAT(DISTINCT brokerage.name) As brokerage"
    ];

    const query = this.listingRepository
      .createQueryBuilder('listing')
      .select(selectQuery)
      .leftJoin('listing.customer', 'customer')
      .leftJoin('customer.marketingLeads', 'marketing_lead')
      .leftJoin('customer.brokerages', 'brokerage')
      .leftJoin('marketing_lead.admin', 'admin')
      .leftJoin('listing.appointments', 'appointment')

      .leftJoin('markets', 'market', 'market.id = listing.market_id')
      .where('listing.first_order = :firstOrder', { firstOrder: 1 })
      .groupBy('listing.id')
      .orderBy(sortColumnKey, sortDirection.toUpperCase());

    const recordsTotal = await query.getCount();

    if (start > 0) {
      query.offset(start).limit(length);
    }

    if (listing_market) {
      query.andWhere('market.id=:listing_market', { listing_market: listing_market })
    }

    if (listing_referral_source) {
      query.andWhere('marketing_lead.referral_source=:listing_referral_source', { listing_referral_source: listing_referral_source })
    }

    if (listing_sales_rep) {
      query.andWhere('admin.id=:name', { name: listing_sales_rep })
    }

    if (date_min) {
      const [month1, day1, year1] = date_min.split('/');
      const dateObject1 = new Date(year1, month1 - 1, day1);
      const millisecondsMin = dateObject1.getTime() / 1000;
      query.andWhere("listing.created_ts >= :startDate ", {
        startDate: millisecondsMin,
      });
    }

    if (date_max) {
      const [month2, day2, year2] = date_max.split('/');
      const dateObject2 = new Date(year2, month2 - 1, day2);
      const millisecondsMax = dateObject2.getTime() / 1000;
      query.andWhere("listing.created_ts <= :endDate", {
        endDate: millisecondsMax,
      });
    }

    const recordFilter = await query.getCount();
    query.limit(length);
    const data = await query.getRawMany();

    return { data, recordsTotal, recordFilter };
  }
  
  public async buildParentListingQuery(userIds: number[], statuses: string[]) {
    return this.listingRepository.createQueryBuilder('l')
      .select([
        'l.id', 'l.status', 'l.created_ts', 'l.service_region_id', 'l.access_date', 'l.original_order', 'l.address','l.gate_code','l.alarm_code','l.access_special','l.access_type','l.access_info','l.access_time',
        'l.city', 'l.state', 'l.zip_code','l.occupancy','l.property_type','l.community_name','l.square_footage','l.list_price','l.bed_number','l.bath_number','l.unit_number','l.contact_selection','l.contact_email','l.contact_name','l.contact_phone',
        'appt.id', 'appt.scheduled_date', 'appt.arrival_time_ts', 'appt.scheduled_time','appt.listing_id','appt.completed_ts',
        'appt_service.id', 'appt_service.service_type','appt_service.service_time','appt_service.instructions',
        'appt_service.inventory_item_id',
        'appt.arrived_ts', 'service_schedule.id', 'service_schedule.date',
        'product', 'c', 'admin', 'appt_status.status as appt_status'
      ])

      .leftJoin('l.customer', 'c')
      .leftJoin('l.appointments', 'appt', 'appt.cancelled_ts IS NULL')
      .leftJoin(
        'appt.service_schedule',
        'service_schedule',
        `
        service_schedule.date = appt.scheduled_date
        AND service_schedule.service_region_id = l.service_region_id
      `
      )
      .leftJoin('appt.appointment_services', 'appt_service')
      .leftJoin('appt_service.product', 'product')
      .leftJoinAndSelect('product.product_type', 'product_type')
      .leftJoin('service_schedule.admin', 'admin')
      .leftJoinAndSelect('appt.appointment_schedule_status', 'appt_status')
      .leftJoinAndSelect('appt_service.appointmentServiceStatuses', 'appt_service_status')
      .leftJoinAndSelect('l.listing_has_inventory_item', 'lhii')
      .where('l.customer_id IN (:...userIds)', { userIds })
      .andWhere('l.status IN (:...statuses)', { statuses })
      .andWhere('l.id = l.original_order');
  }

  public async fetchChildListings(parentIds: number[]) {
    return this.listingRepository.createQueryBuilder('cl')
      .select([
        'cl.id', 'cl.original_order', 'cl.status', 'cl.service_region_id', 'cl.access_date', 'cl.address',
        'ca.id', 'ca.scheduled_date', 'ca.arrival_time_ts', 'ca.scheduled_time','ca.listing_id','ca.completed_ts',
        'ca.arrived_ts',
        'c_photographer', 'cp',
        'cs.id', 'cs.service_type', 'cs.service_time', 'cs.instructions', 'cs.inventory_item_id',
        'css.id', 'css.date',
      ])

      .leftJoin('cl.appointments', 'ca', 'ca.cancelled_ts IS NULL')
      .leftJoin(
        'ca.service_schedule',
        'css',
        `
        css.date = ca.scheduled_date
        AND css.service_region_id = cl.service_region_id
      `
      )
      .leftJoin('css.admin', 'c_photographer')
      .leftJoin('ca.appointment_services', 'cs')
      .leftJoin('cs.product', 'cp')
      .leftJoinAndSelect('cp.product_type', 'cpt')
      .leftJoinAndSelect('ca.appointment_schedule_status', 'appt_status')
      .leftJoinAndSelect('cs.appointmentServiceStatuses', 'appt_service_status')
      .leftJoinAndSelect('cl.listing_has_inventory_item', 'clhii')

      .where('cl.original_order IN (:...parentIds)', { parentIds })
      .andWhere('cl.order_class = :cls', { cls: 'child_order' })
      .getMany();
  }
 
  public async applySearchFilter(queryBuilder: any, searchTerm: string) {
    let formattedDate: string | null = null;

    const dateMatch = searchTerm.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (dateMatch) {
      const [_, month, day, year] = dateMatch;
      formattedDate = `${year.padStart(4, '0')}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    queryBuilder.andWhere(
      new Brackets(qb => {
        qb.where('l.address LIKE :searchTerm', { searchTerm: `%${searchTerm}%` })
          .orWhere('c.name LIKE :searchTerm', { searchTerm: `%${searchTerm}%` });

        if (formattedDate) {
          qb.orWhere('appt.scheduled_date = :formattedDate', { formattedDate })
            // .orWhere('ca.scheduled_date = :formattedDate', { formattedDate });
        }

        qb.orWhere("appt.scheduled_date LIKE :searchTerm", { searchTerm: `%${searchTerm}%` })
          // .orWhere("ca.scheduled_date LIKE :searchTerm", { searchTerm: `%${searchTerm}%` });
      })
    );
  }

  async getListing(listingId: number, includeChildListings: boolean = false) {
    type ListingWithChildAppointments = Listing & {
      childListings?: Listing[];
    };
    let returnListing: ListingWithChildAppointments;
    returnListing = await this.getOne({ id: listingId });

    if (includeChildListings) {
      returnListing.childListings = await this.fetchChildListings([listingId]);
      returnListing.appointments = await this.mergeChildAppointments(returnListing);
    }

    return returnListing;
  }

  /**
   * Merges child listing appointments into parent listing appointments
   * @param listing
   * @private
   */
  private async mergeChildAppointments(listing): Promise<Appointment[]> {
    const {childListings, appointments, ...rest} = listing;
    const childAppointments = childListings?.flatMap(child => child.appointments) ?? [];

    let allAppointments = [
      ...(appointments ?? []),
      ...childAppointments
    ];

    allAppointments = allAppointments.map(apt => {
      const enrichedServices = apt.appointment_services.map((service: AppointmentService) => {
        const {appointmentServiceStatuses, ...restService} = service;
        return {
          ...restService,
          appt_service_status: service.getStatus ? service.getStatus() : null
        }
      });

      return {
        ...apt,
        appointment_services: enrichedServices
      }
    })

    return allAppointments;
  }
}