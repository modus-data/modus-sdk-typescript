import { describe, expect, it, vi } from 'vitest'
import { ModusManagement } from '../src/management/index.js'

describe('audit event file export', () => {
  it.each([
    ['csv', 'text/csv', 'action,actor\r\nupdate,"Jane, Editor"\r\n'],
    ['json', 'application/json', '[\n  {"action":"update"}\n]\n'],
  ] as const)('preserves the exact %s response and sends the requested range', async (format, contentType, text) => {
    const fetch = vi.fn(async () => new Response(text, { headers: { 'Content-Type': contentType } }))
    const client = new ModusManagement({ apiKey: 'modus_test_export', baseUrl: 'https://api.example.test', fetch })
    const input = { format, from: '2026-01-01T00:00:00Z', to: '2026-01-02T00:00:00Z' }
    await expect(client.auditEvents.exportFile(input)).resolves.toBe(text)
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/audit-events/export'), expect.objectContaining({
      method: 'POST', body: JSON.stringify(input),
    }))
  })
})
