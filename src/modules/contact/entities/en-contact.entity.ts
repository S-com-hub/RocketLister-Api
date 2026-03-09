import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ContactEmail } from './en-contact-email.entity';
import { ContactPhone } from './en-contact-phone.entity';
@Entity({ name: "en_contact" })

export class Contact {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    first_name: string=null;

    @Column()
    last_name: string=null;

    @Column()
    company_name: string=null;

    @Column()
    created_at: Date=null;

    @Column()
    updated_at: Date=null;

    @OneToMany(() => ContactEmail, (contactEmail) => contactEmail.contact, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    contactEmail: ContactEmail[];

    @OneToMany(() => ContactPhone, (contactPhone) => contactPhone.contact, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    contactPhone: ContactPhone[];

    @Column()
    default: number;

    @Column()
    primary: number;
}
