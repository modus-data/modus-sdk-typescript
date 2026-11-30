// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../../_pagination.js'
import { updateMaskQuery } from '../../../../_query.js'
import { asRecord, invokeWithRetry } from '../../../../_request.js'
import { validateId, validatePageSize } from '../../../../_validation.js'
import type {
  ConversationFileDownload,
  ConversationFiles,
  ConversationRenameRequest,
  ConversationRenameResponse,
  ConversationSearchResult,
} from '../../../../types/scopes.js'
import type { ConversationListItem } from '../../../../types/conversations.js'

/** Generated base for the consumption `scopes.conversations` resource. */
export class ScopesConversationsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
    protected readonly scopeId: number | string,
  ) {}

  /**
   * List scope conversations.
   *
   * Returns a page of conversation summaries (most recently updated first) for a scope. Use `id=0`
   * for your cross-scope recent history. A conversation you took no part in shows only who took
   * part and when. Pass `nextPageToken` as `pageToken` for the next page.
   *
   * **Requires:** `scopes:read`
   *
   * @param options.pageSize - Items per page. Defaults to 25.
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   * @param options.source - Return only conversations started from this UI surface. Matches only
   *   conversations you took part in.
   * @param options.sourceRef - Narrow `source` to one instance of that surface — for
   *   `dashboard_copilot` or `dashboard_assistant`, a dashboard id (both scope conversation history
   *   per dashboard). Requires `source`; sent alone it is a 422.
   * @returns A page of conversations.
   *
   * @example
   * ```ts
   * for await (const row of (
   *   await client.scopes.conversations(scopeId).list({ pageSize: 10 })
   * ).autoPagingIter()) {
   *   console.log(row.threadId, row.firstMessage, row.messageCount)
   * }
   * ```
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    source?: string
    sourceRef?: string
  } = {}): Promise<Page<ConversationListItem>> {
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize)
    return this.listPage(pageSize, options.pageToken, options.source, options.sourceRef)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    source?: string,
    sourceRef?: string,
  ): Promise<Page<ConversationListItem>> {
    validateId(this.scopeId, 'scope_id')
    const extra: Record<string, string> = {}
    if (source !== undefined) extra.source = source
    if (sourceRef !== undefined) extra.sourceRef = sourceRef
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'ScopeConversationsController_list', {
        pathParams: { id: this.scopeId },
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'conversations',
      (raw) => raw as ConversationListItem,
      (token) => this.listPage(pageSize, token, source, sourceRef),
    )
  }

  /**
   * Search conversations.
   *
   * Search titles and recent messages, returning up to 10 matches per category. Use scope ID 0 to
   * search your conversation history across scopes.
   *
   * **Requires:** `scopes:read`
   *
   * @param options.q - Free-text query. Title matches search user-managed titles; content matches
   *   scan recent message bodies.
   * @param options.limitPerLevel - Maximum matches returned per search level (title and content).
   *   Must be between 1 and 10.
   */
  async search(options: { q: string; limitPerLevel?: number }): Promise<ConversationSearchResult> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeConversationsController_search', {
      pathParams: { id: this.scopeId },
      query: { q: options.q, limitPerLevel: options.limitPerLevel },
    })
    return data as ConversationSearchResult
  }

  /**
   * Delete a conversation thread.
   *
   * Permanently deletes the conversation and its history. Participants and scope managers may
   * delete it. Repeated deletion succeeds. Use scope ID 0 for cross-scope history.
   *
   * **Requires:** `scopes:write`
   *
   * @param threadId - Opaque thread id to delete.
   */
  async delete(threadId: number | string): Promise<void> {
    validateId(threadId, 'thread_id')
    validateId(this.scopeId, 'scope_id')
    await invokeWithRetry(this.config, this.http, 'ScopeConversationsController_delete', {
      pathParams: { id: this.scopeId, threadId },
    })
  }

  /**
   * Rename a conversation thread.
   *
   * Participants can update the conversation title. Use scope ID 0 for cross-scope history. An
   * update mask excluding title leaves it unchanged.
   *
   * **Requires:** `scopes:write`
   *
   * @param threadId - Opaque thread id to rename.
   * @param request - Request body; see `ConversationRenameRequest`.
   * @param options.updateMask - Comma-separated list of fields to update. Omit to update all
   *   provided fields.
   */
  async rename(
    threadId: number | string,
    request: ConversationRenameRequest,
    options: { updateMask?: string } = {},
  ): Promise<ConversationRenameResponse> {
    validateId(threadId, 'thread_id')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeConversationsController_rename', {
      pathParams: { id: this.scopeId, threadId },
      query: updateMaskQuery(options.updateMask),
      jsonBody: request,
    })
    return data as ConversationRenameResponse
  }

  /**
   * List files attached to a conversation thread.
   *
   * Returns file metadata. Download a file with its path. Participants and explicit recipients can
   * list a conversation’s files.
   *
   * **Requires:** `scopes:read`
   *
   * @param threadId - Opaque thread id whose files to enumerate.
   */
  async files(threadId: number | string): Promise<ConversationFiles> {
    validateId(threadId, 'thread_id')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeConversationsController_files', {
      pathParams: { id: this.scopeId, threadId },
    })
    return data as ConversationFiles
  }

  /**
   * Download a conversation file.
   *
   * Returns a file as base64. Encode slashes in filePath as %2F. Participants, explicit recipients
   * and system callers may download; scope ID 0 selects cross-scope history.
   *
   * **Requires:** `scopes:read`
   *
   * @param threadId - Opaque thread/checkpoint id that contains the file.
   * @param filePath - URL-encoded path to the file in the deepagents virtual filesystem (e.g.
   *   `%2Foutput%2Freport.csv`).
   */
  async file(
    threadId: number | string,
    filePath: number | string,
  ): Promise<ConversationFileDownload> {
    validateId(threadId, 'thread_id')
    validateId(filePath, 'file_path')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeConversationsController_file', {
      pathParams: { id: this.scopeId, threadId, filePath },
    })
    return data as ConversationFileDownload
  }
}
