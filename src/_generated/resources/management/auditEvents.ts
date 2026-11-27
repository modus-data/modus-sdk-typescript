// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../_pagination.js'
import { asRecord, invokeWithRetry } from '../../../_request.js'
import { validatePageSize } from '../../../_validation.js'
import type { AuditEvent, AuditEventOrder } from '../../../management/types/audit-events.js'

/** Generated base for the management `auditEvents` resource. */
export class AuditEventsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List audit events.
   *
   * Returns who did what and when in your organization, newest first by default. Events are kept
   * for 92 days. Filter by time range, actor, action or resource; every filter matches exactly.
   * Order with `orderBy=occurredAt asc` or `occurredAt desc`. Requires an owner or admin, or a
   * token granted `audit:read`.
   *
   * **Requires:** `audit:read`
   *
   * @param options.pageSize - Items per page. Defaults to 50.
   * @param options.pageToken - Opaque token from a previous response's `nextPageToken`.
   * @param options.from - Only events at or after this time (RFC 3339).
   * @param options.to - Only events before this time (RFC 3339); exclusive.
   * @param options.resource - Only events on exactly this resource id.
   * @param options.orderBy - `occurredAt asc` or `occurredAt desc` (default).
   * @returns A page of auditEvents.
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    from?: string
    to?: string
    resource?: string
    orderBy?: AuditEventOrder
  } = {}): Promise<Page<AuditEvent>> {
    const pageSize = options.pageSize ?? 50
    validatePageSize(pageSize, 200)
    return this.listPage(pageSize, options.pageToken, options.from, options.to, options.resource, options.orderBy)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    from?: string,
    to?: string,
    resource?: string,
    orderBy?: AuditEventOrder,
  ): Promise<Page<AuditEvent>> {
    const extra: Record<string, string> = {}
    if (from !== undefined) extra.from = from
    if (to !== undefined) extra.to = to
    if (resource !== undefined) extra.resource = resource
    if (orderBy !== undefined) extra.orderBy = orderBy
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'AuditEventsController_list', {
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'auditEvents',
      (raw) => raw as AuditEvent,
      (token) => this.listPage(pageSize, token, from, to, resource, orderBy),
    )
  }
}
