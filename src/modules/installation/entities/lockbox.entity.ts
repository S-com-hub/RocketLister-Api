import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn
} from "typeorm";

import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";

@Entity({name:"lockbox"})
export class Lockbox {
  // @PrimaryGeneratedColumn()
  // id: number;

  @PrimaryColumn()
  inventory_item_id: number;

  @Column()
  serial_number: string;

  @Column()
  shackle_code: string;

  @Column()
  cbs_code: string;

  @Column()
  type: string;

  stock:number;

  @OneToOne(() => InventoryItem, (inventoryItem) => inventoryItem.lockbox, {
    onDelete: "NO ACTION",
    onUpdate: "NO ACTION",
  })

  @JoinColumn({ name: "inventory_item_id", referencedColumnName: "id" })
  inventory_item: InventoryItem;
}
