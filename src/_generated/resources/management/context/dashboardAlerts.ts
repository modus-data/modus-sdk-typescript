// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  CreateDashboardAlert,
  DashboardAlertRecipientOptionResponse,
  DashboardAlertResponse,
  ListDashboardAlertsResponse,
  UpdateDashboardAlert,
} from '../../../../types/context-operations.js'

/** Generated base for the management `context.dashboardAlerts` resource. */
export class ContextDashboardAlertsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List dashboard alerts.
   *
   * **Requires:** `context:read`
   *
   * @param dashboardId - Dashboard ID.
   *
   * @example
   * await mgmt.context.dashboardAlerts.list("DASHBOARD_ID")
   */
  async list(dashboardId: string): Promise<ListDashboardAlertsResponse> {
    validateId(dashboardId, 'dashboard_id')
    const data = await invokeWithRetry(this.config, this.http, 'DashboardAlertsController_list', {
      pathParams: { dashboardId },
    })
    return data as ListDashboardAlertsResponse
  }

  /**
   * List eligible dashboard alert recipients.
   *
   * **Requires:** `context:read`
   *
   * @param dashboardId - Dashboard ID.
   *
   * @example
   * await mgmt.context.dashboardAlerts.listRecipients("DASHBOARD_ID")
   */
  async listRecipients(
    dashboardId: string,
    options: { q?: string } = {},
  ): Promise<DashboardAlertRecipientOptionResponse[]> {
    validateId(dashboardId, 'dashboard_id')
    const data = await invokeWithRetry(this.config, this.http, 'DashboardAlertsController_recipientOptions', {
      pathParams: { dashboardId },
      query: { q: options.q },
    })
    return data as DashboardAlertRecipientOptionResponse[]
  }

  /**
   * Create a dashboard alert.
   *
   * **Requires:** `context:read`, `workflows:invoke`
   *
   * @param dashboardId - Dashboard ID.
   * @param input - Request body; see `CreateDashboardAlert`.
   *
   * @example
   * await mgmt.context.dashboardAlerts.create("DASHBOARD_ID", {"tileId": "tile-id", "name": "Weekly report", "operator": "above", "threshold": 1, "schedule": {"frequency": "hourly", "time_of_day": "09:00", "timezone": "UTC"}, "recipientUserIds": ["user_123"]})
   */
  async create(
    dashboardId: string,
    input: CreateDashboardAlert,
  ): Promise<DashboardAlertResponse> {
    validateId(dashboardId, 'dashboard_id')
    const data = await invokeWithRetry(this.config, this.http, 'DashboardAlertsController_create', {
      pathParams: { dashboardId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as DashboardAlertResponse
  }

  /**
   * Update a dashboard alert.
   *
   * **Requires:** `context:read`, `workflows:invoke`
   *
   * @param dashboardId - Dashboard ID.
   * @param workflowId - Workflow ID of the alert.
   * @param input - Request body; see `UpdateDashboardAlert`.
   *
   * @example
   * await mgmt.context.dashboardAlerts.update("DASHBOARD_ID", 42, {})
   */
  async update(
    dashboardId: string,
    workflowId: number | string,
    input: UpdateDashboardAlert,
  ): Promise<DashboardAlertResponse> {
    validateId(dashboardId, 'dashboard_id')
    validateId(workflowId, 'workflow_id')
    const data = await invokeWithRetry(this.config, this.http, 'DashboardAlertsController_update', {
      pathParams: { dashboardId, automationId: workflowId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as DashboardAlertResponse
  }

  /**
   * Delete a dashboard alert.
   *
   * **Requires:** `context:read`, `workflows:invoke`
   *
   * @param dashboardId - Dashboard ID.
   * @param workflowId - Workflow ID of the alert.
   *
   * @example
   * await mgmt.context.dashboardAlerts.delete("DASHBOARD_ID", 42)
   */
  async delete(
    dashboardId: string,
    workflowId: number | string,
  ): Promise<void> {
    validateId(dashboardId, 'dashboard_id')
    validateId(workflowId, 'workflow_id')
    await invokeWithRetry(this.config, this.http, 'DashboardAlertsController_remove', {
      pathParams: { dashboardId, automationId: workflowId },
    })
  }
}
