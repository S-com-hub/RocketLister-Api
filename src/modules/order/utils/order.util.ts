import { BadRequestException, Inject } from "@nestjs/common";
import moment from 'moment';
import { PackagesRepository } from "src/modules/package/repositories/package.repository";
import { PackageService } from "src/modules/package/services/package.service";
import { PricingZipCodesRepository } from "src/modules/product/repositories/pricing-zip-code.repository";
import { ProductVariantPricesRepository } from "src/modules/product/repositories/product-variant-price.repository";
import { ProductsRepository } from "src/modules/product/repositories/product.repository";
import { ZipCodeService } from "src/modules/product/services/zipcode.service";
import { CreateOrderDTO } from "../dto/createOrder.dto";
import { DiscountService } from "src/modules/discount/services/discount.service";
import { DiscountCode } from "src/modules/discount/entities/discount-code.entity";
import { SquareFootsRepository } from "src/modules/product/repositories/squarefoot.repository";
import { TotalCalUtils } from "./total-cal.util";
import { GroupInstructionsRepository } from "../repositories/group-instruction.repository";
import { InventoryType, PostType } from "../enums/inventory-type.enum";
import { InventoryItemsRepository } from "src/modules/inventory-item/repositories/inventory-item.repository";
import { InventoryItemLocationsRepository } from "../../inventory-item/repositories/inventory-item-location.repository";
import { PostsRepository } from "src/modules/installation/repositories/post/post.repository";
import { PostTypesRepository } from "../../installation/repositories/post/post-type.repository";
import {
    AppointmentServiceNote, ExcludedPrepTimeProducts,
    RemovalProducts,
    WorkFlowProducts,
    WorkFlowStepProducts,
} from "../constant/order.const";
import { FlyerboxsRepository } from "src/modules/installation/repositories/flyerbox-repository";
import { FlyertubesRepository } from "src/modules/installation/repositories/flyertube-repository";
import { WindchainsRepository } from "src/modules/installation/repositories/windchain-repository";
import {
    ListingHasInventoryItemsRepository
} from "src/modules/listing/repositories/listing-has-inventory-items.repository";
import { Listing } from "src/modules/listing/entities/listing.entity";
import { SignsRepository } from "../../installation/repositories/sign/sign.repository";
import { SignTypesRepository } from "src/modules/installation/repositories/sign/sign-type.repository";
import { RidersRepository } from "../../installation/repositories/rider/rider.repository";
import { RiderTypesRepository } from "src/modules/installation/repositories/rider/rider-type.repository";
import { LockboxesRepository } from "src/modules/installation/repositories/lockbox/lockbox.repository";
import { Customer } from "src/modules/user/entities/customer.entity";
import { ListingWorkflowStepsRepository } from "src/modules/listing/repositories/listing-workflow-step.repository";
import { ListingWorkflowsRepository } from "src/modules/listing/repositories/listing-workflow.repository";
import { WorkflowStepsRepository } from "src/modules/listing/repositories/workflow-step.repository";
import { WorkflowsRepository } from "src/modules/listing/repositories/workflow.repository";
import { ListingWorkflow } from "src/modules/listing/entities/listing-workflow.entity";
import { ListingWorkflowStep } from "src/modules/listing/entities/listing-workflow-step.entity";
import { ListingNeedServicesRepository } from "src/modules/listing/repositories/listing-needs-service.repository";
import { ListingNeedService } from "src/modules/listing/entities/listing_needs_service.entity";
import { AppointmentsRepository } from "../repositories/appointment.repository";
import { AppointmentServicesRepository } from "../repositories/appointment-service.repository";
import { AppointmentInventoryItemsRepository } from "../repositories/appointment-inventory-item.repository";
import { Appointment } from "../entities/appointment.entity";
import { AppointmentService } from "../entities/appointment-service.entity";
import { productCodes, ProductCodes } from "../enums/products-code.enum";
import { ContactCustomerEmailsRepository } from "src/modules/contact/repositories/en-customer-email.repository";
import { EmailService } from "src/modules/email/services/email.service";
import { GroupInstructionTypes } from "../enums/group-instruction-type.enum";
import { MarketsRepository } from "../../product/repositories/market.repository";
import { Product } from "../../product/entities/product.entity";
import { InventoryItemStagingRepository } from "../../inventory-item/repositories/inventory-item-staging.repository";
import { InventoryStagingStatuses } from "../../inventory-item/enums/inventory-staging-statuses.enum";
import {  In, QueryRunner, Repository } from "typeorm";
import { GroupInstruction } from "../entities/group-instruction.entity";
import { ListingHasInventoryItem } from "../../listing/entities/listing-has-inventory-items.entity";
import { InventoryItem } from "../../inventory-item/entities/inventory-item.entity";
import { Flyerbox } from "../../installation/entities/flyer-box.entity";
import { Flyertube } from "../../installation/entities/flyer-tube.entity";
import { Windchain } from "../../installation/entities/windchain.entity";
import { Post } from "../../installation/entities/post.entity";
import { InventoryItemLocation } from "../../inventory-item/entities/inventory-item-location.entity";
import { ListingsService } from "src/modules/listing/services/listing.service";
import { ProductVariantTimeRepository } from "../../product/repositories/product-variant-time.repository";
import { AppointmentSchedule } from "../entities/appointment-schedule-status.entity";
import { AppointmentServiceStatus } from "../entities/appointment-service-status.entity";
import { Status } from "src/modules/listing/enums/status.enum";
import {  InjectRepository } from "@nestjs/typeorm";
import { AppointmentScheduleRepository } from "../repositories/appointment-schedule-status.repository";
import { AppointmentScheduleStatuses } from "../enums/appointment-schedule-statuses";

export class OrderUtils {
    private readonly inventoryServicesArray: number[] = []
    constructor(
        @Inject(PricingZipCodesRepository.name)
        private readonly pricingZipCodeRepository: PricingZipCodesRepository,
        @Inject(ProductsRepository.name)
        private readonly productsRepository: ProductsRepository,
        @Inject(SquareFootsRepository.name)
        private readonly squareFootsRepository: SquareFootsRepository,
        @Inject(ProductVariantPricesRepository)
        private readonly productVariantPricesRepository: ProductVariantPricesRepository,
        @Inject(PackagesRepository.name)
        private readonly packagesRepository: PackagesRepository,
        private readonly discountService: DiscountService,
        private packageService: PackageService,
        private zipCodeService: ZipCodeService,
        @Inject(TotalCalUtils.name)
        private totalCalUtils: TotalCalUtils,
        @Inject(GroupInstructionsRepository.name)
        private readonly groupInstructionsRepository: GroupInstructionsRepository,
        @Inject(InventoryItemsRepository.name)
        private readonly inventoryItemsRepository: InventoryItemsRepository,
        @Inject(PostsRepository.name)
        private readonly postsRepository: PostsRepository,
        @Inject(LockboxesRepository.name)
        private readonly lockboxesRepository: LockboxesRepository,
        @Inject(RiderTypesRepository.name)
        private readonly riderTypesRepository: RiderTypesRepository,
        @Inject(FlyerboxsRepository.name)
        private readonly flyerboxsRepository: FlyerboxsRepository,
        @Inject(FlyertubesRepository.name)
        private readonly flyertubesRepository: FlyertubesRepository,
        @Inject(WindchainsRepository.name)
        private readonly windchainsRepository: WindchainsRepository,
        @Inject(SignTypesRepository.name)
        private readonly signTypesRepository: SignTypesRepository,
        @Inject(ListingHasInventoryItemsRepository)
        private readonly listingHasInventoryItemsRepository: ListingHasInventoryItemsRepository,
        @Inject(ListingWorkflowStepsRepository)
        private readonly listingWorkflowStepsRepository: ListingWorkflowStepsRepository,
        @Inject(ListingWorkflowsRepository)
        private readonly listingWorkflowsRepository: ListingWorkflowsRepository,
        @Inject(WorkflowStepsRepository)
        private readonly workflowStepsRepository: WorkflowStepsRepository,
        @Inject(WorkflowsRepository)
        private readonly workflowsRepository: WorkflowsRepository,
        @Inject(ListingNeedServicesRepository.name)
        private readonly listingNeedServicesRepository: ListingNeedServicesRepository,
        @Inject(AppointmentsRepository.name)
        private readonly appointmentsRepository: AppointmentsRepository,
        @Inject(AppointmentServicesRepository.name)
        private readonly appointmentServicesRepository: AppointmentServicesRepository,
        @Inject(AppointmentInventoryItemsRepository.name)
        private readonly appointmentInventoryItemsRepository: AppointmentInventoryItemsRepository,
        @Inject(ContactCustomerEmailsRepository.name)
        private readonly contactCustomerEmailsRepository: ContactCustomerEmailsRepository,
        private readonly emailService: EmailService,
        @Inject(SignsRepository.name)
        private readonly signRepo: SignsRepository,
        @Inject(RidersRepository.name)
        private readonly riderRepo: RidersRepository,
        @Inject(PostTypesRepository.name)
        private readonly postTypeRepo: PostTypesRepository,
        @Inject(InventoryItemLocationsRepository.name)
        private readonly itemLocationRepo: InventoryItemLocationsRepository,
        @Inject(MarketsRepository.name)
        private readonly marketRepo: MarketsRepository,
        @Inject(InventoryItemStagingRepository)
        private readonly itemStagingRepo: InventoryItemStagingRepository,
        private readonly listingsService: ListingsService,
        @Inject(ProductVariantTimeRepository)
        private readonly productVariantTimeRepo: ProductVariantTimeRepository,
        @InjectRepository(AppointmentServiceStatus)
        private readonly appointmentServiceStatusesRepository: Repository<AppointmentServiceStatus>,
        @Inject(AppointmentScheduleRepository)
        private readonly appointmentScheduleStatusRepo: AppointmentScheduleRepository,

    ) {
    }

    public async calculateOrderTotal(
        createOrderDTO: CreateOrderDTO,
        userId: number
    ): Promise<any> {
        const {
            discount_code,
            package_id,
            zip_code,
            square_foot,
            additional_order_items,
            package_order_items
        } = createOrderDTO;

        let validateDiscount: DiscountCode = null;
        let orderTotal = 0;
        let serviceTimeTotal = 0;
        let orderDiscountTotal = 0;
        let modifiedOrderDetails = {
            packageId: null,
            packageName: null,
            packageTotal: 0,
            productList: [],
        };

        const zipcodeMarket = await this.zipCodeService.getZipCodePrice(
            zip_code,
            userId
        );

        const selectedSF = await this.squareFootsRepository.getSquarefoot(
            square_foot
        );

        if (discount_code) {

            validateDiscount = await this.discountService.validateDiscountCode(
                discount_code,
                zip_code,
                userId,
            );
        }
        if (package_id) {
            const packageSelected = await this.packagesRepository.getOne(
                { id: package_id },
                null
            );

            if (packageSelected) {
                modifiedOrderDetails.packageId = package_id;
                modifiedOrderDetails.packageName = packageSelected.name;

                const packageVariants =
                    await this.packageService.getPackageVarientByPackageId(
                        package_id,
                        zipcodeMarket.markets.id,
                        validateDiscount?.id,
                        selectedSF?.id,
                        null,
                        { page: 1, limit: 100 }
                    );

                if (packageVariants.list && packageVariants.list.length > 0) {
                    const { packageTotal, packageProductList, serviceTimePackageTotal, discountPackageTotal } =
                        this.totalCalUtils.calculatePackageTotal(
                            packageVariants.list,
                            validateDiscount,
                            package_order_items,
                        );
                    orderDiscountTotal += discountPackageTotal;
                    modifiedOrderDetails.packageTotal = packageTotal;
                    orderTotal += packageTotal;
                    serviceTimeTotal += serviceTimePackageTotal;
                    modifiedOrderDetails.productList = packageProductList;
                }

            } else {
                throw new BadRequestException("Package not found");
            }
        }

        if (additional_order_items && additional_order_items.length > 0) {
            await Promise.all(additional_order_items.map(async (additionalProduct) => {
                let productPrice = 0;
                let productDiscountTotal = 0;
                const productVariant =
                    await this.productVariantPricesRepository.getProductVarient(
                        zipcodeMarket?.markets.id,
                        validateDiscount?.id,
                        additionalProduct?.product_id,
                        selectedSF.id
                    );

                if (productVariant) {
                    let packageProduct = {
                        productId: additionalProduct?.product_id,
                        packageId: null,
                        price: 0,
                        code: productVariant?.product?.code,
                        name: productVariant?.product?.name,
                        service_time: productVariant?.product_variant_time?.service_time || 0,
                        distance_charge: productVariant?.product?.distance_charge,
                        meta: additionalProduct?.meta
                    };

                    let productInitialPrice = productVariant?.price;
                    serviceTimeTotal += productVariant?.product_variant_time?.service_time || 0;
                    const discountProduct = productVariant?.product_variant_discount;

                    if (
                        validateDiscount &&
                        discountProduct &&
                        discountProduct.length > 0
                    ) {
                        const discountCodeExists = discountProduct.find(
                            (discountProduct) =>
                                discountProduct?.discount_id == validateDiscount?.id
                        );

                        if (discountCodeExists) {
                            productDiscountTotal = (productInitialPrice - discountCodeExists?.price);
                            productPrice = discountCodeExists?.price;
                        } else {
                            productPrice = productVariant?.price;
                        }
                    } else {
                        productPrice = productVariant?.price;
                    }

                    orderDiscountTotal += productDiscountTotal;
                    packageProduct.price = productPrice;
                    orderTotal += productPrice;
                    modifiedOrderDetails.productList.push(packageProduct);

                } else {
                    throw new BadRequestException("Product Variant not found");
                }
            }));
        }

        let { productList } = modifiedOrderDetails;
        const { post, sign, rider, lockbox } = createOrderDTO;

        if (productList && productList.length > 0) {
            //check post price validation
            orderTotal = this.totalCalUtils.calculatePostTotal(post, orderTotal, productList);

            //check flyer/winchain price validation
            orderTotal = this.totalCalUtils.calculateFlyerWinchainTotal(orderTotal, productList);

            //check premium_hd_walkthrough_video
            orderTotal = this.totalCalUtils.calculatePremiumHdWalkthroughVideoTotal(orderTotal, productList);

            //check unlimited_photos
            orderTotal = this.totalCalUtils.calculateUnlimitedPhotosTotal(orderTotal, productList);

            //2d floor plan price
            orderTotal = this.totalCalUtils.calculate2DFloorPlanTotal(orderTotal, productList);

            const signItem = sign?.items;

            let inventoryItems = [];

            let signProduct = null;
            productList.map((product, index) => {
                if (ProductCodes.InstallSignOnly == product.code) {
                    signProduct = {
                        product,
                        index,
                    };
                }

            });

            if (signProduct && signItem && signItem.length > 0) {
                let { product, index } = signProduct;
                product.selectedInventory = signItem;
                productList[index] = product;
            } else if (signItem && signItem.length > 0) {
                signProduct = {
                    code: ProductCodes.Sign,
                    selectedInventory: signItem,
                    packageId: null
                };
                productList.push(signProduct);
            }

            const riderItem = rider?.items;
            let riderProduct = null;
            productList.map((product, index) => {
                if (ProductCodes.InstallRiderOnly == product.code) {
                    riderProduct = {
                        product,
                        index,
                    };
                }

            });

            if (riderProduct && riderItem && riderItem.length > 0) {
                let { product, index } = riderProduct;
                product.selectedInventory = riderItem;
                productList[index] = product;
            } else if (riderItem && riderItem.length > 0) {
                riderProduct = {
                    code: ProductCodes.Rider,
                    selectedInventory: riderItem,
                    packageId: null
                };
                productList.push(signProduct);
            }

            let lockboxProduct = null;
            productList.find((product, index) => {
                if (ProductCodes.InstallLockboxOnly == product.code) {
                    lockboxProduct = {
                        product,
                        index,
                    };
                }
                ;
            });

            const lockboxItem = lockbox?.items;
            if (lockboxProduct && lockbox && lockboxItem.length > 0) {
                let { product, index } = lockboxProduct;
                product.selectedInventory = lockboxItem;
                productList[index] = product;
            } else if (lockbox && lockboxItem?.length > 0) {
                lockboxProduct = {
                    code: ProductCodes.Lockbox,
                    selectedInventory: lockboxItem,
                    packageId: null
                };
                productList.push(lockboxProduct);
            }

            const distanceChargeProduct = productList.find((product, index) => {
                return product?.distance_charge > 0 && product;
            });

            if (distanceChargeProduct) {
                orderTotal += zipcodeMarket.price_modifier;
            }

        }

        return { orderTotal, modifiedOrderDetails, serviceTimeTotal, orderDiscountTotal, validateDiscount };
    }

    public async insertInstruction(
        listingId: number,
        note: string,
        type: number,
        customerId: number = null
    ) {
        const instruction = await this.groupInstructionsRepository.create({
            listing_id: listingId,
            type: type,
            created_ts: Math.floor(Date.now() / 1000),
            created_by: 47913,
            note: note,
            customer_id: customerId,
            sticky: 0,
        });
    }

    public async insertTransactionalInstruction(
        queryRunner: QueryRunner,
        listingId: number,
        note: string,
        type: number,
        customerId: number = null
    ) {
        const instruction = await queryRunner.manager.save(GroupInstruction, {
            listing_id: listingId,
            type: type,
            created_ts: Math.floor(Date.now() / 1000),
            created_by: 47913,
            note: note,
            customer_id: customerId,
            sticky: 0,
        });
    }

    public getFileNameFromURL(url: string) {
        let filename = "";
        try {
            return (filename = new URL(url).pathname.split("/").pop());
        } catch (e) {
            console.error(e);
        }
    }

    public getPostTypeCode(code) {
        let post_type_id = 1;
        if (code == PostType.HFrameLuxury) {
            post_type_id = 16;
        } else if (code == PostType.OverTheWall) {
            post_type_id = 17;
        } else if (code == PostType.StandardPost) {
            post_type_id = 15;
        }

        return post_type_id;
    }

    public async insertInventoryServices(
        product,
        listing: Listing,
        customer: Customer,
        queryRunner: QueryRunner
    ) {
        if (
            product.code == PostType.HFrameLuxury ||
            product.code == PostType.OverTheWall ||
            product.code == PostType.StandardPost
        ) {
            const post_type_id = this.getPostTypeCode(product.code);
            const postInventory = await this.postsRepository.getStockInventoryOnPost(
                post_type_id,
                product.color
            );
            if (product.qty) {
                const existingInventoryCount = postInventory.length;
                for (let index = 0; index < product.qty; index++) {
                    const inventoryItem =
                        index < existingInventoryCount ? postInventory[index] : null;
                    await this.addValuesToInventoryItem(
                        inventoryItem,
                        listing,
                        InventoryType.Post,
                        queryRunner,
                        {
                            post_type_id,
                            color: product.color,
                        }
                    );
                }

                await queryRunner.manager.save(GroupInstruction, {
                    listing_id: listing.id,
                    type: GroupInstructionTypes.INVENTORY,
                    created_ts: Math.floor(Date.now() / 1000),
                    created_by: 47913,
                    note: "Post- " + product.code + " Post count: " + product.qty + " :" + product.color,
                    customer_id: null,
                    sticky: 0,
                });
            }
        }

        if (product.code == ProductCodes.Sign || product.code == ProductCodes.InstallSignOnly) {
            if (product.selectedInventory) {
                for (let index = 0; index < product.selectedInventory; index++) {
                    const signSelected = product.selectedInventory[index];
                    const signTypesInventory =
                        await this.signTypesRepository.getStockInventoryOnSign(
                            signSelected.sign_id
                        );

                    for (let a = 0; a < signSelected.qty; a++) {
                        await this.addValuesToInventoryItem(
                            signTypesInventory[a],
                            listing,
                            ProductCodes.Sign,
                            queryRunner
                        );
                    }

                    await queryRunner.manager.save(GroupInstruction, {
                        listing_id: listing.id,
                        type: GroupInstructionTypes.INVENTORY,
                        created_ts: Math.floor(Date.now() / 1000),
                        created_by: 47913,
                        note: "Sign- " + signTypesInventory.description + " Sign qty: " + signSelected.qty,
                        customer_id: null,
                        sticky: 0,
                    });
                }
            }
        }

        if (product.code == ProductCodes.Rider || product.code == ProductCodes.InstallRiderOnly) {
            if (product.selectedInventory) {
                for (let index = 0; index < product.selectedInventory; index++) {
                    const riderSelected = product.selectedInventory[index];
                    const riderTypesInventory =
                        await this.riderTypesRepository.getStockInventoryOnRider(
                            riderSelected.rider_id
                        );
                    for (let a = 0; a < riderSelected.qty; a++) {
                        await this.addValuesToInventoryItem(
                            riderTypesInventory[a],
                            listing,
                            ProductCodes.Rider,
                            queryRunner
                        );
                    }

                    await queryRunner.manager.save(GroupInstruction, {
                        listing_id: listing.id,
                        type: GroupInstructionTypes.INVENTORY,
                        created_ts: Math.floor(Date.now() / 1000),
                        created_by: 47913,
                        note: "Rider- " + riderTypesInventory.description + " Rider qty: " + riderSelected.qty,
                        customer_id: null,
                        sticky: 0,
                    });
                }
            }
        }

        if (product.code == ProductCodes.FlyerBox_FlyerTube) {
            const flyerFoxInventory = await this.flyerboxsRepository.getStockInventoryOnFlyerbox();
            await this.addValuesToInventoryItem(
                flyerFoxInventory?.[0],
                listing,
                ProductCodes.FlyerBox,
                queryRunner
            );
            await queryRunner.manager.save(GroupInstruction, {
                listing_id: listing.id,
                type: GroupInstructionTypes.INVENTORY,
                created_ts: Math.floor(Date.now() / 1000),
                created_by: 47913,
                note: "Installation: Flyer Box",
                customer_id: null,
                sticky: 0,
            });
        }

        if (product.code == ProductCodes.WindChain) {
            const windchainFoxInventory = await this.windchainsRepository.getStockInventoryOnWindchain();
            await this.addValuesToInventoryItem(
                windchainFoxInventory?.[0],
                listing,
                ProductCodes.WindChain,
                queryRunner
            );
            await queryRunner.manager.save(GroupInstruction, {
                listing_id: listing.id,
                type: GroupInstructionTypes.INVENTORY,
                created_ts: Math.floor(Date.now() / 1000),
                created_by: 47913,
                note: "Installation: Wind Chain",
                customer_id: null,
                sticky: 0,
            });
        }
    }

    public async addValuesToInventoryItem(
        inventoryData: any,
        listing: Listing,
        type: string,
        queryRunner: QueryRunner,
        product?: any,
    ) {
        let inventoryItemId = inventoryData?.inventory_item_id;

        if (!inventoryData) {
            const inventoryItem = await queryRunner.manager.save(InventoryItem, {
                type,
                is_deleted: 0,
                is_disabled: 0,
            });
            inventoryItemId = inventoryItem.id;

            if (type == ProductCodes.FlyerBox) {
                await queryRunner.manager.save(Flyerbox, {
                    inventory_item_id: inventoryItem.id,
                });
            } else if (type == ProductCodes.FlyerTube) {
                await queryRunner.manager.save(Flyertube, {
                    inventory_item_id: inventoryItem.id,
                });
            } else if (type == ProductCodes.WindChain) {
                await queryRunner.manager.save(Windchain, {
                    inventory_item_id: inventoryItem.id,
                });
            } else if (type == InventoryType.Post) {
                await queryRunner.manager.save(Post, {
                    inventory_item_id: inventoryItem.id,
                    post_type_id: product.post_type_id,
                    color: product.color ? product.color : "white",
                });
            }
        }

        await queryRunner.manager.save(ListingHasInventoryItem, {
            inventory_item_id: inventoryItemId,
            listing_id: listing.id,
            start_ts: Math.floor(Date.now() / 1000),
        });
    }

    public async insertWorkFlowSteps(
        product: any,
        listing: any,
        queryRunner: QueryRunner
    ) {
        if (WorkFlowProducts[product.code]) {
            const workflow = await this.workflowsRepository.getOne({ code: WorkFlowProducts[product.code] });
            const workflowStep = await this.workflowStepsRepository.getOne({ code: WorkFlowStepProducts[product.code] });

            if (workflow && workflowStep) {
                let listingWorkFlow = new ListingWorkflow();
                listingWorkFlow.listing_id = listing.id;
                listingWorkFlow.workflow_id = workflow.id;
                listingWorkFlow.created_ts = Math.floor(Date.now() / 1000);
                listingWorkFlow.created_by_admin_id = null;

                const listingWorkFlowCreated = await queryRunner.manager.save(ListingWorkflow, listingWorkFlow);

                let listingWorkflowStep = new ListingWorkflowStep();
                listingWorkflowStep.workflow_step_id = workflowStep.id;
                listingWorkflowStep.workflow_step_note = null;
                listingWorkflowStep.listing_workflow_id = listingWorkFlowCreated.id;
                listingWorkflowStep.data = JSON.stringify([]);
                listingWorkflowStep.previous_listing_workflow_step_id = null;
                listingWorkflowStep.created_ts = Math.floor(Date.now() / 1000);
                listingWorkflowStep.created_by_admin_id = null;

                const listingWorkflowStepCreated = await queryRunner.manager.save(ListingWorkflowStep, listingWorkflowStep);
            }
        }
    }

    public async addListingWorkflowStep(workflowStepCode: string, listingId: number, queryRunner: QueryRunner) {
        const workflowStep = await this.workflowStepsRepository.getOne({ code: workflowStepCode }, null, ['workflow']);
        if (!workflowStep) {
            console.error('Workflow step not found: ' + workflowStepCode);
        } else {
            const workflow = workflowStep.workflow;

            const createdListingWorkflow = await queryRunner.manager.save(ListingWorkflow, {
                workflow_id: workflow.id,
                listing_id: listingId,
                created_ts: Math.floor(Date.now() / 1000),
                created_by_admin_id: null
            });

            const createdListingWorkflowStep = await queryRunner.manager.save(ListingWorkflowStep, {
                workflow_step_id: workflowStep.id,
                workflow_step_note: null,
                listing_workflow_id: createdListingWorkflow.id,
                data: JSON.stringify([]),
                previous_listing_workflow_step_id: null,
                created_ts: Math.floor(Date.now() / 1000),
                created_by_admin_id: null,
            })
        }
    }

    public async insertListingNeedService(
        product: any,
        listing: any,
        queryRunner: QueryRunner,
    ) {
        if (product.distance_charge) {
            //id 6 is for installation anf 8 is for mls so for these product we are not adding listing need service
            if (![6, 8].includes(product?.addon_type_id) || product?.addon_type_id === undefined) {
                let listingNeedService = new ListingNeedService();
                listingNeedService.added_ts = Math.floor(Date.now() / 1000);
                listingNeedService.listing_id = listing.id;
                listingNeedService.service_type = null;
                listingNeedService.product_id = product.id;

                await queryRunner.manager.save(ListingNeedService, listingNeedService);
            }
        }
    }

    public async getInvenotryIds(): Promise<number[]> {
        return this.inventoryServicesArray;
    }

    public async insertAppointmentData(
        listing: Listing,
        inventoryInstructions: { invType: string, description: string }[],
        roomName: string[],
        rider,
        rental_riders,
        sqft: number,
        market_id: number,
        key_transfer_service_note: string,
        queryRunner: QueryRunner
    ) {
        let addPrepTime: boolean = false;
        let hasPhotoService: boolean = false;
        let isTwilight: boolean = false;
        let appointmentServiceArray = [];
        let needsScheduledData:AppointmentSchedule[];

        const productList = await this.getProductList([productCodes.installation, productCodes.twilight, productCodes.staging,RemovalProducts?.key_transfer]);
        const installationProduct: { productId: number; isDistanceCharge: number } =
            await this.listingsService.getProductIds(productList[0], productCodes.installation) as { productId: number; isDistanceCharge: number };
        const twilightId = await this.listingsService.getProductIds(productList[0], productCodes.twilight)
        const stagingId = await this.listingsService.getProductIds(productList[0], productCodes.staging)
        const keyTransferId = await this.listingsService.getProductIds(productList[0], RemovalProducts?.key_transfer)
        const listingNeedServices = await queryRunner.manager.find(ListingNeedService, { where: { listing_id: listing.id }, relations: ['product'] });
        if (listingNeedServices.length > 0) {
            listingNeedServices.map((item) => {
                //determine if a photo service is included
                if ([ProductCodes.UnlimitedPhotos, ProductCodes.LuxuryPhotos].includes(item.product.code as ProductCodes)) {
                    hasPhotoService = true;
                }
                if (item.product_id === twilightId) isTwilight = true;
                if (item?.product?.distance_charge === 1 && !ExcludedPrepTimeProducts.includes(item?.product?.code as ProductCodes)) {
                    addPrepTime = true;
                }
                appointmentServiceArray.push({
                    serviceType: null,
                    product_id: item.product_id,
                    inventoryId: null,
                    listingNeedServiceId: item.id,
                    instruction: '',
                    isDistanceCharged: item?.product?.distance_charge === 1
                });
            });
        }
        const listingInventoryItems = await queryRunner.manager.find(ListingHasInventoryItem, {
            where: { listing_id: listing.id },
            relations: ['inventoryItem', 'inventoryItem.rider', 'inventoryItem.rider.rider_type']
        });

        if (listingInventoryItems.length > 0) {
            for (const item of listingInventoryItems) {
                let invItem = await queryRunner.manager.findOne(InventoryItem, { where: { id: item.inventory_item_id } });
                let inventoryProduct = await this.productsRepository.getProductForInventory('installation', invItem);

                if (item.inventoryItem.type === 'rider') {
                    let instruction = 'above-sign';
                    const matchedRider = rider?.items?.find(r =>
                        item.inventoryItem.rider &&
                        item.inventoryItem.rider.rider_type &&
                        item.inventoryItem.rider.rider_type.id === r.rider_id
                    );

                    if (matchedRider) {
                        instruction = matchedRider.preference;
                    } else {
                        const matchedRentalRider = rental_riders?.items?.find(r =>
                            item.inventoryItem.rider &&
                            item.inventoryItem.rider.rider_type &&
                            item.inventoryItem.rider.rider_type.id === r.rider_id
                        );

                        if (matchedRentalRider) {
                            instruction = matchedRentalRider.preference;
                        }
                    }

                    appointmentServiceArray.push({
                        serviceType: "installation",
                        inventoryId: item.inventory_item_id,
                        product_id: inventoryProduct?.id,
                        instruction,
                        isDistanceCharged: inventoryProduct?.distance_charge
                    });
                    this.inventoryServicesArray.push(inventoryProduct?.id);
                } else {
                    appointmentServiceArray.push({
                        serviceType: "installation",
                        inventoryId: item.inventory_item_id,
                        product_id: inventoryProduct?.id,
                        instruction: '',
                        isDistanceCharged: inventoryProduct?.distance_charge
                    });
                    this.inventoryServicesArray.push(inventoryProduct?.id);
                }
            }
        }
        if (appointmentServiceArray.length > 0) {
            let prepTimeProduct = await this.productsRepository.getOne({ code: 'prep_time' });
            let amenityPhotosProduct = await this.productsRepository.getOne({ code: 'amenity_photos' });
            if (!prepTimeProduct) console.error('No prep time product found.');
            if (!amenityPhotosProduct) console.error('No amenity photos product found.')

            if (prepTimeProduct && addPrepTime) {
                appointmentServiceArray.push({
                    serviceType: null,
                    product_id: prepTimeProduct.id,
                    isDistanceCharged: prepTimeProduct.distance_charge
                })
            }

            if (amenityPhotosProduct && listing.property_type === 'condo' && hasPhotoService) {
                appointmentServiceArray.push({
                    serviceType: null,
                    product_id: amenityPhotosProduct.id,
                    isDistanceCharged: amenityPhotosProduct.distance_charge
                })
            }

            const currentTs = Math.floor(Date.now() / 1000);
            const productIds: number[] = appointmentServiceArray.filter((item) => item?.isDistanceCharged).map((item) => item.product_id);

            let appointment = new Appointment();
            appointment.listing_id = listing.id;
            appointment.created_by_admin_id = 47727;
            appointment.created_ts = currentTs;
            appointment.scheduled_date = listing.access_date;
            appointment.scheduled_time = null;
            appointment.schedule_order = 0;
            appointment.is_twilight = isTwilight ? 1 : 0;
            appointment.mbd_person = 0;
            appointment.mbd_day = 0;
            appointment.mbd_time = 0;
            appointment.mbd_forwarded = 0;
            appointment.is_lunch = 0;
            appointment.is_time_off = 0;
            appointment.is_meeting = 0;

            const appointmentCreated = await queryRunner.manager.save(Appointment, appointment);
            const appointmentScheduleCreated= await queryRunner.manager.save(AppointmentSchedule, {
                appointment_id: appointmentCreated.id,
                created_by_admin_id: 47727,
                created_ts: currentTs,
                status: Status.NEEDS_SCHEDULED,
                note: ''
            });

            needsScheduledData = await queryRunner.manager.find(AppointmentSchedule, { where: { id: appointmentScheduleCreated?.id },
                relations: [
                  'appointment','appointment.listing','appointment.listing.customer',
                    'appointment.listing.serviceRegion', 'appointment.listing.package'
                ]
            });
            for (const appointmentService of appointmentServiceArray) {
                let appointmentServiceCreated = new AppointmentService();
                appointmentServiceCreated.appointment_id = appointmentCreated.id;
                appointmentServiceCreated.added_ts = currentTs;
                appointmentServiceCreated.added_by_admin_id = 47727;
                appointmentServiceCreated.service_type = appointmentService.serviceType;
                appointmentServiceCreated.instructions = AppointmentServiceNote[appointmentService.serviceType] ?? appointmentService.instruction;

                if (appointmentService?.serviceType?.startsWith("room")) {
                    appointmentServiceCreated.instructions = roomName?.join(',');
                }
                // save room name as service note for virtual staging using product id
                if (appointmentService?.product_id == stagingId) {
                    appointmentServiceCreated.instructions = roomName?.join(',');
                }
                if(
                  keyTransferId == appointmentService.product_id &&
                  key_transfer_service_note?.trim()
                ){
                   appointmentServiceCreated.instructions= key_transfer_service_note.trim()
                }
                appointmentServiceCreated.product_id = appointmentService.product_id;
                //service time creation
                let calculatedServiceTime = await this.productVariantTimeRepo.getServiceTimeForProduct(appointmentService.product_id, sqft);

                appointmentServiceCreated.service_time = calculatedServiceTime;
                appointmentServiceCreated.original_service_time = calculatedServiceTime;

                if (appointmentService.serviceType === "installation") {
                    appointmentServiceCreated.inventory_item_id = appointmentService.inventoryId;
                    appointmentServiceCreated.service_type = null;

                    await this.itemStagingRepo.updateStagingTransactional(
                        appointmentService.inventoryId,
                        InventoryStagingStatuses.WAREHOUSE,
                        queryRunner
                    );
                }

                appointmentServiceCreated = await queryRunner.manager.save(AppointmentService, appointmentServiceCreated);

                let appointmentServiceStatus = new AppointmentServiceStatus();
                appointmentServiceStatus.appointment_service_id = appointmentServiceCreated.id;
                appointmentServiceStatus.status = Status.ACTIVE;
                appointmentServiceStatus.added_datetime = new Date();
                appointmentServiceStatus.added_by_admin_id = 47727;
                appointmentServiceStatus.is_problem = 0;

                await queryRunner.manager.save(AppointmentServiceStatus, appointmentServiceStatus);

                if (appointmentService.listingNeedServiceId) {
                    await queryRunner.manager.update(
                        ListingNeedService,
                        { id: appointmentService.listingNeedServiceId },
                        {
                            fulfilled_by_service_id: appointmentServiceCreated.id,
                            fulfilled_ts: currentTs,
                        }
                    );
                }
            }
        }
        return needsScheduledData;
    }
    public async getAppointmentServiceTime(queryRunner: QueryRunner, listing_id: number) {
        const appt = await queryRunner.manager.find(Appointment, { where: { listing_id: listing_id }, relations: ['appointment_services'] });
        if (!appt || appt.length === 0) {
            return 0;
        }
        const totalServiceTime = appt[0].appointment_services.reduce((sum, service) => {
            const time = service.service_time || 0;
            return sum + time;
        }, 0);

        return totalServiceTime;
    }


    public async sendMailsToContacts(
        customer: any,
        emailData: any,
        prevSentEmail: string,
    ) {
        if (emailData) {
            const emailResponse = await this.contactCustomerEmailsRepository.getEmailsRelevantCustomerAndIntent(customer.id, ["all", 'billing']);
            emailData.excludePricing = false;
            if (emailResponse && emailResponse.length > 0) {
                await Promise.all(emailResponse.map(async (emails) => {
                    if (emails?.contactEmail?.email !== prevSentEmail) {
                        //console.log(emails?.contactEmail?.email);
                        await this.emailService.sendOrderSummary(
                            emails?.contactEmail?.email,
                            emailData,
                        );
                    }
                }));
            }
        }
    }
    public async createAppointmentForListing(listing: Listing, access_date: any, isAnytime: boolean = false, scheduleStatus: AppointmentScheduleStatuses, queryRunner: QueryRunner | null = null) {
        let appointment = new Appointment();

        appointment.listing_id = listing.id;
        appointment.created_by_admin_id = 47727;
        appointment.created_ts = Math.floor(Date.now() / 1000);
        appointment.scheduled_date = access_date;
        appointment.scheduled_time = isAnytime ? null : (listing.access_time != 'anytime') ? listing.access_time : null;
        appointment.schedule_order = 0;
        appointment.is_twilight = 0;
        appointment.mbd_person = 0;
        appointment.mbd_day = 0;
        appointment.mbd_time = 0;
        appointment.mbd_forwarded = 0;
        appointment.is_lunch = 0;
        appointment.is_time_off = 0;
        appointment.is_meeting = 0;

        let appointmentCreated: Appointment;
        if (queryRunner) {
            appointmentCreated = await queryRunner.manager.save(Appointment, appointment);
        } else {
            appointmentCreated = await this.appointmentsRepository.create(appointment);
        }

        let scheduleData = await this.appointmentScheduleStatusRepo.createScheduleStatus(
          appointmentCreated, queryRunner, '', scheduleStatus);
        scheduleData = await this.appointmentScheduleStatusRepo.getScheduleStatusFull(scheduleData, queryRunner)
        return { appointmentCreated, scheduleData }
    }

    public async createAppointmentServiceForListing(appointment_id: any, product_id: number | string, inventory_item_id: number = null, service_time: number = null, instructions: string = null, queryRunner: QueryRunner | null = null) {
        let appointmentService: AppointmentService = new AppointmentService();
        appointmentService.appointment_id = appointment_id;
        appointmentService.added_ts = Math.floor(Date.now() / 1000);
        appointmentService.added_by_admin_id = 47727;
        appointmentService.service_type = typeof product_id === 'string' ? product_id : null;
        appointmentService.product_id = typeof product_id === 'number' ? product_id : null;
        appointmentService.service_time = service_time ? service_time : 0;
        appointmentService.original_service_time = service_time ? service_time : null;
        appointmentService.instructions = instructions;
        if (inventory_item_id) {
            appointmentService.inventory_item_id = inventory_item_id;
        }

        let appointmentServiceStatus = new AppointmentServiceStatus();
        appointmentServiceStatus.status = Status.ACTIVE;
        appointmentServiceStatus.added_datetime = new Date();
        appointmentServiceStatus.added_by_admin_id = 47727;
        appointmentServiceStatus.is_problem = 0;

        if (queryRunner) {
            appointmentService = await queryRunner.manager.save(AppointmentService, appointmentService);
            appointmentServiceStatus.appointment_service_id = appointmentService.id;
            await queryRunner.manager.save(AppointmentServiceStatus, appointmentServiceStatus);
        } else {
            appointmentService = await this.appointmentServicesRepository.create(appointmentService);
            appointmentServiceStatus.appointment_service_id = appointmentService.id;
            await this.appointmentServiceStatusesRepository.save(appointmentServiceStatus);
        }
        return appointmentService;

    }

    public async createAppointmentServiceInventoryItemForListing(appointment_service_id, inventory_item_id) {
        return await this.appointmentInventoryItemsRepository.create({
            appointment_service_id: appointment_service_id,
            inventory_item_id: inventory_item_id
        });
    }

    public async handleAdditionalServiceLogic(productCode: string, listing: Listing, removedFromPackage: boolean, posts: { post_type: string; qty: number; color: string }[], queryRunner: QueryRunner) {
        let postOrdered = false;
        let needsMMWF = false;
        let mlsCredentialCheck = false;
        let enableFlyer = false;

        if (!removedFromPackage) {
            if (productCode == "new_mls_entry") {
                if (listing.mls_enter == "none") {
                    await this.insertTransactionalInstruction(
                        queryRunner,
                        listing.id,
                        "Customer said mls is not needed",
                        GroupInstructionTypes.MLS
                    );
                } else if (listing.mls_enter == "other") {
                    await this.insertTransactionalInstruction(
                        queryRunner,
                        listing.id,
                        "Customer selected Other for mls entry, please check the original listing instruction for more information",
                        GroupInstructionTypes.MLS
                    );
                } else {
                    await this.insertTransactionalInstruction(
                        queryRunner,
                        listing.id,
                        "Customer select enter MLS for MYSELF",
                        GroupInstructionTypes.MLS
                    );
                    mlsCredentialCheck = true;
                }
            }

            if (productCode == "new_co_lister") {
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    `Customer entered co-lister name: ${listing.mls_under_name} and co-lister id: ${listing.mls_under_id}`,
                    GroupInstructionTypes.MLS
                );
            }

            // if (productCode == "new_public_remarks") {
            //     await this.insertTransactionalInstruction(
            //         listing.id,
            //         `Public remarks description: ${pr_description}`,
            //         7,
            //         null
            //     );
            // }
            if (productCode == "new_express_hd_vertical_reel") {
                //add editor instruction
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Express WT ordered w/ Vertical Reel",
                    GroupInstructionTypes.EDITOR
                );
                //add needed service
                await this.insertListingNeedService({ code: 'vertical_express_wt' }, listing, queryRunner);
            }
            if (productCode == "new_express_hd_horizontal_video") {
                //add editor instruction
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Express WT ordered as Horizontal Video",
                    GroupInstructionTypes.EDITOR
                );
                //add needed service
                await this.insertListingNeedService({ code: 'horizontal_express_wt' }, listing, queryRunner);
            }
            if (productCode == "new_express_hd_vertical_horizontal") {
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Express WT ordered w/ Horizontal Video and Vertical Reel",
                    GroupInstructionTypes.EDITOR
                );

                await this.insertListingNeedService({ code: 'horizontal_express_wt' }, listing, queryRunner);
                await this.insertListingNeedService({ code: 'vertical_express_wt' }, listing, queryRunner);
            }

            if (productCode == "new_premium_walkthrough_vertical_reel") {
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Premium WT ordered w/ Vertical Reel",
                    GroupInstructionTypes.EDITOR
                );

                await this.insertListingNeedService({ code: 'vertical_premium_wt' }, listing, queryRunner);
            }
            if (productCode == "new_premium_walkthrough_horizontal_video") {
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Premium WT ordered as Horizontal Video",
                    GroupInstructionTypes.EDITOR
                );

                await this.insertListingNeedService({ code: 'horizontal_premium_wt' }, listing, queryRunner);
            }
            if (productCode == "new_premium_walkthrough_vertical_horizontal") {
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Premium WT ordered w/ Horizontal Video and Vertical Reel",
                    GroupInstructionTypes.EDITOR
                );

                await this.insertListingNeedService({ code: 'horizontal_premium_wt' }, listing, queryRunner);
                await this.insertListingNeedService({ code: 'vertical_premium_wt' }, listing, queryRunner);
            }

            if (productCode == 'new_add_mic/agent_narration' || productCode == 'new_agent_narration_premium') {
                await this.insertListingNeedService({ code: 'agent_narration' }, listing, queryRunner);
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Agent narration",
                    GroupInstructionTypes.EDITOR
                );
            }

            if (productCode == 'new_branded_photos_modern') {
                // await this.insertTransactionalInstruction(
                //     queryRunner,
                //     listing.id,
                //     "Branded Photos: Modern",
                //     GroupInstructionTypes.EDITOR
                // );
                needsMMWF = true;
            }

            if (productCode == 'new_branded_photos_standard') {
                // await this.insertTransactionalInstruction(
                //     queryRunner,
                //     listing.id,
                //     "Branded Photos: Standard",
                //     GroupInstructionTypes.EDITOR
                // );
                needsMMWF = true;
            }

            if (productCode == 'new_branded_flyer') {
                enableFlyer = true;
                needsMMWF = true;
            }

            if (productCode == 'new_branded_flyer_modern') {
                // await this.insertTransactionalInstruction(
                //     queryRunner,
                //     listing.id,
                //     "Branded Flyer: Modern",
                //     GroupInstructionTypes.MARKETING_MATERIALS
                // );
                needsMMWF = true;
            }

            if (productCode == 'new_branded_flyer_standard') {
                // await this.insertTransactionalInstruction(
                //     queryRunner,
                //     listing.id,
                //     "Branded Flyer: Standard",
                //     GroupInstructionTypes.MARKETING_MATERIALS
                // );
                needsMMWF = true;
            }

            if (['new_printed_flyers', 'new_virtual_tour', 'new_single_property_website'].includes(productCode)) {
                needsMMWF = true;
            }

            if (productCode == "flyer_box_rental") {
                await this.getAndAssignCompanyItem('flyer_box', listing, queryRunner);
            }

            if (productCode == "flyer_tube_rental") {
                await this.getAndAssignCompanyItem('flyer_tube', listing, queryRunner);
                await this.insertTransactionalInstruction(
                    queryRunner, listing.id, "Installation: Flyer Tube", GroupInstructionTypes.INVENTORY);
            }

            if (productCode == 'new_wind_chain') {
                await this.getAndAssignCompanyItem('windchain', listing, queryRunner);
            }

            if (productCode == 'new_standard_post') {
                await this.getAndAssignCompanyItem('post', listing, queryRunner, 'regular', posts, productCode);
                postOrdered = true;
            }

            if (productCode == 'new_h-frame/luxury') {
                await this.getAndAssignCompanyItem('post', listing, queryRunner, 'HFrame', posts, productCode);
                postOrdered = true;
            }

            if (productCode == 'new_over_the_wall') {
                await this.getAndAssignCompanyItem('post', listing, queryRunner, 'OTW', posts, productCode);
                postOrdered = true;
            }

            if (productCode == ProductCodes.AdvancedEditing) {
                await this.insertTransactionalInstruction(
                    queryRunner,
                    listing.id,
                    "Advanced Editing",
                    GroupInstructionTypes.EDITOR
                )
            }
        }

        return {
            post_ordered: postOrdered,
            marketing_wf_needed: needsMMWF,
            mls_credential_check: mlsCredentialCheck,
            enable_flyer: enableFlyer,
        }
    }

    public async assignLockboxes(listing: any, lockboxData: any, queryRunner: QueryRunner, market_id: number) {
        //based on selected type
        for (const lockboxType of lockboxData) {
            const count = lockboxType.count;
            const lbType = lockboxType.type;
            const customerId = lockboxType.customer_id;
            if (!customerId) {
                console.error("No customer id provided. Listing id: " + listing.id + ". Lockbox type: " + lbType + ". Lockbox count: " + count);
                await queryRunner.manager.save(GroupInstruction, {
                    listing_id: listing.id,
                    type: GroupInstructionTypes.SCHEDULER,
                    created_ts: Math.floor(Date.now() / 1000),
                    created_by: 47913,
                    note: "Error occurred. Could not search for available lockbox. Please schedule: Lockbox type: " + lbType + ". Lockbox count: " + count,
                    customer_id: null,
                    sticky: 0,
                });
            }
            const lockboxes = await this.lockboxesRepository.getAvailableLockboxByType(lbType, customerId, count, market_id);
            if (lockboxes.length !== count) {
                await queryRunner.manager.save(GroupInstruction, {
                    listing_id: listing.id,
                    type: GroupInstructionTypes.SCHEDULER,
                    created_ts: Math.floor(Date.now() / 1000),
                    created_by: 47913,
                    note: "Not enough lockboxes in stock. " + count + " " + lbType + " ordered by agent. Customer account id: " + customerId,
                    customer_id: null,
                    sticky: 0,
                });
            }

            for (const lockbox of lockboxes) {
                await queryRunner.manager.save(ListingHasInventoryItem, {
                    inventory_item_id: lockbox.lockbox_inventory_item_id,
                    listing_id: listing.id,
                    start_ts: Math.floor(Date.now() / 1000),
                })
            }
        }
    }

    public async assignSigns(listing: Listing, signData: any, queryRunner: QueryRunner, market_id: number) {
        for (const signType of signData) {
            if (signType.sign_id) {
                const count = signType.qty;
                const signTypeId = signType.sign_id;

                const signs = await this.signRepo.getAvailableSignByType(signTypeId, count, market_id);
                const signTypeInfo = await this.signTypesRepository.getOne({ id: signTypeId });

                if (signs.length !== count) {
                    await queryRunner.manager.save(GroupInstruction, {
                        listing_id: listing.id,
                        type: GroupInstructionTypes.SCHEDULER,
                        created_ts: Math.floor(Date.now() / 1000),
                        created_by: 47913,
                        note: "Not enough signs in stock. " + count + " '" + signTypeInfo.description + "' ordered by agent.",
                        customer_id: null,
                        sticky: 0,
                    });
                }

                for (const sign of signs) {
                    await queryRunner.manager.save(ListingHasInventoryItem, {
                        inventory_item_id: sign.sign_inventory_item_id,
                        listing_id: listing.id,
                        start_ts: Math.floor(Date.now() / 1000),
                    })
                }
            }
        }
    }

    public async assignRiders(listing: Listing, riderData: any, queryRunner: QueryRunner, market_id: number) {
        for (const riderType of riderData) {
            if (riderType.rider_id) {
                const count = riderType.qty;
                const riderTypeId = riderType.rider_id;

                const riders = await this.riderRepo.getAvailableRiderByType(riderTypeId, 0, count, market_id);
                const riderTypeInfo = await this.riderTypesRepository.getOne({ id: riderTypeId });

                if (riders.length !== count) {
                    await queryRunner.manager.save(GroupInstruction, {
                        listing_id: listing.id,
                        type: GroupInstructionTypes.SCHEDULER,
                        created_ts: Math.floor(Date.now() / 1000),
                        created_by: 47913,
                        note: "Not enough riders in stock. " + count + " '" + riderTypeInfo.description + "' ordered by agent.",
                        customer_id: null,
                        sticky: 0,
                    });
                }

                for (const rider of riders) {
                    await queryRunner.manager.save(ListingHasInventoryItem, {
                        inventory_item_id: rider.rider_inventory_item_id,
                        listing_id: listing.id,
                        start_ts: Math.floor(Date.now() / 1000),
                    })
                }

                if (riderType.preference) {
                    await queryRunner.manager.save(GroupInstruction, {
                        listing_id: listing.id,
                        type: GroupInstructionTypes.INVENTORY,
                        created_ts: Math.floor(Date.now() / 1000),
                        created_by: 47913,
                        note: "Rider Preference: " + riderType.preference,
                        customer_id: null,
                        sticky: 0,
                    });
                }
            }
        }
    }

    async assignRentalRiders(listing: Listing, items: any, queryRunner: QueryRunner, market_id: number) {
        for (const riderType of items) {
            const count = riderType.qty;
            const riderTypeId = riderType.rider_id;
            const riders = await this.riderRepo.getAvailableRiderByType(riderTypeId, null, count, market_id);
            const riderTypeInfo = await this.riderTypesRepository.getOne({ id: riderTypeId });

            if (riders.length !== count) {
                await queryRunner.manager.save(GroupInstruction, {
                    listing_id: listing.id,
                    type: GroupInstructionTypes.SCHEDULER,
                    created_ts: Math.floor(Date.now() / 1000),
                    created_by: 47913,
                    note: "Not enough rental riders in stock. " + count + " '" + riderTypeInfo.description + "' ordered by agent.",
                    customer_id: null,
                    sticky: 0,
                });
            }

            for (const rider of riders) {
                await queryRunner.manager.save(ListingHasInventoryItem, {
                    inventory_item_id: rider.rider_inventory_item_id,
                    listing_id: listing.id,
                    start_ts: Math.floor(Date.now() / 1000),
                })
            }

            if (riderType.preference) {
                await queryRunner.manager.save(GroupInstruction, {
                    listing_id: listing.id,
                    type: GroupInstructionTypes.INVENTORY,
                    created_ts: Math.floor(Date.now() / 1000),
                    created_by: 47913,
                    note: "Rental Rider Preference: " + riderType.preference,
                    customer_id: null,
                    sticky: 0,
                });
            }
        }
    }

    public async getAndAssignCompanyItem(type: string, listing: Listing, queryRunner: QueryRunner, postType: string = null, posts: { post_type: string; qty: number; color: string }[] = [], productCode: string = null, quantity: number = 1,) {
        const listingMarket = await this.marketRepo.getOne({ id: listing.market_id });
        const availableItems = await this.inventoryItemsRepository.getAvailableCompanyItemByType(type, quantity, listingMarket.default_storage_location_id, postType);
        if (!availableItems || availableItems.length == 0) {
            let newItem = await queryRunner.manager.save(InventoryItem, { owner_id: null, type });
            //set new item location in warehouse
            let newItemLocation = await queryRunner.manager.save(InventoryItemLocation, {
                inventory_item_id: newItem.id,
                start_ts: Math.floor(Date.now() / 1000),
                storage_location_id: listingMarket.default_storage_location_id,
                updated_by_admin_id: 47913
            })

            //based on type, create entry in appropriate data table
            switch (type) {
                case 'windchain':
                    //create windchain entry
                    await queryRunner.manager.save(Windchain, { inventory_item_id: newItem.id })
                    break;
                case 'flyer_tube':
                    //create tube entry
                    await queryRunner.manager.save(Flyertube, { inventory_item_id: newItem.id })
                    break;
                case 'flyer_box':
                    //create box entry
                    await queryRunner.manager.save(Flyerbox, { inventory_item_id: newItem.id })
                    break;
                case 'post':

                    let postTypeData = await this.postTypeRepo.getOne({ description: postType });
                    let color = (posts.length > 0 && productCode) ? posts.find(p => p.post_type === productCode && p.color)?.color || 'white' : 'white';
                    //create post entry w/ postTypeId
                    await queryRunner.manager.save(Post, { inventory_item_id: newItem.id, post_type_id: postTypeData.id, color: color })
            }
            const addedItem = await queryRunner.manager.findOne(InventoryItem, {
                where: { id: newItem.id },
                relations: ['post']
            });
            availableItems.push(addedItem);
        }

        //assign item
        for (const item of availableItems) {
            await queryRunner.manager.save(ListingHasInventoryItem, {
                inventory_item_id: item.id,
                listing_id: listing.id,
                start_ts: Math.floor(Date.now() / 1000),
            });
            if (item.type === 'post') {
                let selectedColor = posts.find(p => p.post_type === productCode)?.color || 'white';
                if (selectedColor !== item?.post?.color) {
                    await queryRunner.manager.update(Post, { inventory_item_id: item.id }, { color: selectedColor });
                }
            }
        }
    }

    public async getProductList(code: string[]): Promise<[Product[], number]> {
        const productList = await this.productsRepository.getAll({ code: In(code) });
        if (productList && productList.length > 0) {
            return productList;
        } else {
            throw new Error("No products found");
        }
    }

    public async validateDate(access_date: string): Promise<void> {
        const now = new Date();

        const selected = new Date(access_date + "T08:00:00");

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const selectedDay = selected.getDay();

        try {
            if (selected.getTime() < today.getTime()) {
                throw new BadRequestException('Past dates are not allowed.');
            }

            if (selected.getTime() === today.getTime()) {
                throw new BadRequestException('Today\'s date is not allowed.');
            }

            const isTomorrow =
                selected.getDate() === tomorrow.getDate() &&
                selected.getMonth() === tomorrow.getMonth() &&
                selected.getFullYear() === tomorrow.getFullYear();

            if (isTomorrow && now.getHours() >= 16) {
                throw new BadRequestException('Tomorrow cannot be selected after 4 PM (IST).');
            }

            // if (selectedDay === 0) {
            //     throw new BadRequestException('Sundays are not allowed.');
            // }

            if (selectedDay === 6 && selected.getTime() === today.getTime() && now.getHours() >= 16) {
                throw new BadRequestException('Saturday is not allowed after 4 PM.');
            }

            if (selected.getMonth() === 6 && selected.getDate() === 4) {
                throw new BadRequestException('July 4th is disabled.');
            }

            // if (selected.getMonth() === 11 && (selected.getDate() === 24 || selected.getDate() === 25)) {
            //   throw new BadRequestException('December 24th and 25th are disabled.');
            // }
            //
            // if (selected.getMonth() === 10 && selected.getDate() === 28) {
            //   throw new BadRequestException('November 28th is disabled.');
            // }
        } catch (e) {
            console.error('Error in date validation: ' + e);
            console.error('Selected date string: ', access_date);
            console.error('Selected date: ', selected);
            console.error('Day', selectedDay);
            console.error('Today: ', today);
            console.error('Tomorrow: ', tomorrow);
            throw new BadRequestException(e)
        }
    }
    public async updateAppointmentServicesStatus(appointmentServices: AppointmentService[],status) {
    try {
       for (const service of appointmentServices) {
        await this.appointmentServiceStatusesRepository.update({id:service?.appointmentServiceStatuses?.[0]?.id}, { end_datetime: new Date()});
        let appointmentServiceStatus = new AppointmentServiceStatus();
        appointmentServiceStatus.status = status;
        appointmentServiceStatus.added_datetime = new Date();
        appointmentServiceStatus.added_by_admin_id = service?.appointmentServiceStatuses?.[0]?.added_by_admin_id;
        appointmentServiceStatus.is_problem = service?.appointmentServiceStatuses?.[0]?.is_problem;
        appointmentServiceStatus.appointment_service_id = service.id;
        appointmentServiceStatus.note = service?.appointmentServiceStatuses?.[0]?.note;

        await this.appointmentServiceStatusesRepository.save(appointmentServiceStatus);
      }
    } catch (err) {
      console.error('[updateAppointmentServicesStatus] Error:', err);
      throw new Error(err?.message || 'Failed to update appointment services status');
    }
  }
}