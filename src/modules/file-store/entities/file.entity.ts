import {Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, PrimaryColumn} from 'typeorm';

@Entity({name: "file"})
export class File {
    @PrimaryColumn()
    filename: string;

    @Column()
    original_filename: string;

    @Column()
    mime_type: string;

    @Column()
    file_size: number;

    @Column()
    added_ts: number;

    @Column()
    file_class: string;
}