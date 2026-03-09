import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../user/user.module';
import { ProductController } from './controllers/product.controller';
import { Market } from './entities/markets.entity';
import { PricingZipCode } from './entities/pricing-zip-code.entity';
import { ProductPhoto } from './entities/product-photos.entity';
import { Product } from './entities/product.entity';
import { ProductVariantHasDiscount } from './entities/product-variant-has-discount.entity';
import { ProductVariantPrice } from './entities/product-variant-price.entity';
import { SquareFoot } from './entities/squarefoot.entity';
import { MarketsRepository } from './repositories/market.repository';
import { PricingZipCodesRepository } from './repositories/pricing-zip-code.repository';
import { ProductPhotosRepository } from './repositories/product-photo.repository';
import { ProductsRepository } from './repositories/product.repository';
import { SquareFootsRepository } from './repositories/squarefoot.repository';
import { ProductService } from './services/product.service';
import { ProductVariantPricesRepository } from './repositories/product-variant-price.repository';
import { FileStoreModule } from '../file-store/file-store.module';
import { ProductVariantHasDiscountsRepository } from './repositories/product-variant-has-discount.repository';
import { ProductTypesRepository } from './repositories/product-type.repository';
import { ProductType } from './entities/product-addon-type.entity';
import { DiscountModule } from '../discount/discount.module';
import { BrokerageHasPricingZipCodesRepository } from './repositories/pricing-zip-code-brokerage.repository';
import { BrokerageHasPricingZipCode } from './entities/pricing-zipcode-has-brokerage.entity';
import { CustomerHasPricingZipCode } from './entities/pricing-zip-code-has-customer.entity';
import { CustomerHasPricingZipCodesRepository } from './repositories/pricing-zip-code-has-customer.repository';
import { ZipCodeService } from './services/zipcode.service';
import { ProductVideo } from './entities/product-video.entity';
import { ProductVideosRepository } from './repositories/product-video.repository';
import { PackageHasProductVariantsRepository } from "../package/repositories/package-has-product-variant.repository";
import { PackageHasProductVariant } from "../package/entities/package-has-product-variant.entity";
import { HttpModule } from '@nestjs/axios';
import { ProductVariantTime } from './entities/product-variant-time.entity';
import { ProductVariantTimeRepository } from './repositories/product-variant-time.repository';
import { EnServiceTimeBudget } from './entities/en-service-time-budget.entity';
import { EnServiceTimeBudgetRepository } from './repositories/en-service-time-budget.repository';
@Module({
  imports: [
    TypeOrmModule.forFeature([Market, PricingZipCode, ProductPhoto, ProductType,
      Product, SquareFoot, ProductVariantPrice,PackageHasProductVariant, ProductVariantHasDiscount,
      BrokerageHasPricingZipCode, CustomerHasPricingZipCode, ProductVideo,ProductVariantTime,EnServiceTimeBudget]),
    forwardRef(() => UserModule),
    FileStoreModule,
    forwardRef(() => DiscountModule),
    HttpModule

  ],

  providers: [
    ProductService,
    ZipCodeService,
    ProductVariantTimeRepository,
    EnServiceTimeBudgetRepository,
    ProductVariantPricesRepository,
    {
      provide: MarketsRepository.name,
      useClass: MarketsRepository,
    },
    {
      provide: PricingZipCodesRepository.name,
      useClass: PricingZipCodesRepository,
    },
    {
      provide: ProductPhotosRepository.name,
      useClass: ProductPhotosRepository,
    },
    {
      provide: ProductsRepository.name,
      useClass: ProductsRepository,
    },
    {
      provide: SquareFootsRepository.name,
      useClass: SquareFootsRepository,
    },
    {
      provide: PackageHasProductVariantsRepository.name,
      useClass: PackageHasProductVariantsRepository,
    },
    {
      provide: ProductVariantHasDiscountsRepository.name,
      useClass: ProductVariantHasDiscountsRepository,
    },
    {
      provide: ProductTypesRepository.name,
      useClass: ProductTypesRepository,
    },
    {
      provide: BrokerageHasPricingZipCodesRepository.name,
      useClass: BrokerageHasPricingZipCodesRepository,
    },

    {
      provide: CustomerHasPricingZipCodesRepository.name,
      useClass: CustomerHasPricingZipCodesRepository,
    },

    {
      provide: ProductVideosRepository.name,
      useClass: ProductVideosRepository,
    }
  ],
  exports: [
    ProductService,
    ZipCodeService,
    ProductVariantTimeRepository,
    ProductVariantPricesRepository,
    {
      provide: MarketsRepository.name,
      useClass: MarketsRepository,
    },
    {
      provide: PricingZipCodesRepository.name,
      useClass: PricingZipCodesRepository,
    },
    {
      provide: ProductPhotosRepository.name,
      useClass: ProductPhotosRepository,
    },
    {
      provide: ProductsRepository.name,
      useClass: ProductsRepository,
    },
    {
      provide: SquareFootsRepository.name,
      useClass: SquareFootsRepository,
    },
    {
      provide: PackageHasProductVariantsRepository.name,
      useClass: PackageHasProductVariantsRepository,
    },
    {
      provide: ProductVariantHasDiscountsRepository.name,
      useClass: ProductVariantHasDiscountsRepository,
    },
    {
      provide: ProductTypesRepository.name,
      useClass: ProductTypesRepository,
    },
    {
      provide: BrokerageHasPricingZipCodesRepository.name,
      useClass: BrokerageHasPricingZipCodesRepository,
    },
    {
      provide: CustomerHasPricingZipCodesRepository.name,
      useClass: CustomerHasPricingZipCodesRepository,
    },

    {
      provide: ProductVideosRepository.name,
      useClass: ProductVideosRepository,
    }
  ],
  controllers: [ProductController],
})
export class ProductModule {}
