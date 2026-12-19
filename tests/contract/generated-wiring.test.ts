import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { QUERY_ARG_TYPES, specDocs } from '../../../scripts/emit-sdk-resources.mjs'
import { OPERATIONS, type OperationId } from '../../src/_generated/operations.js'
import { Modus } from '../../src/index.js'
import { ValidationError } from '../../src/_exceptions.js'
import { ModusManagement } from '../../src/management/index.js'
import type { Page } from '../../src/_pagination.js'
import { requestBodyProperties } from './openapi-spec.js'

const CLIENTS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const SURFACE_PATH = join(CLIENTS_DIR, 'sdk-surface.json')
const SPEC_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/_generated/public-openapi.json',
)
const BASE = 'https://api.test'
const TEST_KEY = 'modus_x'
const BOUND_ID = '1'
const PATH_ARG = 'p-1'

type QueryScalar = string | number | boolean
type QueryArgument = QueryScalar | QueryScalar[]

/** The value a query argument takes, per OpenAPI scalar; one per key of `QUERY_ARG_TYPES`. */
const QUERY_SAMPLES: Record<string, QueryScalar> = {
  string: 'q',
  integer: 7,
  number: 1.5,
  boolean: true,
}

/** Resolved parameter schemas per operation, from the same derivation the emitter uses. */
const openapi = JSON.parse(readFileSync(SPEC_PATH, 'utf8')) as Record<string, unknown>
const docsByOperation = specDocs(openapi) as Record<
  string,
  { responseIsArray: boolean; schemas: Record<string, { type?: string; items?: { type?: string } } | null> }
>

/** The argument a query parameter is called with, chosen by the scalar the spec gives it. */
function querySample(operationId: string, name: string): QueryArgument {
  const schema = docsByOperation[operationId]?.schemas?.[name]
  const type = schema?.type === 'array' ? schema.items?.type : schema?.type
  const sample = type ? QUERY_SAMPLES[type] : undefined
  if (sample === undefined) {
    throw new Error(`${operationId}: no wire sample for query parameter "${name}" (${type})`)
  }
  return schema?.type === 'array' ? [sample, sample] : sample
}

/**
 * Minimal valid payloads for the body and return types a generated exposure names. A new
 * generated type without an entry fails `every generated type has a sample`. Kept in step
 * with the Python wiring test's `_SAMPLES`.
 */
const SAMPLES: Record<string, Record<string, unknown>> = {
  CreateManagedTable: { scopeId: 21, name: 'Inventory', sql: 'CREATE TABLE inventory (id INTEGER)' },
  DownloadManagedTable: { scopeId: 21, handle: '53f43a5b-3836-4e9b-aa71-64ea501b6523' },
  ExecuteManagedTable: { scopeId: 21, sql: 'INSERT INTO data VALUES (1)', expectedRevision: 1, operationId: 'stock-update' },
  ExportManagedTable: { scopeId: 21, tableId: '23f43a5b-3836-4e9b-aa71-64ea501b6523' },
  ReadManagedTable: { scopeId: 21, sql: 'SELECT * FROM data' },
  ManagedTable: {
    id: '23f43a5b-3836-4e9b-aa71-64ea501b6523', name: 'Inventory', sqlName: 'inventory', revision: 1,
    columns: [], rowCount: 0, contextItemUid: 'table-inventory', canManage: true,
  },
  ManagedTableDownload: { csv: 'id\n1\n', revision: 2, expiresAt: '2030-01-01T00:00:00Z' },
  ManagedTableExport: { id: '23f43a5b-3836-4e9b-aa71-64ea501b6523', handle: '53f43a5b-3836-4e9b-aa71-64ea501b6523', revision: 2, expiresAt: '2030-01-01T00:00:00Z' },
  ManagedTableQueryResult: { results: [{ columns: [{ name: 'id', type: 'INTEGER' }], rows: [[null]], truncated: false }], revision: 2 },
  WorkflowWebhook: { endpointPath: '/api/v1/workflows/42/webhook/receive?orgId=org_example', configured: true, active: true },
  WorkflowWebhookSecret: { endpointPath: '/api/v1/workflows/42/webhook/receive?orgId=org_example', configured: true, active: true, secret: 'modus_wh_example' },
  ConnectionSetup: {"platform": "snowflake", "name": "Snowflake", "description": "Warehouse", "supportsScopedAccess": true, "preferencesRequired": true, "methods": []},
  ConnectionAuthorizationRequest: {"method": "app", "mode": "workspace"},
  ConnectionAuthorization: {"url": "https://connect.example.com/session", "sessionId": "session", "expiresAt": "2030-01-01T00:00:00Z"},
  ConnectionCredentialTest: {"method": "key_pair", "mode": "workspace", "inputs": {"privateKey": "-----BEGIN PRIVATE KEY-----\nexample\n-----END PRIVATE KEY-----"}},
  ConnectionCredentialValidation: {"validation": {"status": "success"}, "validationFailed": false},
  ConnectionSetupCompletion: {"method": "password", "mode": "workspace", "submission": {"inputs": {"password": "example-secret"}}},
  ConnectionSetupResult: {"success": true, "connectionId": "11111111-2222-4333-8444-555555555555", "isNew": true, "connectionMode": "workspace", "method": "password"},
  ConnectionAdminConsent: {"state": "session", "tenant": "tenant"},
  ConnectionAdminConsentResult: {"recorded": true},
  RemovedConnectionAuthentication: {"success": true, "connectionId": "11111111-2222-4333-8444-555555555555", "authId": "11111111-2222-4333-8444-555555555555", "connectionDeleted": false},
  SaveMcpServer: {"name": "Tools", "mcp_url": "https://example.com/mcp", "auth_method": "token", "identity": "workspace", "token": "example-secret"},
  SavedMcpServer: {"id": "11111111-2222-4333-8444-555555555555", "name": "Tools", "mcp_url": "https://example.com/mcp", "auth_method": "token", "identity": "workspace", "tools": {}, "viewerConnected": true, "created_at": "2026-01-01T00:00:00Z", "groupIds": []},
  McpServerCredential: {"token": "example-secret"},
  McpServerConnected: {"connected": true},
  McpServerAuthorization: {"authorizeUrl": "https://example.com/authorize"},
  CompleteMcpServerAuthorization: {"state": "session", "code": "code"},
  McpServerAuthorizationResult: {"ok": true},
  ScopeContextItem: {"uid": "item-uid", "orgId": "org_test", "contextType": "note", "content": {"title": "Title", "content": "Body"}, "description": null, "userFeedback": "neutral", "topics": [], "connectionId": null, "selectionId": null, "dataPath": [], "ancestry": [], "createdAt": "2026-01-01T00:00:00Z", "updatedAt": "2026-01-01T00:00:00Z", "lastUpdateMetadata": null},
  ScopeWriteApprovals: { actions: [{ toolName: 'write_tool' }] },
  SetScopeWriteApproval: { tool: { toolName: 'write_tool' }, allowed: true },
  ContextItemMutation: { uid: 'item-uid' },
  ScopeContextItemMutation: {"contextItemId": "item-uid", "inScope": true},
  CreateScopeUserContent: {"kind": "note", "note": {"title": "Title", "content": "Body"}},
  CreateScopeCustomContent: {"kind": "source", "sourceId": "crm"},
  UpdateScopeContextItem: {"content": {"title": "Updated"}},
  ContextItemDeletion: {"uid": "item-uid", "contextType": "note"},

  ForkConversationRequest: { messageId: 'selected', includeReply: true },
  ForkConversationResult: { threadId: 'agent_3_fork' },
  SharedConversations: { conversations: [{ threadId: 'thread', title: 'Report', sharedAt: '2026-01-01T00:00:00Z' }], nextPageToken: null },
  ConversationRecipients: { recipients: ['user_1'], nextPageToken: null },
  ShareConversationRequest: { title: 'Report' },
  TestEnvironmentLoad: { status: "loading", connections: 2 },
  PersonalAssistant: {"id": "00000000-0000-4000-a000-000000000001", "name": "Research", "personal": true, "owned": true, "canManage": true, "privateOnly": true, "memberIds": [], "access": null, "scope": null, "threadId": null},
  CreatePersonalAssistant: {"id": "00000000-0000-4000-a000-000000000001", "name": "Research", "access": {"visibility": "private", "groupPermissions": {}, "sharedWith": []}},
  UpdatePersonalAssistant: {"name": "Research"},
  TransferAssistantOwnership: { newOwnerUserId: 'user_recipient' },
  PersonalAssistantId: {"id": "00000000-0000-4000-a000-000000000001"},
  ModelRouting: { accountOrder: [], fallBackToModus: true },
  UpdateModelRouting: { fallBackToModus: true },
  ResolveWorkspaceTreeDisplays: { idPaths: ["folder"] },
  WorkspaceTreeDisplayLabels: { labels: {} },
  ConnectionProbe: { outcome: "success" },
  ConnectionDiscovery: { workflowId: "workflow", runId: "run" },
  McpServers: {"servers": []},
  McpServerProbeRequest: {"mcp_url": "https://example.com/mcp"},
  McpServerProbe: {"reachable": true, "authRequired": false, "oauthSupported": false, "dynamicRegistration": false},
  McpServerUnsavedTest: {"mcp_url": "https://example.com/mcp", "auth_method": "token", "token": "test"},
  McpServerToolCount: {"toolCount": 1},
  McpServerTools: {"tools": {}},
  UpdateConnectionSettings: { settings: {} },
  UpdatedConnectionSettings: { settings: {} },
  PlatformActions: { actions: [] },
  InvokeConnectionAction: { input: {} },
  ConnectionActionResult: { success: true, result: {} },
  CompletionRequest: { prompt: "Hello" },
  Completion: { answer: "Hello" },
  WorkflowEvents: {
    workflowEvents: [{ key: 'item.created', title: 'Item created', filters: [
      { key: 'project', title: 'Project', type: 'id', required: true, picker: 'project', operators: ['equals'] },
    ] }],
  },
  WorkspaceTreePage: { items: [], nextCursor: null },
  ConnectionDeletion: {"connectionId": "11111111-2222-4333-8444-555555555555"},
  ConnectionGroupAccess: {"groupAccess": {}, "profiles": []},
  ConnectionViews: {"connections": []},
  DirectorySyncOverview: {"enabled": false},
  DirectorySyncSetup: {clientId: 'client', serviceAccountEmail: 'directory@example.com', scopes: ['admin.directory.group.readonly']},
  DirectorySyncActivation: {status: 'active'},
  DirectorySyncDisabled: {disabled: true},
  DirectorySyncRetry: {started: true},
  DirectorySyncGroups: {groups: [], nextCursor: null},
  DirectorySyncUsedGroup: {memberGroupUid: 'group', created: true, syncStarted: true},
  DirectorySyncMappedGroups: {converted: []},
  ActivateDirectorySync: {provider: 'google_workspace', workspaceDomain: 'example.com', bootstrapSubject: 'admin@example.com'},
  MapDirectorySyncGroup: {externalGroupId: 'group'},
  DirectorySyncMappedGroup: {uid: '65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba', memberGroupUid: '65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba', externalGroupId: 'group', name: 'Engineers'},
  MapDirectorySyncGroups: {mappings: [{memberGroupUid: '65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba', externalGroupId: 'group'}]},
  ConnectionSuggestionRequest: { method: "dwd", mode: "workspace" },
  ConnectionSuggestionResponse: { suggestion: null },
  LlmProviderCatalog: {"providers": [], "nextPageToken": null},
  PausedConnectionsPage: {"paused": [], "nextPageToken": null},
  RenameConnection: {"name": "Warehouse"},
  RenamedConnection: {"connectionId": "11111111-2222-4333-8444-555555555555", "name": "Warehouse"},
  SlackChannelRefresh: {"status": "started", "workflowId": "workflow"},
  SlackChannels: {"channels": [], "totalCount": 0, "inventoryTotalCount": 0, "hasMore": false},
  SlackConnectionRules: {},
  UpdateConnectionCachePolicy: {"category": "warehouse"},
  UpdateConnectionGroupAccess: {"groupAccess": {}},
  UpdateConnectionProfiles: {"profiles": []},
  UpdateWorkspaceAccess: {"integrationId": "warehouse", "mode": "all", "include": [], "exclude": []},
  UpdatedConnectionCachePolicy: {"cache": {}},
  UpdatedConnectionGroupAccess: {"success": true, "groupAccess": {}},
  UpdatedConnectionProfiles: {"success": true, "profiles": []},
  UpdatedWorkspaceAccess: {"success": true, "workspaceAccessPreferences": {}, "orchestratorTriggered": false},

  ScopeGoalOptions: { options: [] },
  // Organization and workflow API examples
  ApproveAutomationRunStep: {"optionId": "approve"},
  ApproveAutomationRunStepResponse: {"applied": true},
  AuditEventCountResponse: {"count": 12345, "exportLimit": 50000},
  AuditFacetsResponse: {"actions": ["scopes.deploy"], "actionSummaries": [], "actors": []},
  CreateMemberGroup: {"name": "Weekly report"},
  CreateSupportTicket: {"title": "title", "description": "description"},
  SupportTicket: {"uid": "ITEM_ID", "title": "title", "description": "description", "status": "open", "creator_user_id": "creator_user_id", "creator_email": "creator_email", "creator_name": "creator_name", "created_at": "created_at", "updated_at": "updated_at"},
  MemberGroup: {"uid": "group_1", "name": "Engineering", "description": null, "member_ids": [], "created_at": "2026-01-01T00:00:00Z", "updated_at": "2026-01-01T00:00:00Z"},
  GroupAccessResponse: {"entries": []},
  ListAutomationRunsResponse: {"runs": [], "counts": {"all_executions": 100, "running": 1, "awaiting_human": 0, "error": 2, "completed": 97}},
  ListInboundEmailsResponse: {"emails": [], "nextPageToken": null},
  ListSupportTicketsResponse: {"tickets": []},
  MutateMemberGroupResponse: {"success": true},
  ModelAvailability: {"disabledModelIds": ["gpt-5-mini"]},
  MutateMembers: {"clerkUserIds": ["clerk-user-id"]},
  MyMemberGroupIdsResponse: {"group_ids": []},
  OrganizationProfile: {"description": null},
  ScopeTenant: {"tenantId": "c18a0d46-47f3-49e9-b0ae-4d352d6c365d", "tenantName": "Aster", "revision": 1, "values": {"account": "001"}},
  SaveScopeTenant: {"tenantName": "Aster", "values": {"account": "001"}},
  ScopeTenantColumn: {"key": "account", "label": "Account", "position": 0},
  ScopeTenantWriteResult: { id: 'c18a0d46-47f3-49e9-b0ae-4d352d6c365d', revision: 1 },
  ScopeTenantPage: {"tenants": [], "columns": []},
  ScopeTenantOptions: {"required": true, "tenants": [], "columns": []},
  OrganizationSettings: {"data_classification": {}, "integration_tool_exclusions": [], "internal_domains": [], "memory_enabled": true, "context_suggestions_enabled": true, "tenant_guidance_enabled": false, "directory_sync_map_step_dismissed": false},
  ReplaceGroupAccess: {"entries": []},
  ReplaceSensitivityOverrides: {"overrides": []},
  ReportedIssueStreaksResponse: {"agentIds": [42]},
  SecurityFindingCounts: {"sensitive": 1, "flagged": 1},
  SecuritySummary: {"levelCounts": {"sensitive": 1, "flagged": 1}, "locationSunburst": {"id": "id", "name": "Weekly report"}, "categorySunburst": {"id": "id", "name": "Weekly report"}, "infoTypeDetails": []},
  SensitivityOverridesResponse: {"overrides": []},
  ToolAccess: { exclusions: [], connected: [{ platform: 'example', mode: 'personal' }], usage: [{ platform: 'example', mode: 'personal', operation: 'write', scopeCount: 2 }] },
  ToolExclusions: { exclusions: [{ platform: 'example', mode: 'workspace', operation: 'write' }] },
  SetOrgSetting: {"value": "value"},
  SettingValueResponse: {"value": "value"},
  UpdateMemberGroup: {},
  UpdateOrganization: {"publicMetadata": {}},
  UpdateOrganizationProfile: {},
  UpdateOrganizationResponse: {"success": true},
  UserPreferenceInput: {"visibility": "shared", "groupPermissions": {}, "sharedWith": []},
  UserPreferences: {},
  // End Organization and workflow API examples
  ScopeVariationList: {"variations": [], "nextPageToken": null},
  SelectableCallTarget: {"id": 42, "name": "Example"},
  ScopeMcpDiscoverRequest: {"url": "https://api.example.com/mcp", "auth": {"type": "none"}},
  ScopeMcpDiscoverResponse: {"tools": []},
  ScopeMcpCreateRequest: {"name": "MCP", "url": "https://api.example.com/mcp", "auth": {"type": "none"}},
  ScopeMcpConnection: {"id": "00000000-0000-4000-a000-000000000001", "skillId": 42, "name": "MCP", "url": "https://api.example.com/mcp", "authType": "none", "toolCount": 0, "discoveredTools": [], "discoveryCompletedAt": "2026-05-01T10:00:00Z", "createdAt": "2026-05-01T10:00:00Z", "updatedAt": "2026-05-01T10:00:00Z"},
  ScopeMcpConnectionDetail: {"id": "00000000-0000-4000-a000-000000000001", "skillId": 42, "name": "MCP", "url": "https://api.example.com/mcp", "authType": "none", "toolCount": 0, "discoveredTools": [], "discoveryCompletedAt": "2026-05-01T10:00:00Z", "createdAt": "2026-05-01T10:00:00Z", "updatedAt": "2026-05-01T10:00:00Z"},
  ScopeMcpConnectionList: {"connections": [], "nextPageToken": null},
  ScopeCachedDescription: {"generatedDescription": null},
  ScopeGenerateDescriptionRequest: {},
  ScopeGeneratedDescription: {"generatedDescription": "Example", "variationId": "00000000-0000-4000-a000-000000000001", "cached": false},
  ScopeRouteRequest: {"message": "Find revenue"},
  ScopeRouteResponse: {"outcome": "none"},
  ConversationSearchResult: {"titleMatches": [], "contentMatches": []},
  ConversationRenameRequest: {"title": "Example"},
  ConversationRenameResponse: {"title": "Example"},
  ConversationFiles: {"files": [], "nextPageToken": null},
  ConversationFileDownload: {"fileName": "report.txt", "filePath": "/report.txt", "contentBase64": "YQ==", "sizeBytes": 1, "mimeType": "text/plain"},
  ThreadUploadRequest: {"fileName": "report.txt", "contentType": "text/plain", "fileSize": 1},
  ThreadUploadSlot: {"uploadId": "00000000-0000-4000-a000-000000000001", "uploadUrl": "https://example.com/upload", "fileName": "report.txt", "contentType": "text/plain", "expiresAt": "2026-11-30T12:00:00Z", "headers": {}},
  ThreadUploadFileName: {"fileName": "report.txt"},
  ThreadUploadResult: {"uploadId": "00000000-0000-4000-a000-000000000001", "fileName": "report.txt", "fileSize": 1, "contentType": "text/plain", "status": "completed", "createdAt": "2026-11-30T12:00:00Z", "completedAt": "2026-11-30T12:00:00Z", "parsed": false, "parsedContentPreview": null, "hasParsedContent": false, "summary": null},
  ThreadUploadContentUrl: {"url": "https://example.com/file", "expiresAt": "2026-11-30T12:00:00Z"},
  // Context public API examples
  ArtifactCommentCountsResponse: {"open": 1, "locations": {}},
  ArtifactCommentThreadIdResponse: {"id": "id"},
  ArtifactCommentThreadResponse: {"id": "id", "anchor": null, "assignee": null, "resolvedBy": null, "messages": []},
  ArtifactDirectoryResponse: {"folders": [], "visibleFolders": [], "artifacts": [], "recent": [], "selected": null, "page": 1, "total": 1, "pageSize": 1},
  ArtifactDraftResponse: {"id": "id", "title": "title", "kind": "report", "folderId": null, "status": "draft", "description": "description", "contextItemId": "context-item-id", "updatedAt": "updated-at", "canManage": true},
  ArtifactEditionSavedResponse: {"id": "id", "revision": "revision"},
  ArtifactFolderResponse: {"id": "id", "parentId": null, "name": "Weekly report"},
  ArtifactPublishedResponse: {"id": "id", "revision": "revision"},
  ArtifactReportDownloadResponse: {"downloadUrl": "download-url", "expiresAt": "2026-11-30T12:05:00Z", "sourceFiles": []},
  ArtifactRestoredResponse: {"title": "title", "revision": "revision"},
  ArtifactTitleResponse: {"title": "title"},
  ArtifactVersionDownloadResponse: {"downloadUrl": "download-url", "expiresAt": "2026-11-30T12:05:00Z", "title": "title", "fileName": "file-name", "contentType": "content-type", "revision": "revision"},
  ArtifactVersionResponse: {"id": "id", "version": 1, "kind": "published", "createdAt": null, "createdBy": null, "pinName": null},
  BatchGetContextItemsRequest: {"uids": ["7a3f9d2c-1111-4000-a000-000000000abc", "8b4c1f3d-2222-4000-a000-000000000def"]},
  BatchGetContextItemsResponse: {"contextItems": []},
  ClearContextItemErrors: {"contextType": "salesforce_object_field"},
  ClearConnectionErrors: {"contextType": "salesforce_object_field"},
  ClearItemErrorsResponse: {"clearedCount": 3},
  ContextGraphNodeRelationsResponse: {"node": {}, "subgraph": {}, "meta": {}},
  ContextGraphViewResponse: {"subgraph": {}, "meta": {}},
  ContextGraphScopeRequest: { scopeId: 7, anchors: [{ uid: "table", dataPath: ["connection", "table"] }] },
  ContextGraphScopeResponse: { id: 7, nodeIds: ["table"] },
  ContextGraphCypherRequest: { cypher: 'MATCH (n:DataAsset) WHERE n.name = $name RETURN n', parameters: { name: 'orders' }, maxRows: 20 },
  ContextGraphCypherResponse: { rows: [{ count: 2 }], rowCount: 1, subgraph: { nodes: [], edges: [] }, meta: { truncated: false, rowsTruncated: false, graphTruncated: false, totalNodes: 0, nodeLimit: 1000, rowLimit: 20 } },
  CoverageNodeItemsResponse: {"success": true, "items": [], "totalCount": 1, "hasMore": true, "cursor": null},
  CoverageRefreshResponse: {"success": true, "workflowId": "workflow-id", "runId": "run-id"},
  CoverageReportsResponse: {"success": true, "reports": []},
  CreateArtifactFolder: {"name": "Weekly report"},
  CreateDashboardAlert: {"tileId": "tile-id", "name": "Weekly report", "operator": "above", "threshold": 1, "schedule": {"frequency": "hourly", "time_of_day": "09:00", "timezone": "UTC"}, "recipientUserIds": []},
  CreateDocumentDraft: {"requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "kind": "report"},
  CreateOrgLearning: {"learningType": "glossary", "text": "text"},
  DashboardAlertRecipientOptionResponse: {"userId": "user-id", "name": "Weekly report", "email": null, "imageUrl": null},
  DashboardAlertResponse: {"id": 1, "dashboardId": "dashboard-id", "tileId": "tile-id", "tileTitle": null, "name": "Weekly report", "operator": "above", "threshold": 1, "format": {}, "schedule": null, "recipients": [], "owner": {}, "isEnabled": true, "lastCheckAt": null, "nextCheckAt": null, "workflowUrl": "workflow-url", "canEdit": true, "canDelete": true, "canViewRuns": true, "createdAt": "created-at"},
  DashboardExecutionCancelledResponse: {"cancelled": true},
  DashboardFilterOptionsResponse: {"rows": []},
  DashboardHistoryEntryResponse: {"id": "id", "version": null, "kind": "published", "createdAt": "2026-11-30T12:00:00Z", "createdBy": "created-by", "pinName": null},
  DashboardSummaryResponse: {"success": true},
  DashboardTileExecutionResponse: {"executionId": "execution-id", "rows": [], "metadata": {}, "cacheStatus": null},
  DataAssetsResponse: {"success": true, "connections": [], "dataAssets": [], "totalCount": 1, "limit": 1, "offset": 1},
  EditCountsResponse: {"success": true, "users": []},
  EmailDashboard: {"email": "member@example.com", "requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba"},
  ExecuteDashboardFilterOptions: {},
  ExecuteDashboardTile: {"tileId": "tile-id", "filters": {}},
  FilterCountsResponse: {"success": true, "dataAssetCounts": {}},
  ImagePreviewResponse: {"url": "url", "expiresAt": "2026-11-30T12:05:00Z"},
  ListContextItemsResponse: {"contextItems": [], "nextPageToken": "eyJjcmVhdGVkQXQiOiIyMDI2LTA1LTAxIiwidWlkIjoiYWJjIn0"},
  ListDashboardAlertsResponse: {"available": true, "alerts": []},
  ListOrgLearningsResponse: {"items": [], "nextPageToken": null},
  Message: {"requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "body": "Please review this report.", "mentions": []},
  NewActivityResponse: {"windowStart": "window-start", "windowEnd": "window-end", "learnings": {"count": 1, "needsReview": 1}, "uploads": {"count": 1}, "connections": {"count": 1, "groups": []}},
  NewThread: {"requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "body": "Please review this report.", "mentions": []},
  OrgLearningUidResponse: {"uid": "ITEM_ID"},
  PlaceArtifact: {"folderId": "00000000-0000-4000-a000-000000000001"},
  PublishArtifact: {"expectedRevision": "expected-revision", "expectedTitle": "expected-title"},
  PublishedArtifactDownload: {"name": "Weekly report", "fileName": "file-name", "mimeType": "mime-type", "contentBase64": "content-base64", "sizeBytes": 1},
  PublishedArtifactListResponse: {"nextPageToken": null, "items": []},
  RawObjectResponse: {"content": "content"},
  RenameDocument: {"title": "title", "expectedTitle": "expected-title"},
  RequestRescanBody: {"contextItemUid": "context-item-uid"},
  RescanRequestedResponse: {id: "workflow-id"},
  RescanStatusResponse: {"supported": true, "rescan": {"state": "running", "processed": 1, "errored": 1}, "finished": {"processed": 1, "errored": 1}},
  SaveArtifactEdition: {"threadId": "thread-id", "filePath": "reports/weekly.html", "previewSha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "expectedRevision": "expected-revision"},
  SaveGeneratedReport: {"threadId": "thread-id", "filePath": "reports/weekly.html"},
  SavedArtifactResponse: {"id": "id"},
  SavedReportLookupResponse: {"id": null},
  SearchContextEntitiesRequest: {},
  SearchContextEntitiesResponse: {"entities": [], "standaloneItems": [], "nextPageToken": null},
  SearchContextItemsRequest: {},
  TimeQuantilesResponse: {"success": true, "quantiles": null},
  UpdateDashboardAlert: {},
  UpdateOrgLearning: {},
  UpdateThread: {},
  UsageTopResponse: {"available": true, "dataThrough": null, "items": []},
  VersionPin: {"versionId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "name": null},
  // End Context public API examples
  ScopeAccessRequest: {"id": "00000000-0000-4000-a000-000000000001", "scopeId": 42, "requesterUserId": "user_requester", "requesterEmail": "requester@example.com", "requestedPermission": "manage", "message": "Support review", "status": "pending", "grantedPermission": null, "responseMessage": "", "createdAt": "2026-01-01T00:00:00Z", "resolvedAt": null, "ownerNotified": true, "requesterNotified": false},
  ScopeAccessRequestState: {"canUse": false, "canManage": false, "canRequest": true, "visibility": "private", "request": null},
  CreateScopeAccessRequest: {"permission": "manage", "message": "Support review"},
  ResolveScopeAccessRequest: {"status": "granted", "permission": "use"},
  Conversation: {
    threadId: 'thread-1', scopeId: 0, messages: [],
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  },
  "Dashboard": {
    "id": "dash-1",
    "contextItemId": "ci-1",
    "title": "Revenue",
    "description": "",
    "access": {
      "visibility": "private",
      "groupPermissions": {},
      "sharedWith": [
        {
          "email": "ana@example.com",
          "userId": "user_2",
          "permission": "use"
        }
      ],
      "ownerUserId": "user_1",
      "ownerEmail": "owner@example.com"
    },
    "definition": {
      "tiles": [
        {
          "id": "tile-1",
          "title": "Revenue",
          "kind": "kpi",
          "connectionId": "conn-1",
          "sql": "select sum(amount) from orders",
          "config": {}
        }
      ],
      "filters": [
        {
          "id": "region",
          "label": "Region",
          "type": "string_list",
          "required": true,
          "quotation": "single",
          "defaultValue": [
            "EMEA"
          ]
        }
      ],
      "layout": {
        "elements": {
          "tile-1": {
            "x": 0,
            "y": 0,
            "w": 4,
            "h": 2
          }
        }
      }
    },
    "view": "draft",
    "selectedVersion": {
      "id": null,
      "versionNumber": null,
      "createdByUserId": "user_1",
      "createdAt": "2026-09-16T10:00:00.000Z",
      "access": {
        "visibility": "private",
        "groupPermissions": {},
        "sharedWith": [
          {
            "email": "ana@example.com",
            "userId": "user_2",
            "permission": "use"
          }
        ],
        "ownerUserId": "user_1",
        "ownerEmail": "owner@example.com"
      }
    },
    "draftRevision": 4,
    "activeVersionId": null,
    "updatedByUserId": "user_1",
    "createdAt": "2026-09-16T10:00:00.000Z",
    "updatedAt": "2026-09-16T10:05:00.000Z",
    "pendingOwnershipTransfer": null,
    "canUse": true,
    "canManage": true
  },
  "DashboardElementsList": {
    "dashboardId": "dash-1",
    "draftRevision": 3,
    "elements": []
  },
  "DashboardElementResult": {
    "dashboardId": "dash-1",
    "draftRevision": 3,
    "element": {
      "id": "tile-1",
      "kind": "kpi",
      "title": "Revenue",
      "layout": {
        "x": 0,
        "y": 0,
        "w": 4,
        "h": 2
      },
      "connectionId": "conn-1",
      "sql": "select sum(amount) from orders",
      "format": null
    }
  },
  "DashboardVersion": {
    "uid": "v-1",
    "dashboardUid": "dash-1",
    "versionNumber": 1,
    "kind": "published",
    "title": "Revenue",
    "description": "",
    "access": {
      "visibility": "private",
      "groupPermissions": {},
      "sharedWith": [
        {
          "email": "ana@example.com",
          "userId": "user_2",
          "permission": "use"
        }
      ],
      "ownerUserId": "user_1",
      "ownerEmail": "owner@example.com"
    },
    "definition": {},
    "createdByUserId": "user_1",
    "createdAt": "2026-09-16T10:00:00.000Z"
  },
  "DashboardDraftSnapshot": {
    "uid": "snap-1",
    "createdByUserId": "user_1",
    "createdAt": "2026-09-16T10:00:00.000Z"
  },
  "FileUpload": {
    "uploadId": "up-1",
    "status": "processing"
  },
  WorkflowEmailAddress: {"address": "intake@example.org", "label": "intake", "status": "active", "createdAt": "2026-01-01T00:00:00Z", "previous": null},
  Workflow: { id: 5, name: 'Weekly report', type: 'task', status: 'active' },
  AgentInterface: {
    id: 'int_1', agentId: 42, type: 'mcp', name: 'Internal', config: {},
    createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  },
  ScopeInterface: {"id": "if-1", "scopeId": 1, "type": "slack", "name": "Slack", "config": {"accessMode": "all"}, "createdAt": "2026-01-01T00:00:00Z", "updatedAt": "2026-01-01T00:00:00Z"},
  Supervision: {"supervisorAgentId": 1, "subordinateAgentIds": [2]},
  ApproveSuggestion: {"optionIndex": 0},
  ContextSuggestion: {"id": "suggestion_1", "fingerprint": "s-1", "status": "open", "title": "Sales", "problem": "Missing description", "priority": 1, "recommendedResolution": "Add a description", "alternativeResolutions": []},
  ContextSuggestionResolution: {"success": true},
  ContextSuggestionUndo: {"reopenedId": "suggestion-2", "needsReview": false},
  SetSupervisionRequest: {"subordinateAgentIds": [2]},
  McpExposureCatalogRequest: {
    toolset: { web_search: ['tavily_search'] },
    connectionSet: [{ connection_id: 'conn-1', path: ['public'] }],
    mcpToolExposure: { version: 1, mode: 'subset', allowedIntegrationKeys: ['toolset:web_search'] },
  },
  McpExposureCatalog: {
    entries: [{
      family: 'tool',
      parentKey: 'toolset:web_search',
      toolsetKey: 'web_search',
      label: 'Web Search',
      children: [{
        key: 'toolset_action:web_search::tavily_search',
        actionKey: 'tavily_search',
        label: 'Web Search',
      }],
    }],
    selectedKeys: ['toolset:web_search'],
    unknownKeys: [],
    discoveryAllowed: true,
    hiddenSelectedCount: 0,
  },
  EvaluationConfig: {"enabled": false, "notifications": {"recipients": [], "channels": {"email": false}}},
  UpdateEvaluationConfig: {"enabled": true},
  TriggerEvaluationRunResponse: {"runId": "run-1"},
  EvaluationRunWithResults: {"id": "run-1", "skillId": 1, "trigger": "manual", "status": "completed", "startedAt": "2026-01-01T00:00:00Z", "totalCases": 0, "passedCases": 0, "failedCases": 0, "isRegression": false, "results": []},
  Scope: { id: 1, name: 'Probe', status: 'active' },
  Memory: { id: 'mem_01', memory: 'User prefers bullet points.' },
  MemorySearchRequest: { query: 'revenue preferences' },
  ContextItemsQuery: { sql: 'SELECT count(*) AS n FROM context_items' },
  ContextItemsQueryResult: { rows: [{ n: '3' }], rowCount: 1, truncated: false },
  MemorySearchResult: { memories: [] },
  MemoryUpdate: { memory: 'Updated text.' },
  UsageServiceAccountsReport: {"service_accounts": []},
  UserActivityReport: {"org_id": "org_test", "since": "2026-01-01", "until": "2026-01-02", "first_activity_at": null, "kpis": {"dau": 0, "wau": 0, "mau": 0, "dau_delta_pct": null, "wau_delta_pct": null, "mau_delta_pct": null}, "series": [], "users": [], "service_accounts": []},
  UsageUsersReport: { users: [] },
}

interface Exposure {
  surface: 'consumption' | 'management'
  resource: string[]
  bind?: Record<string, string>
  method: string
  query?: (string | { name: string; ts: string; py: string })[]
  body?: { arg: string; type: string }
  pageSize?: { default?: number; max?: number }
  emptyBody?: boolean
  unwrap?: string
  returns?: string
}

interface Operation {
  mode: 'custom' | 'generated' | 'excluded'
  exposures?: Exposure[]
  pagination?: { items: string }
}

interface GeneratedCase {
  operationId: OperationId
  exposure: Exposure
  pagination?: { items: string }
}

const surface = JSON.parse(readFileSync(SURFACE_PATH, 'utf8')) as {
  operations: Record<string, Operation>
}

const cases: GeneratedCase[] = Object.entries(surface.operations).flatMap(([operationId, op]) =>
  op.mode === 'generated'
    ? (op.exposures ?? []).map((exposure) => ({
        operationId: operationId as OperationId,
        exposure,
        pagination: op.pagination,
      }))
    : [],
)

function label(testCase: GeneratedCase): string {
  const { surface: client, resource, method } = testCase.exposure
  return `${testCase.operationId} → ${client}.${resource.join('.')}.${method}`
}

function named(subset: GeneratedCase[]): [string, GeneratedCase][] {
  return subset.map((testCase) => [label(testCase), testCase])
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function responseBody(testCase: GeneratedCase): unknown {
  if (testCase.pagination) return { [testCase.pagination.items]: [], nextPageToken: '' }
  const returns = testCase.exposure.returns
  const value = returns ? SAMPLES[returns] : {}
  if (testCase.exposure.unwrap) return { [testCase.exposure.unwrap]: [value] }
  return docsByOperation[testCase.operationId]?.responseIsArray ? [value] : value
}

type Resource = Record<string, (...args: unknown[]) => Promise<unknown>>

function client(testCase: GeneratedCase, fetch: typeof globalThis.fetch): Resource {
  const options = { apiKey: TEST_KEY, baseUrl: BASE, maxRetries: 0, fetch }
  const root = (
    testCase.exposure.surface === 'consumption'
      ? new Modus(options)
      : new ModusManagement(options)
  ) as unknown as Record<string, unknown>

  let target: Record<string, unknown> = root
  for (const [index, name] of testCase.exposure.resource.entries()) {
    const parent = target
    const next = parent[name]
    const isLast = index === testCase.exposure.resource.length - 1
    target =
      testCase.exposure.bind && isLast
        ? ((next as (id: string) => Record<string, unknown>).call(parent, BOUND_ID) as Record<
            string,
            unknown
          >)
        : (next as Record<string, unknown>)
  }
  return target as unknown as Resource
}

/** Path args the method takes positionally: every path param the exposure does not bind. */
function positionalPathParams(testCase: GeneratedCase): readonly string[] {
  const bound = new Set(Object.keys(testCase.exposure.bind ?? {}))
  return OPERATIONS[testCase.operationId].pathParams.filter((name) => !bound.has(name))
}

function queryOptions(testCase: GeneratedCase): Record<string, QueryArgument> {
  return Object.fromEntries(
    filters(testCase).map((name) => [
      name,
      querySample(testCase.operationId, name),
    ]),
  )
}

function callArgs(testCase: GeneratedCase): unknown[] {
  if (testCase.pagination) return [queryOptions(testCase)]
  const args: unknown[] = positionalPathParams(testCase).map(() => PATH_ARG)
  const body = testCase.exposure.body
  if (body) args.push(structuredClone(SAMPLES[body.type]))
  if ((testCase.exposure.query ?? []).length > 0) args.push(queryOptions(testCase))
  return args
}

function expectedPath(testCase: GeneratedCase): string {
  const bound = new Set(Object.keys(testCase.exposure.bind ?? {}))
  return OPERATIONS[testCase.operationId].path.replace(/\{([^}]+)\}/g, (_match, name: string) =>
    bound.has(name) ? BOUND_ID : PATH_ARG,
  )
}

/** The query string a sampled argument must serialise to. */
function wireValues(operationId: string, name: string): string[] {
  const value = querySample(operationId, name)
  return (Array.isArray(value) ? value : [value]).map(String)
}

/** The exposed filters of a paginated exposure, for the page-2 and omission checks. */
function filters(testCase: GeneratedCase): readonly string[] {
  return (testCase.exposure.query ?? []).map((entry) => typeof entry === 'string' ? entry : entry.name)
}

function requestQuery(fetch: ReturnType<typeof vi.fn>, index: number): URLSearchParams {
  return new URL(String((fetch.mock.calls[index] as [string, RequestInit])[0])).searchParams
}

const paginated = cases.filter((testCase) => testCase.pagination)

describe('generated resource wiring', () => {
  it('covers at least one generated exposure', () => {
    expect(cases.length).toBeGreaterThan(0)
  })

  it('every generated type has a sample', () => {
    const needed = new Set(
      cases.flatMap((testCase) =>
        [
          testCase.exposure.body?.type,
          testCase.pagination ? undefined : testCase.exposure.returns,
        ].filter((name): name is string => Boolean(name)),
      ),
    )
    const missing = [...needed].filter((name) => !(name in SAMPLES)).sort()
    expect(missing, `Add a sample payload for: ${missing.join(', ')}`).toEqual([])
  })

  it('every query scalar the emitter accepts has a wire sample', () => {
    const missing = Object.keys(QUERY_ARG_TYPES).filter((scalar) => !(scalar in QUERY_SAMPLES))
    expect(missing, `Add a query sample for: ${missing.join(', ')}`).toEqual([])
  })

  it('samples a query argument from the scalar the spec gives the parameter', () => {
    expect(querySample('ConnectionsController_list', 'type')).toBe('q')
    expect(querySample('ConnectionsController_list', 'pageSize')).toBe(7)
    // A $ref parameter schema resolves before the scalar is read.
    expect(querySample('DashboardsController_list', 'view')).toBe('q')
  })

  it.each(named(cases))('%s is inherited from a generated base', (_name, testCase) => {
    const resource = client(testCase, vi.fn())
    expect(Object.hasOwn(Object.getPrototypeOf(resource) as object, testCase.exposure.method)).toBe(
      false,
    )
  })

  it.each(named(cases))('%s sends the spec method, path, query and body', async (_name, testCase) => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(responseBody(testCase)))
    const resource = client(testCase, fetch as unknown as typeof globalThis.fetch)

    await resource[testCase.exposure.method](...callArgs(testCase))

    const spec = OPERATIONS[testCase.operationId]
    const [url, init] = fetch.mock.calls[0] as [string, RequestInit]
    expect((init.method ?? '').toUpperCase()).toBe(spec.method)
    expect(new URL(url).pathname).toBe(expectedPath(testCase))
    const allowed = new Set<string>(spec.queryParams)
    const sent = new URL(url).searchParams
    const unexpected = [...sent.keys()].filter((key) => !allowed.has(key))
    expect(unexpected, `query keys not in the spec: ${unexpected.join(', ')}`).toEqual([])
    for (const name of filters(testCase)) {
      expect(sent.getAll(name), `${name} not forwarded`).toEqual(wireValues(testCase.operationId, name))
    }
    if (testCase.exposure.emptyBody) expect(JSON.parse(String(init.body))).toEqual({})
    const body = testCase.exposure.body
    if (body) {
      const sentBody = JSON.parse(String(init.body)) as Record<string, unknown>
      expect(sentBody, 'body not forwarded').toEqual(SAMPLES[body.type])
      const allowedBody = requestBodyProperties(openapi, testCase.operationId)
      expect(Object.keys(sentBody).filter(key => !allowedBody.has(key)), 'body keys not in OpenAPI').toEqual([])
    }
  })

  it.each(named(paginated))('%s keeps every filter on page 2', async (_name, testCase) => {
    const items = testCase.pagination!.items
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ [items]: [], nextPageToken: 'tok-2' }))
      .mockResolvedValueOnce(jsonResponse({ [items]: [], nextPageToken: '' }))
    const resource = client(testCase, fetch as unknown as typeof globalThis.fetch)

    const page = (await resource[testCase.exposure.method](queryOptions(testCase))) as Page<unknown>
    await page.getNextPage()

    for (const [index, where] of [
      [0, 'page 1'],
      [1, 'page 2'],
    ] as const) {
      for (const name of filters(testCase)) {
        expect(requestQuery(fetch, index).getAll(name), `${name} missing on ${where}`).toEqual(
          wireValues(testCase.operationId, name),
        )
      }
    }
    expect(requestQuery(fetch, 1).get('pageToken')).toBe('tok-2')
  })

  it.each(named(paginated))('%s omits unset optional filters', async (_name, testCase) => {
    const items = testCase.pagination!.items
    const fetch = vi.fn().mockResolvedValue(jsonResponse({ [items]: [], nextPageToken: '' }))
    const resource = client(testCase, fetch as unknown as typeof globalThis.fetch)

    await resource[testCase.exposure.method]()

    for (const name of filters(testCase)) {
      expect(requestQuery(fetch, 0).has(name), `${name} sent while unset`).toBe(false)
    }
    expect(requestQuery(fetch, 0).get('pageSize')).toBe(String(testCase.exposure.pageSize?.default ?? 25))
  })
})

describe('bound scope validation', () => {
  it.each(['interfaces', 'evaluations'] as const)('%s validates scope before the child identifier', async (resource) => {
    const fetch = vi.fn()
    const management = new ModusManagement({ apiKey: TEST_KEY, baseUrl: BASE, maxRetries: 0, fetch })
    const call = resource === 'interfaces'
      ? management.scopes.interfaces('').delete('')
      : management.scopes.evaluations('').getRun('')
    await expect(call).rejects.toThrow(/scope_id/)
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('generated supervision write validation', () => {
  it.each(['set', 'setActive'] as const)('%s rejects unsupported undefined keys before HTTP', async (method) => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(SAMPLES.Supervision))
    const management = new ModusManagement({ apiKey: TEST_KEY, baseUrl: BASE, maxRetries: 0, fetch })
    const request = { subordinateAgentIds: [2], unsupportedField: undefined }

    await expect(management.scopes.supervision(1)[method](request)).rejects.toThrow(ValidationError)
    expect(fetch).not.toHaveBeenCalled()
    expect(Object.hasOwn(request, 'unsupportedField')).toBe(true)
  })
})

describe('generated writes that omit undefined before validation', () => {
  it.each(['memory update', 'memory search', 'evaluation update'] as const)('%s preserves optional fields', async (operation) => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse({}))
    const management = new ModusManagement({ apiKey: TEST_KEY, baseUrl: BASE, maxRetries: 0, fetch })
    const body = operation === 'memory update'
      ? { memory: 'changed', extra: undefined }
      : operation === 'memory search'
        ? { query: 'preferences', extra: undefined }
        : { enabled: true, extra: undefined }
    const invoke = () => operation === 'memory update'
      ? management.scopes.memories(1).update('memory-1', body)
      : operation === 'memory search'
        ? management.scopes.memories(1).search(body as { query: string })
        : management.scopes.evaluations(1).updateConfig(body)

    await invoke()
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toEqual(
      operation === 'memory update' ? { memory: 'changed' }
        : operation === 'memory search' ? { query: 'preferences' } : { enabled: true },
    )
    expect(Object.hasOwn(body, 'extra')).toBe(true)
    Object.assign(body, { extra: 'unsupported' })
    await expect(invoke()).rejects.toThrow(ValidationError)
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
