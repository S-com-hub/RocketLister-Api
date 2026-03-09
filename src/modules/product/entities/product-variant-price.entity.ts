import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  OneToOne,
  ManyToMany
} from 'typeorm';
import { Market } from './markets.entity';
import { Product } from './product.entity';
import { ProductVariantHasDiscount } from './product-variant-has-discount.entity';
import { SquareFoot } from './squarefoot.entity';
import { PackageHasProductVariant } from 'src/modules/package/entities/package-has-product-variant.entity';
import { ProductVariantTime } from './product-variant-time.entity';

@Entity({name: "product_variant_price"})
export class ProductVariantPrice {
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
  price: number;

  @Column()
  status: number = 1;

  @ManyToOne(() => Market, (market) => market.product_variant_price, {onDelete: "NO ACTION", onUpdate: "NO ACTION"})
  @JoinColumn({name: "market_id", referencedColumnName: "id"})
  market: Market;

  @ManyToOne(() => Product, (product) => product.product_variant_price, {
    onDelete: "NO ACTION",
    onUpdate: "NO ACTION"
  })
  @JoinColumn({name: "product_id", referencedColumnName: "id"})
  product: Product;

  @ManyToOne(() => SquareFoot, (squarefoot) => squarefoot.product_variant_price, {
    onDelete: "NO ACTION",
    onUpdate: "NO ACTION"
  })
  @JoinColumn({name: "squarefoot_id", referencedColumnName: "id"})
  squarefoot: SquareFoot;

  @OneToOne(() => ProductVariantTime, (pvt) => pvt.product_variant_price)
  product_variant_time: ProductVariantTime;

  @OneToMany(() => ProductVariantHasDiscount, (productVariantHasDiscount) => productVariantHasDiscount.product_variant_price, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE"
  })
  product_variant_discount: ProductVariantHasDiscount[];

  @OneToMany(() => PackageHasProductVariant, (packageHasProductVariant) => packageHasProductVariant.product_variant_price, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE"
  })
  package_has_product_variant: PackageHasProductVariant;

}
