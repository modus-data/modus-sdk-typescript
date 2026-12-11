import type { components } from '../../_generated/v1.js'
import { ScopesAccessRequestsResourceBase } from '../../_generated/resources/management/scopes/accessRequests.js'

/** Request access from a scope owner. Owners can immediately grant individual access on any scope. */
export class ScopeAccessRequestsResource extends ScopesAccessRequestsResourceBase {}

/** A person's request to the current scope owner. */
export type ScopeAccessRequest = components['schemas']['ScopeAccessRequestDto']
/** Current access and the caller's most recent request. */
export type ScopeAccessRequestState = components['schemas']['ScopeAccessRequestStateDto']
/** The access requested and an optional message to the owner. */
export type CreateScopeAccessRequest = components['schemas']['CreateScopeAccessRequestDto']
/** The owner's decision, or withdrawal by the requester. */
export type ResolveScopeAccessRequest = components['schemas']['ResolveScopeAccessRequestDto']
