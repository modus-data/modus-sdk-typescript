// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../_pagination.js'
import { asRecord, invokeWithRetry } from '../../../_request.js'
import { validateId, validatePageSize } from '../../../_validation.js'
import type { Conversation } from '../../../types/conversations.js'
import type {
  Scope,
  ScopeRouteRequest,
  ScopeRouteResponse,
  ThreadUploadContentUrl,
  ThreadUploadFileName,
  ThreadUploadRequest,
  ThreadUploadResult,
  ThreadUploadSlot,
} from '../../../types/scopes.js'
import type { VariationView } from '../../../types/views.js'

/** Generated base for the consumption `scopes` resource. */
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
   * for await (const scope of (await client.scopes.list()).autoPagingIter()) {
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
   * const [first] = (await client.scopes.list()).items
   * const scope = await client.scopes.get(first.id)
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
   * Pick the scope for a chat message.
   *
   * Picks which of the published scopes the caller may use fits a chat message, or the scopes to
   * offer the caller when it cannot pick one.
   *
   * **Requires:** `scopes:read`
   *
   * @param request - Request body; see `ScopeRouteRequest`.
   */
  async route(request: ScopeRouteRequest): Promise<ScopeRouteResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ScopeRoutingController_route', {
      jsonBody: request,
    })
    return data as ScopeRouteResponse
  }

  /**
   * Create a conversation upload URL.
   *
   * Creates a short-lived URL for uploading a file to a conversation.
   *
   * **Requires:** `scopes:invoke`
   *
   * @param threadId - Conversation thread identifier.
   * @param request - Request body; see `ThreadUploadRequest`.
   */
  async createUploadUrl(
    threadId: number | string,
    request: ThreadUploadRequest,
  ): Promise<ThreadUploadSlot> {
    validateId(threadId, 'thread_id')
    const data = await invokeWithRetry(this.config, this.http, 'ThreadUploadsController_uploadUrl', {
      pathParams: { threadId },
      jsonBody: request,
    })
    return data as ThreadUploadSlot
  }

  /**
   * Finalize a conversation upload.
   *
   * Finalizes an uploaded file so it can be used in a conversation.
   *
   * **Requires:** `scopes:invoke`
   *
   * @param threadId - Conversation thread identifier.
   * @param uploadId - Upload identifier.
   * @param request - Request body; see `ThreadUploadFileName`.
   */
  async finalizeUpload(
    threadId: number | string,
    uploadId: number | string,
    request: ThreadUploadFileName,
  ): Promise<ThreadUploadResult> {
    validateId(threadId, 'thread_id')
    validateId(uploadId, 'upload_id')
    const data = await invokeWithRetry(this.config, this.http, 'ThreadUploadsController_finalize', {
      pathParams: { threadId, uploadId },
      jsonBody: request,
    })
    return data as ThreadUploadResult
  }

  /**
   * Get conversation upload content URL.
   *
   * Returns a short-lived URL for the parsed content of an uploaded file.
   *
   * **Requires:** `scopes:invoke`
   *
   * @param threadId - Conversation thread identifier.
   * @param uploadId - Upload identifier.
   * @param options.fileName - File name returned by `createUploadUrl`.
   */
  async getUploadContentUrl(
    threadId: number | string,
    uploadId: number | string,
    options: { fileName: string },
  ): Promise<ThreadUploadContentUrl> {
    validateId(threadId, 'thread_id')
    validateId(uploadId, 'upload_id')
    const data = await invokeWithRetry(this.config, this.http, 'ThreadUploadsController_content', {
      pathParams: { threadId, uploadId },
      query: { fileName: options.fileName },
    })
    return data as ThreadUploadContentUrl
  }

  /**
   * Get assistant conversation history.
   *
   * Returns the caller’s assistant conversation, with an optional earlier message window.
   *
   * **Requires:** `scopes:read`
   *
   * @param threadId - Assistant conversation thread id.
   * @param options.beforeMessageIndex - Read messages before this index.
   */
  async getAssistantHistory(
    threadId: number | string,
    options: { beforeMessageIndex?: number } = {},
  ): Promise<Conversation> {
    validateId(threadId, 'thread_id')
    const data = await invokeWithRetry(this.config, this.http, 'AssistantsController_history', {
      pathParams: { threadId },
      query: { beforeMessageIndex: options.beforeMessageIndex },
    })
    return data as Conversation
  }
}
