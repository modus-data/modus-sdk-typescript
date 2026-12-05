import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  SDK_REQUEST_BODY_FIELDS,
} from '../../contract/write-body-fields.js'
import {
  loadOpenApi,
  operationHasRequestBody,
  requestBodyProperties,
} from './openapi-spec.js'

const SURFACE_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../sdk-surface.json',
)
const surface = JSON.parse(readFileSync(SURFACE_PATH, 'utf8')) as {
  operations: Record<string, { mode: string; exposures?: { body?: { type: string }; emptyBody?: true }[] }>
}
const operations = Object.fromEntries(
  Object.entries(surface.operations).filter(([, row]) => row.mode !== 'excluded'),
)
const openapi = loadOpenApi()

const runEnvelope = [
  'message', 'sessionId', 'organizationId', 'version', 'fileThreadId', 'config', 'attachments',
  'userContext', 'supplementalContext', 'source', 'runId', 'streamProtocolVersion', 'experimentalFeatures', 'debug',
]
const dashboardCopilotBody = [...runEnvelope, 'subordinateSkillIds']
const dashboardAssistantBody = [...dashboardCopilotBody, 'view']

// Hand-written streaming and transport methods use these body shapes. The
// generated wiring suite checks the real request for each generated exposure.
const customFields: Record<string, readonly string[]> = {
  ...SDK_REQUEST_BODY_FIELDS,
  AuditEventsController_export: ['from', 'to', 'format', 'actorId', 'action', 'resource', 'actorType', 'credential', 'client'],
  BrowserDraftController_create: ['message', 'sessionId', 'runId', 'subordinateSkillIds', 'streamProtocolVersion', 'target'],
  ConnectionCapabilitiesController_preparePublicApprovalDelivery: ['approverEmail'],
  ConnectionCapabilitiesController_readConnection: ['input'],
  ContextSuggestionController_create: runEnvelope,
  ContextSuggestionController_resume: [...runEnvelope, 'decision', 'approvalTarget'],
  DashboardAssistantController_create: dashboardAssistantBody,
  DashboardAssistantController_createDashboard: dashboardAssistantBody,
  DashboardCopilotController_create: dashboardCopilotBody,
  DashboardCopilotController_createDashboard: dashboardCopilotBody,
  PublicScopeBuilderController_create: ['message', 'organizationId', 'sessionId', 'streamProtocolVersion'],
  PublicScopeBuilderController_resume: ['approvalTarget', 'decision', 'sessionId', 'streamProtocolVersion'],
  PublicWorkflowCopilotController_create: [...runEnvelope, 'selectedNodeId'],
}

describe('request body contract', () => {
  for (const operationId of Object.keys(customFields).sort()) {
    it(`${operationId} SDK fields are subset of OpenAPI schema`, () => {
      const sdkFields = new Set(customFields[operationId])
      const specFields = requestBodyProperties(openapi, operationId)
      const extra = [...sdkFields].filter((f) => !specFields.has(f))
      expect(extra).toEqual([])
    })
  }

  it('every mapped write endpoint with a body has a contract entry', () => {
    const missing = Object.entries(operations).flatMap(([id, operation]) => {
      if (!operationHasRequestBody(openapi, id) || id in customFields) return []
      const exposures = operation.exposures ?? []
      return operation.mode === 'generated' && exposures.length && exposures.every(exposure => exposure.body || exposure.emptyBody) ? [] : [id]
    })
    expect(missing).toEqual([])
  })
})
