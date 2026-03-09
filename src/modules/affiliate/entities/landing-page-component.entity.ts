import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm"
import { LandingPageComponentType } from "src/enums/landing-page-component-type.enum";
import { LandingPage } from './landing-page.entity';

@Entity({ name: "en_landing_page_component" })
export class LandingPageComponent {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: false, default: true })
    name: string;

    @Column({ nullable: true, default: true })
    description: string;

    @ManyToOne(() => LandingPage, (landingPage) => landingPage.id, { onDelete: "NO ACTION", onUpdate: "NO ACTION", eager: false })
    @JoinColumn({ name: "landing_page_id", referencedColumnName: "id" })
    landing_page: LandingPage;

    @Column({
        type: "enum",
        enum: LandingPageComponentType,
        default: LandingPageComponentType.text,
    })
    component_type: LandingPageComponentType;

    @Column({ nullable: true, default: true })
    default_value: string;

    @Column({ nullable: true, default: true })
    props: string;
}