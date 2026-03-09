import {
    BadRequestException,
    Inject,
    Injectable,
    InternalServerErrorException,
    NotFoundException
} from '@nestjs/common';
import { classToPlain, plainToClass } from 'class-transformer';
import { IPagination } from 'src/core/pagination';
import { PaginatedDataDTO } from 'src/core/pagination/dtos/paginated-data.dto';
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { DiscountCodesRepository } from 'src/modules/discount/repositories/discount-code.repository';
import { FileStoreService } from 'src/modules/file-store/services/file-store.service';
import { Like } from 'typeorm';
import { CreateProductDTO } from '../dto/createProduct.dto';
import { CreateProductVatiantDTO } from '../dto/createProductVarient.dto';
import { ProductPhoto } from '../entities/product-photos.entity';
import { ProductVariantPrice } from '../entities/product-variant-price.entity';
import { ProductVideo } from '../entities/product-video.entity';
import { Product } from '../entities/product.entity';
import { MarketsRepository } from '../repositories/market.repository';
import { PricingZipCodesRepository } from '../repositories/pricing-zip-code.repository';
import { ProductPhotosRepository } from '../repositories/product-photo.repository';
import { ProductTypesRepository } from '../repositories/product-type.repository';
import { ProductVariantPricesRepository } from '../repositories/product-variant-price.repository';
import { ProductVideosRepository } from '../repositories/product-video.repository';
import { ProductsRepository } from '../repositories/product.repository';
import { SquareFootsRepository } from '../repositories/squarefoot.repository';
import { HttpService } from '@nestjs/axios';
import { map } from 'rxjs';
import configuration from 'src/core/config/configuration';
import { ProductVariantTimeRepository } from '../repositories/product-variant-time.repository';
import { ProductVariantTime } from '../entities/product-variant-time.entity';
import { ProductCountDto } from '../dto/createProductCount.dto';
import { EnServiceTimeBudget } from '../entities/en-service-time-budget.entity';
import { EnServiceTimeBudgetRepository } from '../repositories/en-service-time-budget.repository';

@Injectable()
export class ProductService {
    constructor(
        @Inject(MarketsRepository.name)
        private readonly marketRepository: MarketsRepository,
        @Inject(PricingZipCodesRepository.name)
        private readonly pricingZipCodeRepository: PricingZipCodesRepository,
        @Inject(ProductsRepository.name)
        private readonly productsRepository: ProductsRepository,
        @Inject(ProductVariantPricesRepository)
        private readonly productVariantPricesRepository: ProductVariantPricesRepository,
        // @Inject(ProductVariantTimeRepository.name)
        private readonly productVariantTimeRepository: ProductVariantTimeRepository,
        private readonly enServiceTimeBudgetRepository: EnServiceTimeBudgetRepository,
        @Inject(SquareFootsRepository.name)
        private readonly squareFootsRepository: SquareFootsRepository,
        private readonly fileStoreService: FileStoreService,
        @Inject(ProductPhotosRepository.name)
        private readonly productPhotosRepository: ProductPhotosRepository,
        @Inject(ProductTypesRepository.name)
        private readonly productTypesRepository: ProductTypesRepository,
        @Inject(DiscountCodesRepository.name)
        private readonly discountCodesRepository: DiscountCodesRepository,
        @Inject(ProductVideosRepository.name)
        private readonly productVideosRepository: ProductVideosRepository,
        private readonly httpService: HttpService
    ) {
    }


    async createProduct(createProductDTO: CreateProductDTO): Promise<Product> {
        try {
            const data = classToPlain(createProductDTO);

            const productsIsFeatured = await this.productsRepository.getAll({ is_featured: 1 });

            if (productsIsFeatured && productsIsFeatured[0] && productsIsFeatured[0].length > 3) {
                if (createProductDTO.is_featured) {
                    throw new BadRequestException("Only three items should be in the most popular add-ons");
                }
            }

            if (createProductDTO.code) {
                const productCodeExist = await this.productsRepository.getOne({ code: createProductDTO.code });
                if (productCodeExist) {
                    throw new BadRequestException("Product code already exists")
                }
            }


            let productRequest = plainToClass(Product, data);
            productRequest.is_deleted = 0;
            productRequest.created_ts = Math.floor(Date.now() / 1000);
            productRequest.requires_trip = 0;
            productRequest.company_id = 2;
            const productCreated = await this.productsRepository.create(productRequest);

            // do not create product variant price while create product service 

            // if (createProductDTO.productVariant) {

            //     createProductDTO.productVariant.product_id = productCreated.id;

            //     this.addProductVarientPrice(createProductDTO.productVariant);
            // }

            return productCreated;
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }

    async updateProduct(updateProductDTO: CreateProductDTO, product_id: number): Promise<Product> {
        try {
            if (product_id) {
                const productExist = await this.productsRepository.getOne({ id: product_id });
                if (!productExist) {
                    throw new NotFoundException("Product not found")
                }

                if (updateProductDTO.code) {
                    const productCodeExist = await this.productsRepository.getOne({ code: updateProductDTO.code });
                    if (productCodeExist && productCodeExist.id != product_id) {
                        throw new BadRequestException("Product code already exists")
                    }
                }

                const productsIsFeatured = await this.productsRepository.getAll({ is_featured: 1 });
                const updateProductIsFeatured = productsIsFeatured[0].filter(function (item: any) {
                    return item.id == product_id;
                })
                if (updateProductDTO.is_featured && productsIsFeatured && productsIsFeatured[0] && productsIsFeatured[0].length >= 3 && updateProductIsFeatured.length == 0) {

                    throw new BadRequestException("Only three items should be in the most popular add-ons");

                }

                if (updateProductDTO.product_photos && updateProductDTO.product_photos.length > 0) {
                    let productPhotoUpdate = updateProductDTO.product_photos

                    productPhotoUpdate.map(async (photos: any) => {

                        let productPhotos = new ProductPhoto();
                        productPhotos.product_id = product_id;
                        productPhotos.image_url = photos.image_url;

                        await this.productPhotosRepository.create(productPhotos);
                    })
                }
                delete updateProductDTO["product_photos"]
                await this.productsRepository.updateAndGetEntity(product_id, updateProductDTO);
                const productUpdated = await this.productsRepository.getOne({ id: product_id }, null, ["product_photos", "product_type"]);
                return productUpdated;

            } else {
                throw new NotFoundException("Product id not found")
            }
        } catch (error) {
            throw error
        }

    }

    async deleteProductPhotos(productPhoto: any) {

        const productPhotoIds = productPhoto.product_phot_ids
        if (productPhotoIds && productPhotoIds.length > 0) {

            productPhotoIds.map(async (photoId: any) => {
                await this.productPhotosRepository.remove(photoId);
            })
        }
    }

    async addProductVideos(productVideo: any) {

        const productExist = await this.productsRepository.getOne({ id: productVideo.product_id });
        if (!productExist) {
            throw new NotFoundException("Product not found")
        }

        if (productVideo.product_video && productVideo.product_video.length > 0) {
            let productPhotoUpdate = productVideo.product_video

            await Promise.all(productPhotoUpdate.map(async (videos: any) => {

                let productVideoModified = new ProductVideo();
                productVideoModified.product_id = productVideo.product_id;
                productVideoModified.url = videos.url;
                productVideoModified.description = videos.discription;
                productVideoModified.thumbnail_url = videos.thumbnail_url;
                productVideoModified.duration = videos.duration;

                await this.productVideosRepository.create(productVideoModified);
            }))

            return await this.productsRepository.getOne({ id: productVideo.product_id }, null, ["product_videos"]);
        } else {
            throw new NotFoundException("Product videos not found")
        }
    }

    async addProductPhotos(productPhoto: any) {

        const productExist = await this.productsRepository.getOne({ id: productPhoto.product_id });
        if (!productExist) {
            throw new NotFoundException("Product not found")
        }

        if (productPhoto.product_photos && productPhoto.product_photos.length > 0) {
            let productPhotoUpdate = productPhoto.product_photos

            productPhotoUpdate.map(async (photos: any) => {

                let productPhotos = new ProductPhoto();
                productPhotos.product_id = productPhoto.product_id;
                productPhotos.image_url = photos.image_url;

                await this.productPhotosRepository.create(productPhotos);
            })
        } else {
            throw new NotFoundException("Product images not found")
        }
    }


    async getProductType() {
        try {

            const response = await this.productTypesRepository.getAll();
            return response[0];
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }

    }


    async deleteProduct() {
        throw new Error("Method not implemented.");
    }

    async addProductVarientPrice(createProductVatiantDTO: CreateProductVatiantDTO): Promise<ProductVariantPrice> {
        try {
            const { service_time, ...createPriceVatiantDTO } = createProductVatiantDTO
            const { squarefoot_id, product_id, per_photo, flat_rate, market_id } = createPriceVatiantDTO
            // Validation checks
            if (squarefoot_id && per_photo) {
                throw new BadRequestException("One service cannot have both square foot and per photo variants");
            }

            if (squarefoot_id && flat_rate) {
                throw new BadRequestException("One service cannot have both square foot and flat rate variants");
            }

            if (per_photo && flat_rate) {
                throw new BadRequestException("One service cannot have both per photo and flat rate variants");
            }

            // Check for existing variant
            let productVariantSelected: any = null;

            if (product_id && market_id && flat_rate != 0) {
                productVariantSelected = await this.productVariantPricesRepository.getOne({ product_id, market_id, flat_rate });
            } else if (product_id && market_id && per_photo != 0) {
                productVariantSelected = await this.productVariantPricesRepository.getOne({ product_id, market_id, per_photo });
            } else if (product_id && market_id && squarefoot_id) {
                productVariantSelected = await this.productVariantPricesRepository.getOne({ product_id, market_id, squarefoot_id });
            }
            if (!productVariantSelected) {
                const productvariantCreated = await this.productVariantPricesRepository.create(createPriceVatiantDTO);
                return productvariantCreated;
            } else {
                throw new BadRequestException("Service variant already exist");
            }

        } catch (error) {
            console.log('error 1 :' + error.message);
            throw error;
        }
    }
    async addProductVarientTime(createProductVatiantDTO: CreateProductVatiantDTO): Promise<ProductVariantTime> {
        try {
            const { price, ...createTimeVariantDTO } = createProductVatiantDTO
            const { squarefoot_id, product_id, per_photo, flat_rate, market_id } = createTimeVariantDTO
            if (squarefoot_id && per_photo) {
                throw new BadRequestException("One service cannot have both square foot and per photo variants");
            }

            if (squarefoot_id && flat_rate) {
                throw new BadRequestException("One service cannot have both square foot and flat rate variants");
            }

            if (per_photo && flat_rate) {
                throw new BadRequestException("One service cannot have both per photo and flat rate variants");
            }

            let productVariantSelected: any = null;

            if (product_id && market_id && flat_rate != 0) {
                productVariantSelected = await this.productVariantTimeRepository.getOne({ product_id, market_id, flat_rate });
            } else if (product_id && market_id && per_photo != 0) {
                productVariantSelected = await this.productVariantTimeRepository.getOne({ product_id, market_id, per_photo });
            } else if (product_id && market_id && squarefoot_id) {
                productVariantSelected = await this.productVariantTimeRepository.getOne({ product_id, market_id, squarefoot_id });
            }

            if (!productVariantSelected) {
                const productvariantCreated = await this.productVariantTimeRepository.create(createTimeVariantDTO);
                return productvariantCreated;
            } else {
                throw new BadRequestException("Service variant already exist");
            }

        } catch (error) {
            console.log('error 1 :' + error.message);
            throw error;
        }
    }
    async addProductCount(productCountDto: ProductCountDto): Promise<EnServiceTimeBudget> {
        try {
            const { sqft_range_id, product_id, flat_rate } = productCountDto
            if (sqft_range_id && flat_rate) {
                throw new BadRequestException("One service cannot have both square foot and flat rate ");
            }
            const existingVariants = await this.enServiceTimeBudgetRepository.getAll({ product_id });
            const isSqftBasedAlready = existingVariants[0].some(variant => variant.sqft_range_id);
            const isFlatRateBasedAlready = existingVariants[0].some(variant => variant.flat_rate);

            if (flat_rate && isSqftBasedAlready) {
                throw new BadRequestException("You cannot add a flat rate variant for this product because square foot based count already exists.");
            }
    
            if (sqft_range_id && isFlatRateBasedAlready) {
                throw new BadRequestException("You cannot add a square foot variant for this product because flat rate count already exists.");
            }

            let productVariantSelected: any = null;
            if (product_id && flat_rate != 0) {
                productVariantSelected = await this.enServiceTimeBudgetRepository.getOne({ product_id, flat_rate });
            } else if (product_id && sqft_range_id) {
                productVariantSelected = await this.enServiceTimeBudgetRepository.getOne({ product_id, sqft_range_id });
            }
            if (!productVariantSelected) {
                const productCountCreated = await this.enServiceTimeBudgetRepository.create(productCountDto);
                return productCountCreated;
            } else {
                throw new BadRequestException("Product count already exist");
            }
        } catch (error) {
            console.log('error 1 :' + error.message);
            throw error;
        }
    }
    async updateProductVarientPrice(createProductVatiantDTO: CreateProductVatiantDTO, productVariantId: number) {
        try {

            if (productVariantId) {
                const productVariantUpdated = await this.productVariantPricesRepository.getOne({ id: productVariantId });
                const { service_time, ...createPriceVatiantDTO } = createProductVatiantDTO
                const { squarefoot_id, package_id, product_id, per_photo, flat_rate, market_id } = createPriceVatiantDTO

                let productVariantSelected: any = null;
                if (product_id && market_id && flat_rate != 0) {
                    productVariantSelected = await this.productVariantPricesRepository.getOne({
                        product_id,
                        market_id,
                        flat_rate
                    })
                } else if (product_id && market_id && per_photo != 0) {
                    productVariantSelected = await this.productVariantPricesRepository.getOne({
                        product_id,
                        market_id,
                        per_photo
                    })
                } else if (product_id && market_id && squarefoot_id) {
                    productVariantSelected = await this.productVariantPricesRepository.getOne({
                        product_id,
                        market_id,
                        squarefoot_id
                    })
                }

                if (squarefoot_id && per_photo) {
                    throw new BadRequestException("One service cannot have squarefoot and per photo both variant");
                }

                if (squarefoot_id && flat_rate) {
                    throw new BadRequestException("One service cannot have squarefoot and flat rate both variant");
                }

                if (per_photo && flat_rate) {
                    throw new BadRequestException("One service cannot have per photo and flat rate both variant");
                }
                if (productVariantUpdated) {
                    if (!productVariantSelected || productVariantSelected && (productVariantSelected.id == productVariantUpdated.id)) {
                        const productVariantUpdate = await this.productVariantPricesRepository.updateAndGetEntity(productVariantId, createPriceVatiantDTO);
                        return productVariantUpdate;
                    } else {
                        throw new BadRequestException("Service variant already exist")
                    }
                } else {
                    throw new BadRequestException("Product variant not found")
                }
            } else {
                throw new BadRequestException("Product id not found")
            }
        } catch (error) {
            console.log('error 2 :' + error.message);
            throw error
        }
    }

    async updateProductVarientTime(createProductVatiantDTO: CreateProductVatiantDTO, productVariantId: number) {
        try {
            if (productVariantId) {
                const productVariantUpdated = await this.productVariantTimeRepository.getOne({ id: productVariantId });
                const { price, ...createTimeVariantDTO } = createProductVatiantDTO
                const { squarefoot_id, package_id, product_id, per_photo, flat_rate, market_id } = createTimeVariantDTO

                let productVariantSelected: any = null;
                if (product_id && market_id && flat_rate != 0) {
                    productVariantSelected = await this.productVariantTimeRepository.getOne({
                        product_id,
                        market_id,
                        flat_rate
                    })
                } else if (product_id && market_id && per_photo != 0) {
                    productVariantSelected = await this.productVariantTimeRepository.getOne({
                        product_id,
                        market_id,
                        per_photo
                    })
                } else if (product_id && market_id && squarefoot_id) {
                    productVariantSelected = await this.productVariantTimeRepository.getOne({
                        product_id,
                        market_id,
                        squarefoot_id
                    })
                }

                if (squarefoot_id && per_photo) {
                    throw new BadRequestException("One service cannot have squarefoot and per photo both variant");
                }

                if (squarefoot_id && flat_rate) {
                    throw new BadRequestException("One service cannot have squarefoot and flat rate both variant");
                }

                if (per_photo && flat_rate) {
                    throw new BadRequestException("One service cannot have per photo and flat rate both variant");
                }
                if (productVariantUpdated) {
                    if (!productVariantSelected || productVariantSelected && (productVariantSelected.id == productVariantUpdated.id)) {
                        const productVariantUpdate = await this.productVariantTimeRepository.updateAndGetEntity(productVariantId, createTimeVariantDTO);
                        return productVariantUpdate;
                    } else {
                        throw new BadRequestException("Service variant already exist")
                    }
                } else {
                    throw new BadRequestException("Product variant not found")
                }
            } else {
                throw new BadRequestException("Product id not found")
            }
        } catch (error) {
            console.log('error 2 :' + error.message);
            throw error
        }
    }

    async updateProductCount(productCountDto: ProductCountDto, productCountId: number) {
        try {
            if (productCountId) {
                const productCount = await this.enServiceTimeBudgetRepository.getOne({ id: productCountId });
                const { sqft_range_id, flat_rate } = productCountDto

                if (sqft_range_id && flat_rate) {
                    throw new BadRequestException("One service cannot have squarefoot and flat rate both count");
                }
                const existingVariants = await this.enServiceTimeBudgetRepository.getAll({ product_id:productCount?.product_id });

                const isSqftBasedAlready = existingVariants[0].some(variant => variant.sqft_range_id);
                const isFlatRateBasedAlready = existingVariants[0].some(variant => variant.flat_rate);
        
                if (flat_rate && isSqftBasedAlready) {
                    throw new BadRequestException("You cannot add a flat rate variant for this product because square foot based count already exists.");
                }
        
                if (sqft_range_id && isFlatRateBasedAlready) {
                    throw new BadRequestException("You cannot add a square foot variant for this product because flat rate count already exists.");
                }
                if (productCount) {
                        const productVariantUpdate = await this.enServiceTimeBudgetRepository.updateAndGetEntity(productCountId, productCountDto);
                        return productVariantUpdate;   
                } else {
                    throw new BadRequestException("Product Count not found")
                }
            }
        } catch (error) {
            console.log('error 2 :' + error.message);
            throw error
        }
    }

    async deleteProductVarientPrice(productVariantId: number) {
        try {
            if (productVariantId) {
                const productVariantSelected = await this.productVariantPricesRepository.getOne({ id: productVariantId });
                if (productVariantSelected) {
                    const productVariantUpdate = await this.productVariantPricesRepository.remove(productVariantId);
                    return productVariantUpdate;
                } else {
                    throw new BadRequestException("Product not found")
                }
            } else {
                throw new BadRequestException("Product id not found")
            }
        } catch (error) {
            throw error
        }
    }

    async deleteProductVarientTime(productVariantId: number) {
        try {
            if (productVariantId) {
                const productVariantSelected = await this.productVariantTimeRepository.getOne({ id: productVariantId });
                if (productVariantSelected) {
                    const productVariantUpdate = await this.productVariantTimeRepository.remove(productVariantId);
                    return productVariantUpdate;
                } else {
                    throw new BadRequestException("Product not found")
                }
            } else {
                throw new BadRequestException("Product id not found")
            }
        } catch (error) {
            throw error
        }
    }

    async deleteProductCount(productCountId: number) {
        try {
            if (productCountId) {
                const productVariantSelected = await this.enServiceTimeBudgetRepository.getOne({ id: productCountId });
                if (productVariantSelected) {
                    const productVariantUpdate = await this.enServiceTimeBudgetRepository.remove(productCountId);
                    return productVariantUpdate;
                } else {
                    throw new BadRequestException("Product not found")
                }
            } else {
                throw new BadRequestException("Product id not found")
            }
        } catch (error) {
            throw error
        }
    }

    async getProductById(product_id: number) {
        const productExist = await this.productsRepository.getOne({ id: product_id }, null, ["product_photos", "product_type", "product_variant_price", "product_videos"]);
        if (productExist) {
            if (productExist.parent_product_id) {
                const productParent = await this.productsRepository.getOne({ id: productExist.parent_product_id });
                productExist.parent_product = productParent
            } else {
                productExist.parent_product = {} as any;
            }
            return productExist
        } else {
            throw new NotFoundException("Product not found")
        }
    }

    async deleteProductVarientList(body: any) {
        throw new Error("Method not implemented.");
    }

    async getProductVarientWithDiscount(body: any) {
        throw new Error("Method not implemented.");
    }

    async validateDiscount(discount_code: string) {

    }

    async getMarketList() {
        try {

            const response = await this.marketRepository.getAll({ status: 'active'});
            return response[0];
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }


    async getProductList(
        userId: number,
        squarefoot: number,
        discount_code: string,
        zip_code: any,
        pagination: IPagination,
        market: number,
        searchText: string,
        address: string,
        state: string,
        city: string
    ): Promise<PaginatedDataDTO<Product>> {
        try {
            let market_id;
            let result: any = { data: [], total: {} };
            let discountCode: DiscountCode;

            const filters: any = {};

            if (market) {
                filters.market_id = market
                //market_id= market
            }

            if (searchText) {
                filters.name = Like(`%${searchText}%`);
                //market_id= market
            }


            if (discount_code && discount_code != 'null') {

                discountCode = await this.discountCodesRepository.getOne({ code: discount_code });
                if (!discountCode) {
                    throw new NotFoundException("Discount code not found")
                }
            }

            if (!zip_code && !squarefoot) {
                if (discount_code) {
                    result = await this.productsRepository.getAlcartProductList(market, null, discountCode ? discountCode.id : null, searchText, pagination);

                    pagination.totalPages = Math.floor(result.total / pagination.limit);
                    pagination.totalCount = result.total;
                    pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
                } else if (market) {
                    result = await this.productsRepository.getAlcartProductList(market, null, discountCode ? discountCode.id : null, searchText, pagination);

                    pagination.totalPages = Math.floor(result.total / pagination.limit);
                    pagination.totalCount = result.total;
                    pagination.skip = (Number(pagination.page) - 1) * pagination.limit;
                } else {
                    const productWithCount = await this.productsRepository.getAll(filters, null, ["product_variant_price", "product_type", "product_photos", "product_videos", "parent_product"], null, pagination);
                    result.data = productWithCount[0]
                    pagination.totalPages = Math.floor(productWithCount[1] / pagination.limit);
                    pagination.totalCount = productWithCount[1];
                }

            } else {
                if (zip_code) {
                    const zipcodeMarket = await this.pricingZipCodeRepository.getOne({ zip_code });
                    if (zipcodeMarket) {
                        market_id = zipcodeMarket.market_id
                    } else {
                        throw new NotFoundException("Zip code not found")
                    }
                }

                result = await this.productsRepository.getAlcartProductList(market_id, squarefoot, discountCode ? discountCode.id : null, searchText, pagination);

                pagination.totalPages = Math.floor(result.total / pagination.limit);
                pagination.totalCount = result.total;
                pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            }

            if (result.data) {

                return {
                    list: result.data,
                    _meta: pagination,
                };
            } else {
                throw new NotFoundException("Sorry, products not found");
            }
        } catch (error) {
            throw error;
        }
    }


    async calculateDistanceFee(address: string, state: string, city: string, zip_code: string) {
        try {
            const zipCode = await this.pricingZipCodeRepository.getOne({ zip_code: zip_code });
            let distanceFee = 0;

            if (zipCode && zipCode?.is_override === 0) {
                const propertyLocation = `${address},${city},${state},${zip_code}`;
                const officeAddress = await this.marketRepository.getOne({ id: zipCode.market_id }, null, ["storage_location"]);
                const distanceMiles = await (await this.getDistance(officeAddress.storage_location.location_text, propertyLocation)).toPromise();
                if (distanceMiles > 30) {
                    distanceFee = (Math.ceil(distanceMiles) - 30) * 2;
                }
            } else if (zipCode.price_modifier != 0) {
                distanceFee = zipCode.price_modifier;
            }

            return distanceFee;
        } catch (error) {
            throw error;
        }
    }

    async getDistance(source, destination) {
        try {
            const encodedSource = encodeURIComponent(Array.isArray(source) ? source.join(',') : source);
            const encodedDestination = encodeURIComponent(Array.isArray(destination) ? destination.join(',') : destination);
            const apiUrl = `https://maps.googleapis.com/maps/api/distancematrix/json?units=imperial&origins=${encodedSource}&destinations=${encodedDestination}&key=${configuration().google_api_key.api_key}`;
            return this.httpService
                .get(apiUrl)
                .pipe(
                    map(response => {
                        const data = response.data;
                        if (data.status === 'OK') {
                            const distance = data.rows[0]?.elements[0]?.distance?.text || '0 mi';
                            return parseFloat(distance.replace(' mi', ''));
                        } else {
                            return 0;
                        }
                    })
                );
        } catch (error) {
            console.log('error :' + error)
            throw new InternalServerErrorException(error.message);
        }

    }


    async getSquareFootRange() {
        try {

            const response = await this.squareFootsRepository.getAll();
            if (response) {
                return response[0];
            } else {
                throw new NotFoundException("Sorry, Square foot not found");
            }
        } catch (error) {
            throw error;
        }
    }

    async uploadProductImage(image: Express.Multer.File): Promise<any> {
        try {
            const newFileName: any = await this.fileStoreService.uploadImage(image);

            const response = { image_url: newFileName.file_url };
            return response;
        } catch (error) {
            throw error
        }
    }

    async uploadProductVideo(video: Express.Multer.File): Promise<any> {
        try {
            const uploadResult = await this.fileStoreService.uploadVideo(video);

            return { video_url: uploadResult.Location };
        } catch (error) {
            throw error
        }
    }


    async deleteProductVideos(productPhoto: any) {

        const productVideoIds = productPhoto.product_video_ids
        if (productVideoIds && productVideoIds.length > 0) {

            productVideoIds.map(async (videoId: any) => {
                await this.productVideosRepository.remove(videoId);
            })
        }
    }


    async getFeaturedProduct() {
        try {

            const featureProduct = await this.productsRepository.getAll({
                is_featured: 1,
                is_deleted: 0
            }, null, ["product_variant_price", "product_type", "product_photos"], null);
            if (featureProduct[0]) {

                return featureProduct[0];
            } else {
                throw new NotFoundException("Feature product not found")
            }


        } catch (error) {
            throw error
        }
    }


    async getProductVarientList(market: number, discount_id: number, product_id: number, squarefoot: number, searchText: string, pagination: IPagination): Promise<PaginatedDataDTO<ProductVariantPrice>> {
        try {
            const filters: any = {};

            if (market) {
                filters.market = market
            }

            if (discount_id) {
                filters.discount_id = discount_id
            }
            let result = await this.productVariantPricesRepository.getProductVarientList(market, discount_id, product_id, squarefoot, searchText, pagination);
            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };


        } catch (error) {
            console.log('error :' + error)
            throw error
        }
    }

    async getProductVarientListV2(market: number, discount_id: number, product_id: number, squarefoot: number, searchText: string, pagination: IPagination): Promise<PaginatedDataDTO<Product>> {
        try {
            const filters: any = {};

            if (market) {
                filters.market = market
            }

            if (discount_id) {
                filters.discount_id = discount_id
            }
            let result = await this.productVariantPricesRepository.getProductVarientListV2(market, discount_id, product_id, squarefoot, searchText, pagination);
            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };


        } catch (error) {
            console.log('error :' + error)
            throw error
        }
    }

    async getProductVarientTimeList(market: number, discount_id: number, product_id: number, squarefoot: number, searchText: string, pagination: IPagination): Promise<PaginatedDataDTO<Product>> {
        try {
            const filters: any = {};

            if (market) {
                filters.market = market
            }

            if (discount_id) {
                filters.discount_id = discount_id
            }
            let result = await this.productVariantTimeRepository.getProductVarientTimeList(market, discount_id, product_id, squarefoot, searchText, pagination);
            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };


        } catch (error) {
            console.log('error :' + error)
            throw error
        }
    }

    async getProductCountList(product_id: number, squarefoot: number, searchText: string, pagination: IPagination): Promise<PaginatedDataDTO<EnServiceTimeBudget>> {
        try {
            const filters: any = {};
            let result = await this.enServiceTimeBudgetRepository.getProductCountList(product_id, squarefoot, searchText, pagination);
            pagination.totalPages = Math.floor(result.total / pagination.limit);
            pagination.totalCount = result.total;
            pagination.skip = (Number(pagination.page) - 1) * pagination.limit;

            return {
                list: result.data,
                _meta: pagination,
            };

        } catch (error) {
            console.log('error :' + error)
            throw error
        }
    }


    async getProductVarientById(product_varient_id: number) {
        try {
            const productVarient = await this.productVariantPricesRepository.getOne({ id: product_varient_id }, null, ["market", "product", "squarefoot", "product_variant_time"]);
            if (productVarient) {

                return productVarient;
            } else {
                throw new NotFoundException("Product Varient not found")
            }


        } catch (error) {
            throw error
        }
    }

    async getProductVarientTimeById(product_varient_id: number) {
        try {
            const productVarient = await this.productVariantTimeRepository.getOne({ id: product_varient_id }, null, ["market", "product", "squarefoot"]);
            if (productVarient) {
                return productVarient;
            } else {
                throw new NotFoundException("Product Varient Time not found")
            }


        } catch (error) {
            throw error
        }
    }

    async getProductCountById(product_count_id: number) {
        try {
            const productCount = await this.enServiceTimeBudgetRepository.getOne({ id: product_count_id }, null, ["product", "squarefoot"]);
            if (productCount) {
                return productCount;
            } else {
                throw new NotFoundException("Product Count not found")
            }
        } catch (error) {
            console.log('error :' + error)
            throw error
        }

}
}
