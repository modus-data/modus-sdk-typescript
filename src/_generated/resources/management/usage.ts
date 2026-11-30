// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry } from '../../../_request.js'
import type {
  UsageServiceAccountsReport,
  UsageUsersReport,
  UserActivityReport,
} from '../../../types/usage.js'

/** Generated base for the management `usage` resource. */
export class UsageResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List usage users.
   *
   * Returns the distinct acting-user emails that appear in your organization's LLM usage over the
   * `[since, until)` window. Feeds the usage page's user filter (includes non-Modus Slack/Teams
   * users). Scoped to your organization.
   *
   * **Requires:** `usage:read`
   *
   * @param options.since - ISO8601 start of the query window (inclusive).
   * @param options.until - ISO8601 end of the query window (exclusive).
   */
  async listUsers(options: { since: string; until: string }): Promise<UsageUsersReport> {
    const data = await invokeWithRetry(this.config, this.http, 'UsageController_listUsers', {
      query: { since: options.since, until: options.until },
    })
    return data as UsageUsersReport
  }

  /**
   * List service accounts with usage in a time window.
   *
   * **Requires:** `usage:read`
   *
   * @param options.since - ISO8601 start of the query window (inclusive).
   * @param options.until - ISO8601 end of the query window (exclusive).
   *
   * @example
   * await management.usage.listServiceAccounts({ since: '2026-05-01T00:00:00Z', until: '2026-05-08T00:00:00Z' })
   */
  async listServiceAccounts(options: { since: string; until: string }): Promise<UsageServiceAccountsReport> {
    const data = await invokeWithRetry(this.config, this.http, 'UsageServiceAccountsController_list', {
      query: { since: options.since, until: options.until },
    })
    return data as UsageServiceAccountsReport
  }

  /**
   * Get user activity over a time window.
   *
   * **Requires:** `usage:read`
   *
   * @param options.since - Start of the chart window, inclusive.
   * @param options.until - End of the chart window, exclusive.
   * @param options.window_since - Start of the custom user ranking window. Supply both bounds.
   * @param options.window_until - End of the custom user ranking window.
   * @param options.sa_window_since - Start of the service-account ranking window. Supply both
   *   bounds.
   * @param options.sa_window_until - End of the service-account ranking window.
   * @param options.include_modus_employees - Include employee activity when the caller has
   *   permission.
   *
   * @example
   * await management.usage.getUserActivity({ since: '2026-05-01T00:00:00Z', until: '2026-05-08T00:00:00Z' })
   */
  async getUserActivity(options: { since: string; until: string; window_since?: string; window_until?: string; sa_window_since?: string; sa_window_until?: string; include_modus_employees?: boolean }): Promise<UserActivityReport> {
    const data = await invokeWithRetry(this.config, this.http, 'UserActivityController_get', {
      query: { since: options.since, until: options.until, window_since: options.window_since, window_until: options.window_until, sa_window_since: options.sa_window_since, sa_window_until: options.sa_window_until, include_modus_employees: options.include_modus_employees },
    })
    return data as UserActivityReport
  }
}
