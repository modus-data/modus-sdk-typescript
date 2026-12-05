import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Modus } from '../src/index.js'
import { ModusManagement } from '../src/management/index.js'
import { OPERATIONS } from '../src/_generated/operations.js'

const TEST_KEY = 'modus_test_key_smoke'

describe('@getmodus/sdk scaffold', () => {
  it('exports Modus and ModusManagement', () => {
    const client = new Modus({ apiKey: TEST_KEY })
    expect(client).toBeInstanceOf(Modus)
    expect(client.modus).toBeDefined()
    expect(typeof client.modus.chat).toBe('function')
    expect(client.modus.conversations).toBeDefined()
    expect(client.context.items).toBeDefined()
    expect(client.connections).toBeDefined()
    expect(client.suggestions).toBeDefined()
    expect(client.ingestedData).toBeDefined()
    expect(typeof client.ingestedData.upload).toBe('function')
    // Canonical scopes/workflows surfaces on the consumption client.
    expect(client.scopes).toBeDefined()
    expect(typeof client.scopes.chat).toBe('function')
    expect(client.workflows).toBeDefined()
    expect(typeof client.workflows.chat).toBe('function')
    expect(client.workflows.runs).toBeDefined()
    expect(client.workflows.workflowActions).toBeDefined()
    const mgmt = new ModusManagement({ apiKey: TEST_KEY })
    expect(mgmt).toBeInstanceOf(ModusManagement)
    // Canonical scopes/workflows surfaces on the management client.
    expect(mgmt.scopes).toBeDefined()
    expect(typeof mgmt.scopes.create).toBe('function')
    expect(mgmt.workflows).toBeDefined()
    expect(typeof mgmt.workflows.create).toBe('function')
    expect(mgmt.tools).toBeDefined()
    expect(typeof mgmt.tools.list).toBe('function')
  })

  it('generates operation registry for all public ops', () => {
    const ids: string[] = []
    for (const service of ['modus-api', 'agent-service']) {
      const file = new URL('../../../../../apps/services/' + service + '/openapi/v1.json', import.meta.url)
      const spec: { paths: Record<string, Record<string, { operationId?: string }>> } = JSON.parse(readFileSync(file, 'utf8'))
      for (const operations of Object.values(spec.paths)) {
        for (const operation of Object.values(operations)) {
          if (operation.operationId) ids.push(operation.operationId)
        }
      }
    }
    expect(Object.keys(OPERATIONS).sort()).toEqual(ids.sort())
    expect(OPERATIONS.ScopesController_applySelectionOps).toMatchObject({
      method: 'POST',
      path: '/api/v1/scopes/{id}/apply-selection',
      service: 'modus-api',
    })
    expect(OPERATIONS.ScopeContextComposeController_compose).toMatchObject({
      method: 'POST',
      path: '/agent/v1/scopes/{id}/context',
      service: 'agent-service',
      idempotent: true,
    })
    expect(OPERATIONS.ContextItemsController_move).toMatchObject({
      method: 'POST',
      path: '/api/v1/context/items/{uid}/move',
      service: 'modus-api',
    })
    expect(OPERATIONS.IngestedDataController_upload).toMatchObject({
      method: 'POST',
      path: '/api/v1/ingested-data',
      service: 'modus-api',
    })
    expect(OPERATIONS.SuggestionsController_listApproved?.method).toBe('GET')
    // Canonical scopes/workflows operations resolve through the registry.
    expect(OPERATIONS.ScopesController_list?.method).toBe('GET')
    expect(OPERATIONS.ScopeRunsController_create).toMatchObject({
      method: 'POST',
      service: 'agent-service',
    })
    expect(OPERATIONS.WorkflowRunsController_create).toMatchObject({
      method: 'POST',
      service: 'agent-service',
    })
  })
})
