// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import { validateId } from '../../../_validation.js'
import type {
  ActivateDirectorySync,
  DirectorySyncActivation,
  DirectorySyncDisabled,
  DirectorySyncGroups,
  DirectorySyncMappedGroup,
  DirectorySyncMappedGroups,
  DirectorySyncOverview,
  DirectorySyncRetry,
  DirectorySyncSetup,
  DirectorySyncUsedGroup,
  MapDirectorySyncGroup,
  MapDirectorySyncGroups,
} from '../../../types/provider-catalog.js'

/** Generated base for the management `directorySync` resource. */
export class DirectorySyncResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Get directory sync overview.
   *
   * Returns directory sync status without diagnostic details.
   *
   * **Requires:** `users:read`
   */
  async getOverview(): Promise<DirectorySyncOverview> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_getOverview')
    return data as DirectorySyncOverview
  }

  /**
   * Get directory sync DWD setup parameters.
   *
   * Returns the domain-wide-delegation client ID, service account address, and scopes an admin
   * authorizes in the Workspace console. Returns 503 when the platform DWD secret is unconfigured.
   *
   * **Requires:** `users:write`
   */
  async getSetup(): Promise<DirectorySyncSetup> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_getSetup')
    return data as DirectorySyncSetup
  }

  /**
   * Activate directory sync.
   *
   * Starts directory sync for Google Workspace using the delegation authorized in Google Admin, or
   * re-enables the Microsoft Entra tenant already on file.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `ActivateDirectorySync`.
   */
  async activate(input: ActivateDirectorySync): Promise<DirectorySyncActivation> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_activate', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as DirectorySyncActivation
  }

  /**
   * Disable directory sync for the active org.
   *
   * Marks the tenant directory-sync row disabled. The `google_workspace` connection row and
   * discovered catalog are kept, not deleted. Returns 404 when directory sync was never configured.
   *
   * **Requires:** `users:write`
   */
  async disable(): Promise<DirectorySyncDisabled> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_disable')
    return data as DirectorySyncDisabled
  }

  /**
   * Retry the directory catalog sync now.
   *
   * Starts the catalog walk immediately after a failed or silently-dead attempt, instead of waiting
   * for the daily schedule. Returns 409 when a walk is already running, sync is disabled, or the
   * last walk succeeded; 429 inside the per-org cooldown; 503 when the walk could not be started.
   *
   * **Requires:** `users:write`
   */
  async retry(): Promise<DirectorySyncRetry> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_retry')
    return data as DirectorySyncRetry
  }

  /**
   * Browse the synced directory group catalog.
   *
   * Lists synced directory groups with optional name and in-use filters and cursor pagination.
   * Returns 404 when directory sync is disabled.
   *
   * **Requires:** one of `skills:write`, `agents:write`, `connections:manage`, `context:write`,
   * `users:write`
   *
   * @param options.query - Case-insensitive substring filter on the catalog display name.
   * @param options.cursor - Opaque keyset cursor from a previous response's `nextCursor`. Omit for
   *   the first page.
   * @param options.pageSize - Max catalog rows per page. Defaults to 25, max 100.
   * @param options.inUse - When true, only return groups already in use (backed by a member group).
   *   Defaults to false (all groups).
   */
  async listGroups(options: { query?: string; cursor?: string; pageSize?: number; inUse?: boolean } = {}): Promise<DirectorySyncGroups> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_listGroups', {
      query: { query: options.query, cursor: options.cursor, pageSize: options.pageSize, inUse: options.inUse },
    })
    return data as DirectorySyncGroups
  }

  /**
   * Put a synced directory group to use.
   *
   * Marks a directory group in use and starts member sync. Returns 404 for an unknown group, 409
   * when unavailable, and 429 when the sync limit is reached.
   *
   * **Requires:** one of `skills:write`, `agents:write`, `connections:manage`, `context:write`,
   * `users:write`
   *
   * @param externalId - Provider ID returned by the directory group catalog.
   */
  async useGroup(externalId: number | string): Promise<DirectorySyncUsedGroup> {
    validateId(externalId, 'external_id')
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_useGroup', {
      pathParams: { externalId },
    })
    return data as DirectorySyncUsedGroup
  }

  /**
   * Convert native member groups into directory-backed ones.
   *
   * Atomically maps native groups to directory groups and starts membership refresh. Invalid
   * mappings return 409.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `MapDirectorySyncGroups`.
   */
  async mapGroups(input: MapDirectorySyncGroups): Promise<DirectorySyncMappedGroups> {
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_mapGroups', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as DirectorySyncMappedGroups
  }

  /**
   * Convert a native member group into a directory-backed one.
   *
   * Re-points the frozen native member group at a synced directory group, so its membership going
   * forward comes from the identity provider. Triggers the org's directory-members orchestrator
   * once to refresh membership promptly. Returns 409 when the mapping is invalid.
   *
   * **Requires:** `users:write`
   *
   * @param memberGroupUid - Native member group ID.
   * @param input - Request body; see `MapDirectorySyncGroup`.
   */
  async mapGroup(
    memberGroupUid: number | string,
    input: MapDirectorySyncGroup,
  ): Promise<DirectorySyncMappedGroup> {
    validateId(memberGroupUid, 'member_group_uid')
    const data = await invokeWithRetry(this.config, this.http, 'DirectorySyncController_mapGroup', {
      pathParams: { memberGroupUid },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as DirectorySyncMappedGroup
  }
}
