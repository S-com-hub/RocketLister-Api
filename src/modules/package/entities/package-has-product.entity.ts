import { Product } from 'src/modules/product/entities/product.entity';
import { JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

import { Entity, Column } from 'typeorm';
import { Package } from './package.entity';


@Entity({name: "package_has_product"})
export class PackageHasProduct {

  @PrimaryColumn()
  package_id: number;

  @PrimaryColumn()
  product_id: number;

  @Column()
  cardinality: number;

  @ManyToOne(() => Package, packages => packages.package_has_product, {onDelete: "CASCADE", onUpdate: "NO ACTION"})
  @JoinColumn({name: "package_id", referencedColumnName: "id"})
  packages: Package

  @ManyToOne(() => Product, product => product.package_has_product, {onDelete: "CASCADE", onUpdate: "NO ACTION"})
  @JoinColumn({name: "product_id", referencedColumnName: "id"})
  products: Product
}
