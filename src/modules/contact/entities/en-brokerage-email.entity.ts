
import { Brokerage } from 'src/modules/user/entities/brokerage.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ContactEmail } from './en-contact-email.entity';
@Entity({ name: "en_brokerage_email" })

export class ContactBrokerageEmail {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email_id: number;

    @Column()
    brokerage_id: number;

    @Column()
    email_intent: string;

    @ManyToOne(() => Brokerage, (brokerage) => brokerage.contactBrokerageEmail, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "brokerage_id", referencedColumnName: "id" })
    brokerage : Brokerage;

    @ManyToOne(() => ContactEmail, (contactEmail) => contactEmail.contactBrokerageEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "email_id", referencedColumnName: "id" })
    contactEmail : ContactEmail;

}