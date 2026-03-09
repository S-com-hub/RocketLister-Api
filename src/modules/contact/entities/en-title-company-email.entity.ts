
import { TitleCompany } from 'src/modules/user/entities/title-company.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ContactEmail } from './en-contact-email.entity';

@Entity({ name: "en_title_company_email" })

export class ContactTitleCompanyEmail {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email_id: number;

    @Column()
    title_company_id: number;

    @Column()
    email_intent: string;

    @ManyToOne(() => TitleCompany, (titleCompany) => titleCompany.contactTitleCompanyEmail, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "title_company_id", referencedColumnName: "id" })
    titleCompany : TitleCompany;

    @ManyToOne(() => ContactEmail, (contactEmail) => contactEmail.contactTitleCompanyEmail, { onDelete: "CASCADE" , onUpdate:"CASCADE"})
    @JoinColumn({ name: "email_id", referencedColumnName: "id" })
    contactEmail : ContactEmail;
}