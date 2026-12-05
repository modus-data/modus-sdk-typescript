// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../../_pagination.js'
import { asRecord, invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId, validatePageSize } from '../../../../_validation.js'
import type {
  ContextItem,
  ContextItemDeletion,
  CreateScopeCustomContent,
  CreateScopeUserContent,
  ScopeContextItem,
  ScopeContextItemMutation,
  UpdateScopeContextItem,
} from '../../../../types/context.js'

/** Generated base for the consumption `scopes.contextItems` resource. */
export class ScopesContextItemsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
    protected readonly scopeId: number | string,
  ) {}

  /**
   * List accessible context items.
   *
   * Lists context items readable by the caller in the current organization, including items outside
   * the scope selection. Requires the scope’s list action. Results are paginated by UID.
   *
   * **Requires:** `scopes:invoke`, `context:read`
   *
   * @param options.pageSize - Items per page. Defaults to 25.
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   * @param options.view - Scope version to use. Draft access requires permission to manage the
   *   scope.
   * @param options.contextTypes - Filter by one or more context types (repeat the query param).
   *   Example: `?contextTypes=note&contextTypes=saved_query`.
   * @param options.topics - Filter by topic tag.
   * @param options.searchQuery - Word search: returns rows that contain every word of the query,
   *   case-insensitive.
   * @returns A page of contextItems.
   *
   * @example
   * const page = await client.scopes.contextItems(42).list({ pageSize: 20 })
   * console.log(page.items)
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    view?: string
    contextTypes?: readonly string[]
    topics?: readonly string[]
    searchQuery?: string
  } = {}): Promise<Page<ContextItem>> {
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize, 200)
    return this.listPage(pageSize, options.pageToken, options.view, options.contextTypes, options.topics, options.searchQuery)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    view?: string,
    contextTypes?: readonly string[],
    topics?: readonly string[],
    searchQuery?: string,
  ): Promise<Page<ContextItem>> {
    validateId(this.scopeId, 'scope_id')
    const extra: Record<string, string | readonly string[]> = {}
    if (view !== undefined) extra.view = view
    if (contextTypes !== undefined) extra.contextTypes = contextTypes
    if (topics !== undefined) extra.topics = topics
    if (searchQuery !== undefined) extra.searchQuery = searchQuery
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'ScopeContextItemsController_list', {
        pathParams: { id: this.scopeId },
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'contextItems',
      (raw) => raw as ContextItem,
      (token) => this.listPage(pageSize, token, view, contextTypes, topics, searchQuery),
    )
  }

  /**
   * Get a context item.
   *
   * Returns an item’s content and metadata, including upload processing status. Requires the
   * scope’s get action and the caller’s current read access. The item need not be selected into the
   * scope.
   *
   * **Requires:** `scopes:invoke`, `context:read`
   *
   * @param itemId - Context item UID.
   * @param options.view - Scope version to use. Draft access requires permission to manage the
   *   scope.
   *
   * @example
   * const item = await client.scopes.contextItems(42).get('item-uid')
   * console.log(item.content)
   */
  async get(
    itemId: number | string,
    options: { view?: string } = {},
  ): Promise<ScopeContextItem> {
    validateId(itemId, 'item_id')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeContextItemsController_get', {
      pathParams: { id: this.scopeId, itemId },
      query: { view: options.view },
    })
    return data as ScopeContextItem
  }

  /**
   * Create user content through a scope.
   *
   * Creates a note, link, saved query or file upload using the caller’s permissions. Requires
   * create_user_content in the scope. Returns whether its current selection includes the new item;
   * does not change or deploy that selection.
   *
   * **Requires:** `scopes:invoke`, `context:write`
   *
   * @param request - Request body; see `CreateScopeUserContent`.
   * @param options.view - Scope version to use. Draft access requires permission to manage the
   *   scope.
   *
   * @example
   * const item = await client.scopes.contextItems(42).createUserContent({ kind: 'note', note: { title: 'Decision', content: 'Use weekly reporting.' } })
   * console.log(item.contextItemId, item.inScope)
   */
  async createUserContent(
    request: CreateScopeUserContent,
    options: { view?: string } = {},
  ): Promise<ScopeContextItemMutation> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeContextItemsController_createUserContent', {
      pathParams: { id: this.scopeId },
      query: { view: options.view },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ScopeContextItemMutation
  }

  /**
   * Create custom context through a scope.
   *
   * Creates a new custom source, collection, entity, field or entity samples. Requires
   * create_custom in the scope. Returns the new UID and whether the scope selects it. Does not
   * overwrite an existing item.
   *
   * **Requires:** `scopes:invoke`, `context:write`
   *
   * @param request - Request body; see `CreateScopeCustomContent`.
   * @param options.view - Scope version to use. Draft access requires permission to manage the
   *   scope.
   *
   * @example
   * const item = await client.scopes.contextItems(42).createCustom({ kind: 'source', sourceId: 'crm', name: 'CRM' })
   * console.log(item.contextItemId)
   */
  async createCustom(
    request: CreateScopeCustomContent,
    options: { view?: string } = {},
  ): Promise<ScopeContextItemMutation> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeContextItemsController_createCustom', {
      pathParams: { id: this.scopeId },
      query: { view: options.view },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ScopeContextItemMutation
  }

  /**
   * Edit a context item.
   *
   * Edits any context item the caller can manage, including newly created items outside the scope
   * selection. Requires update in the scope. Preserves system-managed content fields; use the
   * custom payload for custom items. Returns whether the updated item matches the selection used
   * for composed context.
   *
   * **Requires:** `scopes:invoke`, `context:write`
   *
   * @param itemId - Context item UID.
   * @param request - Request body; see `UpdateScopeContextItem`.
   * @param options.view - Scope version to use. Draft access requires permission to manage the
   *   scope.
   *
   * @example
   * const result = await client.scopes.contextItems(42).update('item-uid', { content: { title: 'Updated decision' } })
   * console.log(result.inScope)
   */
  async update(
    itemId: number | string,
    request: UpdateScopeContextItem,
    options: { view?: string } = {},
  ): Promise<ScopeContextItemMutation> {
    validateId(itemId, 'item_id')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeContextItemsController_update', {
      pathParams: { id: this.scopeId, itemId },
      query: { view: options.view },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ScopeContextItemMutation
  }

  /**
   * Delete a context item.
   *
   * Deletes an item and its descendants after confirmation. Requires delete in the scope and the
   * caller’s current read and management access to every affected item. Items need not be selected
   * into the scope. Integration-owned items follow their existing deletion rules.
   *
   * **Requires:** `scopes:invoke`, `context:write`
   *
   * @param itemId - Context item UID.
   * @param options.view - Scope version to use. Draft access requires permission to manage the
   *   scope.
   * @param options.confirm - Must be true after the caller confirms deletion of this item and its
   *   descendants.
   *
   * @example
   * await client.scopes.contextItems(42).delete('item-uid', { confirm: true })
   */
  async delete(
    itemId: number | string,
    options: { view?: string; confirm: boolean },
  ): Promise<ContextItemDeletion> {
    validateId(itemId, 'item_id')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeContextItemsController_delete', {
      pathParams: { id: this.scopeId, itemId },
      query: { view: options.view, confirm: options.confirm },
    })
    return data as ContextItemDeletion
  }
}
