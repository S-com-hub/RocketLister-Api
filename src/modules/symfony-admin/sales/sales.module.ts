import { Module } from '@nestjs/common';
import { SalesController } from '../sales/controller/sales.controller'
import { SalesService } from '../sales/services/sales.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Listing } from 'src/modules/listing/entities/listing.entity';
import { ListingsRepository } from 'src/modules/listing/repositories/listing.repository';
import { ListingsModule } from 'src/modules/listing/listing.module';

@Module({
  imports: [ListingsModule],
  controllers: [SalesController],
  providers: [SalesService]
})
export class SalesModule {}
