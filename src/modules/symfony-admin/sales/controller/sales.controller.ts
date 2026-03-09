import { Controller, Get, HttpCode, HttpStatus, Query, Res } from '@nestjs/common';
import { SalesService } from '../services/sales.service';
import { Response } from 'express';

@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) { }

  @Get("/first-order-report")
  @HttpCode(200)
  async firstOrder(
    @Res() res: Response,
    @Query('start') start: number,
    @Query('length') length: number,
    @Query('date_min') date_min: Date,
    @Query('date_max') date_max: Date,
    @Query('listing_market') listing_market: String,
    @Query('listing_sales_rep') listing_sales_rep: String,
    @Query('listing_referral_source') listing_referral_source: String,
    @Query ('order') order
  ) {
    const firstOrderList = await this.salesService.getFirstOrderList(start,
      length, date_min, date_max,
      listing_market, listing_sales_rep,
      listing_referral_source,
      order[0].dir, order[0].column)
    return res
      .status(HttpStatus.OK)
      .json(
        { data: firstOrderList.data, recordsTotal: firstOrderList.recordsTotal, recordsFiltered: firstOrderList.recordFilter }
      );
  }
}
