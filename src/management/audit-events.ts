import { AuditEventsResourceBase } from '../_generated/resources/management/auditEvents.js'

import type { components } from '../_generated/v1.js'
import { getOperation, operationBaseUrl } from '../_openapi-invoke.js'

export type AuditExportRequest = components['schemas']['ExportAuditEventsDto']

/** Read who did what and when in your organization. Requires an owner or admin API key. */
export class ManagementAuditEventsResource extends AuditEventsResourceBase {
  /**
   * Download a CSV or JSON audit export as UTF-8 text. Requires audit:read.
   * @param request - The export format, time window and optional event filters.
   * @example
   * const csv = await mgmt.auditEvents.exportFile({ from: '2026-01-01T00:00:00Z', to: '2026-01-02T00:00:00Z', format: 'csv' })
   */
  async exportFile(request: AuditExportRequest): Promise<string> {
    const op = getOperation('AuditEventsController_export')
    return this.http.postText(op.path, request, { baseUrl: operationBaseUrl(this.http, op) })
  }
}
