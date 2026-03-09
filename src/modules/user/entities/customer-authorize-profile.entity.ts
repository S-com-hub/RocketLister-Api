import {Column, Entity, PrimaryGeneratedColumn} from "typeorm";

@Entity({name: "customer_authorize_profile"})
export class CustomerAuthorizeProfile{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    customer_id: number;

    @Column()
    company_id: number;

    @Column()
    auth_profile_id: string;
}