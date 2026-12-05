/**
 * `mgmt.scopes` — create, update, deploy, and configure scopes.
 *
 * @module Management.scopes
 */
export { ManagementScopesResource as scopes } from '../../src/management/scopes/skills.js'
export { ScopeAccessRequestsResource as accessRequests } from '../../src/management/scopes/access-requests.js'
export type { ScopeAccessRequest, ScopeAccessRequestState, CreateScopeAccessRequest, ResolveScopeAccessRequest } from '../../src/management/scopes/access-requests.js'
export { ScopeMemoriesResource as memories } from '../../src/management/scopes/memories.js'
export { ScopeEvaluationsResource as evaluations } from '../../src/management/scopes/evaluations.js'
export { ScopeSupervisionResource as supervision } from '../../src/management/scopes/supervision.js'
