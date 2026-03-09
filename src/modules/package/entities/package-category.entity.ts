
import { JoinColumn, JoinTable, ManyToOne, OneToMany, OneToOne  } from 'typeorm';

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from '../../../core/repository/base.entity';
import { Package } from './package.entity';


@Entity({ name: "package_type" })
export class PackageCategory  {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    description: string;

    @OneToMany(() => Package, (packages) => packages.package_type, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    package: Package[];
}
