// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../_pagination.js'
import { asRecord, invokeWithRetry, omitUndefined } from '../../../_request.js'
import { validateId, validatePageSize } from '../../../_validation.js'
import type {
  CreateManagedTable,
  DownloadManagedTable,
  ExecuteManagedTable,
  ExportManagedTable,
  ManagedTable,
  ManagedTableDownload,
  ManagedTableExport,
  ManagedTableQueryResult,
  ReadManagedTable,
} from '../../../types/tables.js'

/** Generated base for the consumption `tables` resource. */
export class TablesResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List managed tables.
   *
   * Lists managed tables you can view. A supplied scope must allow the list action.
   *
   * **Requires:** `context:read`
   *
   * @param options.pageSize - Items per page. Defaults to 30.
   * @param options.pageToken - Opaque next-page token from the previous response.
   * @param options.scopeId - Numeric ID of the published scope whose tool settings apply.
   * @returns A page of tables.
   *
   * @example
   * const page = await client.tables.list({ scopeId: 21, pageSize: 20 })
   * console.log(page.items)
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    scopeId?: number
  } = {}): Promise<Page<ManagedTable>> {
    const pageSize = options.pageSize ?? 30
    validatePageSize(pageSize, 100)
    return this.listPage(pageSize, options.pageToken, options.scopeId)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    scopeId?: number,
  ): Promise<Page<ManagedTable>> {
    const extra: Record<string, number> = {}
    if (scopeId !== undefined) extra.scopeId = scopeId
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'ManagedTablesController_list', {
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'tables',
      (raw) => raw as ManagedTable,
      (token) => this.listPage(pageSize, token, scopeId),
    )
  }

  /**
   * Create a managed table.
   *
   * Creates an empty managed table owned by the caller with Context item access. The scope must
   * allow creation.
   *
   * **Requires:** `context:write`, `scopes:invoke`
   *
   * @param input - Request body; see `CreateManagedTable`.
   *
   * @example
   * const result = await client.tables.create({"scopeId": 21, "name": "Renewals", "sql": "CREATE TABLE renewals (customer VARCHAR NOT NULL, renewal DATE)"})
   */
  async create(input: CreateManagedTable): Promise<ManagedTable> {
    const data = await invokeWithRetry(this.config, this.http, 'ManagedTablesController_create', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ManagedTable
  }

  /**
   * Read a managed table.
   *
   * Runs a read-only SELECT against a managed table and any named join inputs the caller can read.
   * Returns bounded results and the committed revisions queried.
   *
   * **Requires:** one of `context:read`
   *
   * @param tableId - The table ID returned by create or list.
   * @param input - Request body; see `ReadManagedTable`.
   *
   * @example
   * const result = await client.tables.read("23f43a5b-3836-4e9b-aa71-64ea501b6523", {"scopeId": 21, "sql": "SELECT customer, renewal FROM renewals LIMIT 20"})
   */
  async read(
    tableId: number | string,
    input: ReadManagedTable,
  ): Promise<ManagedTableQueryResult> {
    validateId(tableId, 'table_id')
    const data = await invokeWithRetry(this.config, this.http, 'ManagedTablesController_read', {
      pathParams: { tableId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ManagedTableQueryResult
  }

  /**
   * Execute SQL on a managed table.
   *
   * Runs an atomic SQL batch on one table with Manage access. Supply the revision and operation ID
   * for row or schema edits, and read the latest revision before retrying an HTTP 409 conflict.
   *
   * **Requires:** `scopes:invoke` and one of `context:write`
   *
   * @param tableId - The table ID returned by create or list.
   * @param input - Request body; see `ExecuteManagedTable`.
   *
   * @example
   * const result = await client.tables.execute("23f43a5b-3836-4e9b-aa71-64ea501b6523", {"scopeId": 21, "sql": "INSERT INTO renewals VALUES ('acme', '2027-01-15')", "operationId": "renewals-load", "expectedRevision": 1})
   */
  async execute(
    tableId: number | string,
    input: ExecuteManagedTable,
  ): Promise<ManagedTableQueryResult> {
    validateId(tableId, 'table_id')
    const data = await invokeWithRetry(this.config, this.http, 'ManagedTablesController_execute', {
      pathParams: { tableId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ManagedTableQueryResult
  }

  /**
   * Prepare a managed table CSV export.
   *
   * Pins the current readable revision and returns an opaque handle. Redeem it at the table’s
   * download endpoint with the same scope and caller.
   *
   * **Requires:** `context:read`
   *
   * @param input - Request body; see `ExportManagedTable`.
   *
   * @example
   * const result = await client.tables.prepareExport({"scopeId": 21, "tableId": "23f43a5b-3836-4e9b-aa71-64ea501b6523"})
   */
  async prepareExport(input: ExportManagedTable): Promise<ManagedTableExport> {
    const data = await invokeWithRetry(this.config, this.http, 'ManagedTablesController_export', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ManagedTableExport
  }

  /**
   * Download a managed table export.
   *
   * Redeems an unexpired handle using the same access as the export. Returns inline CSV or a
   * short-lived download URL for a file-backed revision.
   *
   * **Requires:** one of `context:read`
   *
   * @param tableId - The table ID returned by create or list.
   * @param input - Request body; see `DownloadManagedTable`.
   *
   * @example
   * const result = await client.tables.redeemDownload("23f43a5b-3836-4e9b-aa71-64ea501b6523", {"scopeId": 21, "handle": "export-handle"})
   */
  async redeemDownload(
    tableId: number | string,
    input: DownloadManagedTable,
  ): Promise<ManagedTableDownload> {
    validateId(tableId, 'table_id')
    const data = await invokeWithRetry(this.config, this.http, 'ManagedTablesController_download', {
      pathParams: { tableId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ManagedTableDownload
  }
}
