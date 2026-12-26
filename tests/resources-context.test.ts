import { describe, expect, it, vi } from 'vitest'
import { createModusConfig } from '../src/_config.js'
import { HttpClient } from '../src/_http.js'
import { ModusManagement } from '../src/management/index.js'
import { CustomContextItemsResource } from '../src/resources/context/custom-items.js'
import { ContextItemsResource } from '../src/resources/context/items.js'
import { ModusResource } from '../src/resources/modus/modus.js'
import { ScopesResource } from '../src/resources/scopes.js'

const TEST_KEY = 'modus_test_key_context'

const SAMPLE_CONTEXT_ITEM = {
  uid: '7a3f9d2c-1111-4000-a000-000000000abc',
  orgId: 'org-uuid-abc',
  contextType: 'note',
  description: 'Fiscal year',
  content: { text: 'Feb 1 – Jan 31' },
  userFeedback: 'positive',
  topics: ['finance'],
  connectionId: null,
  dataPath: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('ContextItemsResource', () => {
  it('get URL-encodes uid path segments', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ...SAMPLE_CONTEXT_ITEM, uid: 'uid with spaces' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ContextItemsResource(http, config)
    await resource.get('uid with spaces')
    const url = String(fetch.mock.calls[0]?.[0])
    expect(url).toContain('uid%20with%20spaces')
  })

  it('list repeats contextTypes query param', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ contextItems: [], nextPageToken: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ContextItemsResource(http, config)
    await resource.list({ contextType: 'note' })
    const url = String(fetch.mock.calls[0]?.[0])
    expect(url).toContain('contextTypes=note')
  })

  it('list sends empty parentUids as parentUids= and omits when unset', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const emptyPage = () =>
      new Response(JSON.stringify({ contextItems: [], nextPageToken: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    const fetch = vi.fn(async () => emptyPage())
    const http = new HttpClient({ ...config, fetch })
    const resource = new ContextItemsResource(http, config)
    await resource.list({
      parentUids: [],
      ancestorUids: ['native-folder'],
      connectionIds: ['files', 'conn-a'],
    })
    const first = new URL(String(fetch.mock.calls[0]?.[0]))
    expect(first.searchParams.getAll('parentUids')).toEqual([''])
    expect(first.searchParams.getAll('ancestorUids')).toEqual(['native-folder'])
    expect(first.searchParams.getAll('connectionIds')).toEqual(['files', 'conn-a'])
    expect(first.searchParams.has('parentUid')).toBe(false)
    expect(first.searchParams.has('ancestorUid')).toBe(false)

    await resource.list({ contextType: 'note' })
    const omitted = new URL(String(fetch.mock.calls[1]?.[0]))
    expect(omitted.searchParams.has('parentUids')).toBe(false)
    expect(omitted.searchParams.has('ancestorUids')).toBe(false)
    expect(omitted.searchParams.has('connectionIds')).toBe(false)
  })

  it('list preserves native UID order, whitespace, and long tokens', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ contextItems: [], nextPageToken: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ContextItemsResource(http, config)
    const longUid = `native ${'x'.repeat(260)}`
    await resource.list({ parentUids: ['db-a', ' PUBLIC ', longUid] })
    const params = new URL(String(fetch.mock.calls[0]?.[0])).searchParams.getAll('parentUids')
    expect(params).toEqual(['db-a', ' PUBLIC ', longUid])
  })

  it('list omits unrelated empty arrays such as contextTypes', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ contextItems: [], nextPageToken: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ContextItemsResource(http, config)
    await resource.list()
    const url = new URL(String(fetch.mock.calls[0]?.[0]))
    expect(url.searchParams.has('contextTypes')).toBe(false)
  })

  it('lookup returns undefined on 404', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'not found' }), { status: 404 }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ContextItemsResource(http, config)
    const row = await resource.lookup({
      contextType: 'note',
      dataPath: ['a'],
    })
    expect(row).toBeUndefined()
    expect(fetch).toHaveBeenCalledOnce()
  })
})

describe('CustomContextItemsResource', () => {
  it('posts nested patches and returns the updated UIDs in request order', async () => {
    const result = { affectedCount: 2, contextItems: [{ uid: 'b' }, { uid: 'a' }] }
    const fetch = vi.fn().mockResolvedValue(Response.json(result))
    const client = new ModusManagement({ apiKey: TEST_KEY, fetch })
    const items = [{ uid: 'b', patch: { dataType: 'string' } }, { uid: 'a', patch: { topics: [] } }]

    expect(await client.context.customItems.batchUpdate({ items })).toEqual(result)
    const [url, init] = fetch.mock.calls[0]!
    expect(new URL(String(url)).pathname).toBe('/api/v1/context/custom-items/batch-update')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ items })
  })

  it.each([true, false])('sends validateOnly=%s and cascade on the UID delete route', async (validateOnly) => {
    const result = { affectedCount: 2, contextItems: [{ uid: 'parent' }, { uid: 'child' }], validateOnly }
    const fetch = vi.fn().mockResolvedValue(Response.json(result))
    const client = new ModusManagement({ apiKey: TEST_KEY, fetch })
    const input = { uids: ['parent'], validateOnly, cascade: true }

    expect(await client.context.customItems.deleteByUids(input)).toEqual(result)
    const [url, init] = fetch.mock.calls[0]!
    expect(new URL(String(url)).pathname).toBe('/api/v1/context/custom-items/delete')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual(input)
  })

  it('moves the UID in the path and returns the full destination map', async () => {
    const result = { uidMap: { old: 'new', child: 'new-child' } }
    const fetch = vi.fn().mockResolvedValue(Response.json(result))
    const client = new ModusManagement({ apiKey: TEST_KEY, fetch })
    const destination = { sourceId: 'billing', collectionId: 'archive', externalId: 'c1' }

    expect(await client.context.customItems.move('old', destination)).toEqual(result)
    const [url, init] = fetch.mock.calls[0]!
    expect(new URL(String(url)).pathname).toBe('/api/v1/context/custom-items/old/move')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual(destination)
  })

  it('creates custom context items through the custom operation', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({
        contextItemId: 'custom-1',
        contextType: 'custom_entity_metadata',
        dataPath: ['billing-db', 'contracts', 'contract-123'],
        title: 'Acme renewal',
      }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new CustomContextItemsResource(http, config)

    await resource.create({
      kind: 'entity',
      sourceId: 'billing-db',
      collectionId: 'contracts',
      externalId: 'contract-123',
      name: 'Acme renewal',
    })

    const [url, init] = fetch.mock.calls[0] ?? []
    expect(String(url)).toContain('/api/v1/context/custom-items')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({
      kind: 'entity',
      sourceId: 'billing-db',
      collectionId: 'contracts',
      externalId: 'contract-123',
      name: 'Acme renewal',
    })
  })

  it('batchDelete sends kind through validation to the request body', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ deletedCount: 1, contextItems: [{ uid: 'uid-9' }], validateOnly: false, truncated: true, nextCursor: 'uid-9' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new CustomContextItemsResource(http, config)

    // Reaches HTTP only if the runtime write-body allowlist permits `kind`.
    const result = await resource.batchDelete({
      sourceId: 'billing-db',
      collectionId: 'contracts',
      externalId: 'c-1',
      kind: 'entity_samples',
    })

    const [url, init] = fetch.mock.calls[0] ?? []
    expect(String(url)).toContain('/api/v1/context/custom-items/sources/billing-db/delete')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({
      collectionId: 'contracts',
      externalId: 'c-1',
      kind: 'entity_samples',
    })
    expect(result.contextItems).toEqual([{ uid: 'uid-9' }])
    expect(result.nextCursor).toBe('uid-9')
  })

  it('sends the keep list and preview flag to the collection prune endpoint', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const preview = { validateOnly: true, contextItems: [{ uid: 'stale' }], deletedCount: 0, truncated: false, nextCursor: null }
    const fetch = vi.fn().mockResolvedValue(Response.json(preview))
    const resource = new CustomContextItemsResource(new HttpClient({ ...config, fetch }), config)
    const input = { externalIdsToKeep: ['a', 'b'], validateOnly: true }
    expect(await resource.prune('billing', 'contracts', input)).toEqual(preview)
    const [url, init] = fetch.mock.calls[0] ?? []
    expect(String(url)).toContain('/api/v1/context/custom-items/sources/billing/collections/contracts/prune')
    expect(JSON.parse(String(init?.body))).toEqual(input)
  })

  it('batchDelete forwards the continuation cursor through validation', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ deletedCount: 0, contextItems: [], validateOnly: false, truncated: false, nextCursor: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new CustomContextItemsResource(http, config)

    await resource.batchDelete({ sourceId: 'billing-db', cascade: true, cursor: 'uid-42' })

    const [, init] = fetch.mock.calls[0] ?? []
    expect(JSON.parse(String(init?.body))).toEqual({
      cascade: true,
      cursor: 'uid-42',
    })
  })

  it('deletes directed relations through the dedicated endpoint', async () => {
    const relations = [{ fromUid: 'source-1', toUid: 'target-1', relationType: 'depends_on' }]
    const result = { deletedCount: 1, relations: [{ ...relations[0], id: 'source-1:depends_on:target-1' }] }
    const fetch = vi.fn().mockResolvedValue(Response.json(result))
    const client = new ModusManagement({ apiKey: TEST_KEY, fetch })

    expect(await client.context.customItems.deleteRelations({ relations })).toEqual(result)
    const [url, init] = fetch.mock.calls[0]!
    expect(new URL(String(url)).pathname).toBe('/api/v1/context/custom-items/relations/delete')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ relations })
  })

  it('creates custom context item relations', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ upsertedCount: 1 }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new CustomContextItemsResource(http, config)

    const count = await resource.createRelations([{
      fromUid: 'source-1',
      toUid: 'target-1',
      relationType: 'depends_on',
      edgeProperties: { source: 'go.mod', custom_key: ['a', 'b'] },
    }])

    expect(count).toBe(1)
    const [url, init] = fetch.mock.calls[0] ?? []
    expect(String(url)).toContain('/api/v1/context/custom-items/relations/batch')
    expect(JSON.parse(String(init?.body))).toEqual({
      relations: [{
        fromUid: 'source-1',
        toUid: 'target-1',
        relationType: 'depends_on',
        edgeProperties: { source: 'go.mod', custom_key: ['a', 'b'] },
      }],
    })
  })

  it('lists custom context items from the custom route', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ contextItems: [], nextPageToken: null }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new CustomContextItemsResource(http, config)

    const contextTypes = ['custom_entity_metadata', 'custom_field_metadata']
    await resource.list({ topics: ['billing'], contextTypes })

    const url = String(fetch.mock.calls[0]?.[0])
    expect(url).toContain('/api/v1/context/custom-items')
    expect(url).toContain('topics=billing')
    expect(new URL(url).searchParams.getAll('contextTypes')).toEqual(contextTypes)
  })
})

describe('getContext', () => {
  it('scopes.getContext posts compose body', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ context: '# Context', contextItems: [], originalCount: 0, sessionId: 's1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ScopesResource(http, config)
    const result = await resource.getContext(42, 'What is churn?', { limit: 5 })
    expect(result.context).toBe('# Context')
    const [url, init] = fetch.mock.calls[0] ?? []
    // The agent host has no 30-second gateway limit, so a long compose answers instead of a 503.
    expect(String(url)).toBe('https://agent.getmodus.com/agent/v1/scopes/42/context')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({ message: 'What is churn?', limit: 5 })
  })

  it('preserves the bounded REST preview and sends no unsupported file-read options', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const preview = 'Summary: first 4,096 characters… [truncated]'
    const fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          context: preview,
          contextItems: [],
          originalCount: 1,
          selectedCount: 1,
          contextItemUids: ['upload-1'],
          sessionId: 's1',
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    )
    const resource = new ScopesResource(new HttpClient({ ...config, fetch }), config)

    const result = await resource.getContext(42, 'Summarize the upload')

    expect(result.context).toBe(preview)
    const [, init] = fetch.mock.calls[0] ?? []
    expect(JSON.parse(String(init?.body))).toEqual({ message: 'Summarize the upload' })
  })

  it('modus.getContext posts to modus compose endpoint', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0 })
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ context: 'summary', contextItems: [], originalCount: 0, sessionId: 's2' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    const resource = new ModusResource(http, config)
    await resource.getContext('tables for churn')
    expect(String(fetch.mock.calls[0]?.[0])).toBe('https://agent.getmodus.com/agent/v1/modus/context')
  })

  it.each([
    ['a staging baseUrl derives its agent host', { baseUrl: 'https://api.staging.getmodus.com' }, 'https://agent.staging.getmodus.com'],
    ['an explicit agentHost wins', { baseUrl: 'http://localhost:3001', agentHost: 'http://localhost:3015' }, 'http://localhost:3015'],
  ])('composes on the agent host chat uses: %s', async (_name, options, host) => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0, ...options })
    const fetch = vi.fn(async () =>
      new Response(JSON.stringify({ context: '', contextItems: [], originalCount: 0, sessionId: 's' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const http = new HttpClient({ ...config, fetch })
    await new ScopesResource(http, config).getContext(7, 'churn')
    await new ModusResource(http, config).getContext('churn')
    expect(fetch.mock.calls.map(([url]) => String(url))).toEqual([
      `${host}/agent/v1/scopes/7/context`,
      `${host}/agent/v1/modus/context`,
    ])
  })

  it.each([
    ['scopes', (http: HttpClient, config: ReturnType<typeof createModusConfig>) => new ScopesResource(http, config).getContext(7, 'churn')],
    ['modus', (http: HttpClient, config: ReturnType<typeof createModusConfig>) => new ModusResource(http, config).getContext('churn')],
  ])('%s.getContext with a custom baseUrl and no agent host is a configuration error, and nothing is sent', async (_name, compose) => {
    vi.stubEnv('MODUS_AGENT_HOST', undefined)
    try {
      const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 0, baseUrl: 'http://localhost:3001' })
      const fetch = vi.fn()
      await expect(compose(new HttpClient({ ...config, fetch }), config)).rejects.toThrow(/agentHost/)
      expect(fetch).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('outwaits the server compose deadline, so the SDK never re-sends a compose still running', () => {
    // The agent host stops a compose at 90 s with a 504; a client timeout below that would
    // abandon a running compose and retry it (compose is idempotent).
    const SERVER_COMPOSE_DEADLINE_MS = 90_000
    expect(createModusConfig({ apiKey: TEST_KEY }).timeoutMs).toBeGreaterThan(SERVER_COMPOSE_DEADLINE_MS)
  })

  it('retries a 504 compose timeout as an idempotent read', async () => {
    const config = createModusConfig({ apiKey: TEST_KEY, maxRetries: 1 })
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: { code: 'UPSTREAM_TIMEOUT', status: 'DEADLINE_EXCEEDED', message: 'slow', requestId: 'req_1' } }),
          { status: 504, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ context: 'ok', contextItems: [], originalCount: 0, sessionId: 's' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
    const result = await new ModusResource(new HttpClient({ ...config, fetch }), config).getContext('churn')
    expect(result.context).toBe('ok')
    expect(fetch).toHaveBeenCalledTimes(2)
  })
})
