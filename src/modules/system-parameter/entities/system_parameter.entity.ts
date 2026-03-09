import {Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn} from "typeorm";

@Entity({name: "en_system_parameter"})
export class SystemParameter {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ name: "created_at" })
    created_at: Date=new Date();

    @UpdateDateColumn({ name: "updated_at" })
    updated_at: Date;

    @Column({name: "parameter_path", type: "varchar", length: 255, nullable: false})
    parameter_path: string;

    @Column({name: "parameter_value", type: "varchar", length: 255, nullable: false})
    parameter_value: string;

    @Column({name: "label", type: "varchar", length: 255, nullable: true})
    label: string;

    @Column({name: "description", type: "varchar", length: 255, nullable: true})
    description: string;

    @Column({name: "parameter_class", type: "varchar", length: 32, nullable: true})
    parameter_class: string;
}   
