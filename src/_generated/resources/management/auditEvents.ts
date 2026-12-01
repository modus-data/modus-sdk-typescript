// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../_pagination.js'
import { asRecord, invokeWithRetry } from '../../../_request.js'
import { validatePageSize } from '../../../_validation.js'
import type { AuditEvent, AuditEventOrder } from '../../../management/types/audit-events.js'
import type {
  AuditEventCountResponse,
  AuditFacetsResponse,
} from '../../../types/organization-operations.js'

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
   * @param options.outcome - Only events with any of these outcomes: `success` or `failure`. Repeat
   *   the parameter for several values.
   * @param options.orderBy - `occurredAt asc` or `occurredAt desc` (default).
   * @returns A page of auditEvents.
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    from?: string
    to?: string
    resource?: string
    outcome?: readonly string[]
    orderBy?: AuditEventOrder
  } = {}): Promise<Page<AuditEvent>> {
    const pageSize = options.pageSize ?? 50
    validatePageSize(pageSize, 200)
    return this.listPage(pageSize, options.pageToken, options.from, options.to, options.resource, options.outcome, options.orderBy)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    from?: string,
    to?: string,
    resource?: string,
    outcome?: readonly string[],
    orderBy?: AuditEventOrder,
  ): Promise<Page<AuditEvent>> {
    const extra: Record<string, string | readonly string[]> = {}
    if (from !== undefined) extra.from = from
    if (to !== undefined) extra.to = to
    if (resource !== undefined) extra.resource = resource
    if (outcome !== undefined) extra.outcome = outcome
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
      (token) => this.listPage(pageSize, token, from, to, resource, outcome, orderBy),
    )
  }

  /**
   * List audit event filter values.
   *
   * Returns the distinct actions and actors of the events in a time window (at most 92 days), up to
   * 200 of each, to offer as choices for the `action` and `actorId` filters. Requires an owner or
   * admin, or a token granted `audit:read`.
   *
   * **Requires:** `audit:read`
   *
   * @param options.from - Read values from events at or after this time (RFC 3339).
   * @param options.to - Read values from events before this time (RFC 3339); exclusive.
   *
   * @example
   * await mgmt.auditEvents.listFacets({ from: "2026-11-30T12:00:00Z", to: "2026-11-30T12:00:00Z" })
   */
  async listFacets(options: { from: string; to: string }): Promise<AuditFacetsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'AuditEventsController_facets', {
      query: { from: options.from, to: options.to },
    })
    return data as AuditFacetsResponse
  }

  /**
   * Count audit events.
   *
   * Returns how many events an export of the same time range (at most 92 days) and filters would
   * hold, counted no further than `exportLimit + 1`: a `count` above `exportLimit` means more than
   * `exportLimit` events match and the export would be refused. Requires an owner or admin, or a
   * token granted `audit:read`.
   *
   * **Requires:** `audit:read`
   *
   * @param options.actorId - Only events by any of these actor ids. Repeat the parameter for
   *   several values.
   * @param options.action - Only events with any of these exact actions, e.g. `scopes.deploy`.
   *   Repeat the parameter for several values.
   * @param options.resource - Only events on exactly this resource id.
   * @param options.actorType - Only events by an actor of any of these types. Repeat the parameter
   *   for several values.
   * @param options.credential - Only events authenticated with any of these credentials. Repeat the
   *   parameter for several values.
   * @param options.client - Only events from any of these client kinds; `none` matches events that
   *   named no client. Repeat the parameter for several values.
   * @param options.outcome - Only events with any of these outcomes: `success` or `failure`. Repeat
   *   the parameter for several values.
   * @param options.from - Count events at or after this time (RFC 3339).
   * @param options.to - Count events before this time (RFC 3339); exclusive. At most 92 days after
   *   `from`.
   *
   * @example
   * await mgmt.auditEvents.count({ from: "2026-11-30T12:00:00Z", to: "2026-11-30T12:00:00Z" })
   */
  async count(options: { actorId?: readonly string[]; action?: readonly string[]; resource?: string; actorType?: readonly string[]; credential?: readonly string[]; client?: readonly string[]; outcome?: readonly string[]; from: string; to: string }): Promise<AuditEventCountResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'AuditEventsController_count', {
      query: { actorId: options.actorId, action: options.action, resource: options.resource, actorType: options.actorType, credential: options.credential, client: options.client, outcome: options.outcome, from: options.from, to: options.to },
    })
    return data as AuditEventCountResponse
  }
}
