import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryColumn,
    PrimaryGeneratedColumn
  } from "typeorm";

import {MediaType} from './media-type.entity'

  @Entity({ name: "media_url" })
  export class MediaUrl {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    listing_id: number;

    @Column()
    media_type_id: number;

    @Column()
    url: string;

    @Column()
    embed_code: string;

    @Column()
    url_unbranded: string;

    @Column()
    embed_code_unbranded: string;

    @Column()
    created_ts: number;

    @Column()
    added_by_admin_id: number;

    @Column()
    is_deleted: number;

    @OneToOne(() => MediaType, (mediaType) => mediaType.MediaType, )
    @JoinColumn({ name: "media_type_id", referencedColumnName: "id" })
    media_type: MediaType; 


  }
