import { describe, expect, it, vi } from 'vitest'
import { ModusManagement } from '../src/management/index.js'

const BASE = 'https://api.getmodus.com'

describe('ModusManagement.context.suggestions', () => {
  it('forwards extended options on every page', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ suggestions: [], nextPageToken: 'next' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ suggestions: [], nextPageToken: null }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      }))
    const client = new ModusManagement({ apiKey: 'modus_test', baseUrl: BASE, maxRetries: 0, fetch })

    const first = await client.context.suggestions.list({ pageSize: 10, includeExtendedOptions: true })
    await first.getNextPage()

    const urls = fetch.mock.calls.map(([url]) => new URL(String(url)))
    expect(urls).toHaveLength(2)
    expect(urls.every((url) => url.searchParams.get('includeExtendedOptions') === 'true')).toBe(true)
    expect(urls[1]?.searchParams.get('pageToken')).toBe('next')
  })

  it('sends the confirmation that lets a suggestion with a changed source be approved', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    }))
    const client = new ModusManagement({ apiKey: 'modus_test', baseUrl: BASE, maxRetries: 0, fetch })

    await client.context.suggestions.approve('suggestion-1', { optionIndex: 0, acceptChangedSources: true })

    expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toEqual({ optionIndex: 0, acceptChangedSources: true })
  })
})
