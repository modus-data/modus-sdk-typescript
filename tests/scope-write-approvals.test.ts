import { expect, it, vi } from 'vitest'
import { ModusManagement } from '../src/management/index.js'

it('saves, reads and revokes one tool operation without dropping the request or response', async () => {
  const action = { toolName: 'manage_connection', operation: 'rename' }
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ actions: [action] }))
    .mockResolvedValueOnce(Response.json({ actions: [action] }))
    .mockResolvedValueOnce(Response.json({ actions: [] }))
  const mgmt = new ModusManagement({ apiKey: 'modus_test_key', baseUrl: 'https://api.getmodus.com', fetch, maxRetries: 0 })
  expect(await mgmt.scopes.setWriteApproval(42, { tool: action, allowed: true })).toEqual({ actions: [action] })
  expect(await mgmt.scopes.writeApprovals(42)).toEqual({ actions: [action] })
  expect(await mgmt.scopes.setWriteApproval(42, { tool: action, allowed: false })).toEqual({ actions: [] })
  expect(fetch.mock.calls.map(([url, init]) => ({ url: String(url), method: init.method, body: init.body ? JSON.parse(String(init.body)) : undefined }))).toEqual([
    { url: 'https://api.getmodus.com/api/v1/scopes/42/set-write-approval', method: 'POST', body: { tool: action, allowed: true } },
    { url: 'https://api.getmodus.com/api/v1/scopes/42/write-approvals', method: 'GET', body: undefined },
    { url: 'https://api.getmodus.com/api/v1/scopes/42/set-write-approval', method: 'POST', body: { tool: action, allowed: false } },
  ])
})
