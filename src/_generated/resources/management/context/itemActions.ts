// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  ContextItemDeletion,
  ContextItemMutation,
  CreateScopeCustomContent,
  CreateScopeUserContent,
  UpdateScopeContextItem,
} from '../../../../types/context.js'

/** Generated base for the management `context.itemActions` resource. */
export class ContextItemActionsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Create user content.
   *
   * Use POST /context/notes, /context/saved-queries, /context/links or
   * /context/files/upload-from-url with mode=safe. Send the matching payload directly.
   *
   * **Requires:** `context:write`
   *
   * @param request - Request body; see `CreateScopeUserContent`.
   *
   * @example
   * const item = await mgmt.context.itemActions.createUserContent({ kind: 'note', note: { title: 'Decision', content: 'Use weekly reporting.' } })
   * console.log(item.uid)
   */
  async createUserContent(request: CreateScopeUserContent): Promise<ContextItemMutation> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemActionsController_createUserContent', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ContextItemMutation
  }

  /**
   * Create custom context.
   *
   * Use POST /context/custom-items with mode=safe to create custom context without overwriting
   * existing items.
   *
   * **Requires:** `context:write`
   *
   * @param request - Request body; see `CreateScopeCustomContent`.
   *
   * @example
   * const item = await mgmt.context.itemActions.createCustom({ kind: 'source', sourceId: 'crm', name: 'CRM' })
   * console.log(item.uid)
   */
  async createCustom(request: CreateScopeCustomContent): Promise<ContextItemMutation> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemActionsController_createCustom', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ContextItemMutation
  }

  /**
   * Patch context item fields.
   *
   * Use PATCH /context/items/{uid} with mode=safe to edit allowed fields while preserving
   * system-managed content.
   *
   * **Requires:** `context:write`
   *
   * @param itemId - Context item UID.
   * @param request - Request body; see `UpdateScopeContextItem`.
   *
   * @example
   * const result = await mgmt.context.itemActions.update('item-uid', { content: { title: 'Updated decision' } })
   * console.log(result.uid)
   */
  async update(
    itemId: number | string,
    request: UpdateScopeContextItem,
  ): Promise<ContextItemMutation> {
    validateId(itemId, 'item_id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemActionsController_update', {
      pathParams: { itemId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ContextItemMutation
  }

  /**
   * Delete an authorized context tree.
   *
   * Use DELETE /context/items/{uid} with mode=safe and confirm=true to delete an authorized item
   * and its descendants.
   *
   * **Requires:** `context:write`
   *
   * @param itemId - Context item UID.
   * @param options.confirm - Must be true after the caller confirms deletion of this item and its
   *   descendants.
   *
   * @example
   * await mgmt.context.itemActions.delete('item-uid', { confirm: true })
   */
  async delete(
    itemId: number | string,
    options: { confirm: boolean },
  ): Promise<ContextItemDeletion> {
    validateId(itemId, 'item_id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemActionsController_delete', {
      pathParams: { itemId },
      query: { confirm: options.confirm },
    })
    return data as ContextItemDeletion
  }
}
