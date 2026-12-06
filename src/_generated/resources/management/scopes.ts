// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../_pagination.js'
import { asRecord, invokeWithRetry, omitUndefined } from '../../../_request.js'
import { validateId, validatePageSize } from '../../../_validation.js'
import type {
  CreatePersonalAssistant,
  PersonalAssistant,
  PersonalAssistantId,
  TransferAssistantOwnership,
  UpdatePersonalAssistant,
} from '../../../types/assistants.js'
import type {
  McpExposureCatalog,
  McpExposureCatalogRequest,
} from '../../../management/scopes/mcp-exposure-catalog.js'
import type {
  Scope,
  ScopeCachedDescription,
  ScopeGenerateDescriptionRequest,
  ScopeGeneratedDescription,
  ScopeGoalOptions,
  ScopeMcpConnection,
  ScopeMcpConnectionDetail,
  ScopeMcpConnectionList,
  ScopeMcpCreateRequest,
  ScopeMcpDiscoverRequest,
  ScopeMcpDiscoverResponse,
  ScopeVariationList,
  ScopeWriteApprovals,
  SelectableCallTarget,
  SetScopeWriteApproval,
} from '../../../types/scopes.js'
import type { VariationView } from '../../../types/views.js'

/** Generated base for the management `scopes` resource. */
export class ScopesResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List scopes.
   *
   * Returns a paginated page of scopes the caller can at least `use`. Scopes the caller cannot see
   * are filtered out. Pagination uses an opaque token returned in `nextPageToken`.
   *
   * **Requires:** `scopes:read`
   *
   * @param options.pageSize - Items per page. Defaults to 25.
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   * @param options.search - Case-insensitive substring filter on scope name.
   * @param options.view - Variation view. `active` reads the deployed version, or the latest draft
   *   when nothing is published. `draft` reads the latest builder snapshot. `published` reads only
   *   the published version, and only scopes you can use.
   * @param options.managerId - Return only scopes supervised by this manager scope id.
   * @returns A page of scopes.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * for await (const scope of (await mgmt.scopes.list()).autoPagingIter()) {
   *   console.log(scope.id, scope.name, scope.status)
   * }
   * ```
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    search?: string
    view?: VariationView
    managerId?: number
  } = {}): Promise<Page<Scope>> {
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize)
    return this.listPage(pageSize, options.pageToken, options.search, options.view, options.managerId)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    search?: string,
    view?: VariationView,
    managerId?: number,
  ): Promise<Page<Scope>> {
    const extra: Record<string, string | number> = {}
    if (search !== undefined) extra.search = search
    if (view !== undefined) extra.view = view
    if (managerId !== undefined) extra.managerId = managerId
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'ScopesController_list', {
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'scopes',
      (raw) => raw as Scope,
      (token) => this.listPage(pageSize, token, search, view, managerId),
    )
  }

  /**
   * Get a scope.
   *
   * Returns a scope. `view=active` (default) is the deployed version, or the latest draft when
   * nothing is published. `view=draft` is the latest edits. `view=published` is only the published
   * version, and only if you can use the scope. Returns 404 if you cannot access it.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   * @param options.view - Which version to read. Defaults to `active`. `published` is only the
   *   published version, and only if you can use the scope.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const scope = await mgmt.scopes.get('PLACEHOLDER_SCOPE_ID')
   * console.log(scope.name, scope.status)
   * ```
   */
  async get(
    scopeId: number | string,
    options: { view?: VariationView } = {},
  ): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_get', {
      pathParams: { id: scopeId },
      query: { view: options.view },
    })
    return data as Scope
  }

  /**
   * Delete a scope.
   *
   * Deletes a scope. The scope can be restored later with POST /scopes/{id}/restore. Returns 404 if
   * the scope does not exist or is already deleted.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * await mgmt.scopes.delete('PLACEHOLDER_SCOPE_ID')
   * ```
   */
  async delete(scopeId: number | string): Promise<void> {
    validateId(scopeId, 'scope_id')
    await invokeWithRetry(this.config, this.http, 'ScopesController_delete', {
      pathParams: { id: scopeId },
    })
  }

  /**
   * Preview MCP exposure catalog.
   *
   * Lists tools this scope can expose to MCP clients. A field you send replaces the current draft;
   * a field you omit stays as stored. Nothing is saved. Entries you cannot access are left out, and
   * stored selections on them are counted in hiddenSelectedCount.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   * @param request - Request body; see `McpExposureCatalogRequest`.
   *
   * @example
   * ```ts
   * const catalog = await mgmt.scopes.mcpExposureCatalog(42, {})
   * catalog.discoveryAllowed
   * ```
   */
  async mcpExposureCatalog(
    scopeId: number | string,
    request: McpExposureCatalogRequest,
  ): Promise<McpExposureCatalog> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_mcpExposureCatalog', {
      pathParams: { id: scopeId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as McpExposureCatalog
  }

  /**
   * Restore a deleted scope.
   *
   * Restores a previously deleted scope and returns it. Restoring a scope that is already active
   * returns it unchanged.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   */
  async restore(scopeId: number | string): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_restore', {
      pathParams: { id: scopeId },
      jsonBody: {},
    })
    return data as Scope
  }

  /**
   * Cancel ownership transfer.
   *
   * Cancels a pending ownership transfer. The current owner may cancel, the pending recipient may
   * decline, and for a scope with no owner an organization owner may cancel.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   */
  async cancelOwnershipTransfer(scopeId: number | string): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_cancelOwnershipTransfer', {
      pathParams: { id: scopeId },
    })
    return data as Scope
  }

  /**
   * Accept ownership transfer.
   *
   * Accepts a pending ownership transfer. Only the pending recipient may invoke this action.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   */
  async acceptOwnershipTransfer(scopeId: number | string): Promise<Scope> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_acceptOwnershipTransfer', {
      pathParams: { id: scopeId },
      jsonBody: {},
    })
    return data as Scope
  }

  /**
   * List scope versions.
   *
   * Lists a scope's versions, newest first. Returns 404 if you cannot access the scope.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   * @param options.limit - Max versions to return. Defaults to 100 and is capped there.
   */
  async listVariations(
    scopeId: number | string,
    options: { limit?: number } = {},
  ): Promise<ScopeVariationList> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_listVariations', {
      pathParams: { id: scopeId },
      query: { limit: options.limit },
    })
    return data as ScopeVariationList
  }

  /**
   * List the tools an MCP server advertises.
   *
   * Stateless discovery — connects to the supplied MCP URL with the supplied auth config and
   * returns the advertised tool definitions. No connection row is persisted.
   *
   * **Requires:** `scopes:write`
   *
   * @param request - Request body; see `ScopeMcpDiscoverRequest`.
   */
  async discoverMcpConnections(request: ScopeMcpDiscoverRequest): Promise<ScopeMcpDiscoverResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ScopeMcpConnectionsController_discover', {
      jsonBody: request,
    })
    return data as ScopeMcpDiscoverResponse
  }

  /**
   * Test + save an MCP connection on a scope.
   *
   * Three-step saga: validate the MCP URL (SSRF/shape check), list tools, persist auth credentials
   * in AWS Secrets Manager, then write the snapshot row. On snapshot-insert failure the secret is
   * rolled back. Returns the persisted connection summary.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   * @param request - Request body; see `ScopeMcpCreateRequest`.
   */
  async createMcpConnection(
    scopeId: number | string,
    request: ScopeMcpCreateRequest,
  ): Promise<ScopeMcpConnection> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeMcpConnectionsController_create', {
      pathParams: { id: scopeId },
      jsonBody: request,
    })
    return data as ScopeMcpConnection
  }

  /**
   * List MCP connections attached to a scope.
   *
   * Returns the scope’s MCP connections, newest first. The caller must be able to use the scope.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   */
  async listMcpConnections(scopeId: number | string): Promise<ScopeMcpConnectionList> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeMcpConnectionsController_list', {
      pathParams: { id: scopeId },
    })
    return data as ScopeMcpConnectionList
  }

  /**
   * Read a single MCP connection.
   *
   * Returns the full snapshot (including the rich tool definitions with input schemas) for one MCP
   * connection on a scope. Caller must at least `use` the scope. Requires `scopes:read`.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   * @param connectionId - MCP connection UUID.
   */
  async getMcpConnection(
    scopeId: number | string,
    connectionId: number | string,
  ): Promise<ScopeMcpConnectionDetail> {
    validateId(scopeId, 'scope_id')
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeMcpConnectionsController_get', {
      pathParams: { id: scopeId, connId: connectionId },
    })
    return data as ScopeMcpConnectionDetail
  }

  /**
   * Fetch the cached generated description for a scope.
   *
   * Returns the latest generated description for the requested variation, or the active variation
   * if omitted. Returns null when no description exists. Requires access to the scope.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   * @param options.variationId - Variation UUID. When omitted, the scope's active variation is
   *   used.
   */
  async getGeneratedDescription(
    scopeId: number | string,
    options: { variationId?: string } = {},
  ): Promise<ScopeCachedDescription> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeDescriptionController_getGenerated', {
      pathParams: { id: scopeId },
      query: { variationId: options.variationId },
    })
    return data as ScopeCachedDescription
  }

  /**
   * Generate a scope description.
   *
   * Synchronously generates an AI description for the scope's configuration via the LLM gateway. If
   * a description already exists for the target variation and `force=false`, the cached value is
   * returned without invoking the LLM (`cached: true`). Requires manage permission on the scope.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   * @param request - Request body; see `ScopeGenerateDescriptionRequest`.
   */
  async generateDescription(
    scopeId: number | string,
    request: ScopeGenerateDescriptionRequest,
  ): Promise<ScopeGeneratedDescription> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeDescriptionController_generate', {
      pathParams: { id: scopeId },
      jsonBody: request,
    })
    return data as ScopeGeneratedDescription
  }

  /**
   * List selectable call targets.
   *
   * Lists scopes that the given scope may call.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   */
  async listSelectableCallTargets(scopeId: number | string): Promise<SelectableCallTarget[]> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_selectableCallTargets', {
      pathParams: { id: scopeId },
    })
    return data as SelectableCallTarget[]
  }

  /**
   * Suggest scope goals.
   *
   * Drafts example goals from the connections the caller can use and the scope purpose. The caller
   * must be able to manage the scope.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   */
  async getGoalOptions(scopeId: number | string): Promise<ScopeGoalOptions> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeGoalOptionsController_get', {
      pathParams: { id: scopeId },
    })
    return data as ScopeGoalOptions
  }

  /**
   * List assistants.
   *
   * Lists assistants the caller can use or manage, including their conversation identifiers.
   *
   * **Requires:** `scopes:read`
   */
  async listAssistants(): Promise<PersonalAssistant[]> {
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_list')
    return data as PersonalAssistant[]
  }

  /**
   * Create an assistant.
   *
   * Creates an assistant owned by the authenticated person and publishes its scope.
   *
   * **Requires:** `scopes:write`
   *
   * @param request - Request body; see `CreatePersonalAssistant`.
   */
  async createAssistant(request: CreatePersonalAssistant): Promise<PersonalAssistantId> {
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_create', {
      jsonBody: request,
    })
    return data as PersonalAssistantId
  }

  /**
   * Update an assistant.
   *
   * Updates an assistant the authenticated person is allowed to manage.
   *
   * **Requires:** `scopes:write`
   *
   * @param assistantId - Assistant UUID.
   * @param request - Request body; see `UpdatePersonalAssistant`.
   */
  async updateAssistant(
    assistantId: number | string,
    request: UpdatePersonalAssistant,
  ): Promise<PersonalAssistantId> {
    validateId(assistantId, 'assistant_id')
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_update', {
      pathParams: { id: assistantId },
      jsonBody: request,
    })
    return data as PersonalAssistantId
  }

  /**
   * Delete an assistant.
   *
   * Deletes an assistant owned or managed by the authenticated person.
   *
   * **Requires:** `scopes:write`
   *
   * @param assistantId - Assistant UUID.
   */
  async deleteAssistant(assistantId: number | string): Promise<void> {
    validateId(assistantId, 'assistant_id')
    await invokeWithRetry(this.config, this.http, 'AssistantsController_remove', {
      pathParams: { id: assistantId },
    })
  }

  /**
   * Request assistant ownership transfer.
   *
   * Requests transfer of this assistant and its connected scope to another organization member. The
   * caller must own both. Ownership changes together when the recipient accepts. Personal
   * assistants cannot be transferred.
   *
   * **Requires:** `scopes:write`
   *
   * @param assistantId - Assistant UUID.
   * @param request - Request body; see `TransferAssistantOwnership`.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement();
   * // Authenticate as the current owner.
   * const result = await mgmt.scopes.requestAssistantOwnershipTransfer("6af0d61e-6e80-46e3-9a2a-5a4378ce5a86", { newOwnerUserId: "user_recipient" });
   * console.log(result.id);
   * ```
   */
  async requestAssistantOwnershipTransfer(
    assistantId: number | string,
    request: TransferAssistantOwnership,
  ): Promise<PersonalAssistantId> {
    validateId(assistantId, 'assistant_id')
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_requestOwnershipTransfer', {
      pathParams: { id: assistantId },
      jsonBody: request,
    })
    return data as PersonalAssistantId
  }

  /**
   * Accept assistant ownership transfer.
   *
   * Accepts a pending transfer as its recipient, becoming owner of the assistant and its connected
   * scope together.
   *
   * **Requires:** `scopes:write`
   *
   * @param assistantId - Assistant UUID.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement();
   * // Authenticate as the recipient.
   * const result = await mgmt.scopes.acceptAssistantOwnershipTransfer("6af0d61e-6e80-46e3-9a2a-5a4378ce5a86");
   * console.log(result.id);
   * ```
   */
  async acceptAssistantOwnershipTransfer(assistantId: number | string): Promise<PersonalAssistantId> {
    validateId(assistantId, 'assistant_id')
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_acceptOwnershipTransfer', {
      pathParams: { id: assistantId },
      jsonBody: {},
    })
    return data as PersonalAssistantId
  }

  /**
   * Cancel assistant ownership transfer.
   *
   * Cancels the pending assistant and scope transfer. The owner can cancel and the recipient can
   * decline. Neither owner changes.
   *
   * **Requires:** `scopes:write`
   *
   * @param assistantId - Assistant UUID.
   *
   * @example
   * ```ts
   * const mgmt = new ModusManagement();
   * // Authenticate as the owner or recipient.
   * const result = await mgmt.scopes.cancelAssistantOwnershipTransfer("6af0d61e-6e80-46e3-9a2a-5a4378ce5a86");
   * console.log(result.id);
   * ```
   */
  async cancelAssistantOwnershipTransfer(assistantId: number | string): Promise<PersonalAssistantId> {
    validateId(assistantId, 'assistant_id')
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_cancelOwnershipTransfer', {
      pathParams: { id: assistantId },
    })
    return data as PersonalAssistantId
  }

  /**
   * Get saved tool approvals.
   *
   * Lists the individual tools allowed without confirmation for you and workflows you own that use
   * this scope. Requires use access to the scope.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   *
   * @example
   * ```ts
   * const approvals = await mgmt.scopes.writeApprovals(42)
   * console.log(approvals.actions)
   * ```
   */
  async writeApprovals(scopeId: number | string): Promise<ScopeWriteApprovals> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_writeApprovals', {
      pathParams: { id: scopeId },
    })
    return data as ScopeWriteApprovals
  }

  /**
   * Set a saved tool approval.
   *
   * Allows or revokes one tool for you and workflows you own that use this scope, including with
   * different inputs. Requires use access. Other users keep their own approvals. Takes effect on
   * subsequent runs without publishing. Other tools and explicit publish or workflow approval steps
   * still require a decision.
   *
   * **Requires:** `scopes:invoke`
   *
   * @param scopeId - Numeric scope id.
   * @param request - Request body; see `SetScopeWriteApproval`.
   *
   * @example
   * ```ts
   * // Remember one tool for you and workflows you own in this scope.
   * const approvals = await mgmt.scopes.setWriteApproval(42, {
   *   tool: { toolName: "PLACEHOLDER_TOOL_NAME" }, allowed: true,
   * })
   * console.log(approvals.actions)
   * // Set allowed to false to ask again.
   * ```
   */
  async setWriteApproval(
    scopeId: number | string,
    request: SetScopeWriteApproval,
  ): Promise<ScopeWriteApprovals> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopesController_setWriteApproval', {
      pathParams: { id: scopeId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ScopeWriteApprovals
  }
}
