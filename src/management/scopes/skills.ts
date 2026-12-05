import { ScopesResourceBase } from '../../_generated/resources/management/scopes.js'
import type { OperationId } from '../../_generated/operations.js'
import { updateBody, updateMaskQuery } from '../../_query.js'
import { asRecord, invokeWithRetry, omitUndefined } from '../../_request.js'
import { validateId } from '../../_validation.js'
import { ScopeConversationsResource } from '../../resources/scopes/conversations.js'
import type { Scope } from '../../types/scopes.js'
import {
  accessConfigBodyForCreate,
  accessConfigBodyForUpdate,
} from '../_access-config.js'
import type { components } from '../../_generated/v1.js'
import type { JsonObjectListInput } from '../types/json-blob.js'
import type { ToolsetInput } from '../types/toolset.js'
import { ScopeMemoriesResource } from './memories.js'
import { ScopeEvaluationsResource } from './evaluations.js'
import { ScopeInterfacesResource } from './interfaces.js'
import { ScopeAccessRequestsResource } from './access-requests.js'
import { ScopeSupervisionResource } from './supervision.js'

/** The canonical `/api/v1/scopes` management operationIds. */
interface ManagementScopesOperations {
  readonly list: OperationId
  readonly get: OperationId
  readonly create: OperationId
  readonly update: OperationId
  readonly deploy: OperationId
  readonly applySelectionOps: OperationId
  readonly delete: OperationId
  readonly restore: OperationId
  readonly requestOwnershipTransfer: OperationId
  readonly cancelOwnershipTransfer: OperationId
  readonly acceptOwnershipTransfer: OperationId
  readonly patchMcpConfig: OperationId
  readonly getVariation: OperationId
}

/** A connectionSet row from `scopes.get`, or a plain `{ connection_id, preferences }` object. */
type ConnectionSetRowInput = components['schemas']['ConnectionSetItemDto']

const MANAGEMENT_SCOPE_OPERATIONS: ManagementScopesOperations = {
  list: 'ScopesController_list',
  get: 'ScopesController_get',
  create: 'ScopesController_create',
  update: 'ScopesController_update',
  deploy: 'ScopesController_deploy',
  applySelectionOps: 'ScopesController_applySelectionOps',
  delete: 'ScopesController_delete',
  restore: 'ScopesController_restore',
  requestOwnershipTransfer: 'ScopesController_requestOwnershipTransfer',
  cancelOwnershipTransfer: 'ScopesController_cancelOwnershipTransfer',
  acceptOwnershipTransfer: 'ScopesController_acceptOwnershipTransfer',
  patchMcpConfig: 'ScopesController_patchMcpConfig',
  getVariation: 'ScopesController_getVariation',
}

function parseScope(raw: unknown): Scope {
  return raw as Scope
}

export interface CreateScopeOptions {
  name: string
  description?: string
  expectedOutput?: string
  instructions?: string[]
  toolset?: ToolsetInput
  model?: string
  connectionSet?: ReadonlyArray<ConnectionSetRowInput>
  contextSelections?: JsonObjectListInput
  includeOwnLearnings?: boolean
  includeOrgLearnings?: boolean
  interfaces?: JsonObjectListInput
  guardrails?: string[]
}

/** @deprecated Use `CreateScopeOptions` instead. */
export type CreateSkillOptions = CreateScopeOptions

export interface UpdateScopeOptions {
  name?: string
  description?: string
  expectedOutput?: string
  instructions?: string[]
  toolset?: ToolsetInput
  model?: string
  connectionSet?: ReadonlyArray<ConnectionSetRowInput>
  contextSelections?: JsonObjectListInput
  interfaces?: JsonObjectListInput
  guardrails?: string[]
  /** Numeric id of the manager scope, or `null` to detach from the current manager. */
  managerId?: number | null
  evaluations?: JsonObjectListInput
  supervisionSubordinateDescriptions?: Record<string, string>
  updateMask?: string
}

/** @deprecated Use `UpdateScopeOptions` instead. */
export type UpdateSkillOptions = UpdateScopeOptions

/**
 * Full CRUD and lifecycle for Modus scopes.
 *
 * Call path: `mgmt.scopes` after `new ModusManagement(...)`.
 */
export class ManagementScopesResource extends ScopesResourceBase {
  protected readonly ops: ManagementScopesOperations = MANAGEMENT_SCOPE_OPERATIONS

  /**
   * Conversations for a scope.
   *
   * @param scopeId - Scope id.
   * @returns A conversations resource scoped to the scope.
   */
  conversations(scopeId: number | string): ScopeConversationsResource {
    return new ScopeConversationsResource(this.http, this.config, scopeId)
  }

  /**
   * Long-term memories for a scope.
   *
   * @param scopeId - Scope id.
   * @returns A memories resource scoped to the scope.
   */
  memories(scopeId: number | string): ScopeMemoriesResource {
    return new ScopeMemoriesResource(this.http, this.config, scopeId)
  }

  /**
   * Evaluations for a scope.
   *
   * @param scopeId - Scope id.
   * @returns An evaluations resource scoped to the scope.
   */
  evaluations(scopeId: number | string): ScopeEvaluationsResource {
    return new ScopeEvaluationsResource(this.http, this.config, scopeId)
  }

  /**
   * Supervision (subordinate scopes) for a scope.
   *
   * @param scopeId - Scope id.
   * @returns A supervision resource scoped to the scope.
   */
  supervision(scopeId: number | string): ScopeSupervisionResource {
    return new ScopeSupervisionResource(this.http, this.config, scopeId)
  }

  /**
   * Slack and Microsoft Teams interfaces for a scope.
   *
   * @param scopeId - Scope id.
   * @returns An interfaces resource scoped to the scope.
   */
  interfaces(scopeId: number | string): ScopeInterfacesResource {
    return new ScopeInterfacesResource(this.http, this.config, scopeId)
  }

  /**
   * Request access or review requests as the scope owner.
   * @param scopeId - The scope to request or review access to.
   * @returns Access request operations for that scope.
   * @example
   * ```ts
   * await mgmt.scopes.accessRequests(42).create({ permission: 'use' })
   * ```
   */
  accessRequests(scopeId: number | string): ScopeAccessRequestsResource {
    return new ScopeAccessRequestsResource(this.http, this.config, scopeId)
  }

  /**
   * Create a new scope in the organization.
   *
   * @param options.name - Display name for the scope.
   * @param options.description - Optional description.
   * @param options.instructions - Optional system instructions.
   * @param options.model - Optional model id.
   * @param options.toolset - Optional tool selection for the scope.
   * @param options.includeOwnLearnings - Whether the scope reads what is taught while using it. Defaults to true.
   * @param options.includeOrgLearnings - Whether create adds the org-wide learnings path (`auto_generated:org`) to the scope's selections. Defaults to true; not applied when `contextSelections` already mention learnings or are context filters without a rule-based query. `false` only skips that addition: selections that already name the path still read org-wide learnings.
   * @param options.guardrails - Runtime guardrail labels (for example `"no-pii"`). Omit to create with no guardrails.
   * @returns The created scope (draft).
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const scope = await mgmt.scopes.create({ name: 'Support assistant', model: 'claude-sonnet-5' })
   * console.log(scope.id, scope.name)
   * ```
   */
  async create(options: CreateScopeOptions): Promise<Scope> {
    const body = omitUndefined({
      name: options.name,
      description: options.description,
      expectedOutput: options.expectedOutput,
      instructions: options.instructions,
      toolset: options.toolset,
      model: options.model,
      connectionSet: options.connectionSet,
      contextSelections: options.contextSelections,
      includeOwnLearnings: options.includeOwnLearnings,
      includeOrgLearnings: options.includeOrgLearnings,
      interfaces: options.interfaces,
      accessConfig: accessConfigBodyForCreate(options.guardrails),
    })
    const data = await invokeWithRetry(this.config, this.http, this.ops.create, {
      jsonBody: body,
    })
    return parseScope(data)
  }

  /**
   * Update a scope's configuration.
   *
   * Only the fields you pass are changed. To clear a field, name it in
   * `updateMask` (comma-separated field names) and leave its argument unset:
   * it is sent as `null`.
   *
   * @param scopeId - Numeric scope id.
   * @param options.guardrails - Guardrail labels to set. Fetches the current scope first to merge. Pass `[]` to clear all.
   * @param options.managerId - Numeric id of the manager scope to move this scope under, or `null`
   *   to detach it. Send it alone: the server rejects it combined with other fields.
   * @param options.updateMask - Comma-separated field names to update or clear.
   * @returns The updated scope.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const scope = await mgmt.scopes.update('PLACEHOLDER_SCOPE_ID', {
   *   description: 'Answers billing questions for enterprise customers.',
   * })
   * ```
   */
  async update(scopeId: number | string, options: UpdateScopeOptions = {}): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const accessConfig = await accessConfigBodyForUpdate(options.guardrails, async () =>
      asRecord(
        await invokeWithRetry(this.config, this.http, this.ops.get, {
          pathParams: { id: scopeId },
        }),
      ),
    )
    const fields = {
      name: options.name,
      description: options.description,
      expectedOutput: options.expectedOutput,
      instructions: options.instructions,
      toolset: options.toolset,
      model: options.model,
      connectionSet: options.connectionSet,
      contextSelections: options.contextSelections,
      interfaces: options.interfaces,
      accessConfig,
      managerId: options.managerId,
      evaluations: options.evaluations,
      supervisionSubordinateDescriptions: options.supervisionSubordinateDescriptions,
    }
    const body = updateBody(fields, options.updateMask)
    const data = await invokeWithRetry(this.config, this.http, this.ops.update, {
      pathParams: { id: scopeId },
      query: updateMaskQuery(options.updateMask),
      jsonBody: body,
    })
    return parseScope(data)
  }

  /**
   * Publish the current draft of a scope.
   *
   * @param scopeId - Scope id.
   * @returns The published scope.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const scope = await mgmt.scopes.create({ name: 'Support assistant' })
   * const published = await mgmt.scopes.deploy(scope.id)
   * console.log(published.status)
   * ```
   */
  async deploy(scopeId: number | string): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, this.ops.deploy, {
        pathParams: { id: scopeId },
        jsonBody: {},
      }),
    )
    return parseScope(data.scope)
  }

  /**
   * Apply selection changes to a scope.
   *
   * Pass `validateOnly: true` to run the same checks and return the scope that would
   * be saved, without writing. Set a connection with `setConnectionPreferences` and
   * remove it with `removeConnection`. To add one built-in tool action, pass
   * `{ op: "enableToolAction", tool: "visualization_creator", action: "report_generation" }`.
   *
   * @param scopeId - Scope id.
   * @param ops - Selection changes, applied in order.
   * @param options.toolset - The scope toolset after the edit, when the edit changed it.
   * @param options.validateOnly - When true, check and return the planned scope without writing.
   * @returns The scope, or the scope that would be saved when `validateOnly` is true.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const preview = await mgmt.scopes.applySelectionOps(42, [{
   *   op: 'setConnectionPreferences',
   *   connectionId: '11111111-1111-4111-8111-111111111111',
   *   preferences: { schemaVersion: 2, mode: 'all', include: [], exclude: [] },
   * }], { validateOnly: true })
   * console.log(preview.id)
   * ```
   */
  async applySelectionOps(
    scopeId: number | string,
    ops: ReadonlyArray<Record<string, unknown>>,
    options?: { toolset?: Record<string, unknown>; validateOnly?: boolean },
  ): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, this.ops.applySelectionOps, {
      pathParams: { id: scopeId },
      jsonBody: omitUndefined({
        ops,
        toolset: options?.toolset,
        validateOnly: options?.validateOnly ? true : undefined,
      }),
    })
    return parseScope(data)
  }

  /**
   * Start transferring ownership of a scope to another organization member.
   *
   * The current owner calls this, and the recipient accepts. A scope with no owner (one
   * created with a service-account token) can be given one by an organization owner;
   * assigning yourself takes effect at once.
   *
   * @param scopeId - Scope id.
   * @param options.newOwnerUserId - User id of the proposed new owner.
   * @returns The scope with a pending ownership transfer.
   */
  async requestOwnershipTransfer(
    scopeId: number | string,
    options: { newOwnerUserId: string },
  ): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(
      this.config,
      this.http,
      this.ops.requestOwnershipTransfer,
      {
        pathParams: { id: scopeId },
        jsonBody: omitUndefined({ newOwnerUserId: options.newOwnerUserId }),
      },
    )
    return parseScope(data)
  }

  /**
   * Update MCP server configuration for a scope.
   *
   * @param scopeId - Scope id.
   * @param options.mcpConfig - MCP configuration object.
   */
  async patchMcpConfig(
    scopeId: number | string,
    options: { mcpConfig: Record<string, unknown> },
  ): Promise<void> {
    validateId(scopeId, 'scope_id')
    await invokeWithRetry(this.config, this.http, this.ops.patchMcpConfig, {
      pathParams: { id: scopeId },
      jsonBody: omitUndefined({ config: options.mcpConfig }),
    })
  }

  /**
   * Retrieve a specific scope variation by uid.
   *
   * @param scopeId - Scope id.
   * @param options.variationUid - Variation uid.
   * @returns The scope variation.
   */
  async getVariation(
    scopeId: number | string,
    options: { variationUid: string },
  ): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    validateId(options.variationUid, 'variation_uid')
    const data = await invokeWithRetry(this.config, this.http, this.ops.getVariation, {
      pathParams: { id: scopeId, variationUid: options.variationUid },
    })
    return parseScope(data)
  }
}
