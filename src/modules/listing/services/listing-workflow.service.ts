import { Listing } from "../entities/listing.entity";
import { ListingWorkflow } from "../entities/listing-workflow.entity";
import { WorkflowsRepository } from "../repositories/workflow.repository";
import { Inject, InternalServerErrorException } from "@nestjs/common";
import { WorkflowStepsRepository } from "../repositories/workflow-step.repository";
import { WorkflowStep } from "../entities/workflow-step.entity";
import { FindOptionsWhere, IsNull, QueryRunner } from "typeorm";
import { Workflow } from "../entities/workflow.entity";
import { ListingWorkflowsRepository } from "../repositories/listing-workflow.repository";
import { ListingWorkflowStepsRepository } from "../repositories/listing-workflow-step.repository";
import { NoteService } from "../../note/services/note.service";
import { AdminsRepository } from "../../user/repositories/admin.repository";
import { query } from "express";


export class ListingWorkflowService {
  constructor(
    @Inject(WorkflowsRepository)
    private readonly workflowRepo: WorkflowsRepository,
    @Inject(WorkflowStepsRepository)
    private readonly workflowStepRepo: WorkflowStepsRepository,
    @Inject(ListingWorkflowsRepository)
    private readonly listingWorkflowRepo: ListingWorkflowsRepository,
    @Inject(ListingWorkflowStepsRepository)
    private readonly listingWorkflowStepRepo: ListingWorkflowStepsRepository,
    private readonly noteService: NoteService,
    @Inject(AdminsRepository)
    private readonly adminRepo: AdminsRepository,
  ) {
  }

  async addWorkflowStepToListing(
    listing: Listing, workflowStepId: number | string,
    workflowStepNote: string, adminId: number, data: [] = [],
    queryRunner: QueryRunner
  ) {
    //TODO update to work with transactions
    //get desired workflow step
    let criteria: FindOptionsWhere<any> | FindOptionsWhere<any>[];
    if (typeof workflowStepId === 'number') {
      criteria = {id: workflowStepId};
    } else if (typeof workflowStepId === 'string') {
      criteria = {code: workflowStepId}
    } else {
      throw new Error('Invalid workflow step id: ' + workflowStepId);
    }

    const workflowStep: WorkflowStep = await this.workflowStepRepo.getOne(criteria, null,['workflow']);
    if (!workflowStep) throw new Error('Invalid workflow step id: ' + workflowStepId);

    const workflow: Workflow = workflowStep.workflow;
    if (!workflow) throw new Error('Invalid workflow. Id: ' + workflowStep.workflow_id);

    let listingWorkflow = await this.listingWorkflowRepo.getOne({listing, workflow_id:workflow.id}, null, [
      'listingWorkflowSteps'
    ])
    if (!listingWorkflow) {
      listingWorkflow = await this.listingWorkflowRepo.create({
        listing,
        workflow_id: workflow.id,
        created_ts: Math.floor(Date.now()/1000),
        created_by_admin_id: adminId
      })
    }

    const currentStep = listingWorkflow.getCurrentStep();
    //handle duplicate workflow step
    if (currentStep.workflow_step_id === workflowStep.id && currentStep.workflow_step_note === workflowStepNote) {
      console.error(`Skipped duplicate workflow step [listing id:${listing.id},workflow id:${workflow.id}, step id:${workflowStep.id}]`)
      return currentStep;
    }
    if (currentStep) {
      //complete
      await this.listingWorkflowStepRepo.update(currentStep.id, {cleared_ts: Math.floor(Date.now()/1000)});
    }

    const newListingWFStep = await this.listingWorkflowStepRepo.create({
      workflow_step_id: workflowStep.id,
      workflow_step_note: workflowStepNote,
      listing_workflow_id: listingWorkflow.id,
      data: '',
      previous_listing_workflow_step_id: currentStep?.id ?? null,
      created_ts: Math.floor(Date.now()/1000),
      created_by_admin_id: adminId
    })

    //add listing log
    let logMessage = `Workflow: ${workflow.description} - ${workflowStep.description}`;
    if (workflowStepNote && workflowStepNote !== '') {
      logMessage += ` - ${workflowStepNote}`;
    }
    await this.noteService.createTransactionalListingLog(queryRunner, logMessage, listing.id);
    await this.executeWorkflowTriggers(listing, workflowStep, adminId, queryRunner);

    return newListingWFStep;
  }

  /**
   * Contains logic for automated triggers on workflow updates
   * @param listing
   * @param workflowStep
   * @param adminId
   * @param queryRunner
   */
  async executeWorkflowTriggers(listing: Listing, workflowStep: WorkflowStep, adminId: number, queryRunner: QueryRunner) {
    const workflow = workflowStep.workflow;

    const [currentSteps, count] = await this.listingWorkflowStepRepo.getAll({
      listingWorkflow: {listing_id: listing.id},
      created_ts: IsNull()
    });

    if (workflow.code === 'photos') {
      if (workflowStep.code === 'photos_uploaded') {
        //find 'mls_awaiting_photos'
        const mlsAwaitingWF = currentSteps.find(step => step.workflowStep.code === 'mls_awaiting_photos');
        if (mlsAwaitingWF){
          //update to mls ready
          const nextStep = await this.workflowStepRepo.getOne({code: 'mls_ready'});
          if (nextStep) {
            await this.addWorkflowStepToListing(listing, mlsAwaitingWF.id, 'Triggered by photos workflow', adminId, [], queryRunner);
          }
        }
      }
    }
    if (workflow.code === 'mls') {
      if (workflowStep.code === 'mls_complete') {
        const linksAwaitingWF = currentSteps.find(step => step.workflowStep.code === 'links_awaiting_mls');
        if (linksAwaitingWF) {
          const nextStep = await this.workflowStepRepo.getOne({ code: 'links_ready' });
          if (nextStep) {
            await this.addWorkflowStepToListing(listing, linksAwaitingWF.id, 'Triggered by MLS workflow', adminId, [], queryRunner);
          }
        }
      }
    }

  }


  /**
   * Completes all workflows and leaves system generated note.
   * @param listing
   * @param note
   * @param queryRunner
   */
  async autoCompleteListingWorkflows(listing: Listing, note: string, queryRunner?: QueryRunner) {
    const systemId = await this.adminRepo.getSystemId();
    //get all listing workflows
    const listingWorkflows = listing.listingWorkflows;
    //if current step not complete, complete it
    for (const listingWorkflow of listingWorkflows) {
      const currentStep = listingWorkflow.getCurrentStep();
      if (!currentStep.workflowStep.is_complete) {
        const completeStep = await this.workflowStepRepo.getOne({workflow_id: listingWorkflow.workflow_id, is_complete: 1});
        let workflowStepNote = 'Auto Complete triggered';
        if (note && note !== '') {
          workflowStepNote += `: ${note}`;
        }
        await this.addWorkflowStepToListing(listing, completeStep.id, workflowStepNote, systemId, [], queryRunner)
      }
    }
  }
}