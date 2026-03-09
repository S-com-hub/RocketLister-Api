import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { SquareFoot } from "./squarefoot.entity";
import { Product } from "./product.entity";


@Entity({ name: "en_service_time_budget" })
export class EnServiceTimeBudget {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    item_min: number;

    @Column()
    item_max: number;

    @Column()
    product_id: number;

    @Column()
    sqft_range_id: number = null;

    @Column()
    flat_rate: number = null;

    @ManyToOne(() => Product, (product) => product.en_service_time_budget, {
        onDelete: "NO ACTION",
        onUpdate: "NO ACTION"
    })
    @JoinColumn({ name: "product_id", referencedColumnName: "id" })
    product: Product;

    @ManyToOne(() => SquareFoot, (squarefoot) => squarefoot.en_service_time_budget, {
        onDelete: "NO ACTION",
        onUpdate: "NO ACTION"
    })
    @JoinColumn({ name: "sqft_range_id", referencedColumnName: "id" })
    squarefoot: SquareFoot;

}