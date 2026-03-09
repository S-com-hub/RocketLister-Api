import { LandingPageSource } from "src/enums/landing-page-source.enum";
import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm"

@Entity({ name: "en_landing_page" })
@Index("landing_page_name", ["name"], { unique: true })
export class LandingPage {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: false, default: true })
    name: string;

    @Column({ nullable: true, default: true })
    title: string;

    @Column({ nullable: true, default: true })
    description: string;

    @Column({ nullable: true, default: true })
    props: string;

    @Column({
        type: "enum",
        enum: LandingPageSource,
        default: LandingPageSource.stock
    })
    source_type: LandingPageSource;

    @Column({ nullable: true, default: true })
    content_id: string;
}