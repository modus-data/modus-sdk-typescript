import { randomUUID } from 'node:crypto'
import type { ModusConfig } from '../../_config.js'
import { resolveAgentRunSessionId } from '../../_agent_run_request.js'
import { ModusError, ValidationError } from '../../_exceptions.js'
import type { OperationId } from '../../_generated/operations.js'
import {
  formatOperationPath,
  getOperation,
  operationBaseUrl,
} from '../../_openapi-invoke.js'
import type { HttpClient } from '../../_http.js'
import { Page, normalizePageToken } from '../../_pagination.js'
import { asRecord, invokeWithRetry } from '../../_request.js'
import { parseSseStream } from '../../_streaming.js'
import { validateId, validatePageSize } from '../../_validation.js'
import type {
  AgentRun,
  AgentRunListItem,
  AgentRunCreateRequest,
  ApprovalScope,
  CreateAgentRunRequest,
  WorkflowCopilotRunCreateRequest,
  BrowserDraftRunCreateRequest,
  DashboardAssistantRunCreateRequest,
  DashboardCopilotRunCreateRequest,
  ContextSuggestionRunCreateRequest,
  FollowUpRunRequest,
  ModusRunCreateRequest,
  ResumeRunRequest,
  RunAdmission,
  RunEventsPollResponse,
  RunStatus,
  RunTimeframe,
  SkillRunCreateRequest,
} from '../../types/agent-runs.js'
import type { ActiveConversationRun, RunEvent } from '../../types/runs.js'

const RUNS_MAX_PAGE_SIZE = 100

function runsListParams(
  pageSize: number,
  pageToken: string | undefined,
  status?: RunStatus,
  timeframe?: RunTimeframe,
  approvalScope?: ApprovalScope,
  search?: string,
): Record<string, string | number | boolean | undefined | null> {
  const params: Record<string, string | number | boolean | undefined | null> = { pageSize }
  const token = normalizePageToken(pageToken)
  if (token !== undefined) params.pageToken = token
  if (status !== undefined) params.status = status
  if (timeframe !== undefined) params.timeframe = timeframe
  if (approvalScope !== undefined) params.approvalScope = approvalScope
  if (search !== undefined) params.search = search
  return params
}

function activeRunsParams(
  pageSize: number,
  pageToken: string | undefined,
): Record<string, string | number> {
  const params: Record<string, string | number> = { pageSize }
  const token = normalizePageToken(pageToken)
  if (token !== undefined) params.pageToken = token
  return params
}

function parseRun(raw: unknown): AgentRun {
  return raw as AgentRun
}

function parseActiveRunsArray(raw: unknown): ActiveConversationRun[] {
  const data = asRecord(raw)
  const runs = data.runs
  if (!Array.isArray(runs)) {
    throw new ModusError(
      `Unexpected active runs response shape: runs must be a list, got ${typeof runs}.`,
    )
  }
  return runs as ActiveConversationRun[]
}

function parseActiveRunsPage(
  raw: unknown,
  fetchPage: (token: string) => Promise<Page<ActiveConversationRun>>,
): Page<ActiveConversationRun> {
  const data = asRecord(raw)
  const runs = data.runs
  if (!Array.isArray(runs)) {
    throw new ModusError(
      `Unexpected active runs response shape: runs must be a list, got ${typeof runs}.`,
    )
  }
  return new Page(
    runs as ActiveConversationRun[],
    normalizePageToken(
      typeof data.nextPageToken === 'string' ? data.nextPageToken : undefined,
    ),
    fetchPage,
  )
}

function randomRunId(): string {
  return randomUUID()
}

function sessionIdFromBody(body: { sessionId?: string }): string {
  return resolveAgentRunSessionId(body.sessionId)
}

/** Interrupt, queue-edit and resume continue an existing conversation, so a sessionId is never minted. */
function requireSessionId(sessionId: string | undefined): void {
  if (!sessionId?.trim()) {
    throw new ValidationError("sessionId must be the run's conversation id (a non-empty string)")
  }
}

export interface AgentRunStream extends AsyncIterable<RunEvent> {
  readonly runId: string
  readonly events: AsyncIterable<RunEvent>
}

export function makeAgentRunStream(runId: string, events: AsyncIterable<RunEvent>): AgentRunStream {
  return {
    runId,
    events,
    [Symbol.asyncIterator]() {
      return events[Symbol.asyncIterator]()
    },
  }
}

/**
 * Start, inspect, and control workflow runs.
 *
 * Typical path: `create` (or `createScope` / `createModus`) → stream events →
 * `list` / `get` history → `cancel` or `resume` when needed.
 *
 * @example
 * ```ts
 * const stream = client.workflows.runs.create(workflowId, {
 *   message: "Summarize yesterday's sales",
 *   config: { model: 'claude-sonnet-5' },
 * })
 * for await (const event of stream) {
 *   if (event.type === 'token') process.stdout.write(event.content)
 * }
 * ```
 */
export class WorkflowRunsResource {
  /** @internal */
  constructor(
    private readonly http: HttpClient,
    private readonly config: ModusConfig,
  ) {}

  /**
   * List runs for a workflow.
   *
   * @param workflowId - Numeric workflow id.
   * @param options.pageSize - Maximum items per page (default 25, max 100).
   * @param options.pageToken - Opaque token from a previous page.
   * @param options.status - Filter by run status.
   * @param options.timeframe - Filter by recency (`last_hour`, `last_day`, or `last_week`).
   * @param options.approvalScope - Filter approval-related runs (`mine` or `all`).
   * @param options.search - Free-text search filter.
   * @returns A page of run summaries — use `.autoPagingIter()` for all pages.
   *
   * @example
   * ```ts
   * for await (const run of (
   *   await client.workflows.runs.list(workflowId, { status: 'completed' })
   * ).autoPagingIter()) {
   *   console.log(run.workflowId, run.status, run.startedAt)
   * }
   * ```
   */
  list(
    workflowId: number | string,
    options: {
      pageSize?: number
      pageToken?: string
      status?: RunStatus
      timeframe?: RunTimeframe
      approvalScope?: ApprovalScope
      search?: string
    } = {},
  ): Promise<Page<AgentRunListItem>> {
    validateId(workflowId, 'workflow_id')
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize, RUNS_MAX_PAGE_SIZE)
    return this.listPage(workflowId, pageSize, options.pageToken, options)
  }

  private async listPage(
    workflowId: number | string,
    pageSize: number,
    pageToken: string | undefined,
    filters: {
      status?: RunStatus
      timeframe?: RunTimeframe
      approvalScope?: ApprovalScope
      search?: string
    },
  ): Promise<Page<AgentRunListItem>> {
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'WorkflowRunsController_list', {
        pathParams: { id: workflowId },
        query: runsListParams(
          pageSize,
          pageToken,
          filters.status,
          filters.timeframe,
          filters.approvalScope,
          filters.search,
        ),
      }),
    )
    const runs = data.runs
    if (!Array.isArray(runs)) {
      throw new ModusError(
        `Unexpected list response shape: runs must be a list, got ${typeof runs}.`,
      )
    }
    return new Page(
      runs as AgentRunListItem[],
      normalizePageToken(
        typeof data.nextPageToken === 'string' ? data.nextPageToken : undefined,
      ),
      (token: string) => this.listPage(workflowId, pageSize, token, filters),
    )
  }

  /**
   * Retrieve a workflow run by id.
   *
   * @param workflowId - Numeric workflow id the run belongs to.
   * @param runId - Run id (the list row's `workflowId` field, not the composite `id`).
   * @param options.temporalRunId - Optional internal execution id when disambiguating retries.
   * @returns Run details including status and output.
   * @throws {NotFoundError} When the run does not exist.
   *
   * @example
   * ```ts
   * const run = await client.workflows.runs.get(workflowId, runId)
   * console.log(run.status)
   * ```
   */
  async get(
    workflowId: number | string,
    runId: string,
    options: { temporalRunId?: string } = {},
  ): Promise<AgentRun> {
    validateId(workflowId, 'workflow_id')
    if (!runId.trim()) throw new ValidationError('run_id must be a non-empty string')
    const query =
      options.temporalRunId !== undefined
        ? { temporalRunId: options.temporalRunId }
        : undefined
    const data = await invokeWithRetry(this.config, this.http, 'WorkflowRunsController_get', {
      pathParams: { id: workflowId, runId },
      query,
    })
    return parseRun(data)
  }

  /**
   * Start a workflow run and stream run events.
   *
   * @param workflowId - Numeric workflow id to run.
   * @param body - Run body (`message`, optional `sessionId`, optional `version` as `published` or `draft`).
   * @param options.idempotencyKey - Client-supplied idempotency key; defaults to `body.runId` or a new uuid.
   * @returns A stream of run events (tokens, completion, errors, and related signals).
   *
   * @example
   * ```ts
   * const stream = client.workflows.runs.create(workflowId, {
   *   message: "Summarize yesterday's sales",
   *   config: { model: 'claude-sonnet-5' },
   * })
   * for await (const event of stream) {
   *   if (event.type === 'token') process.stdout.write(event.content)
   *   if (event.type === 'done') break
   * }
   * ```
   */
  create(
    workflowId: number | string,
    body: CreateAgentRunRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(workflowId, 'workflow_id')
    return this.createRun('WorkflowRunsController_create', body, { id: workflowId }, options)
  }

  /**
   * Start a scope run and stream run events.
   *
   * Same event stream shape as {@link create}, but targets a published scope.
   *
   * @param scopeId - Scope id to run.
   * @param body - Run body (`message`, optional `sessionId`, optional `version` as `published` or `draft`).
   * @param options.idempotencyKey - Client-supplied idempotency key; defaults to `body.runId` or a new uuid.
   * @returns A stream of run events.
   *
   * @example
   * ```ts
   * const stream = client.workflows.runs.createScope(scopeId, {
   *   message: 'What is our ARR trend?',
   *   config: { model: 'claude-sonnet-5' },
   * })
   * for await (const event of stream) {
   *   if (event.type === 'token') process.stdout.write(event.content)
   * }
   * ```
   */
  createScope(
    scopeId: number | string,
    body: SkillRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(scopeId, 'scope_id')
    return this.createRun('ScopeRunsController_create', body, { id: scopeId }, options)
  }

  /**
   * Start a Modus org-assistant run and stream run events.
   *
   * @param body - Run body (`message`, optional `sessionId`, optional `subordinateSkillIds` to narrow context).
   * @param options.idempotencyKey - Client-supplied idempotency key; defaults to `body.runId` or a new uuid.
   * @returns A stream of run events.
   *
   * @example
   * ```ts
   * const stream = client.workflows.runs.createModus({
   *   message: 'Summarize ARR in three bullets.',
   *   config: { model: 'claude-sonnet-5' },
   * })
   * for await (const event of stream) {
   *   if (event.type === 'token') process.stdout.write(event.content)
   * }
   * ```
   */
  createModus(
    body: ModusRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    return this.createRun('ModusRunsController_create', body, {}, options)
  }

  /**
   * Ask about the authorized dashboard.
   *
   * @example
   * ```ts
   * const run = client.workflows.runs.askDashboard('DASHBOARD_ID', { message: 'Explain the results.', view: { filters: {} } })
   * for await (const event of run) console.log(event.type)
   * ```
   */
  askDashboard(
    dashboardId: string,
    body: DashboardAssistantRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(dashboardId, 'dashboard_id')
    return this.createRun('DashboardAssistantController_createDashboard', body, { dashboardId }, options)
  }

  /**
   * Ask about a selected tile in the authorized dashboard.
   *
   * @example
   * ```ts
   * const run = client.workflows.runs.askDashboardElement('DASHBOARD_ID', 'ELEMENT_ID', { message: 'Explain this tile.', view: { filters: {} } })
   * for await (const event of run) console.log(event.type)
   * ```
   */
  askDashboardElement(
    dashboardId: string,
    elementId: string,
    body: DashboardAssistantRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(dashboardId, 'dashboard_id')
    validateId(elementId, 'element_id')
    return this.createRun('DashboardAssistantController_create', body, { dashboardId, elementId }, options)
  }

  /**
   * Edit the authorized dashboard working copy with the copilot.
   *
   * @example
   * ```ts
   * const run = client.workflows.runs.editDashboard('DASHBOARD_ID', { message: 'Group related tiles together.' })
   * for await (const event of run) console.log(event.type)
   * ```
   */
  editDashboard(
    dashboardId: string,
    body: DashboardCopilotRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(dashboardId, 'dashboard_id')
    return this.createRun('DashboardCopilotController_createDashboard', body, { dashboardId }, options)
  }

  /**
   * Edit a selected element in the authorized dashboard working copy.
   *
   * @example
   * ```ts
   * const run = client.workflows.runs.editDashboardElement('DASHBOARD_ID', 'ELEMENT_ID', { message: 'Clarify this tile’s title.' })
   * for await (const event of run) console.log(event.type)
   * ```
   */
  editDashboardElement(
    dashboardId: string,
    elementId: string,
    body: DashboardCopilotRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(dashboardId, 'dashboard_id')
    validateId(elementId, 'element_id')
    return this.createRun('DashboardCopilotController_create', body, { dashboardId, elementId }, options)
  }

  /**
   * Stream a proposal for replacement text using the selected published scopes.
   * The proposal is returned in a typed `browser_draft` event.
   *
   * @example
   * ```ts
   * const draft = client.workflows.runs.createBrowserDraft({
   *   message: 'Rewrite this as a short reply.',
   *   subordinateSkillIds: [42],
   *   target: { id: 'reply', value: 'Thanks for sharing these notes.' },
   * })
   * for await (const event of draft) if (event.type === 'browser_draft') console.log(event.text)
   * ```
   */
  createBrowserDraft(
    body: BrowserDraftRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    return this.createRun('BrowserDraftController_create', body, {}, options)
  }

  /**
   * Start or continue an assistant discussion for a Context suggestion.
   *
   * @param suggestionId - ID of the suggestion to discuss.
   * @param body - Message and optional session ID to reuse on the next turn.
   * @param options.idempotencyKey - Client key for retrying a request safely.
   * @returns A stream of run events, including any proposed change awaiting approval.
   *
   * @example
   * ```ts
   * const stream = client.workflows.runs.createSuggestion('SUGGESTION_ID', {
   *   message: 'Explain the pros and cons of this change.',
   *   sessionId: 'suggestion-discussion',
   * })
   * for await (const event of stream) console.log(event.type)
   * ```
   */
  createSuggestion(
    suggestionId: string,
    body: ContextSuggestionRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(suggestionId, 'suggestion_id')
    return this.createRun('ContextSuggestionController_create', body, { suggestionId }, options)
  }

  /**
   * Answer a proposed change awaiting approval in a Context suggestion discussion.
   *
   * @param suggestionId - The suggestion discussed on the interrupted run.
   * @param runId - ID of the interrupted run.
   * @param body - Approval decision and the discussion session ID. An approval requires the exact `approvalTarget` from the pending event.
   * @param options.idempotencyKey - Client key for retrying a request safely.
   * @returns A stream of run events for the continuation.
   *
   * @example
   * ```ts
   * const stream = client.workflows.runs.resumeSuggestion('SUGGESTION_ID', 'RUN_ID', {
   *   decision: 'deny',
   *   sessionId: 'suggestion-discussion',
   * })
   * for await (const event of stream) console.log(event.type)
   * ```
   */
  resumeSuggestion(
    suggestionId: string,
    runId: string,
    body: ResumeRunRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(suggestionId, 'suggestion_id')
    validateId(runId, 'run_id')
    requireSessionId(body.sessionId)
    return this.createRun('ContextSuggestionController_resume', body, { suggestionId, runId }, options)
  }

  /**
   * Resume a run paused for approval, a connection, or credential renewal, and stream the continuation's events.
   *
   * The decision is the whole turn: send no `message` (a non-empty one is rejected).
   *
   * @param runId - Id of the interrupted run.
   * @param body - `sessionId` (the run's conversation id, required) and `decision`
   *   (`approve` / `deny` / `connected` / `cancelled` / `reauthorize`); optional `approvalTarget`.
   *   For `reauthorize`, send `interruptId` from `authorization_required` using a fresh credential for the same caller.
   * @param options.idempotencyKey - Client-supplied idempotency key; defaults to `body.runId` or a new uuid.
   * @returns A stream of run events.
   * @throws {ValidationError} When `sessionId` is blank, before any request is sent.
   *
   * @example
   * ```ts
   * const stream = client.workflows.runs.resume(runId, {
   *   decision: 'approve',
   *   sessionId,
   * })
   * for await (const event of stream) {
   *   if (event.type === 'token') process.stdout.write(event.content)
   * }
   * ```
   */
  resume(
    runId: string,
    body: ResumeRunRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(runId, 'run_id')
    requireSessionId(body.sessionId)
    return this.createRun('ResumeRunsController_create', body, { runId }, options)
  }

  /**
   * Cancel a run that is still in progress.
   *
   * @param runId - Run id to cancel.
   *
   * @example
   * ```ts
   * await client.workflows.runs.cancel(runId)
   * ```
   */
  async cancel(runId: string): Promise<void> {
    validateId(runId, 'run_id')
    await invokeWithRetry(this.config, this.http, 'RunLifecycleController_cancel', {
      pathParams: { runId },
      jsonBody: {},
    })
  }

  /**
   * Poll a run's buffered events once (the JSON transport, not SSE).
   *
   * @param runId - Run id.
   * @returns The poll response: `events` (each with its stream `id` and `type`), `cursor`,
   *   `status` and `done`.
   */
  async events(runId: string): Promise<RunEventsPollResponse> {
    validateId(runId, 'run_id')
    return (await invokeWithRetry(this.config, this.http, 'RunLifecycleController_events', {
      pathParams: { runId },
    })) as RunEventsPollResponse
  }

  /**
   * Supersede a run's current turn with a follow-up turn.
   *
   * The run is cancelled and `nextRun` starts as a new run on the same conversation.
   * On a run that has already finished nothing is cancelled, and `nextRun` simply
   * starts a follow-up turn. `nextRun.runId` is pinned (a new uuid when you do not
   * set one), so a retried request returns the same run instead of starting another.
   *
   * @param runId - Run id to interrupt.
   * @param nextRun - The follow-up turn: `message` and `sessionId` (the run's conversation id).
   * @param options.lastSeenEventId - Id of the last event you rendered, so the cancelled
   *   turn's saved output stops there.
   * @returns The new run (`runId`, `status`); follow it with {@link stream}.
   * @throws {ValidationError} When `nextRun.sessionId` is blank, before any request is sent.
   *
   * @example
   * ```ts
   * const { runId: nextRunId } = await client.workflows.runs.interrupt(runId, {
   *   message: 'Only count EMEA.',
   *   sessionId,
   * })
   * for await (const event of client.workflows.runs.stream(nextRunId)) {
   *   if (event.type === 'token') process.stdout.write(event.content)
   * }
   * ```
   */
  async interrupt(
    runId: string,
    nextRun: FollowUpRunRequest,
    options: { lastSeenEventId?: string } = {},
  ): Promise<RunAdmission> {
    validateId(runId, 'run_id')
    requireSessionId(nextRun.sessionId)
    const jsonBody = {
      nextRun: { ...nextRun, runId: nextRun.runId?.trim() || randomRunId() },
      ...(options.lastSeenEventId ? { lastSeenEventId: options.lastSeenEventId } : {}),
    }
    return (await invokeWithRetry(this.config, this.http, 'RunLifecycleController_interrupt', {
      pathParams: { runId },
      jsonBody,
    })) as RunAdmission
  }

  /**
   * Replace the turn of a run that is still queued (not yet started).
   *
   * @param runId - Queued run id.
   * @param nextRun - The replacement turn: `message` and `sessionId` (the run's conversation id).
   * @returns The edited run (`runId`, `status`).
   * @throws {ValidationError} When `nextRun.sessionId` is blank, before any request is sent.
   * @throws {ConflictError} When the run has already started.
   *
   * @example
   * ```ts
   * await client.workflows.runs.editQueued(queuedRunId, {
   *   message: 'Summarize last week instead.',
   *   sessionId,
   * })
   * ```
   */
  async editQueued(runId: string, nextRun: FollowUpRunRequest): Promise<RunAdmission> {
    validateId(runId, 'run_id')
    requireSessionId(nextRun.sessionId)
    return (await invokeWithRetry(this.config, this.http, 'RunLifecycleController_editQueued', {
      pathParams: { runId },
      jsonBody: { nextRun },
    })) as RunAdmission
  }

  /**
   * List active conversation runs across the organization.
   *
   * @param options.pageSize - Maximum items per page (default 50, max 100).
   * @param options.pageToken - Opaque token from a previous page.
   * @returns A page of active runs with session and status metadata.
   */
  active(options: {
    pageSize?: number
    pageToken?: string
  } = {}): Promise<Page<ActiveConversationRun>> {
    const pageSize = options.pageSize ?? 50
    validatePageSize(pageSize, RUNS_MAX_PAGE_SIZE)
    return this.activePage(pageSize, options.pageToken)
  }

  private async activePage(
    pageSize: number,
    pageToken: string | undefined,
  ): Promise<Page<ActiveConversationRun>> {
    return parseActiveRunsPage(
      await invokeWithRetry(this.config, this.http, 'RunLifecycleController_active', {
        query: activeRunsParams(pageSize, pageToken),
      }),
      (token: string) => this.activePage(pageSize, token),
    )
  }

  /**
   * Look up active runs for specific conversation sessions.
   *
   * @param sessionIds - Up to 100 session ids.
   * @returns Active runs matching any of the given sessions.
   * @throws {ValidationError} When more than 100 session ids are provided.
   */
  async activeBySession(sessionIds: readonly string[]): Promise<ActiveConversationRun[]> {
    const uniqueSessionIds = [...new Set(sessionIds.map((id) => id.trim()).filter(Boolean))]
    if (uniqueSessionIds.length > 100) {
      throw new ValidationError('sessionIds must contain at most 100 ids')
    }
    return parseActiveRunsArray(
      await invokeWithRetry(this.config, this.http, 'RunLifecycleController_activeBySession', {
        jsonBody: { sessionIds: uniqueSessionIds },
      }),
    )
  }

  /**
   * Reconnect to a run and stream its events.
   *
   * @param runId - Run id to follow.
   * @param options.lastEventId - The `id` of the last event you handled; the stream resumes
   *   after it. Omit to replay the run from its first event.
   * @returns A stream of run events.
   *
   * @example
   * ```ts
   * let lastEventId: string | undefined
   * for await (const event of client.workflows.runs.stream(runId, { lastEventId })) {
   *   if (event.type === 'token') process.stdout.write(event.content)
   *   lastEventId = event.id // after handling it: reconnect with it if the connection drops
   * }
   * ```
   */
  stream(runId: string, options: { lastEventId?: string } = {}): AgentRunStream {
    validateId(runId, 'run_id')
    const op = getOperation('RunLifecycleController_stream')
    const path = formatOperationPath('RunLifecycleController_stream', { runId })
    const lines = this.http.streamGet(path, undefined, {
      baseUrl: operationBaseUrl(this.http, op),
      headers: options.lastEventId ? { 'Last-Event-ID': options.lastEventId } : undefined,
    })
    return makeAgentRunStream(runId, this.parseEvents(lines))
  }

  /**
   * Stream a workflow builder turn. The editor can inspect other accessible workflows
   * and change the one identified by workflowId.
   *
   * @example
   * ```ts
   * for await (const event of client.workflows.runs.createCopilot(42, { message: 'Explain this draft.' })) {
   *   console.log(event.type)
   * }
   * ```
   */
  createCopilot(
    workflowId: number | string,
    body: WorkflowCopilotRunCreateRequest,
    options: { idempotencyKey?: string } = {},
  ): AgentRunStream {
    validateId(workflowId, 'workflow_id')
    return this.createRun('PublicWorkflowCopilotController_create', body, { workflowId }, options)
  }

  private createRun(
    operationId: OperationId,
    body: AgentRunCreateRequest | SkillRunCreateRequest | ModusRunCreateRequest | BrowserDraftRunCreateRequest | ContextSuggestionRunCreateRequest | DashboardAssistantRunCreateRequest | DashboardCopilotRunCreateRequest | ResumeRunRequest,
    pathParams: Record<string, unknown>,
    options: { idempotencyKey?: string },
  ): AgentRunStream {
    const runId = options.idempotencyKey?.trim() || body.runId?.trim() || randomRunId()
    const sessionId = sessionIdFromBody(body as { sessionId?: string })
    const op = getOperation(operationId)
    const path = formatOperationPath(operationId, pathParams)
    const lines = this.http.streamPost(path, {
      ...body,
      sessionId,
      streamProtocolVersion: 2,
    }, {
      baseUrl: operationBaseUrl(this.http, op),
      headers: { 'Idempotency-Key': runId },
    })
    return makeAgentRunStream(runId, this.parseEvents(lines))
  }

  private async *parseEvents(lines: AsyncIterable<string>): AsyncGenerator<RunEvent> {
    yield* parseSseStream(lines)
  }
}
