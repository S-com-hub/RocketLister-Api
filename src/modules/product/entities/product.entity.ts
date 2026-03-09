import { PackageHasProduct } from 'src/modules/package/entities/package-has-product.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn, OneToOne  } from 'typeorm';
import { ProductPhoto } from './product-photos.entity';
import { ProductType } from './product-addon-type.entity';
import { ProductVariantPrice } from './product-variant-price.entity';
import { ProductVideo } from './product-video.entity';
import { OrderItem } from 'src/modules/order/entities/order-item.entity';
import { AppointmentService } from 'src/modules/order/entities/appointment-service.entity';
import { ListingNeedService } from 'src/modules/listing/entities/listing_needs_service.entity';
import { ProductVariantTime } from './product-variant-time.entity';
import { EnServiceTimeBudget } from './en-service-time-budget.entity';

@Entity({ name: "product" })
export class Product{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    code: string;

    @Column()
    name: string;

    @Column()
    price: number;

    @Column()
    description: string;

    @Column()
    is_addon: number;

    @Column()
    is_deleted: number;

    @Column()
    created_ts: number;

    @Column()
    more_information: string;

    @Column()
    requires_trip: number;

    @Column()
    nice_name: string;

    @Column()
    has_questions: number=0;


    @Column()
    show_price: number;

    @Column()
    photographer_description: string = '';

    @Column()
    is_fee: number=0;

    @Column()
    alacarte_increase: number;

    @Column()
    type: string;

    @Column()
    has_sqft_pricing: number;

    @Column()
    addon_type_id: number;

    @Column()
    is_featured: number=0;

    @Column()
    view_type: string=null;

    @Column()
    parent_product_id: number=0;

    @Column()
    button_action: string;

    @Column()
    company_id: number=2;

    @Column()
    distance_charge: number=0;

    @Column()
    is_wordpress_visible: number=0;

    @Column({ default: 0 })
    only_on_card: number;

    @ManyToOne(() => ProductType, (packageCategory) => packageCategory.products)
    @JoinColumn({ name: "addon_type_id", referencedColumnName: "id" })
    product_type:ProductType;

    // @ManyToMany(() => Package, (packages) => packages.products)
    // packages: Package[];
    @OneToMany(() => PackageHasProduct, (packageHasProduct) => packageHasProduct.products, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    package_has_product: PackageHasProduct;

    @OneToMany(() => ProductPhoto, (productPhoto) => productPhoto.product)
    product_photos: ProductPhoto[];

    @OneToMany(() => ProductVariantPrice, (productVariantPrice) => productVariantPrice.product)
    product_variant_price: ProductVariantPrice[];

    @OneToMany(() => ProductVariantTime, (productVariantTime) => productVariantTime.product)
    product_variant_time: ProductVariantTime[];

    @OneToMany(() => EnServiceTimeBudget, (enServiceTimeBudget) => enServiceTimeBudget.product)
    en_service_time_budget: EnServiceTimeBudget[];


    @OneToMany(() => ProductVideo, (productPhoto) => productPhoto.product)
    product_videos: ProductVideo[];

    @ManyToOne(() => Product)
    @JoinColumn({ name: "parent_product_id" })
    parent_product: Product;


    @OneToMany(() => OrderItem, (orderItem) => orderItem.product) 
    orderItem: OrderItem;

    @OneToMany(() => AppointmentService, (appointmentService) => appointmentService.product_id, {onDelete: "CASCADE", onUpdate:"NO ACTION"})
    appointment_service: AppointmentService[];

    @OneToOne(() => ListingNeedService, (listingNeedService) => listingNeedService.product) 
    listingNeedService: ListingNeedService;


}
