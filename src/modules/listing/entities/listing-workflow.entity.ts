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

import { InventoryItem } from "src/modules/inventory-item/entities/inventory-item.entity";
import { Listing } from "./listing.entity";
import { ListingWorkflowStep } from "./listing-workflow-step.entity"
import { Workflow } from "./workflow.entity";
@Entity({ name: "listing_workflow" })
export class ListingWorkflow {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  workflow_id: number;

  @Column()
  listing_id: number;

  @Column()
  created_ts: number;

  @Column()
  created_by_admin_id: number;

  @Column()
  queue_order: number;

  @ManyToOne(() => Listing, (listing) => listing.listingWorkflows, { onDelete: "NO ACTION", onUpdate: "NO ACTION" })
  @JoinColumn({ name: "listing_id", referencedColumnName: "id" })
  listing: Listing;

  @OneToMany(() => ListingWorkflowStep, (listingWorkflowStep) => listingWorkflowStep.listingWorkflow,)
  listingWorkflowSteps: ListingWorkflowStep[];

  @ManyToOne(()=>Workflow, (workflow) => workflow.listingWorkflows)
  @JoinColumn({name: 'workflow_id', referencedColumnName: 'id'})
  workflow: Workflow

  getCurrentStep() {
    for (const wfStep of this.listingWorkflowSteps) {
      if (wfStep.cleared_ts === null) {
        return wfStep;
      }
    }
    return null;
  }
}