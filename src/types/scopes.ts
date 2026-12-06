import type { components } from '../_generated/v1.js'

/** Canonical public type for a Modus scope (OpenAPI `ScopeDto`). */
export type Scope = components['schemas']['ScopeDto']
export type ScopeStatus = Scope['status']
export type ScopeVariation = components['schemas']['SkillVariationDto']

/** @deprecated Use `Scope` instead. */
export type Skill = Scope
/** @deprecated Use `ScopeStatus` instead. */
export type SkillStatus = ScopeStatus
/** @deprecated Use `ScopeVariation` instead. */
export type SkillVariation = ScopeVariation

/** Saved scope versions, newest first. */
export type ScopeVariationList = components['schemas']['ListSkillVariationsResponseDto']
export type ScopeMcpDiscoverRequest = components['schemas']['DiscoverRequestDto']
export type ScopeMcpDiscoverResponse = components['schemas']['DiscoverResponseDto']
export type ScopeMcpCreateRequest = components['schemas']['TestSaveRequestDto']
export type ScopeMcpConnection = components['schemas']['McpConnectionDto']
export type ScopeMcpConnectionDetail = components['schemas']['McpConnectionDetailDto']
export type ScopeMcpConnectionList = components['schemas']['ListMcpConnectionsResponseDto']
export type ScopeCachedDescription = components['schemas']['CachedDescriptionDto']
export type ScopeGenerateDescriptionRequest = components['schemas']['GenerateDescriptionRequestDto']
export type ScopeGeneratedDescription = components['schemas']['GeneratedDescriptionDto']
export type ScopeRouteRequest = components['schemas']['RouteScopeRequestDto']
export type ScopeRouteResponse = components['schemas']['RouteScopeResponseDto']
export type ConversationSearchResult = components['schemas']['SearchConversationsResponseDto']
export type ConversationRenameRequest = components['schemas']['RenameConversationRequestDto']
export type ConversationRenameResponse = components['schemas']['RenameConversationResponseDto']
export type ConversationFiles = components['schemas']['ConversationFilesResponseDto']
export type ConversationFileDownload = components['schemas']['ConversationFileDownloadDto']
export type SelectableCallTarget = components['schemas']['SelectableCallTargetDto']
export type ThreadUploadRequest = components['schemas']['ThreadUploadUrlDto']
export type ThreadUploadSlot = components['schemas']['ThreadUploadUrlResponseDto']
export type ThreadUploadFileName = components['schemas']['ThreadUploadFileNameDto']
export type ThreadUploadResult = components['schemas']['ThreadUploadResultDto']
export type ThreadUploadContentUrl = components['schemas']['ThreadUploadContentUrlDto']
export type ScopeGoalOptions = components['schemas']['ScopeGoalOptionsDto']

/** Individual tools the caller has allowed within this scope. */
export type ScopeWriteApprovals = components['schemas']['ScopeWriteApprovalsDto']
/** Save or revoke one tool for the caller and workflows they own. */
export type SetScopeWriteApproval = components['schemas']['SetScopeWriteApprovalDto']
