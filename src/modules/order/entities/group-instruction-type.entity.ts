
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, PrimaryColumn, JoinColumn, OneToOne  } from 'typeorm';
import {GroupInstruction} from "./group-instruction.entity"
@Entity({ name: "group_instruction_types" })

export class GroupInstructionType {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: number;

    @Column()
    link: number;

    @Column()
    color: number;

    @OneToOne(() => GroupInstruction, groupInstruction => groupInstruction.groupInstructionType)
    groupInstructions: GroupInstruction[];

}