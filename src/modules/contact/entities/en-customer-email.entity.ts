
import { Customer } from 'src/modules/user/entities/customer.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ContactEmail } from './en-contact-email.entity';
@Entity({ name: "en_customer_email" })

export class ContactCustomerEmail {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email_id: number;

    @Column()
    customer_id: number;

    @Column()
    email_intent: string;

    @ManyToOne(() => Customer, (customer) => customer.contactCustomerEmail, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "customer_id", referencedColumnName: "id" })
    customer : Customer;

    @ManyToOne(() => ContactEmail, (contactEmail) => contactEmail.contactCustomerEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "email_id", referencedColumnName: "id" })
    contactEmail : ContactEmail;
}