import {
    Column,
    Entity,
    JoinColumn,
    ManyToMany,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn
  } from "typeorm";
  import {ListingWorkflow} from "./listing-workflow.entity"
  import {WorkflowStep} from "./workflow-step.entity"
  @Entity({ name: "listing_workflow_step" })
  export class ListingWorkflowStep {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    workflow_step_id: number;

    @Column()
    listing_workflow_id: number;
  
    @Column()
    data: string;
  
    @Column()
    previous_listing_workflow_step_id: number;

    @Column()
    created_ts: number;

    @Column()
    created_by_admin_id: number;

    @Column()
    workflow_step_note: string;

    @Column()
    cleared_ts: number;


    @ManyToOne(() => ListingWorkflow, (listingWorkflow) => listingWorkflow.listingWorkflowSteps, { onDelete: "NO ACTION" , onUpdate:"NO ACTION"})
    @JoinColumn({ name: "listing_workflow_id", referencedColumnName: "id" })
    listingWorkflow: ListingWorkflow; 
    
    @OneToMany(() => WorkflowStep, (workflow_step) => workflow_step.listingWorkflowStep)
    workflowStep: WorkflowStep; 
    
  }