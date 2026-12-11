// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../_pagination.js'
import { asRecord, invokeWithRetry, omitUndefined } from '../../../_request.js'
import { validateId, validatePageSize } from '../../../_validation.js'
import type {
  ApproveAutomationRunStep,
  ApproveAutomationRunStepResponse,
  ListAutomationRunsResponse,
  ListInboundEmailsResponse,
  ReportedIssueStreaksResponse,
} from '../../../types/organization-operations.js'
import type { VariationView } from '../../../types/views.js'
import type {
  Workflow,
  WorkflowEmailAddress,
  WorkflowType,
  WorkflowWebhook,
  WorkflowWebhookSecret,
} from '../../../types/workflows.js'

/** Generated base for the management `workflows` resource. */
export class WorkflowsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List workflows.
   *
   * Returns a paginated page of workflows the caller can at least `use`. Workflows the caller
   * cannot see are filtered out. Pagination uses an opaque token returned in `nextPageToken`.
   *
   * **Requires:** `workflows:read`
   *
   * @param options.pageSize - Items per page. Defaults to 25.
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   * @param options.search - Case-insensitive substring filter on workflow name.
   * @param options.type - Filter by workflow type.
   * @param options.view - Variation view. `active` reads the deployed version. `draft` reads the
   *   latest builder snapshot. `published` reads only a published workflow of type workflow that
   *   you can use; tasks are excluded.
   * @param options.includeVariation - Include the requested variation payload (`trigger`,
   *   `workflowStructure`, `agentSelection`) on list rows.
   * @returns A page of workflows.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * for await (const wf of (await mgmt.workflows.list({ search: 'digest' })).autoPagingIter()) {
   *   console.log(wf.id, wf.name, wf.status)
   * }
   * ```
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    search?: string
    type?: WorkflowType
    view?: VariationView
    includeVariation?: boolean
  } = {}): Promise<Page<Workflow>> {
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize)
    return this.listPage(pageSize, options.pageToken, options.search, options.type, options.view, options.includeVariation)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    search?: string,
    type?: WorkflowType,
    view?: VariationView,
    includeVariation?: boolean,
  ): Promise<Page<Workflow>> {
    const extra: Record<string, string | boolean> = {}
    if (search !== undefined) extra.search = search
    if (type !== undefined) extra.type = type
    if (view !== undefined) extra.view = view
    if (includeVariation !== undefined) extra.includeVariation = includeVariation
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'WorkflowsController_list', {
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'workflows',
      (raw) => raw as Workflow,
      (token) => this.listPage(pageSize, token, search, type, view, includeVariation),
    )
  }

  /**
   * Delete a workflow.
   *
   * Deletes a workflow and stops its schedule. The workflow can be restored later with POST
   * /workflows/{id}/restore. Returns 404 if the workflow does not exist or is already deleted.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * await mgmt.workflows.delete('PLACEHOLDER_WORKFLOW_ID')
   * ```
   */
  async delete(workflowId: number | string): Promise<void> {
    validateId(workflowId, 'workflow_id')
    await invokeWithRetry(this.config, this.http, 'WorkflowsController_delete', {
      pathParams: { id: workflowId },
    })
  }

  /**
   * Restore a deleted workflow.
   *
   * Restores a previously deleted workflow and returns it. The workflow’s schedule is not resumed
   * automatically — re-enable it if it should run again. Restoring an active workflow returns it
   * unchanged.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   */
  async restore(workflowId: number | string): Promise<Workflow> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowsController_restore', {
      pathParams: { id: workflowId },
      jsonBody: {},
    })
    return data as Workflow
  }

  /**
   * Cancel ownership transfer.
   *
   * Cancels a pending ownership transfer. The current owner may cancel; the pending recipient may
   * decline.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   */
  async cancelOwnershipTransfer(workflowId: number | string): Promise<Workflow> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowsController_cancelOwnershipTransfer', {
      pathParams: { id: workflowId },
    })
    return data as Workflow
  }

  /**
   * Accept ownership transfer.
   *
   * Accepts a pending ownership transfer. Only the pending recipient may invoke this action.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   */
  async acceptOwnershipTransfer(workflowId: number | string): Promise<Workflow> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowsController_acceptOwnershipTransfer', {
      pathParams: { id: workflowId },
      jsonBody: {},
    })
    return data as Workflow
  }

  /**
   * Get workflow email address.
   *
   * Get the inbound address of a workflow you manage.
   *
   * **Requires:** `workflows:read`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.getEmailAddress(42)
   */
  async getEmailAddress(workflowId: number | string): Promise<WorkflowEmailAddress> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowEmailAddressController_get', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowEmailAddress
  }

  /**
   * Rotate workflow email address.
   *
   * Replace the inbound address of a workflow you manage. The previous address accepts mail for
   * seven days.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.rotateEmailAddress(42)
   */
  async rotateEmailAddress(workflowId: number | string): Promise<WorkflowEmailAddress> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowEmailAddressController_rotate', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowEmailAddress
  }

  /**
   * Disable workflow email address.
   *
   * Disable a workflow email address so incoming mail is dropped.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.disableEmailAddress(42)
   */
  async disableEmailAddress(workflowId: number | string): Promise<WorkflowEmailAddress> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowEmailAddressController_disable', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowEmailAddress
  }

  /**
   * Enable workflow email address.
   *
   * Enable the existing address of a deployed email-triggered workflow.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.enableEmailAddress(42)
   */
  async enableEmailAddress(workflowId: number | string): Promise<WorkflowEmailAddress> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowEmailAddressController_enable', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowEmailAddress
  }

  /**
   * Revoke previous workflow email address.
   *
   * Stop accepting mail at the previous address before its grace period ends.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.revokePreviousEmailAddress(42)
   */
  async revokePreviousEmailAddress(workflowId: number | string): Promise<WorkflowEmailAddress> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowEmailAddressController_revokePrevious', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowEmailAddress
  }

  /**
   * List the emails a workflow's email trigger received.
   *
   * Newest first, with what became of each email. Requires manage permission on the workflow:
   * returns 403 if you can only use it, and 404 if you cannot access it.
   *
   * **Requires:** `workflows:read`
   *
   * @param workflowId - Numeric workflow id.
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   * @param options.pageSize - Max emails per page. Defaults to 10.
   *
   * @example
   * await mgmt.workflows.listInboundEmails(42)
   */
  async listInboundEmails(
    workflowId: number | string,
    options: { pageToken?: string; pageSize?: number } = {},
  ): Promise<ListInboundEmailsResponse> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowInboundEmailsController_list', {
      pathParams: { id: workflowId },
      query: { pageToken: options.pageToken, pageSize: options.pageSize },
    })
    return data as ListInboundEmailsResponse
  }

  /**
   * Approve a pending workflow step.
   *
   * Sends the chosen option for a workflow run step that is waiting for a person. A step assigned
   * to a person needs a person: a service account token gets 403. Returns 404 when the caller
   * cannot use the workflow. A step assigned to someone else is refused unless the caller can
   * manage that workflow.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   * @param runId - Workflow run identifier.
   * @param stepId - Workflow node id awaiting approval.
   * @param input - Request body; see `ApproveAutomationRunStep`.
   *
   * @example
   * await mgmt.workflows.approveRunStep(42, "RUN_ID", "STEP_ID", {"optionId": "approve"})
   */
  async approveRunStep(
    workflowId: number | string,
    runId: string,
    stepId: string,
    input: ApproveAutomationRunStep,
  ): Promise<ApproveAutomationRunStepResponse> {
    validateId(workflowId, 'workflow_id')
    validateId(runId, 'run_id')
    validateId(stepId, 'step_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowRunsController_approveStep', {
      pathParams: { id: workflowId, runId, stepId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ApproveAutomationRunStepResponse
  }

  /**
   * List recent runs across the workflows the caller may use.
   *
   * Returns run history across workflows the caller may use. Supports status, timeframe, approval
   * scope, search and pagination filters. Inaccessible workflows contribute no runs or counts.
   *
   * **Requires:** `workflows:read`
   *
   * @param options.status - Filter by run status (running / awaiting_human / completed / error /
   *   cancelled / all_executions).
   * @param options.timeframe - Filter by run timeframe (e.g. last_hour / last_day / last_week).
   * @param options.approvalScope - Approval scope filter (mine / all). Only meaningful with
   *   `status=awaiting_human`.
   * @param options.search - Case-insensitive substring filter on the parent workflow name.
   * @param options.pageSize - Max items per page. Defaults to 25. Must be between 1 and 100.
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   *
   * @example
   * await mgmt.workflows.listAllRuns()
   */
  async listAllRuns(options: { status?: string; timeframe?: string; approvalScope?: string; search?: string; pageSize?: number; pageToken?: string } = {}): Promise<ListAutomationRunsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'AllRunsController_listAll', {
      query: { status: options.status, timeframe: options.timeframe, approvalScope: options.approvalScope, search: options.search, pageSize: options.pageSize, pageToken: options.pageToken },
    })
    return data as ListAutomationRunsResponse
  }

  /**
   * List workflows whose last 3 runs reported an issue.
   *
   * Returns the ids of the workflows the caller may use whose last 3 finished runs all completed
   * with an issue reported by one of their steps. Only workflows with such a run in the last 30
   * days are checked, at most 25.
   *
   * **Requires:** `workflows:read`
   *
   * @example
   * await mgmt.workflows.listReportedIssueStreaks()
   */
  async listReportedIssueStreaks(): Promise<ReportedIssueStreaksResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'AllRunsController_listReportedIssueStreaks')
    return data as ReportedIssueStreaksResponse
  }

  /**
   * Get workflow webhook.
   *
   * Get webhook configuration for a workflow you manage. The secret is never returned by this
   * operation.
   *
   * **Requires:** `workflows:read`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.getWebhook(42)
   */
  async getWebhook(workflowId: number | string): Promise<WorkflowWebhook> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowWebhookController_get', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowWebhook
  }

  /**
   * Rotate workflow webhook secret.
   *
   * Generate a webhook secret for a workflow you manage, immediately invalidating any previous
   * secret. Save the returned secret; it is shown only once.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   *
   * @example
   * await management.workflows.rotateWebhook(42)
   */
  async rotateWebhook(workflowId: number | string): Promise<WorkflowWebhookSecret> {
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowWebhookController_rotate', {
      pathParams: { id: workflowId },
    })
    return data as WorkflowWebhookSecret
  }

  /**
   * Revoke workflow webhook.
   *
   * Revoke the webhook secret for a workflow you manage. New requests are rejected until a new
   * secret is generated.
   *
   * **Requires:** `workflows:write`
   *
   * @param workflowId - Numeric workflow id.
   * @returns Webhook secret revoked.
   *
   * @example
   * await management.workflows.revokeWebhook(42)
   */
  async revokeWebhook(workflowId: number | string): Promise<void> {
    validateId(workflowId, 'workflow_id')
    await invokeWithRetry(this.config, this.http, 'WorkflowWebhookController_revoke', {
      pathParams: { id: workflowId },
    })
  }
}
