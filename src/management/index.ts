import { ModusClientBase } from '../_client-base.js'
import type { ModusOptions } from '../_config.js'
import { ManagementWorkflowsResource } from './workflows/agents.js'
import { ManagementContextResource } from './context/context.js'
import { ManagementScopesResource } from './scopes/skills.js'
import { ManagementAuditEventsResource } from './audit-events.js'
import { ManagementUsageResource } from './usage.js'
import { ManagementToolsResource } from './tools.js'
import { ManagementUsersResource } from './users.js'
import { ManagementGitResource } from './git.js'
import { ManagementLlmResource } from './llm.js'
import { ManagementSecurityResource } from './security.js'
import { ManagementDirectorySyncResource } from './directory-sync.js'
import { ManagementConnectionsResource } from './connections.js'

/**
 * Configure scopes, workflows, context, usage, audit events, tools, and users.
 *
 * Call path: `const mgmt = new ModusManagement(...)` then `mgmt.scopes`, `mgmt.context`, …
 *
 * @param options - Client configuration (`apiKey`, `baseUrl`, `timeoutMs`, `maxRetries`).
 */
export class ModusManagement extends ModusClientBase {
  readonly scopes: ManagementScopesResource
  readonly workflows: ManagementWorkflowsResource
  readonly context: ManagementContextResource
  readonly usage: ManagementUsageResource
  readonly auditEvents: ManagementAuditEventsResource
  readonly tools: ManagementToolsResource
  readonly users: ManagementUsersResource
  readonly git: ManagementGitResource
  readonly llm: ManagementLlmResource
  readonly security: ManagementSecurityResource
  readonly directorySync: ManagementDirectorySyncResource
  readonly connections: ManagementConnectionsResource

  constructor(options: ModusOptions = {}) {
    super(options)
    this.scopes = new ManagementScopesResource(this.http, this.config)
    this.workflows = new ManagementWorkflowsResource(this.http, this.config)
    this.context = new ManagementContextResource(this.http, this.config)
    this.usage = new ManagementUsageResource(this.http, this.config)
    this.auditEvents = new ManagementAuditEventsResource(this.http, this.config)
    this.tools = new ManagementToolsResource(this.http, this.config)
    this.users = new ManagementUsersResource(this.http, this.config)
    this.git = new ManagementGitResource(this.http, this.config)
    this.llm = new ManagementLlmResource(this.http, this.config)
    this.security = new ManagementSecurityResource(this.http, this.config)
    this.directorySync = new ManagementDirectorySyncResource(this.http, this.config)
    this.connections = new ManagementConnectionsResource(this.http, this.config)
  }
}

export type { ModusOptions }
export type { ModusConfig } from '../_config.js'
export type { ManagementScopesResource } from './scopes/skills.js'
export type { ScopeMemoriesResource } from './scopes/memories.js'
export type { ScopeEvaluationsResource } from './scopes/evaluations.js'
export type { ScopeSupervisionResource, SetSupervisionRequest, Supervision } from './scopes/supervision.js'
export type { McpExposureCatalog, McpExposureCatalogRequest } from './scopes/mcp-exposure-catalog.js'
export type {
  AddScopeInterface,
  ScopeInterface,
  ScopeInterfacesResource,
  UpdateScopeInterface,
} from './scopes/interfaces.js'
export type { ManagementWorkflowsResource } from './workflows/agents.js'
export type {
  AddAgentInterface,
  AgentInterface,
  UpdateAgentInterface,
  WorkflowInterfacesResource,
} from './workflows/interfaces.js'
export type { ManagementContextResource } from './context/context.js'
export type { ManagementContextItemsResource } from './context/items.js'
export type { BatchUploadOptions, ManagementContextFilesResource } from './context/files.js'
export type { ManagementDashboardElementsResource, ManagementDashboardsResource } from './context/dashboards.js'
export type { ManagementUsageResource } from './usage.js'
export type { AuditExportRequest, ManagementAuditEventsResource } from './audit-events.js'
export type { AuditEvent, AuditEventOrder } from './types/audit-events.js'
export type { ManagementToolsResource } from './tools.js'
export type { ManagementUsersResource, MemberGroup, OrgMember } from './users.js'
export type { ManagementGitResource } from './git.js'
export type { ManagementLlmResource } from './llm.js'
export type { ManagementSecurityResource } from './security.js'
export type { ManagementDirectorySyncResource } from './directory-sync.js'
export type {
  LlmProviderCatalog,
  DirectorySyncOverview,
  DirectorySyncSetup,
  DirectorySyncActivation,
  DirectorySyncDisabled,
  DirectorySyncRetry,
  DirectorySyncGroups,
  DirectorySyncUsedGroup,
  DirectorySyncMappedGroups,
  ActivateDirectorySync,
  MapDirectorySyncGroups,
  MapDirectorySyncGroup,
  DirectorySyncMappedGroup,
} from '../types/provider-catalog.js'
export type { ManagementConnectionsResource } from './connections.js'
export type { ConnectionDeletion, UpdateConnectionGroupAccess, UpdatedConnectionGroupAccess } from '../types/managed-connections.js'
export type { GitStatus, GitSyncState, GitForkState, GitConnectFork, GitDisconnect, ConnectGitFork } from '../types/git.js'
export type {
  AddEvaluationCase,
  EvaluationCase,
  EvaluationConfig,
  EvaluationRun,
  EvaluationRunWithResults,
  TriggerEvaluationRunResponse,
  UpdateEvaluationCase,
  UpdateEvaluationConfig,
} from './types/evaluations.js'
export type { JsonObjectInput, JsonObjectListInput } from './types/json-blob.js'
export type { ContextSuggestionsResource } from './context/context.js'
export type { ApproveSuggestion, ContextSuggestion, ContextSuggestionResolution, ContextSuggestionUndo } from './types/context-suggestions.js'
export type { CreatedContextItem } from '../types/context.js'
export type { ToolCatalogEntry } from '../types/tools.js'
export type {
  UsageBucket,
  UsageEntity,
  UsageEntityStatus,
  UsageReport,
  UsageRollup,
  UsageTotals,
  UsageUser,
  UsageServiceAccountsReport,
  UserActivityReport,
  UsageUsersReport,
} from '../types/usage.js'
export type {
  CreateScopeOptions,
  UpdateScopeOptions,
  CreateSkillOptions,
  UpdateSkillOptions,
} from './scopes/skills.js'
export type {
  CreateWorkflowOptions,
  UpdateWorkflowOptions,
  CreateAgentOptions,
  UpdateAgentOptions,
  TriggerInput,
  AgentSelectionInput,
  WorkflowGraphInput,
} from './workflows/agents.js'
export type { UserFeedback } from './context/context.js'
export type {
  ContextItemAccessUpdate,
  ContextItemDeletion,
  ContextItemMove,
  UpdateContextItemAccessInput,
} from '../types/context.js'
export type {
  BulkFinalizeResult,
  BulkUploadFromUrlsResult,
  BulkUploadUrlsResult,
  FinalizeInput,
  FailedUploadFromUrl,
  FailedUploadUrl,
  FinalizeFailure,
  FileUpload,
  FileUploadStatus,
  UploadDirFailure,
  UploadDirResult,
  UploadFileInput,
  UploadFromUrlInput,
  UploadProgress,
  UploadProgressCallback,
  UploadUrlInput,
  UploadUrlSlot,
  WaitUntil,
} from '../types/context-files.js'
export type {
  CreateDashboardElementInput,
  CreateDashboardInput,
  Dashboard,
  DashboardDraftSnapshot,
  DashboardElementKind,
  DashboardElementLayout,
  DashboardElementPatch,
  DashboardElementResult,
  CreatedDashboardElement,
  DashboardElementsList,
  DashboardElementSummary,
  DashboardLayoutElement,
  DashboardPublishResult,
  DashboardVersion,
  DashboardView,
  PublishDashboardInput,
  TransferDashboardOwnershipInput,
  UpdateDashboardAccessInput,
  UpdateDashboardDraftInput,
  UpdateDashboardElementInput,
  UpdateDashboardLayoutInput,
} from '../types/context-dashboards.js'
export type { PlatformToolsetEntry, ToolsetInput, ToolsetRules, ToolsetSlot } from './types/toolset.js'
export type {
  Memory,
  MemorySearchRequest,
  MemorySearchResult,
  MemoryUpdate,
} from './types/memories.js'

export type { WorkflowEmailAddress } from '../types/workflows.js'
export type {
  ScopeVariationList, SelectableCallTarget, ScopeMcpDiscoverRequest, ScopeMcpDiscoverResponse,
  ScopeMcpCreateRequest, ScopeMcpConnection, ScopeMcpConnectionDetail, ScopeMcpConnectionList,
  ScopeCachedDescription, ScopeGenerateDescriptionRequest, ScopeGeneratedDescription,
} from '../types/scopes.js'

export type * as ContextOperations from '../types/context-operations.js'
export type * as ConnectionOperations from '../types/managed-connections.js'
export type * as AuditOperations from './types/audit-events.js'
export type {
  ContextItemActionsResource, ContextArtifactsResource, ContextArtifactCommentsResource, ContextDashboardAlertsResource,
  ContextGraphResource, ContextOrgLearningsResource, ContextReportingResource,
} from './context/context.js'

export type * from '../types/organization-operations.js'

export type { UpdateConnectionProfiles, UpdatedConnectionProfiles, UpdateWorkspaceAccess, UpdatedWorkspaceAccess, UpdateConnectionCachePolicy, UpdatedConnectionCachePolicy, RenameConnection, RenamedConnection } from '../types/managed-connections.js'
export type { ScopeGoalOptions } from '../types/scopes.js'


export type { UpdateConnectionSettings, UpdatedConnectionSettings } from '../types/managed-connections.js'

export type { McpServers, McpServerProbeRequest, McpServerProbe, McpServerUnsavedTest, McpServerToolCount, McpServerTools } from '../types/mcp-servers.js'

export type { ConnectionProbe, ConnectionDiscovery } from '../types/managed-connections.js'

export type { ResolveWorkspaceTreeDisplays, WorkspaceTreeDisplayLabels } from '../types/managed-connections.js'
export type { ModelRouting, ReplaceModelRouting } from '../types/provider-catalog.js'
export type { PersonalAssistant, CreatePersonalAssistant, UpdatePersonalAssistant, PersonalAssistantId, TransferAssistantOwnership } from '../types/assistants.js'
export type { ScopeAccessRequestsResource, ScopeAccessRequest, ScopeAccessRequestState, CreateScopeAccessRequest, ResolveScopeAccessRequest } from './scopes/access-requests.js'

export type { ScopeWriteApprovals, SetScopeWriteApproval } from '../types/scopes.js'
