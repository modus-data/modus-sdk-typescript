// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import { validateId } from '../../../_validation.js'
import type {
  CompleteMcpServerAuthorization,
  ConnectionAdminConsent,
  ConnectionAdminConsentResult,
  ConnectionAuthorization,
  ConnectionAuthorizationRequest,
  ConnectionCredentialTest,
  ConnectionCredentialValidation,
  ConnectionDeletion,
  ConnectionDiscovery,
  ConnectionGroupAccess,
  ConnectionProbe,
  ConnectionSetup,
  ConnectionSetupCompletion,
  ConnectionSetupResult,
  ConnectionSuggestionRequest,
  ConnectionSuggestionResponse,
  ConnectionViews,
  DisconnectedIntegrationAccount,
  IntegrationAccounts,
  IntegrationAppActions,
  IntegrationAppAuthorization,
  IntegrationApps,
  McpServerAuthorization,
  McpServerAuthorizationResult,
  McpServerConnected,
  McpServerCredential,
  PausedConnectionsPage,
  PlatformActions,
  RemovedConnectionAuthentication,
  RenameConnection,
  RenamedConnection,
  ResolveWorkspaceTreeDisplays,
  SaveMcpServer,
  SavedMcpServer,
  SlackChannelRefresh,
  SlackChannels,
  SlackConnectionRules,
  TestEnvironmentLoad,
  UpdateConnectionCachePolicy,
  UpdateConnectionGroupAccess,
  UpdateConnectionProfiles,
  UpdateConnectionSettings,
  UpdateWorkspaceAccess,
  UpdatedConnectionCachePolicy,
  UpdatedConnectionGroupAccess,
  UpdatedConnectionProfiles,
  UpdatedConnectionSettings,
  UpdatedWorkspaceAccess,
  WorkspaceTreeDisplayLabels,
  WorkspaceTreePage,
} from '../../../types/managed-connections.js'
import type {
  McpServerProbe,
  McpServerProbeRequest,
  McpServerToolCount,
  McpServerTools,
  McpServerUnsavedTest,
  McpServers,
} from '../../../types/mcp-servers.js'

/** Generated base for the management `connections` resource. */
export class ConnectionsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Delete a connection.
   *
   * Deletes a connection and starts cleanup. Personal connections require their owner; other
   * connections require management access.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   */
  async delete(connectionId: number | string): Promise<ConnectionDeletion> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionManagementController_deleteManagedConnection', {
      pathParams: { connectionId },
      jsonBody: {},
    })
    return data as ConnectionDeletion
  }

  /**
   * Get Slack connection rules.
   *
   * **Requires:** `context:read`
   */
  async getSlackRules(connectionId: number | string): Promise<SlackConnectionRules> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'SlackConnectionController_slackConnectionRules', {
      pathParams: { connectionId },
    })
    return data as SlackConnectionRules
  }

  /**
   * Refresh Slack channels.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   */
  async refreshSlackChannels(connectionId: number | string): Promise<SlackChannelRefresh> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'SlackConnectionController_refreshInventory', {
      pathParams: { connectionId },
      jsonBody: {},
    })
    return data as SlackChannelRefresh
  }

  /**
   * List paused connections.
   *
   * Lists paused connections visible to the caller.
   *
   * **Requires:** `context:read`
   */
  async listPaused(): Promise<PausedConnectionsPage> {
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionManagementController_listPausedOverview')
    return data as PausedConnectionsPage
  }

  /**
   * List connection views.
   *
   * Lists saved connections. A row with `accessDenied: true` (no Use) carries only its identity.
   * `canManage: true` means you hold Manage, which lets you edit the connection and wire it into
   * scopes; a usable row with no `error` and `canManage: false` returns `settings: {}`.
   *
   * **Requires:** `context:read`
   */
  async listViews(options: { limit?: number; categories?: readonly string[]; operation?: string; connectionIds?: readonly string[]; includeDisabled?: boolean; connectionType?: string } = {}): Promise<ConnectionViews> {
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_views', {
      query: { limit: options.limit, categories: options.categories, operation: options.operation, connectionIds: options.connectionIds, includeDisabled: options.includeDisabled, connectionType: options.connectionType },
    })
    return data as ConnectionViews
  }

  /**
   * Get connection group access.
   *
   * Returns each group's grant. `use` lets the group's members reach the connection through scopes;
   * `manage` also lets them edit it, change its access and wire it into scopes, and always includes
   * `use`. Needs a role that can view integrations, and Use on the connection.
   *
   * **Requires:** `context:read`
   */
  async getAccess(connectionId: number | string): Promise<ConnectionGroupAccess> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_getAccess', {
      pathParams: { connectionId },
    })
    return data as ConnectionGroupAccess
  }

  /**
   * Update connection group access.
   *
   * Replaces the groups' grants; `{use: false, manage: true}` is stored as Use and Manage. Where
   * separate grants are enabled, `{use: true, manage: false}` grants Use only, and returns 400
   * unless a group with members keeps `manage` and you keep it too.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `UpdateConnectionGroupAccess`.
   */
  async updateAccess(
    connectionId: number | string,
    request: UpdateConnectionGroupAccess,
  ): Promise<UpdatedConnectionGroupAccess> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_updateAccess', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as UpdatedConnectionGroupAccess
  }

  /**
   * List integration apps.
   *
   * **Requires:** `context:read`
   */
  async listApps(options: { search?: string; after?: string; before?: string; limit?: number } = {}): Promise<IntegrationApps> {
    const data = await invokeWithRetry(this.config, this.http, 'PipedreamController_listApps', {
      query: { search: options.search, after: options.after, before: options.before, limit: options.limit },
    })
    return data as IntegrationApps
  }

  /**
   * List integration app actions.
   *
   * **Requires:** `context:read`
   */
  async listAppActions(
    slug: number | string,
    options: { q?: string; after?: string; before?: string; limit?: number } = {},
  ): Promise<IntegrationAppActions> {
    validateId(slug, 'slug')
    const data = await invokeWithRetry(this.config, this.http, 'PipedreamController_listActions', {
      pathParams: { slug },
      query: { q: options.q, after: options.after, before: options.before, limit: options.limit },
    })
    return data as IntegrationAppActions
  }

  /**
   * Update connection profiles.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `UpdateConnectionProfiles`.
   */
  async updateProfiles(
    connectionId: number | string,
    request: UpdateConnectionProfiles,
  ): Promise<UpdatedConnectionProfiles> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_updateProfiles', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as UpdatedConnectionProfiles
  }

  /**
   * Update workspace access.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `UpdateWorkspaceAccess`.
   */
  async updateWorkspaceAccess(
    connectionId: number | string,
    request: UpdateWorkspaceAccess,
  ): Promise<UpdatedWorkspaceAccess> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_updateWorkspaceAccess', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as UpdatedWorkspaceAccess
  }

  /**
   * Update connection cache policy.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `UpdateConnectionCachePolicy`.
   */
  async updateCachePolicy(
    connectionId: number | string,
    request: UpdateConnectionCachePolicy,
  ): Promise<UpdatedConnectionCachePolicy> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_updateCachePolicy', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as UpdatedConnectionCachePolicy
  }

  /**
   * Rename a connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `RenameConnection`.
   */
  async updateName(
    connectionId: number | string,
    request: RenameConnection,
  ): Promise<RenamedConnection> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_updateName', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as RenamedConnection
  }

  /**
   * List workspace tree children.
   *
   * **Requires:** `context:read`
   *
   * @param options.objectType - The tree family whose nodes are listed.
   * @param options.cursor - Continuation token from a previous page.
   * @param options.parent - Typed id-path of the parent node; omit for the roots.
   */
  async listTreeChildren(
    connectionId: number | string,
    options: { objectType: string; cursor?: string; pageSize?: number; parent?: string },
  ): Promise<WorkspaceTreePage> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionCapabilitiesController_treeChildren', {
      pathParams: { connectionId },
      query: { objectType: options.objectType, cursor: options.cursor, pageSize: options.pageSize, parent: options.parent },
    })
    return data as WorkspaceTreePage
  }

  /**
   * Search a connection workspace tree.
   *
   * **Requires:** `context:read`
   *
   * @param options.cursor - Continuation token from a previous page.
   */
  async searchTree(
    connectionId: number | string,
    options: { objectType: string; cursor?: string; pageSize?: number; query: string },
  ): Promise<WorkspaceTreePage> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionCapabilitiesController_treeSearch', {
      pathParams: { connectionId },
      query: { objectType: options.objectType, cursor: options.cursor, pageSize: options.pageSize, query: options.query },
    })
    return data as WorkspaceTreePage
  }

  /**
   * List integration actions.
   *
   * **Requires:** `context:read`
   */
  async listActions(
    platform: number | string,
    options: { connectionMode?: string; connectionId?: string } = {},
  ): Promise<PlatformActions> {
    validateId(platform, 'platform')
    const data = await invokeWithRetry(this.config, this.http, 'HostedConnectionsController_listActions', {
      pathParams: { platform },
      query: { connectionMode: options.connectionMode, connectionId: options.connectionId },
    })
    return data as PlatformActions
  }

  /**
   * List MCP servers.
   *
   * Lists the MCP server connections visible to the caller.
   *
   * **Requires:** `context:read`
   */
  async listMcpServers(): Promise<McpServers> {
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_list')
    return data as McpServers
  }

  /**
   * Probe an MCP server.
   *
   * Checks an MCP server URL for reachability and supported authentication.
   *
   * **Requires:** `context:read` and one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `McpServerProbeRequest`.
   */
  async probeMcpServer(request: McpServerProbeRequest): Promise<McpServerProbe> {
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_probe', {
      jsonBody: request,
    })
    return data as McpServerProbe
  }

  /**
   * Test an MCP server.
   *
   * Tests an unsaved MCP server configuration using supplied credentials.
   *
   * **Requires:** `context:read` and one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `McpServerUnsavedTest`.
   */
  async testUnsavedMcpServer(request: McpServerUnsavedTest): Promise<McpServerToolCount> {
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_testUnsaved', {
      jsonBody: request,
    })
    return data as McpServerToolCount
  }

  /**
   * Test a saved MCP server.
   *
   * Tests a saved MCP server connection available to the caller.
   *
   * **Requires:** `context:read` and one of `connections:manage`, `context:write`
   *
   * @param connectionId - MCP server connection UUID.
   */
  async testMcpServer(connectionId: number | string): Promise<McpServerToolCount> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_test', {
      pathParams: { connectionId },
    })
    return data as McpServerToolCount
  }

  /**
   * Refresh MCP server tools.
   *
   * Refreshes the tool snapshot for a saved MCP server connection.
   *
   * **Requires:** `context:read` and one of `connections:manage`, `context:write`
   *
   * @param connectionId - MCP server connection UUID.
   */
  async refreshMcpServerTools(connectionId: number | string): Promise<McpServerTools> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_refreshTools', {
      pathParams: { connectionId },
    })
    return data as McpServerTools
  }

  /**
   * Update connection settings.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `UpdateConnectionSettings`.
   */
  async updateSettings(
    connectionId: number | string,
    request: UpdateConnectionSettings,
  ): Promise<UpdatedConnectionSettings> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionCapabilitiesController_updateSettings', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as UpdatedConnectionSettings
  }

  /**
   * Probe a connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   */
  async probe(connectionId: number | string): Promise<ConnectionProbe> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_probePublic', {
      pathParams: { connectionId },
      jsonBody: {},
    })
    return data as ConnectionProbe
  }

  /**
   * Start connection discovery.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   */
  async startDiscovery(connectionId: number | string): Promise<ConnectionDiscovery> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSettingsController_startDiscovery', {
      pathParams: { connectionId },
      jsonBody: {},
    })
    return data as ConnectionDiscovery
  }

  /**
   * Disconnect an integration account.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   */
  async disconnectAccount(accountId: number | string): Promise<DisconnectedIntegrationAccount> {
    validateId(accountId, 'account_id')
    const data = await invokeWithRetry(this.config, this.http, 'PipedreamController_disconnectAccount', {
      pathParams: { accountId },
    })
    return data as DisconnectedIntegrationAccount
  }

  /**
   * Resolve workspace tree display labels.
   *
   * **Requires:** `context:read` and one of `connections:manage`, `context:write`
   *
   * @param request - Request body; see `ResolveWorkspaceTreeDisplays`.
   */
  async resolveTreeDisplays(
    connectionId: number | string,
    request: ResolveWorkspaceTreeDisplays,
  ): Promise<WorkspaceTreeDisplayLabels> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionCapabilitiesController_resolveDisplays', {
      pathParams: { connectionId },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as WorkspaceTreeDisplayLabels
  }

  /**
   * Load a test environment.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   */
  async loadTestEnvironment(): Promise<TestEnvironmentLoad> {
    const data = await invokeWithRetry(this.config, this.http, 'EraConnectionsController_load', {
      jsonBody: {},
    })
    return data as TestEnvironmentLoad
  }

  /**
   * List Slack channels.
   *
   * **Requires:** `context:read`
   */
  async listSlackChannels(
    connectionId: number | string,
    options: { searchQuery?: string; offset?: number; limit?: number } = {},
  ): Promise<SlackChannels> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'SlackConnectionController_slackChannels', {
      pathParams: { connectionId },
      query: { searchQuery: options.searchQuery, offset: options.offset, limit: options.limit },
    })
    return data as SlackChannels
  }

  /**
   * Get connection setup suggestions.
   *
   * **Requires:** `context:read`
   *
   * @param request - Request body; see `ConnectionSuggestionRequest`.
   */
  async suggestSetup(
    platform: number | string,
    request: ConnectionSuggestionRequest,
  ): Promise<ConnectionSuggestionResponse> {
    validateId(platform, 'platform')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionSuggestionsController_suggestion', {
      pathParams: { platform },
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ConnectionSuggestionResponse
  }

  /**
   * List connected integration accounts.
   *
   * **Requires:** `context:read`
   */
  async listAccountSummaries(options: { app?: string; oauthAppId?: string; after?: string; before?: string; limit?: number } = {}): Promise<IntegrationAccounts> {
    const data = await invokeWithRetry(this.config, this.http, 'PipedreamController_listAccountSummaries', {
      query: { app: options.app, oauthAppId: options.oauthAppId, after: options.after, before: options.before, limit: options.limit },
    })
    return data as IntegrationAccounts
  }

  /**
   * Get integration connection setup requirements.
   *
   * Returns supported authentication methods and their input schemas. Use these method names and
   * fields to test credentials or start authorization, then complete setup.
   *
   * **Requires:** `context:read`
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.getSetup("snowflake")
   * ```
   */
  async getSetup(platform: number | string): Promise<ConnectionSetup> {
    validateId(platform, 'platform')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_setup', {
      pathParams: { platform },
    })
    return data as ConnectionSetup
  }

  /**
   * Start a connection setup session.
   *
   * Returns an authorization URL and session ID. Open the URL, authorize with the provider, then
   * complete setup with the session ID. Supply connectionId to reconnect.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param platform - Catalog platform key.
   * @param request - Request body; see `ConnectionAuthorizationRequest`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.startAuthorization("github", {"method": "app", "mode": "workspace"})
   * ```
   */
  async startAuthorization(
    platform: number | string,
    request: ConnectionAuthorizationRequest,
  ): Promise<ConnectionAuthorization> {
    validateId(platform, 'platform')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_session', {
      pathParams: { platform },
      jsonBody: request,
    })
    return data as ConnectionAuthorization
  }

  /**
   * Test connection credentials.
   *
   * Validates supplied connection details without saving a connection. Read the platform setup
   * requirements for its method names and input fields.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param platform - Catalog platform key.
   * @param request - Request body; see `ConnectionCredentialTest`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.testCredentials("snowflake", {"method": "password", "mode": "workspace", "inputs": {"account_identifier": "YOUR_ACCOUNT", "username": "READER", "warehouse_name": "ANALYTICS_WH", "password": "YOUR_PASSWORD"}})
   * ```
   */
  async testCredentials(
    platform: number | string,
    request: ConnectionCredentialTest,
  ): Promise<ConnectionCredentialValidation> {
    validateId(platform, 'platform')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_probe', {
      pathParams: { platform },
      jsonBody: request,
    })
    return data as ConnectionCredentialValidation
  }

  /**
   * Create or reconnect an integration connection.
   *
   * Validates and saves supplied credentials or a completed authorization session. Omit
   * connectionId to create; supply it to update. Use workspace access and discovery operations to
   * finish data selection.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param platform - Catalog platform key.
   * @param request - Request body; see `ConnectionSetupCompletion`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.completeSetup("snowflake", {"method": "password", "mode": "workspace", "submission": {"inputs": {"account_identifier": "YOUR_ACCOUNT", "username": "READER", "warehouse_name": "ANALYTICS_WH", "password": "YOUR_PASSWORD"}}})
   * ```
   */
  async completeSetup(
    platform: number | string,
    request: ConnectionSetupCompletion,
  ): Promise<ConnectionSetupResult> {
    validateId(platform, 'platform')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_complete', {
      pathParams: { platform },
      jsonBody: request,
    })
    return data as ConnectionSetupResult
  }

  /**
   * Record connection admin consent.
   *
   * Records the provider callback state and tenant for a pending Microsoft admin-consent session.
   * Complete setup after consent is recorded.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param request - Request body; see `ConnectionAdminConsent`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.recordAdminConsent({"state": "session", "tenant": "tenant"})
   * ```
   */
  async recordAdminConsent(request: ConnectionAdminConsent): Promise<ConnectionAdminConsentResult> {
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_recordConsent', {
      jsonBody: request,
    })
    return data as ConnectionAdminConsentResult
  }

  /**
   * Start adding connection authentication.
   *
   * Returns an authorization URL for an additional authentication method on an existing connection.
   * Complete setup with the returned session ID.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.addAuthentication("CONNECTION_ID", "oauth")
   * ```
   */
  async addAuthentication(
    connectionId: number | string,
    method: number | string,
  ): Promise<ConnectionAuthorization> {
    validateId(connectionId, 'connection_id')
    validateId(method, 'method')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_addedAuthSession', {
      pathParams: { connectionId, method },
    })
    return data as ConnectionAuthorization
  }

  /**
   * Reconnect connection authentication.
   *
   * Returns an authorization URL to reconnect an existing additional authentication method.
   * Complete setup with the returned session ID.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.reconnectAuthentication("CONNECTION_ID", "oauth")
   * ```
   */
  async reconnectAuthentication(
    connectionId: number | string,
    method: number | string,
  ): Promise<ConnectionAuthorization> {
    validateId(connectionId, 'connection_id')
    validateId(method, 'method')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_addedAuthReconnectSession', {
      pathParams: { connectionId, method },
    })
    return data as ConnectionAuthorization
  }

  /**
   * Remove connection authentication.
   *
   * Revokes an additional authentication method. Removing a required authentication method also
   * deletes the connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.removeAuthentication("CONNECTION_ID", "AUTH_ID")
   * ```
   */
  async removeAuthentication(
    connectionId: number | string,
    authId: number | string,
  ): Promise<RemovedConnectionAuthentication> {
    validateId(connectionId, 'connection_id')
    validateId(authId, 'auth_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConnectionLifecycleController_removeAddedAuth', {
      pathParams: { connectionId, authId },
    })
    return data as RemovedConnectionAuthentication
  }

  /**
   * Start integration app authorization.
   *
   * Returns a short-lived connect link and token for the organization. Open the link to authorize
   * an app, then list connected accounts to retrieve the new account.
   *
   * **Requires:** one of `connections:manage`, `context:write`
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.startAppAuthorization()
   * ```
   */
  async startAppAuthorization(): Promise<IntegrationAppAuthorization> {
    const data = await invokeWithRetry(this.config, this.http, 'PipedreamController_createConnectToken')
    return data as IntegrationAppAuthorization
  }

  /**
   * Create an MCP server.
   *
   * Creates an MCP server connection using the supplied configuration.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param request - Request body; see `SaveMcpServer`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.createMcpServer({"name": "Tools", "mcp_url": "https://example.com/mcp", "auth_method": "token", "identity": "workspace", "token": "example-secret"})
   * ```
   */
  async createMcpServer(request: SaveMcpServer): Promise<SavedMcpServer> {
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_create', {
      jsonBody: request,
    })
    return data as SavedMcpServer
  }

  /**
   * Update an MCP server.
   *
   * Updates an MCP server connection the caller may manage.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param connectionId - MCP server connection UUID.
   * @param request - Request body; see `SaveMcpServer`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.updateMcpServer("CONNECTION_ID", {"name": "Tools", "mcp_url": "https://example.com/mcp", "auth_method": "token", "identity": "workspace", "token": "example-secret"})
   * ```
   */
  async updateMcpServer(
    connectionId: number | string,
    request: SaveMcpServer,
  ): Promise<SavedMcpServer> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_update', {
      pathParams: { connectionId },
      jsonBody: request,
    })
    return data as SavedMcpServer
  }

  /**
   * Save a personal MCP credential.
   *
   * Saves the caller’s personal credential for an MCP server connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param connectionId - MCP server connection UUID.
   * @param request - Request body; see `McpServerCredential`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.saveMcpServerCredential("CONNECTION_ID", {"token": "example-secret"})
   * ```
   */
  async saveMcpServerCredential(
    connectionId: number | string,
    request: McpServerCredential,
  ): Promise<McpServerConnected> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_saveUserCredential', {
      pathParams: { connectionId },
      jsonBody: request,
    })
    return data as McpServerConnected
  }

  /**
   * Delete a personal MCP credential.
   *
   * Removes the caller’s personal credential from an MCP server connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param connectionId - MCP server connection UUID.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.deleteMcpServerCredential("CONNECTION_ID")
   * ```
   */
  async deleteMcpServerCredential(connectionId: number | string): Promise<McpServerConnected> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_deleteUserCredential', {
      pathParams: { connectionId },
    })
    return data as McpServerConnected
  }

  /**
   * Start MCP server authorization.
   *
   * Starts the caller’s OAuth authorization for a personal MCP server connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param connectionId - MCP server connection UUID.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.startMcpServerAuthorization("CONNECTION_ID")
   * ```
   */
  async startMcpServerAuthorization(connectionId: number | string): Promise<McpServerAuthorization> {
    validateId(connectionId, 'connection_id')
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_startOAuth', {
      pathParams: { connectionId },
    })
    return data as McpServerAuthorization
  }

  /**
   * Complete MCP server authorization.
   *
   * Completes the caller’s pending OAuth authorization for an MCP server connection.
   *
   * **Requires:** one of `connections:manage`, `context:write`, `connections:own`
   *
   * @param request - Request body; see `CompleteMcpServerAuthorization`.
   *
   * @example
   * ```ts
   * const result = await mgmt.connections.completeMcpServerAuthorization({"state": "session", "code": "code"})
   * ```
   */
  async completeMcpServerAuthorization(request: CompleteMcpServerAuthorization): Promise<McpServerAuthorizationResult> {
    const data = await invokeWithRetry(this.config, this.http, 'McpServersController_completeOAuth', {
      jsonBody: request,
    })
    return data as McpServerAuthorizationResult
  }
}
