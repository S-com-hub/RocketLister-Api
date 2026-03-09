import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm"
import { Affiliate } from './affiliate.entity';
import { LandingPage } from './landing-page.entity';
import { LandingPageComponentBinding } from './landing-page-component-binding.entity';

@Entity({ name: "en_landing_page_binding" })
export class LandingPageBinding {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Affiliate, (affiliate) => affiliate.id, { onDelete: "NO ACTION", onUpdate: "NO ACTION", eager: true })
    @JoinColumn({ name: "affiliate_id", referencedColumnName: "id" })
    affiliate: Affiliate;

    @ManyToOne(() => LandingPage, (landingPage) => landingPage.id, { onDelete: "NO ACTION", onUpdate: "NO ACTION", eager: true })
    @JoinColumn({ name: "landing_page_id", referencedColumnName: "id" })
    landing_page: LandingPage;

    @OneToMany(() => LandingPageComponentBinding, (component_binding) => component_binding.landing_page_binding, { eager: true })
    component_bindings: LandingPageComponentBinding[];
}