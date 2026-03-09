export enum InventoryStagingStatuses {
    WAREHOUSE = 'warehouse',
    INSTALLED = 'installed',
    COMPLETE = 'complete',
    STAGED = 'staged',
    OUTBOUND = 'outbound',
    UNLOAD = 'unload',
    REMOVED = 'removed',
    ISSUE = 'issue',
    RECYCLED = 'recycled',
    WITH_AGENT = 'with_agent',
    PENDING_RETRIEVAL = 'pending_retrieval',
    PENDING_RECYCLE = 'pending_recycle',
    CANNOT_FIND = 'cannot_find',
}

/**
 * These staging statuses are filtered out when assigning items to a listing at checkout.
 */
export const AssignExcludedStages = [
  InventoryStagingStatuses.RECYCLED,
  InventoryStagingStatuses.PENDING_RECYCLE,
  InventoryStagingStatuses.WITH_AGENT,
  InventoryStagingStatuses.PENDING_RETRIEVAL,
  InventoryStagingStatuses.CANNOT_FIND
]