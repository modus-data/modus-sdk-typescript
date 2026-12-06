// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../../_pagination.js'
import { asRecord, invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId, validatePageSize } from '../../../../_validation.js'
import type {
  CreateScopeAccessRequest,
  ResolveScopeAccessRequest,
  ScopeAccessRequest,
  ScopeAccessRequestState,
} from '../../../../management/scopes/access-requests.js'

/** Generated base for the management `scopes.accessRequests` resource. */
export class ScopesAccessRequestsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
    protected readonly scopeId: number | string,
  ) {}

  /**
   * Get your scope access request.
   *
   * Returns your access and latest request without exposing scope contents. Available to
   * organization members even without scope access. Missing scopes return 404.
   *
   * **Requires:** `scopes:read`
   *
   * @example
   * ```ts
   * const result = await mgmt.scopes.accessRequests(42).get()
   * console.log(result)
   * ```
   */
  async get(): Promise<ScopeAccessRequestState> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeAccessRequestsController_status', {
      pathParams: { id: this.scopeId },
    })
    return data as ScopeAccessRequestState
  }

  /**
   * Request scope access.
   *
   * Request Use or Manage access and notify the owner. Repeating a pending request retries its
   * notification. After dismissal or withdrawal, wait 24 hours from the previous request. After
   * approval, request again immediately if the requested access is not effective. Requires a person
   * with a verified email.
   *
   * **Requires:** `scopes:read`
   *
   * @param request - Request body; see `CreateScopeAccessRequest`.
   *
   * @example
   * ```ts
   * const result = await mgmt.scopes.accessRequests(42).create({ permission: 'use', message: 'I need this for the support review.' })
   * console.log(result)
   * ```
   */
  async create(request: CreateScopeAccessRequest): Promise<ScopeAccessRequest> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeAccessRequestsController_create', {
      pathParams: { id: this.scopeId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ScopeAccessRequest
  }

  /**
   * List scope access requests.
   *
   * Lists requests newest first for the current scope owner only. Returns a page; pass
   * nextPageToken as pageToken to fetch the next page.
   *
   * **Requires:** `scopes:read`
   *
   * @param options.pageSize - Items per page. Defaults to 25.
   * @param options.pageToken - The nextPageToken returned by the preceding page.
   * @param options.requestId - Show one request, for example when opening its notification link.
   * @returns A page of requests.
   *
   * @example
   * ```ts
   * const result = await mgmt.scopes.accessRequests(42).list()
   * console.log(result)
   * ```
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    requestId?: string
  } = {}): Promise<Page<ScopeAccessRequest>> {
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize)
    return this.listPage(pageSize, options.pageToken, options.requestId)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    requestId?: string,
  ): Promise<Page<ScopeAccessRequest>> {
    validateId(this.scopeId, 'scope_id')
    const extra: Record<string, string> = {}
    if (requestId !== undefined) extra.requestId = requestId
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'ScopeAccessRequestsController_list', {
        pathParams: { id: this.scopeId },
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'requests',
      (raw) => raw as ScopeAccessRequest,
      (token) => this.listPage(pageSize, token, requestId),
    )
  }

  /**
   * Resolve a scope access request.
   *
   * Owners with scopes:write can immediately grant individual Use or Manage access on any scope, or
   * dismiss a request; requesters can withdraw their own request. The owner chooses the access
   * level; existing group access and higher individual access are preserved. Repeat the same
   * resolution to retry its email safely.
   *
   * **Requires:** `scopes:read`
   *
   * @param requestId - Access request id.
   * @param request - Request body; see `ResolveScopeAccessRequest`.
   *
   * @example
   * ```ts
   * const result = await mgmt.scopes.accessRequests(42).resolve('00000000-0000-4000-a000-000000000001', { status: 'granted', permission: 'use' })
   * console.log(result)
   * ```
   */
  async resolve(
    requestId: string,
    request: ResolveScopeAccessRequest,
  ): Promise<ScopeAccessRequest> {
    validateId(requestId, 'request_id')
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeAccessRequestsController_resolve', {
      pathParams: { id: this.scopeId, requestId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ScopeAccessRequest
  }
}
