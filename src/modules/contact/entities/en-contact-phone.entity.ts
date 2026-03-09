
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Contact } from './en-contact.entity';
@Entity({ name: "en_contact_phone" })

export class ContactPhone {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    contact_id: number;

    @Column()
    phone_type: string;

    @Column()
    phone_number: string;

    @ManyToOne(() => Contact, (contact) => contact.contactPhone, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "contact_id", referencedColumnName: "id" })
    contact : Contact;
    

}