// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  BatchGetContextItemsRequest,
  BatchGetContextItemsResponse,
  ClearConnectionErrors,
  ClearContextItemErrors,
  ClearItemErrorsResponse,
  CoverageNodeItemsResponse,
  CoverageRefreshResponse,
  CoverageReportsResponse,
  DashboardSummaryResponse,
  DataAssetsResponse,
  EditCountsResponse,
  FilterCountsResponse,
  ImagePreviewResponse,
  ListContextItemsResponse,
  NewActivityResponse,
  RawObjectResponse,
  RequestRescanBody,
  RescanRequestedResponse,
  RescanStatusResponse,
  SearchContextEntitiesRequest,
  SearchContextEntitiesResponse,
  SearchContextItemsRequest,
  TimeQuantilesResponse,
  UsageTopResponse,
} from '../../../../types/context-operations.js'

/** Generated base for the management `context.reporting` resource. */
export class ContextReportingResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Get the Context dashboard summary.
   *
   * Aggregated totals + sunburst chart data + topic facets for the org-wide context dashboard. Pass
   * a section to request one part at a time.
   *
   * **Requires:** `context:read`
   *
   * @param options.includeSunburstBuckets - When true, includes the raw sunburst bucket array in
   *   the response. Defaults to false.
   * @param options.section - Returns only one independently rendered dashboard section.
   * @returns Aggregated dashboard payload.
   *
   * @example
   * await mgmt.context.reporting.getSummary()
   */
  async getSummary(options: { includeSunburstBuckets?: boolean; section?: string } = {}): Promise<DashboardSummaryResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_dashboardSummary', {
      query: { includeSunburstBuckets: options.includeSunburstBuckets, section: options.section },
    })
    return data as DashboardSummaryResponse
  }

  /**
   * List Context coverage reports.
   *
   * Walks the datamap object-type hierarchy and returns one funnel-style coverage card per
   * connection. Each contextType listed shows aggregated (expected, persisted, errored) counts.
   *
   * **Requires:** `context:read`
   *
   * @returns Array of per-connection coverage reports.
   *
   * @example
   * await mgmt.context.reporting.listCoverage()
   */
  async listCoverage(): Promise<CoverageReportsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_coverageReports')
    return data as CoverageReportsResponse
  }

  /**
   * Refresh coverage for a connection.
   *
   * Requests fresh coverage counts for the selected connection.
   *
   * **Requires:** `context:write`
   *
   * @returns Handle for the requested refresh.
   *
   * @example
   * await mgmt.context.reporting.refreshCoverage("CONNECTION_ID", { integrationType: "postgres" })
   */
  async refreshCoverage(
    connectionId: string,
    options: { integrationType: string },
  ): Promise<CoverageRefreshResponse> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_triggerCoverageRefresh', {
      pathParams: { connectionId },
      query: { integrationType: options.integrationType },
    })
    return data as CoverageRefreshResponse
  }

  /**
   * Rescan a Context item.
   *
   * Queues a fresh scan of the item and everything under it. Returns a conflict if a rescan already
   * covers the item.
   *
   * **Requires:** `context:write`
   *
   * @param input - Request body; see `RequestRescanBody`.
   * @returns The started rescan: `id` names the mining workflow that runs it.
   *
   * @example
   * await mgmt.context.reporting.requestRescan({"contextItemUid": "context-item-uid"})
   */
  async requestRescan(input: RequestRescanBody): Promise<RescanRequestedResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_requestRescan', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as RescanRequestedResponse
  }

  /**
   * Get the rescan status of a Context item.
   *
   * Whether a rescan can start from the item, the queued or running rescan that already re-mines it
   * with its progress, and the latest finished one with its final counts.
   *
   * **Requires:** `context:read`
   *
   * @param options.contextItemUid - Context item whose rescan state is reported.
   * @returns Rescan support and the covering rescan, if any.
   *
   * @example
   * await mgmt.context.reporting.getRescanStatus({ contextItemUid: "context-item-uid" })
   */
  async getRescanStatus(options: { contextItemUid: string }): Promise<RescanStatusResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_rescanStatus', {
      query: { contextItemUid: options.contextItemUid },
    })
    return data as RescanStatusResponse
  }

  /**
   * List items for a Context coverage node.
   *
   * Drill-down for a single coverage funnel row — returns paginated items in the requested mode
   * (`existing` / `missing` / `stale` / `errored`). Use `connectionId`, `contextType`, and
   * `childIdentityField` to select the coverage row.
   *
   * **Requires:** `context:read`
   *
   * @param nodeId - Opaque coverage-node identifier used for URL grouping.
   * @param options.connectionId - Connection id the coverage report is rooted at.
   * @param options.contextType - Context type the coverage row belongs to.
   * @param options.childIdentityField - Field on the child object that identifies the row (e.g.
   *   `Id`, `email`).
   * @param options.mode - Mode: `existing` (default), `missing`, `stale`, or `errored`.
   * @param options.topLevelObjectTypeId - Top-level object-type id (when applicable).
   * @param options.cursor - Opaque cursor for the next page.
   * @param options.limit - Max items per page.
   * @returns Paginated drill-down rows.
   *
   * @example
   * await mgmt.context.reporting.listCoverageItems("NODE_ID", { connectionId: "connection-id", contextType: "postgres_table", childIdentityField: "child-identity-field" })
   */
  async listCoverageItems(
    nodeId: string,
    options: { connectionId: string; contextType: string; childIdentityField: string; mode?: string; topLevelObjectTypeId?: string; cursor?: string; limit?: number },
  ): Promise<CoverageNodeItemsResponse> {
    validateId(nodeId, 'node_id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_coverageNodeItems', {
      pathParams: { nodeId },
      query: { connectionId: options.connectionId, contextType: options.contextType, childIdentityField: options.childIdentityField, mode: options.mode, topLevelObjectTypeId: options.topLevelObjectTypeId, cursor: options.cursor, limit: options.limit },
    })
    return data as CoverageNodeItemsResponse
  }

  /**
   * Get Context edit counts by editor.
   *
   * Returns the count of manual edits per editor (resolved from the
   * `last_update_metadata.editedByEmail` / `editedByName` audit fields). Used by the dashboard
   * sidebar to render the editors filter list.
   *
   * **Requires:** `context:read`
   *
   * @returns Editor counts.
   *
   * @example
   * await mgmt.context.reporting.getEditCounts()
   */
  async getEditCounts(): Promise<EditCountsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_userEditCounts')
    return data as EditCountsResponse
  }

  /**
   * Get Context update-age quantiles.
   *
   * Computes 25th/50th/75th percentile of context-item `updated_at` age (last 90 days). The values
   * are expressed in seconds.
   *
   * **Requires:** `context:read`
   *
   * @returns Quantile triple or null when there are no recent items.
   *
   * @example
   * await mgmt.context.reporting.getTimeQuantiles()
   */
  async getTimeQuantiles(): Promise<TimeQuantilesResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_timeQuantiles')
    return data as TimeQuantilesResponse
  }

  /**
   * Get filtered Context facet counts.
   *
   * Returns requested dashboard facet counts with cross-filtering applied (each facet count
   * reflects the *other* selected filters). Omitting `facets` returns every family.
   *
   * **Requires:** `context:read`
   *
   * @param options.dataAssets - URL-encoded JSON array of `{ connection_id, path?, database?,
   *   schema?, contextTypes? }`. Used to cross-filter facet counts by selected data assets.
   *   `contextTypes`: Only this connection's items of these context types (1-200). Allowed on a
   *   whole-connection entry (no path) when no entry in the same list has a path.
   * @param options.timeBucket - URL-encoded JSON `{ lowerHours, upperHours }`. `upperHours: null`
   *   for open-ended.
   * @param options.createdWithinHours - Count only items created in the last N hours.
   * @param options.sensitivityLevels - Match any selected sensitivity level. Non-sensitive requires
   *   a completed inspection without sensitive or flagged findings.
   * @param options.excludeContextTypes - Leave out items of these context types. Repeat the
   *   parameter or separate values with commas.
   * @param options.sourceKinds - Also match items people added (uploads) or Modus learned
   *   (learnings), in addition to the selected dataAssets. Repeat the parameter or separate values
   *   with commas.
   * @param options.sourceKindContextTypes - URL-encoded JSON `{ uploads?: string[]; learnings?:
   *   string[] }`. Narrows a source kind named in sourceKinds to these context types (1-200 per
   *   kind), without narrowing the selected dataAssets.
   * @returns Facet counts for the dashboard sidebar.
   *
   * @example
   * await mgmt.context.reporting.getFilterCounts()
   */
  async getFilterCounts(options: { facets?: readonly string[]; contextTypes?: readonly string[]; verificationStatuses?: readonly string[]; updateSources?: readonly string[]; userId?: string; topics?: readonly string[]; topicLimit?: number; topicOffset?: number; topicSearch?: string; dataAssets?: string; timeBucket?: string; createdWithinHours?: number; sensitiveInfoTypes?: readonly string[]; sensitivityLevels?: readonly string[]; sensitiveInfoTypeLimit?: number; sensitiveInfoTypeOffset?: number; sensitiveInfoTypeSearch?: string; excludeContextTypes?: readonly string[]; sourceKinds?: readonly string[]; sourceKindContextTypes?: string } = {}): Promise<FilterCountsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_filterCounts', {
      query: { facets: options.facets, contextTypes: options.contextTypes, verificationStatuses: options.verificationStatuses, updateSources: options.updateSources, userId: options.userId, topics: options.topics, topicLimit: options.topicLimit, topicOffset: options.topicOffset, topicSearch: options.topicSearch, dataAssets: options.dataAssets, timeBucket: options.timeBucket, createdWithinHours: options.createdWithinHours, sensitiveInfoTypes: options.sensitiveInfoTypes, sensitivityLevels: options.sensitivityLevels, sensitiveInfoTypeLimit: options.sensitiveInfoTypeLimit, sensitiveInfoTypeOffset: options.sensitiveInfoTypeOffset, sensitiveInfoTypeSearch: options.sensitiveInfoTypeSearch, excludeContextTypes: options.excludeContextTypes, sourceKinds: options.sourceKinds, sourceKindContextTypes: options.sourceKindContextTypes },
    })
    return data as FilterCountsResponse
  }

  /**
   * List Context data assets.
   *
   * Returns connection summaries plus a paginated slice of asset rows in the requested category.
   * Pass a category or connection to narrow the result. With a connection, `parentPath` lists the
   * assets one level below that path instead.
   *
   * **Requires:** `context:read`
   *
   * @param options.include - `contextTypeCounts` adds `context_type_counts` to each connection: its
   *   item count per context type, under the same filters as its `filtered_count`. Like that count,
   *   it ignores the data-asset selection, including any context types picked for a connection, so
   *   picking one type never zeroes the others; `contextTypes` and the other filters still apply.
   *   Repeat the parameter or separate values with commas.
   * @param options.category - Limit results to one platform category (e.g. `salesforce`).
   * @param options.connectionId - Limit results to one specific connection (UUID). Required with
   *   `parentPath`.
   * @param options.parentPath - A JSON array of at most one path segment under `connectionId`. When
   *   set, lists the assets one segment below that path instead of the connection's top-level
   *   assets: `[]` lists its first level, `["<id>"]` the assets inside that first-level asset.
   * @param options.search - Case-insensitive substring search over display_name or path.
   * @param options.timeBucket - URL-encoded JSON `{ lowerHours, upperHours }`. `upperHours: null`
   *   for open-ended.
   * @param options.sensitivityLevels - Match any selected sensitivity level. Non-sensitive requires
   *   a completed inspection without sensitive or flagged findings.
   * @param options.excludeContextTypes - Leave out items of these context types. Repeat the
   *   parameter or separate values with commas.
   * @returns Paginated data asset entries.
   *
   * @example
   * await mgmt.context.reporting.listDataAssets()
   */
  async listDataAssets(options: { include?: readonly string[]; category?: string; connectionId?: string; parentPath?: string; limit?: number; offset?: number; search?: string; contextTypes?: readonly string[]; verificationStatuses?: readonly string[]; updateSources?: readonly string[]; userId?: string; topics?: readonly string[]; timeBucket?: string; sensitiveInfoTypes?: readonly string[]; sensitivityLevels?: readonly string[]; excludeContextTypes?: readonly string[] } = {}): Promise<DataAssetsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextReportingController_dataAssets', {
      query: { include: options.include, category: options.category, connectionId: options.connectionId, parentPath: options.parentPath, limit: options.limit, offset: options.offset, search: options.search, contextTypes: options.contextTypes, verificationStatuses: options.verificationStatuses, updateSources: options.updateSources, userId: options.userId, topics: options.topics, timeBucket: options.timeBucket, sensitiveInfoTypes: options.sensitiveInfoTypes, sensitivityLevels: options.sensitivityLevels, excludeContextTypes: options.excludeContextTypes },
    })
    return data as DataAssetsResponse
  }

  /**
   * Get a Context item image preview URL.
   *
   * **Requires:** `context:read`
   *
   * @param uid - Context item ID.
   *
   * @example
   * await mgmt.context.reporting.getImagePreview("UID")
   */
  async getImagePreview(uid: string): Promise<ImagePreviewResponse> {
    validateId(uid, 'uid')
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_imagePreview', {
      pathParams: { uid },
    })
    return data as ImagePreviewResponse
  }

  /**
   * Get a Context item attachment.
   *
   * Returns the UTF-8 content of an attachment referenced by a readable Context item. Pass the item
   * ID and the attachment key.
   *
   * **Requires:** `context:read`
   *
   * @param options.uid - UUID of the context item whose body this key holds.
   * @param options.s3Key - Tenant-scoped S3 key (forwarded verbatim to the storage helper).
   *
   * @example
   * await mgmt.context.reporting.getItemAttachment({ uid: "7a3f9d2c-1111-4000-a000-000000000abc", s3Key: "notes/abc-123/content.md" })
   */
  async getItemAttachment(options: { uid: string; s3Key: string }): Promise<RawObjectResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_rawObject', {
      query: { uid: options.uid, s3Key: options.s3Key },
    })
    return data as RawObjectResponse
  }

  /**
   * Get Context items by their IDs.
   *
   * Returns context items for the supplied UIDs in request order. Missing or inaccessible items are
   * omitted.
   *
   * **Requires:** `context:read`
   *
   * @param input - Request body; see `BatchGetContextItemsRequest`.
   *
   * @example
   * await mgmt.context.reporting.batchGetItems({"uids": ["7a3f9d2c-1111-4000-a000-000000000abc", "8b4c1f3d-2222-4000-a000-000000000def"]})
   */
  async batchGetItems(input: BatchGetContextItemsRequest): Promise<BatchGetContextItemsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_batchGet', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as BatchGetContextItemsResponse
  }

  /**
   * Search Context items.
   *
   * Search with a recursive AND/OR filter using `queryStructure`, `listDataAssets`,
   * `updateSources`, `userId`, `timeBucket`, and `fromEnd`.
   *
   * **Requires:** `context:read`
   *
   * @param input - Request body; see `SearchContextItemsRequest`.
   *
   * @example
   * await mgmt.context.reporting.searchItems({})
   */
  async searchItems(input: SearchContextItemsRequest): Promise<ListContextItemsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_search', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ListContextItemsResponse
  }

  /**
   * Search Context entities.
   *
   * Returns matching integration entities such as tables and channels, plus standalone items such
   * as notes and files. `mode: 'picker'` drives a lazy asset tree instead, with `childCount` and
   * keyset/offset `nextPageToken` paging, or looks up exact `dataPaths` or `leafIds`.
   *
   * **Requires:** `context:read`
   *
   * @param input - Request body; see `SearchContextEntitiesRequest`.
   *
   * @example
   * await mgmt.context.reporting.searchEntities({})
   */
  async searchEntities(input: SearchContextEntitiesRequest): Promise<SearchContextEntitiesResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_searchEntities', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SearchContextEntitiesResponse
  }

  /**
   * Clear a group of Context item errors.
   *
   * Clears the errors of one context-type partition across the organization. To clear one
   * connection or one row, use the connection route.
   *
   * **Requires:** `context:write`
   *
   * @param input - Request body; see `ClearContextItemErrors`.
   *
   * @example
   * await mgmt.context.reporting.clearItemErrors({"contextType": "salesforce_object_field"})
   */
  async clearItemErrors(input: ClearContextItemErrors): Promise<ClearItemErrorsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_clearErrors', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ClearItemErrorsResponse
  }

  /**
   * Clear the Context item errors of a connection.
   *
   * Clears the errors of one context-type partition for the connection, or of one row when
   * `dataPath` is given.
   *
   * **Requires:** `context:write`
   *
   * @param connectionId - Connection ID.
   * @param input - Request body; see `ClearConnectionErrors`.
   *
   * @example
   * await mgmt.context.reporting.clearConnectionErrors("CONNECTION_ID", {"contextType": "salesforce_object_field"})
   */
  async clearConnectionErrors(
    connectionId: string,
    input: ClearConnectionErrors,
  ): Promise<ClearItemErrorsResponse> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextItemsController_clearConnectionErrors', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ClearItemErrorsResponse
  }

  /**
   * Get recent Context activity.
   *
   * **Requires:** `context:read`
   *
   * @example
   * await mgmt.context.reporting.getNewActivity({ days: 7 })
   */
  async getNewActivity(options: { days: number }): Promise<NewActivityResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextActivityController_getNew', {
      query: { days: options.days },
    })
    return data as NewActivityResponse
  }

  /**
   * Get the most-used Context items.
   *
   * **Requires:** `context:read`
   *
   * @example
   * await mgmt.context.reporting.getTopUsage({ days: 7 })
   */
  async getTopUsage(options: { days: number; limit?: number }): Promise<UsageTopResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextUsageController_getTop', {
      query: { days: options.days, limit: options.limit },
    })
    return data as UsageTopResponse
  }
}
