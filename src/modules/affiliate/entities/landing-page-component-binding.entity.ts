import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm"
import { LandingPageComponent } from './landing-page-component.entity';
import { LandingPageBinding } from './landing-page-binding.entity';

@Entity({ name: "en_landing_page_component_binding" })
export class LandingPageComponentBinding {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => LandingPageComponent, (landingPageComponent) => landingPageComponent.id, { onDelete: "NO ACTION", onUpdate: "NO ACTION", eager: true })
    @JoinColumn({ name: "component_id", referencedColumnName: "id" })
    component: LandingPageComponent;

    @Column({ nullable: false, default: true })
    value: string;

    @Column({ nullable: true, default: true })
    props: string;

    @ManyToOne(() => LandingPageBinding, (landingPageBinding) => landingPageBinding.id, { onDelete: "NO ACTION", onUpdate: "NO ACTION", eager: false })
    @JoinColumn({ name: "landing_page_binding_id", referencedColumnName: "id" })
    landing_page_binding: LandingPageBinding;
}