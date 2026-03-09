import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { DiscountModule } from '../discount/discount.module';
import { FileStoreModule } from '../file-store/file-store.module';
import { ProductModule } from '../product/product.module';
import { UserModule } from '../user/user.module';
import { PackageController } from './controllers/package.controller';
import { PackageCategory } from './entities/package-category.entity';
import { Package } from './entities/package.entity';
import { PackageHasProduct } from './entities/package-has-product.entity';
import { PackagesCategoryRepository } from './repositories/package-category.repository';
import { PackageHasProductsRepository } from './repositories/package-has-product.repository';
import { PackagesRepository } from './repositories/package.repository';
import { PackageService } from './services/package.service';
import { PackageHasProductVariantsRepository } from './repositories/package-has-product-variant.repository';
import { PackageHasProductVariant } from './entities/package-has-product-variant.entity';
import { PackageHasProductVariantDiscountsRepository } from './repositories/package-has-product-variant-discount.repository';
import { PackageHasProductVariantDiscount } from './entities/package_has_product_varient_discount.entity';
import { PackageUtils } from './utils/package.util';

@Module({
  imports: [
    TypeOrmModule.forFeature([Package, PackageCategory, PackageHasProduct, PackageHasProductVariant, PackageHasProductVariantDiscount]),
    FileStoreModule,
    forwardRef(() => ProductModule),
    forwardRef(() => UserModule),
    forwardRef(() => DiscountModule)
  ],
  providers: [
    PackageService,
    PackageUtils,
    {
      provide: PackagesRepository.name,
      useClass: PackagesRepository,
    },
    {
      provide: PackagesCategoryRepository.name,
      useClass: PackagesCategoryRepository,
    },
    {
      provide: PackageHasProductsRepository.name,
      useClass: PackageHasProductsRepository,
    },
    {
      provide: PackageHasProductVariantsRepository.name,
      useClass: PackageHasProductVariantsRepository,
    },
    {
      provide: PackageHasProductVariantDiscountsRepository.name,
      useClass: PackageHasProductVariantDiscountsRepository,
    },
    
    
  ],
  exports: [
    PackageService,
    PackageUtils,
    {
      provide: PackagesRepository.name,
      useClass: PackagesRepository,
    },
    {
      provide: PackagesCategoryRepository.name,
      useClass: PackagesCategoryRepository,
    },
    {
      provide: PackageHasProductsRepository.name,
      useClass: PackageHasProductsRepository,
    },
    {
      provide: PackageHasProductVariantsRepository.name,
      useClass: PackageHasProductVariantsRepository,
    },
    {
      provide: PackageHasProductVariantDiscountsRepository.name,
      useClass: PackageHasProductVariantDiscountsRepository,
    },
  ],
  controllers: [PackageController],
})
export class PackageModule {}