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
import {MediaUrl} from './media_url.entity'

  @Entity({ name: "media_type" })
  export class MediaType {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    code: string;

    @Column()
    is_deleted: number;

    @Column()
    display: string;

    @OneToOne(() => MediaUrl, (mediaUrl) => mediaUrl.media_type)
    mediaUrl: MediaUrl[]; 
      MediaType: any;

  }
