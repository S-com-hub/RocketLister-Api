import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    JoinColumn,
    ManyToMany,
    ManyToOne,
    OneToOne,
    OneToMany,
  } from 'typeorm';
import { Market } from './markets.entity';
import { ProductVariantPrice } from './product-variant-price.entity';
import { SquareFoot } from './squarefoot.entity';
import { Product } from './product.entity';
import { ProductVariantHasDiscount } from './product-variant-has-discount.entity';
import { PackageHasProductVariant } from 'src/modules/package/entities/package-has-product-variant.entity';
  @Entity({name: "product_variant_time"})
  export class ProductVariantTime {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    market_id: number = null;
  
    @Column()
    product_id: number;
  
    @Column()
    squarefoot_id: number = null;
  
    @Column()
    per_photo: number = null;
  
    @Column()
    flat_rate: number = null;
  
    @Column()
    service_time: number;
  
    @Column()
    status: number = 1;
  
    @OneToOne(() => ProductVariantPrice, (pvp) => pvp.product_variant_time, {
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    })
    @JoinColumn([
      { name: 'product_id', referencedColumnName: 'product_id' },
      { name: 'market_id', referencedColumnName: 'market_id' }
    ])
    product_variant_price: ProductVariantPrice;

    @ManyToOne(() => SquareFoot, (squarefoot) => squarefoot.product_variant_time, {
      onDelete: "NO ACTION",
      onUpdate: "NO ACTION"
    })
    @JoinColumn({name: "squarefoot_id", referencedColumnName: "id"})
    squarefoot: SquareFoot;

    @ManyToOne(() => Market, (market) => market.product_variant_price, {onDelete: "NO ACTION", onUpdate: "NO ACTION"})
    @JoinColumn({name: "market_id", referencedColumnName: "id"})
    market: Market;
  
    @ManyToOne(() => Product, (product) => product.product_variant_time, {
      onDelete: "NO ACTION",
      onUpdate: "NO ACTION"
    })
    @JoinColumn({name: "product_id", referencedColumnName: "id"})
    product: Product;
  
    @OneToMany(() => ProductVariantHasDiscount, (productVariantHasDiscount) => productVariantHasDiscount.product_variant_time, {
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    })
    product_variant_discount: ProductVariantHasDiscount[];
  
    @OneToMany(() => PackageHasProductVariant, (packageHasProductVariant) => packageHasProductVariant.product_variant_time, {
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    })
    package_has_product_variant: PackageHasProductVariant;
  
  }
  