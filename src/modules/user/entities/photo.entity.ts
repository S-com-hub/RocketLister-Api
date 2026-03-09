
import { Entity, Column, PrimaryColumn, BeforeInsert  } from 'typeorm';

@Entity({ name: "photo" })
export class Photo {
    @PrimaryColumn()
    filename: string;

    @Column()
    original_filename: string;

    @Column()
    mime_type: string="image/jpeg";

    @Column()
    file_size: number=2300;

    @Column()
    width: number=1020;

    @Column()
    height: number=1020;

    @Column()
    added_ts: number;

    @Column()
    photo_class: string="property";

    @Column()
    added_by_admin_id: number=null;

   
    
   
}