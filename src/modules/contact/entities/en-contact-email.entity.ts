
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ContactBrokerageEmail } from './en-brokerage-email.entity';
import { Contact } from './en-contact.entity';
import { ContactCustomerEmail } from './en-customer-email.entity';
import { ContactTitleCompanyEmail } from './en-title-company-email.entity';

@Entity({ name: "en_contact_email" })

export class ContactEmail {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    contact_id: number;

    @Column()
    email_type: string;

    @Column()
    email: string;

    @ManyToOne(() => Contact, (contact) => contact.contactEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "contact_id", referencedColumnName: "id" })
    contact : Contact;

    @OneToMany(() => ContactBrokerageEmail, (contactBrokerageEmail) => contactBrokerageEmail.contactEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    contactBrokerageEmail: ContactBrokerageEmail[];

    @OneToMany(() => ContactCustomerEmail, (contactCustomerEmail) => contactCustomerEmail.contactEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    contactCustomerEmail: ContactCustomerEmail[];

    @OneToMany(() => ContactTitleCompanyEmail, (contactTitleCompanyEmail) => contactTitleCompanyEmail.contactEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    contactTitleCompanyEmail: ContactTitleCompanyEmail[];

}