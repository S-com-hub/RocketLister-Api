import {
    Column,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn
  } from "typeorm";
import { WorkflowStep } from "./workflow-step.entity";
import { ListingWorkflow } from "./listing-workflow.entity";
  
  @Entity({ name: "workflow" })
  export class Workflow {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    description: number;

    @Column()
    code: string;


   @OneToMany(() => WorkflowStep, (workflowStep) => workflowStep.workflow, { onDelete: "CASCADE" , onUpdate:"NO ACTION"})
   workflowStep: WorkflowStep

    @OneToMany(()=>ListingWorkflow, (listingWorkflow) => listingWorkflow.workflow)
    listingWorkflows: ListingWorkflow[]
  }