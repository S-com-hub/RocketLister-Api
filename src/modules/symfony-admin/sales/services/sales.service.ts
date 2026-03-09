import { Inject, Injectable } from '@nestjs/common';
import { ListingsRepository } from 'src/modules/listing/repositories/listing.repository';


@Injectable()
export class SalesService {
    constructor(
        @Inject(ListingsRepository.name)
        private readonly listingsRepository: ListingsRepository,
    ) { }

    async getFirstOrderList(start: number, length: number,
        date_min, date_max, listing_market, listing_sales_rep,
        listing_referral_source, sortDirection, sortColumn): Promise<any> {
        try {
            const sortColumnMap = {
                0: 'listing.id',
                1: 'customer.name',
                2: 'listing.address',
                3: 'order_date',
                4: 'market.name',
                5: 'admin.name',
                6: 'scheduled_date',
                7: 'marketing_lead.referral_source',
                8: 'marketing_lead.referral_source_name',
                9: 'brokerage.name',
            };
            
            const firstOrderList = await this.listingsRepository.getFirstOrderList(start, length, date_min, date_max,
                listing_market, listing_sales_rep, listing_referral_source, sortDirection, sortColumn,sortColumnMap);
            return {
                data: firstOrderList.data,
                recordsTotal: firstOrderList.recordsTotal,
                recordFilter: firstOrderList.recordFilter
            };

        } catch (error) {
            throw error
        }
    }
}
