import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from "typeorm"
import { LandingPageAssetSource } from "../../../enums/landing-page-asset-source.enum";
import { LandingPageAssetType } from "../../../enums/landing-page-asset-type.enum";
import { Affiliate } from "../../affiliate/entities/affiliate.entity";

@Entity({ name: "en_landing_page_asset" })
export class LandingPageAsset {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn({ name: "created_at" })
    created_at: Date=new Date();

    @UpdateDateColumn({ name: "updated_at" })
    updated_at: Date;

    @DeleteDateColumn({ name: "deleted_at" })
    deleted_at: Date;

    @Column({ nullable: false, default: true })
    name: string;

    @Column({ nullable: false, default: true })
    title: string;

    @Column({
        type: "enum",
        enum: LandingPageAssetSource,
        default: LandingPageAssetSource.samples,
    })
    source_type: LandingPageAssetSource;

    @Column({ nullable: false, default: true })
    relative_url: string;

    @Column({
        type: "enum",
        enum: LandingPageAssetType,
        default: LandingPageAssetType.image,
    })
    asset_type: LandingPageAssetType;

    @Column({ nullable: true, default: true })
    props: string;

    @ManyToOne(() => Affiliate, (affiliate) => affiliate.id, { onDelete: "NO ACTION" , onUpdate:"NO ACTION", eager: false})
    @JoinColumn({ name: "affiliate_id", referencedColumnName: "id" })
    affiliate: Affiliate;
}
