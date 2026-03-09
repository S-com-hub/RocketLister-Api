
import { ContactTitleCompanyEmail } from 'src/modules/contact/entities/en-title-company-email.entity';
import { DiscountCode } from 'src/modules/discount/entities/discount-code.entity';
import { Entity, Column, PrimaryColumn, BeforeInsert, PrimaryGeneratedColumn, OneToMany  } from 'typeorm';

@Entity({ name: "title_company" })
export class TitleCompany {
    @PrimaryGeneratedColumn({ unsigned: true })
    id: number;

    @Column()
    name: string;

    @Column()
    price: number=0;

    @Column()
    is_deleted: number;

    @Column()
    phone: string;

    @Column()
    address: string;

    @Column()
    city: string;

    @Column()
    state: string;

    @Column()
    market_id: number;

    @Column()
    email: string;

    @Column()
    type: string;

    @Column()
    intent: string;

    @Column()
    zipcode: string;

    @Column()
    icon: string;
   
    @OneToMany(() => DiscountCode, (discount) => discount.titleCompany, { onDelete: "CASCADE" })
    discount: DiscountCode[];

    @OneToMany(() => ContactTitleCompanyEmail, (contactTitleCompanyEmail) => contactTitleCompanyEmail.contactEmail, { onDelete: "NO ACTION" })
    contactTitleCompanyEmail: ContactTitleCompanyEmail[];
   
}