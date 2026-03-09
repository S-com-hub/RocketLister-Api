import { Injectable, Inject, BadRequestException, NotFoundException } from '@nestjs/common';
import { IPagination } from 'src/core/pagination';
import { PricingZipCodesRepository } from 'src/modules/product/repositories/pricing-zip-code.repository';
import { SquareFootsRepository } from 'src/modules/product/repositories/squarefoot.repository';
import PackageCreateDto from '../dto/createPackage.dto';
import { PackagesCategoryRepository } from '../repositories/package-category.repository';
import { PackagesRepository } from '../repositories/package.repository';
import { CustomersRepository } from 'src/modules/user/repositories/customer.repository';
import { Package } from '../entities/package.entity';
import { PackageCategory } from '../entities/package-category.entity';
import { DiscountCodesRepository } from 'src/modules/discount/repositories/discount-code.repository';
import { classToPlain, plainToClass } from 'class-transformer';
import { PackageHasProduct } from '../entities/package-has-product.entity';
import { PackageHasProductsRepository } from '../repositories/package-has-product.repository';
import { PackageHasProductVariantsRepository } from '../repositories/package-has-product-variant.repository';
import { PackageHasProductVariant } from '../entities/package-has-product-variant.entity';
import { BrokeragesRepository } from 'src/modules/user/repositories/brokerage.repository';
import { Brokerage } from 'src/modules/user/entities/brokerage.entity';
import { PaginatedDataDTO } from 'src/core/pagination/dtos/paginated-data.dto';
import PackageUpdateDto from '../dto/updatePackage.dto';
import { Customer } from 'src/modules/user/entities/customer.entity';
import InsertProductVarientPackageDto from '../dto/insertProductVarientPackage';
import { PackageUtils } from '../utils/package.util';

@Injectable()
export class PackageService {

  constructor(
    @Inject(PricingZipCodesRepository.name)
    private readonly pricingZipCodeRepository: PricingZipCodesRepository,
    @Inject(PackagesRepository.name)
    private readonly packagesRepository: PackagesRepository,
    @Inject(PackagesCategoryRepository.name)
    private readonly packagesCategoryRepository: PackagesCategoryRepository,
    @Inject(SquareFootsRepository.name)
    private readonly squareFootsRepository: SquareFootsRepository,
    @Inject(CustomersRepository.name)
    private readonly customerRepository: CustomersRepository,
    @Inject(DiscountCodesRepository.name)
    private readonly discountCodesRepository: DiscountCodesRepository,
    @Inject(PackageHasProductsRepository.name)
    private readonly packageHasProductRepository: PackageHasProductsRepository,
    @Inject(PackageHasProductVariantsRepository.name)
    private readonly packageHasProductVariantsRepository: PackageHasProductVariantsRepository,
    @Inject(BrokeragesRepository.name)
    private readonly brokeragesRepository: BrokeragesRepository,
    private readonly packageUtils: PackageUtils,
  ) {
  }

  async getPackageType(userId: any): Promise<PackageCategory[]> {
    try {
      const packageCategoryList = await this.packagesCategoryRepository.getAll();
      return (packageCategoryList[0]);
    } catch (error) {

    }
  }


  async getPackageById(packageId: any): Promise<Package> {
    try {
      const packageSelected = await this.packagesRepository.getOne({id: packageId}, null, ["package_has_product", "package_has_product.products", "package_has_product.products.product_type", "package_has_product.products.product_variant_price", "package_has_product.products.product_variant_price.package_has_product_variant"]);
      return packageSelected;
    } catch (error) {
      throw error
    }
  }

  async getCustomerPackages(userId: number, squarefoot: number, discount_code: string, zip_code: string, marketId: number, customer_id: number, brokerage_id: number, brokerage_package: boolean, search: string): Promise<PaginatedDataDTO<Package>> {
    try {
      let market_id;
      let packageList;
      let discountCode = null;
      let userBrokerageId = null;
      if (customer_id) {
        userId = customer_id;
      }

      let userRequest: Customer;

      if (userId) {
        userRequest = await this.customerRepository.getOne({id: userId}, null, ["packages", "brokerages"]);
      }

      if (zip_code) {
        const zipcodeMarket = await this.pricingZipCodeRepository.getOne({zip_code});
        if (!zipcodeMarket) {
          throw new NotFoundException("Zip Code not found");
        }
        market_id = zipcodeMarket.market_id
      } else if (marketId) {
        market_id = marketId
      }

      if (!userRequest) {
        userRequest = new Customer();
      }
      if (customer_id && !userRequest) {
        throw new NotFoundException("Customer not found");
      }

      let brokerRequest: Brokerage;

      if (userRequest && (userRequest.brokerages || brokerage_id)) {

        if (brokerage_id) {

          userBrokerageId = brokerage_id
        } else if (userRequest.brokerages && userRequest.brokerages.length > 0 && market_id) {

          await Promise.all(userRequest.brokerages.map(async (brokerage: any) => {
            const marketBrokerage = await this.brokeragesRepository.getOne({id: brokerage.id}, null, ["packages", "packages.package_has_product_variant", "packages.package_has_product_variant.product_variant_price"]);
            const hasPackageInMarket = marketBrokerage.packages.some(p => {
              return p.package_has_product_variant.some(phpv => phpv.product_variant_price.market_id === market_id);
            })
            if (marketBrokerage.market_id == market_id || hasPackageInMarket) {
              brokerRequest = marketBrokerage
              userBrokerageId = marketBrokerage.id;
              return
            }
          }));
        }
      }

      if (userRequest && userRequest.packages && userRequest.packages.length > 0) {
        let packageids = ' AND package.id != ';

        packageids += userRequest.packages.map((packageParent) => {
          return packageParent.parent_package_id
        }).join(' AND package.id != ');
        packageList = await this.packagesRepository.getValidPackageList({
          marketId: market_id,
          squarefoot,
          discountId: null,
          customerId: userId,
          brokerageId: null,
          packageParent: packageids,
          search,
        });
      } else if (userRequest && brokerRequest && brokerRequest.packages && brokerRequest.packages.length > 0) {
        let packageids = 'AND package.id != ';
        packageids += brokerRequest.packages.map((packageParent) => {
          return packageParent.parent_package_id
        }).join(' AND package.id != ')

        packageList = await this.packagesRepository.getValidPackageList({
          marketId: market_id,
          squarefoot,
          discountId: null,
          customerId: null,
          brokerageId: userBrokerageId,
          packageParent: packageids,
          search,
        });

      } else {
        if (discount_code) {
          discountCode = await this.discountCodesRepository.getOne({code: discount_code});
          if (discountCode) {

            packageList = await this.packagesRepository.getValidPackageList({
              marketId: market_id,
              squarefoot,
              discountId: discountCode.id,
              customerId: null,
              search,
            });
          } else {
            throw new NotFoundException("Discount code not found")
          }


        } else {
          packageList = await this.packagesRepository.getValidPackageList({
            marketId: market_id,
            squarefoot,
            discountId: null,
            brokerageId: brokerage_id,
            search,
          }) as [];
          if(packageList.length > 6) {
            packageList = packageList.filter(p => p.id !== 1);
          }
        }
      }

      if (packageList) {
        packageList.map((packageSelect) => {
          const savePrice = this.packageUtils.calculateDiscountPrice(packageSelect, discountCode);
          packageSelect.save_price_discount = savePrice.discountTotalCode;
          packageSelect.save_price_package = savePrice.discountTotalPackage;
          packageSelect.total_service_time = savePrice.serviceTime;
        })
      }


      return (packageList);
    } catch (error) {
      console.error('Error in getCustomerPackages: ' + error.message())
      throw error;
    }
  }


  async createPackage(packageCreateDto: PackageCreateDto) {
    try {
      const data = classToPlain(packageCreateDto);
      let userRequest = null;
      let brokerageRequest = null;

      if (packageCreateDto.customer_id) {
        userRequest = await this.customerRepository.getOne({id: packageCreateDto.customer_id}, null, ["packages"]);
        if (!userRequest) {
          throw new NotFoundException("Agent not found");
        }
      }

      if (packageCreateDto.brokerage_id) {
        brokerageRequest = await this.brokeragesRepository.getOne({id: packageCreateDto.brokerage_id}, null, ["packages"]);
        if (!brokerageRequest) {
          throw new NotFoundException("Brokerage not found");
        }
      }

      if (!packageCreateDto.name || packageCreateDto.name === "") {
        throw new BadRequestException("Package name empty");
      }


      let packageRequest = plainToClass(Package, data);
      packageRequest.created_ts = Math.floor(Date.now() / 1000);
      packageRequest.cardinality = 0;
      packageRequest.company_id = 2;
      packageRequest.parent_package_id = packageCreateDto.parent_package_id ? packageCreateDto.parent_package_id : null;

      const packageCreated = await this.packagesRepository.create(packageRequest);

      if (userRequest) {


        let packageArr = userRequest.packages ? userRequest.packages : [];

        let cusPackage = new Package();
        cusPackage.id = packageCreated.id
        packageArr.push(cusPackage)
        userRequest.packages = packageArr
        await this.customerRepository.create(userRequest);
      }

      if (brokerageRequest) {

        let packageArr = brokerageRequest.packages ? brokerageRequest.packages : [];

        let brokerPackage = new Package();
        brokerPackage.id = packageCreated.id
        packageArr.push(brokerPackage)

        brokerageRequest.packages = packageArr
        await this.brokeragesRepository.create(brokerageRequest);
      }

      if (packageCreateDto.products) {
        await Promise.all(packageCreateDto.products.map(async (product) => {

          let packageHasProduct = new PackageHasProduct();
          packageHasProduct.package_id = packageCreated.id;
          packageHasProduct.product_id = product;
          // packageHasProduct.is_featured= 0;
          packageHasProduct.cardinality = 0;

          await this.packageHasProductRepository.create(packageHasProduct);

        }))
      }

      if (packageCreateDto.product_varients) {
        await Promise.all(packageCreateDto.product_varients.map(async (product_varient) => {
          let packageHasProductVariant = new PackageHasProductVariant();

          packageHasProductVariant.price = product_varient.price;
          packageHasProductVariant.package_id = packageCreated.id;
          packageHasProductVariant.product_variant_id = product_varient.product_variant_id;
          await this.packageHasProductVariantsRepository.create(packageHasProductVariant);

        }))
      }


    } catch (error) {
      throw error
    }
  }

  async addProductVarientToPackage(insertProductVarientPackageDto: InsertProductVarientPackageDto, packageId: number) {
    try {
      const packageSelected = await this.packagesRepository.getOne({id: packageId}, null, ["package_has_product_variant",]);

      if (packageSelected) {

        if (insertProductVarientPackageDto.products) {
          await Promise.all(insertProductVarientPackageDto.products.map(async (product) => {


            const packageHasProductSelected = await this.packageHasProductRepository.getOne({
              product_id: product,
              package_id: packageSelected.id
            });

            if (!packageHasProductSelected) {
              let packageHasProduct = new PackageHasProduct();
              packageHasProduct.package_id = packageSelected.id;
              packageHasProduct.product_id = product;
              // packageHasProduct.is_featured= 0;
              packageHasProduct.cardinality = 0;

              await this.packageHasProductRepository.create(packageHasProduct);
            }


          }))
        }


        if (insertProductVarientPackageDto.product_varients) {
          await Promise.all(insertProductVarientPackageDto.product_varients.map(async (product_varient) => {


            let packageHasProductVariant = await this.packageHasProductVariantsRepository.getOne({
              package_id: packageId,
              product_variant_id: product_varient.product_variant_id
            });

            if (packageHasProductVariant) {
              packageHasProductVariant.price = product_varient.price;
            } else {
              packageHasProductVariant = new PackageHasProductVariant();
              packageHasProductVariant.price = product_varient.price;
              packageHasProductVariant.package_id = packageSelected.id;
              packageHasProductVariant.product_variant_id = product_varient.product_variant_id;
            }

            await this.packageHasProductVariantsRepository.create(packageHasProductVariant);

          }))
        }

      } else {
        throw new BadRequestException("Package id not found");
      }


    } catch (error) {
      throw error
    }
  }

  async getPackageVarientByPackageId(package_id: number, market: number, discount_id: number, squarefoot: number, search: string, pagination: IPagination): Promise<PaginatedDataDTO<PackageHasProductVariant>> {
    try {

      const result = await this.packageHasProductVariantsRepository.getPackageProductVarientList(package_id, market, discount_id, squarefoot, search, pagination);

      pagination.totalPages = Math.floor(result.total / pagination.limit);
      pagination.totalCount = result.total;
      pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

      return {
        list: result.data,
        _meta: pagination,
      };

    } catch (error) {
      throw error
    }

  }

  async removePackageVarient(package_id: number, package_varient_id: number) {
    try {
      const varientExist = await this.packageHasProductVariantsRepository.getOne({id: package_varient_id});

      if (varientExist && varientExist.package_id == package_id) {
        const removeVarient = await this.packageHasProductVariantsRepository.remove(package_varient_id);
        return removeVarient
      } else {
        throw new NotFoundException("Package product varient not found")
      }
    } catch (error) {

    }
  }

  async updatePackage(packageId: number, packageUpdateDto: PackageUpdateDto) {
    try {
      const packageSelected = await this.packagesRepository.getOne({id: packageId}, null);
      if (packageSelected) {


        if (packageUpdateDto.code) {
          const packageCode = await this.packagesRepository.getOne({code: packageUpdateDto.code}, null);
          if (packageCode && packageCode.id != packageId) {
            throw new BadRequestException("Package code already exists")
          }
          packageSelected.code = packageUpdateDto.code;
        }

        if (packageUpdateDto.name) {
          const packageName = await this.packagesRepository.getOne({name: packageUpdateDto.name}, null);
          if (packageName && packageName.id != packageId) {
            throw new BadRequestException("Package name already exists")
          }
          packageSelected.name = packageUpdateDto.name;
        }

        if (packageUpdateDto.price) {
          packageSelected.price = packageUpdateDto.price;
        }

        if (packageUpdateDto.web_position || packageUpdateDto.web_position == 0) {
          const packagePositionExit = await this.packagesRepository.getOne({
            web_position: packageUpdateDto.web_position,
            parent_package_id: null
          }, null);
          if (packagePositionExit) {

          }
          packageSelected.web_position = packageUpdateDto.web_position;
        }

        if (packageUpdateDto.category_id) {
          packageSelected.category_id = packageUpdateDto.category_id;
        }

        if (packageUpdateDto.parent_package_id) {
          packageSelected.parent_package_id = packageUpdateDto.parent_package_id;
        }
        const packageUpdate = await this.packagesRepository.update(packageSelected.id, packageSelected);

        if (packageUpdateDto.web_position) {
          const packagePositionList = await this.packagesRepository.getAll({parent_package_id: packageId}, null);
          if (packagePositionList[0] && packagePositionList[0].length > 0) {
            await Promise.all(packagePositionList[0].map(async (packagePosition: Package) => {
              await this.packagesRepository.update(packagePosition.id, {web_position: packageUpdateDto.web_position});

            }))
          }
        }


        if (packageUpdateDto.product_varients && packageUpdateDto.product_varients.length > 0) {
          let notIncludeVariant = []

          const updateVarient = await Promise.all(packageUpdateDto.product_varients.map(async (product_varient) => {
            let packageHasProductVariant = new PackageHasProductVariant();
            packageHasProductVariant.price = product_varient.price;

            if (product_varient.package_product_variant_id) {
              const packageVarient = await this.packageHasProductVariantsRepository.getOne({id: product_varient.package_product_variant_id});
              if (packageVarient.package_id === packageSelected.id) {
                await this.packageHasProductVariantsRepository.update(product_varient.package_product_variant_id, packageHasProductVariant);
              } else {
                notIncludeVariant.push(product_varient.package_product_variant_id)
              }
            }
          }))

          if (notIncludeVariant.length > 0) {
            return {msg: "These Product variant ids are not included in package : " + notIncludeVariant.join(', ')}
          }
        }
      } else {
        throw new NotFoundException("Package not found");
      }
    } catch (error) {
      throw error
    }
  }

  async deleteCustomPackage(packageId: any) {
    const packageSelected = await this.packagesRepository.getOne({id: packageId}, null);
    if (packageSelected) {
      if (packageSelected.parent_package_id) {
        // await this.packageHasProductRepository.deletePermenent({package_id:packageId});
        // await this.packageHasProductVariantsRepository.deletePermenent({package_id:packageId});
        return await this.packagesRepository.deletePermanent({id: packageId});
      } else {
        throw new NotFoundException("Only Delete Custom Package");
      }
    } else {
      throw new NotFoundException("Package not found");
    }
  }


  insertPackage(body: any) {
    throw new Error("Method not implemented.");
  }

  async validateDiscount(discount_code: string) {

  }
}