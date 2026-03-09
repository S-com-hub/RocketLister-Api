import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
//import { UsersService } from './services/users.service';
import { DiscountService } from './services/discount.service';
import {FileStoreModule} from '../file-store/file-store.module'
import { DiscountCodesRepository } from './repositories/discount-code.repository';
import { DiscountCode } from './entities/discount-code.entity';
import { DiscountController } from './controllers/discount.controller';
import { PackageModule } from '../package/package.module';
import { UserModule } from '../user/user.module';
import { ProductModule } from '../product/product.module';
import { ListingsModule } from '../listing/listing.module';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DiscountCode]),
    forwardRef(() =>PackageModule),
    forwardRef(() =>ProductModule),
    forwardRef(() =>ListingsModule),
    forwardRef(() => OrderModule),
    forwardRef(() => UserModule),
    FileStoreModule,
  ],
  providers: [
    DiscountService,
    {
      provide: DiscountCodesRepository.name,
      useClass: DiscountCodesRepository,
    }
  ],
  exports: [
    DiscountService,
    {
      provide: DiscountCodesRepository.name,
      useClass: DiscountCodesRepository,
    },
    
  ],
  controllers: [DiscountController],
})
export class DiscountModule {}