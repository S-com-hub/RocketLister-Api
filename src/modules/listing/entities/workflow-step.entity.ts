import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn
} from "typeorm";
import { Workflow } from "./workflow.entity";
import { ListingWorkflowStep } from "./listing-workflow-step.entity"
@Entity({ name: "workflow_step" })
export class WorkflowStep {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  workflow_id: number;

  @Column()
  description: string;

  @Column()
  is_first: number;

  @Column()
  is_problem: number;

  @Column()
  is_complete: number;

  @Column()
  code: string;

  @Column()
  display_order: number;

  @Column()
  payout: number;

  @ManyToOne(() => Workflow, (workflow) => workflow.workflowStep, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
  @JoinColumn({ name: "workflow_id", referencedColumnName: "id" })
  workflow: Workflow;


  @ManyToOne(() => ListingWorkflowStep, (listing_workflow_step) => listing_workflow_step.workflowStep, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
  @JoinColumn({ name: "id", referencedColumnName: "workflow_step_id" })
  listingWorkflowStep: ListingWorkflowStep;

}