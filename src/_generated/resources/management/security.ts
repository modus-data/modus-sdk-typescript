// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import type {
  GroupAccessResponse,
  ReplaceGroupAccess,
  ReplaceSensitivityOverrides,
  SecurityFindingCounts,
  SecuritySummary,
  SensitivityOverridesResponse,
  ToolAccess,
  ToolExclusions,
} from '../../../types/organization-operations.js'

/** Generated base for the management `security` resource. */
export class SecurityResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Get sensitive and flagged item counts.
   *
   * Returns distinct Context item counts after applying organization classification overrides. An
   * item with both sensitive and flagged findings counts once in each total.
   *
   * **Requires:** `security:read`
   *
   * @example
   * await mgmt.security.getFindingCounts()
   */
  async getFindingCounts(): Promise<SecurityFindingCounts> {
    const data = await invokeWithRetry(this.config, this.http, 'SecurityController_getFindingCounts')
    return data as SecurityFindingCounts
  }

  /**
   * Get DLP sensitivity summary.
   *
   * Returns level counts (sensitive/flagged items) plus two sunburst chart trees: one by data
   * location (integration → asset) and one by DLP category. Requires `security:read`.
   *
   * **Requires:** `security:read`
   *
   * @example
   * await mgmt.security.getSummary()
   */
  async getSummary(): Promise<SecuritySummary> {
    const data = await invokeWithRetry(this.config, this.http, 'SecurityController_getSummary')
    return data as SecuritySummary
  }

  /**
   * List sensitivity level overrides.
   *
   * Lists per-org overrides that override the platform defaults for DLP info-type sensitivity
   * levels. Requires `security:read`.
   *
   * **Requires:** `security:read`
   *
   * @example
   * await mgmt.security.listOverrides()
   */
  async listOverrides(): Promise<SensitivityOverridesResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'SecurityController_listOverrides')
    return data as SensitivityOverridesResponse
  }

  /**
   * Replace sensitivity level overrides.
   *
   * Replaces ALL per-org sensitivity overrides in a single transaction. An empty array clears all
   * overrides, restoring platform defaults. Requires `security:write`.
   *
   * **Requires:** `security:write`
   *
   * @param input - Request body; see `ReplaceSensitivityOverrides`.
   *
   * @example
   * await mgmt.security.replaceOverrides({"overrides": []})
   */
  async replaceOverrides(input: ReplaceSensitivityOverrides): Promise<SensitivityOverridesResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'SecurityController_replaceOverrides', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SensitivityOverridesResponse
  }

  /**
   * List group sensitivity access.
   *
   * Lists which member groups are allowed to access which sensitivity levels. Requires
   * `security:read`.
   *
   * **Requires:** `security:read`
   *
   * @example
   * await mgmt.security.listGroupAccess()
   */
  async listGroupAccess(): Promise<GroupAccessResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'SecurityController_listGroupAccess')
    return data as GroupAccessResponse
  }

  /**
   * Replace group sensitivity access.
   *
   * Replaces ALL group → level access assignments in a single transaction. An empty array clears
   * all assignments. Requires `security:write`.
   *
   * **Requires:** `security:write`
   *
   * @param input - Request body; see `ReplaceGroupAccess`.
   *
   * @example
   * await mgmt.security.replaceGroupAccess({"entries": []})
   */
  async replaceGroupAccess(input: ReplaceGroupAccess): Promise<GroupAccessResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'SecurityController_replaceGroupAccess', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as GroupAccessResponse
  }

  /**
   * Get integration tool access.
   *
   * Returns organization-wide tool exclusions and connected platform status. All tools are allowed
   * unless explicitly excluded. Personal and workspace connections have separate exclusions.
   *
   * **Requires:** `security:read`
   *
   * @example
   * await mgmt.security.getToolAccess()
   */
  async getToolAccess(): Promise<ToolAccess> {
    const data = await invokeWithRetry(this.config, this.http, 'ToolAccessController_get')
    return data as ToolAccess
  }

  /**
   * Replace integration tool exclusions.
   *
   * Replaces all tool exclusions for the organization. Each exclusion identifies a platform
   * operation and connection mode. An empty array restores access to every tool. New tools remain
   * allowed by default. Exclusions apply when listing and executing tools, including saved
   * workflows.
   *
   * **Requires:** `security:write`
   *
   * @param input - Request body; see `ToolExclusions`.
   *
   * @example
   * await mgmt.security.replaceToolExclusions({ exclusions: [] })
   */
  async replaceToolExclusions(input: ToolExclusions): Promise<ToolExclusions> {
    const data = await invokeWithRetry(this.config, this.http, 'ToolAccessController_replace', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ToolExclusions
  }
}
