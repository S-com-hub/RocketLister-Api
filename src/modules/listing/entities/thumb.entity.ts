import {
    Column,
    Entity,
    OneToMany,
    PrimaryColumn,
} from "typeorm";
import { ListingPhoto } from "./listing_photo.entity"
import { Photo } from "./photo.entity";

@Entity({ name: "thumb" })
export class Thumb {
    @PrimaryColumn()
    photo_filename: string;

    @Column()
    thumb_config: string;

    @Column()
    filename: string

    @Column()
    mime_type: string

    @Column()
    file_size: number

    @Column()
    width: number

    @Column()
    height: number

    @Column()
    added_ts: number

    @OneToMany(() => Photo, photo => photo.thumb)
    Photo: Photo[];
}
