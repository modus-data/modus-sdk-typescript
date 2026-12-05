import { describe, expect, it, vi } from 'vitest'
import { ModusManagement } from '../src/management/index.js'

describe('audit events outcome filter', () => {
  it('sends outcome on list and count', async () => {
    const fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ auditEvents: [], count: 0, exportLimit: 10 }), {
          headers: { 'Content-Type': 'application/json' },
        }),
    )
    const client = new ModusManagement({ apiKey: 'modus_test_outcome', baseUrl: 'https://api.example.test', fetch })
    await client.auditEvents.list({ outcome: ['failure'] })
    await client.auditEvents.count({ outcome: ['failure'], from: '2026-11-30T00:00:00Z', to: '2026-12-01T00:00:00Z' })
    const urls = fetch.mock.calls.map(([url]) => new URL(String(url)))
    expect(urls).toHaveLength(2)
    for (const url of urls) expect(url.searchParams.getAll('outcome')).toEqual(['failure'])
  })
})
