/**
 * Staging journey smoke — real PAT against staging (or any reachable API).
 *
 * Env:
 *   MODUS_API_KEY     required
 *   MODUS_BASE_URL    default https://api.staging.getmodus.com
 *   MODUS_AGENT_HOST  default https://agent.staging.getmodus.com (chat/stream)
 *   MODUS_SMOKE_MODEL default claude-sonnet-5
 *   MODUS_SCOPE_ID    optional numeric scope id (a slug is a 400 BadRequestError)
 *
 * Run:
 *   export MODUS_API_KEY=modus_...
 *   export MODUS_BASE_URL=https://api.staging.getmodus.com
 *   pnpm test:staging-smoke
 */
import { afterAll, describe, expect, it } from 'vitest'
import { AuthenticationError, BadRequestError, Modus, NotFoundError } from '../../src/index.js'
import { ModusManagement } from '../../src/management/index.js'

const DEFAULT_STAGING = 'https://api.staging.getmodus.com'
const hasLive = Boolean(process.env.MODUS_API_KEY)

function baseUrl(): string {
  return process.env.MODUS_BASE_URL || DEFAULT_STAGING
}

function client(): Modus {
  return new Modus({ baseUrl: baseUrl(), timeoutMs: 120_000 })
}

function mgmt(): ModusManagement {
  return new ModusManagement({ baseUrl: baseUrl(), timeoutMs: 120_000 })
}

// The designated smoke org's mined context is its Slack workspace (STAGING-SMOKE.md).
const ORG_WIDE_COMPOSE_QUERY = 'sdk staging smoke — which Slack channels does this workspace have'

// The server stores "[SDK Staging Smoke]-files-…" as "_SDK_Staging_Smoke_-files-…".
// Concurrent journey runs create and delete "[API-Cleanse]" resources: one listed now can be gone by the get.
const isOtherRunsFixture = (name: string | null | undefined): boolean => (name ?? '').startsWith('[API-Cleanse]')
const UPLOAD_FIXTURE_PREFIX = '_SDK_Staging_Smoke_-'

/**
 * Delete the context files earlier smoke runs uploaded (Python, TypeScript and CLI).
 * Left in place they pile up in the org this smoke composes against (~95 had, a third
 * of its items). Files under an hour old may belong to a run still in flight, so they stay.
 */
async function deleteStaleUploadFixtures(m: ModusManagement): Promise<void> {
  const cutoff = Date.now() - 60 * 60 * 1000
  const page = await m.context.items.list({ contextType: 'file_upload', pageSize: 200 })
  // Collect first: deleting mid-iteration shifts later pages and skips items.
  const stale: string[] = []
  for await (const item of page.autoPagingIter()) {
    const fileName = String((item.content as { fileName?: unknown } | undefined)?.fileName ?? '')
    if (fileName.startsWith(UPLOAD_FIXTURE_PREFIX) && Date.parse(item.createdAt) < cutoff) {
      stale.push(item.uid)
    }
  }
  for (const uid of stale) {
    try {
      await m.context.items.delete(uid)
    } catch (err) {
      // Another smoke run (the other SDK's publish) deleted it first.
      if (!(err instanceof NotFoundError)) throw err
    }
  }
}

describe.skipIf(!hasLive)('staging journey smoke', () => {
  let createdUid: string | undefined

  afterAll(async () => {
    if (!createdUid) return
    try {
      await mgmt().context.items.delete(createdUid)
    } catch {
      // best-effort cleanup if the test body already deleted
    }
  })

  it('auth → browse → pagination → compose → mgmt reads → note write → errors', async () => {
    const c = client()
    const m = mgmt()
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const runId = crypto.randomUUID().slice(0, 8)

    const scopes = await c.scopes.list({ pageSize: 20 })
    expect(Array.isArray(scopes.items)).toBe(true)

    const stableId = scopes.items.find((s) => !isOtherRunsFixture(s.name))?.id
    const scopeId = process.env.MODUS_SCOPE_ID || (stableId == null ? undefined : String(stableId))
    // Scope compose on the agent host (#9894) serves only a published scope the caller may use;
    // any other id is its 404 "Scope not found", whatever the first listed scope happens to be.
    const publishedId = scopes.items.find((s) => s.activeVariationId && s.canUse && !isOtherRunsFixture(s.name))?.id
    const composeScopeId = process.env.MODUS_SCOPE_ID || (publishedId == null ? undefined : String(publishedId))

    if (scopeId) {
      const got = await c.scopes.get(scopeId)
      expect(got.id).toBeTruthy()
      const convos = await c.scopes.conversations(scopeId).list({ pageSize: 5 })
      expect(Array.isArray(convos.items)).toBe(true)
    }

    const workflows = await c.workflows.list({ pageSize: 20 })
    expect(Array.isArray(workflows.items)).toBe(true)
    const workflowId = workflows.items.find((w) => !isOtherRunsFixture(w.name))?.id
    if (workflowId != null) {
      const wf = await c.workflows.get(workflowId)
      expect(wf.id).toBeTruthy()
    }

    const notes = await c.context.items.list({ pageSize: 1, contextType: 'note' })
    expect(Array.isArray(notes.items)).toBe(true)

    const connections = await c.connections.list({ pageSize: 5 })
    expect(Array.isArray(connections.items)).toBe(true)

    const suggestions = await c.suggestions.list({ pageSize: 5 })
    expect(Array.isArray(suggestions.items)).toBe(true)

    const activeRuns = await c.workflows.runs.active({ pageSize: 5 })
    expect(Array.isArray(activeRuns.items)).toBe(true)

    const page1 = await c.scopes.list({ pageSize: 1 })
    if (page1.nextPageToken) {
      const page2 = await c.scopes.list({ pageSize: 1, pageToken: page1.nextPageToken })
      expect(Array.isArray(page2.items)).toBe(true)
    }

    // `toBeTruthy()` passed for months while the org-wide endpoint was returning
    // nothing, because an empty composition is still a truthy object. Assert the
    // contract instead, and bound the latency: the incident this smoke missed was
    // a 90s hang that the edge turned into a 503 at 30s, which no assertion about
    // the body can catch.
    const assertComposition = (
      label: string,
      composed: Awaited<ReturnType<typeof c.modus.getContext>>,
      elapsedMs: number,
    ): void => {
      expect(composed, `${label}: no response`).toBeTruthy()
      // contextItems is deliberately unasserted: the schema documents it as
      // deprecated and always empty, so a check on it would prove nothing.
      expect(typeof composed.context, `${label}: context`).toBe('string')
      expect(typeof composed.originalCount, `${label}: originalCount`).toBe('number')
      expect(typeof composed.selectedCount, `${label}: selectedCount`).toBe('number')
      expect(composed.sessionId, `${label}: sessionId`).toBeTruthy()

      // Compose runs on the agent host, which has no 30 s edge limit; the server
      // stops a compose at 90 s with a 504, so a 200 is always under it.
      expect(elapsedMs, `${label}: took ${elapsedMs}ms; the server deadline is 90s`).toBeLessThan(95_000)
    }

    // Every compose must reach the agent host's route, never the API host's
    // deprecated one behind the 30 s gateway limit.
    const composeUrls: string[] = []
    const composer = new Modus({
      baseUrl: baseUrl(),
      timeoutMs: 120_000,
      fetch: (input, init) => {
        composeUrls.push(String(input instanceof Request ? input.url : input))
        return globalThis.fetch(input, init)
      },
    })

    // performance.now() is monotonic; Date.now() can step backwards mid-request
    // and let an over-limit call report under the bound. Python uses
    // time.monotonic() for the same reason.
    await deleteStaleUploadFixtures(m)
    const orgStart = performance.now()
    const composed = await composer.modus.getContext(ORG_WIDE_COMPOSE_QUERY, { limit: 3 })
    assertComposition('org-wide getContext', composed, performance.now() - orgStart)
    // The composer renders nothing, as a success, when it judges every candidate
    // irrelevant; this query is one the org can answer, so empty context is a failure.
    expect(
      composed.context.length,
      `org-wide getContext: rendered no context (originalCount=${composed.originalCount})`,
    ).toBeGreaterThan(0)

    if (composeScopeId) {
      const scopeStart = performance.now()
      const scopeComposed = await composer.scopes.getContext(composeScopeId, 'sdk staging smoke — brief context', {
        limit: 3,
      })
      assertComposition('scope getContext', scopeComposed, performance.now() - scopeStart)
    } else {
      console.warn('scope getContext SKIPPED: no published scope in the first 20 (set MODUS_SCOPE_ID)')
    }
    expect(composeUrls.length).toBeGreaterThan(0)
    for (const url of composeUrls) {
      expect(url.startsWith(`${composer.config.agentHost}/agent/v1/`), url).toBe(true)
    }

    const mgmtScopes = await m.scopes.list({ pageSize: 5 })
    expect(Array.isArray(mgmtScopes.items)).toBe(true)

    const members = await m.users.listOrgMembers()
    expect(Array.isArray(members)).toBe(true)

    const until = new Date()
    const since = new Date(until.getTime() - 24 * 60 * 60 * 1000)
    const usage = await m.usage.list({
      since: since.toISOString(),
      until: until.toISOString(),
      rollup: 'day',
    })
    expect(usage).toBeTruthy()

    const title = `[SDK Staging Smoke] ${stamp}-${runId}`
    const created = await m.context.createNote(title, 'staging smoke note — safe to delete')
    createdUid = created.contextItemId
    const item = await c.context.items.get(createdUid)
    const updated = await m.context.updateNote(createdUid, {
      title: `${title} (updated)`,
      body: 'updated by staging smoke',
      existing: item,
    })
    expect(updated.uid).toBe(createdUid)
    await m.context.items.delete(createdUid)
    createdUid = undefined

    // An id past int4 is a 404 from the id pipe (#9760), with the parsed envelope (#9757);
    // a slug is a 400. The full id table is in staging-journeys.test.ts.
    const missing = await c.scopes.get(2_147_483_648).catch((e: unknown) => e)
    expect(missing).toBeInstanceOf(NotFoundError)
    expect(missing).toMatchObject({ code: 'NOT_FOUND', info: { id: 2_147_483_648 } })
    expect((missing as NotFoundError).requestId).toMatch(/^req_/)
    const slug = await c.scopes.get('revenue-analysis').catch((e: unknown) => e)
    expect(slug).toBeInstanceOf(BadRequestError)
    expect(slug).toMatchObject({ code: 'BAD_REQUEST' })
    expect((slug as BadRequestError).requestId).toMatch(/^req_/)

    const bad = new Modus({
      apiKey: 'modus_00000000_dead_beef_invalid_key_for_smoke',
      baseUrl: baseUrl(),
      timeoutMs: 30_000,
    })
    const unauthenticated = await bad.scopes.list({ pageSize: 1 }).catch((e: unknown) => e)
    expect(unauthenticated).toBeInstanceOf(AuthenticationError)
    expect(unauthenticated).toMatchObject({ code: 'UNAUTHORIZED' })
    expect((unauthenticated as AuthenticationError).requestId).toMatch(/^req_/)
  }, 240_000)

  it('context files upload (presign → PUT → finalize)', async () => {
    const { mkdtemp, writeFile } = await import('node:fs/promises')
    const { join } = await import('node:path')
    const { tmpdir } = await import('node:os')
    const dir = await mkdtemp(join(tmpdir(), 'modus-sdk-staging-files-'))
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const runId = crypto.randomUUID().slice(0, 8)
    const filePath = join(dir, `[SDK Staging Smoke]-files-${stamp}-${runId}.txt`)
    await writeFile(filePath, 'sdk staging smoke context file — deleted by the next run\n', 'utf8')

    const m = mgmt()
    const uploaded = await m.context.files.upload(filePath, { waitUntil: 'processing' })
    expect(uploaded.uploadId).toBeTruthy()
    expect(['processing', 'ready']).toContain(uploaded.status)

    const got = await m.context.files.get(uploaded.uploadId)
    expect(got.uploadId).toBe(uploaded.uploadId)
    expect(['processing', 'ready']).toContain(got.status)
  }, 240_000)

  it('chat + streaming via agent host', async () => {
    const model = (process.env.MODUS_SMOKE_MODEL || 'claude-sonnet-5') as import('../../src/types/chat.js').ChatModel
    const agentHost =
      process.env.MODUS_AGENT_HOST || 'https://agent.staging.getmodus.com'
    const c = new Modus({
      baseUrl: baseUrl(),
      agentHost,
      timeoutMs: 180_000,
    })

    const awaited = await c.modus.chat('sdk staging smoke — reply with one short word', {
      model,
    })
    expect(awaited.content?.length).toBeGreaterThan(0)
    expect(awaited.threadId).toBeTruthy()

    const stream = c.modus.chat('sdk staging smoke — stream one short word', {
      model,
      threadId: awaited.threadId,
    })
    let tokens = 0
    for await (const chunk of stream.textStream()) {
      if (chunk.length > 0) tokens += 1
    }
    const final = await stream
    expect(tokens).toBeGreaterThan(0)
    expect(final.content?.length).toBeGreaterThan(0)
    expect(final.threadId || final.runId).toBeTruthy()

    // createModus must mint sessionId + negotiate SSE (not JSON pending). A token run
    // synthesizes the org's full environment (#9693), so pin the cheapest admitted model,
    // and ask for nothing a write tool could do: a write would stop at approval_required.
    let createTokens = 0
    const createRun = c.workflows.runs.createModus({
      message: 'sdk staging smoke — reply with one short word, use no tools',
      config: { model: 'gpt-oss-20b' },
    } as Parameters<typeof c.workflows.runs.createModus>[0])
    for await (const event of createRun) {
      if (event.type === 'token' && event.content.length > 0) {
        createTokens += 1
      }
    }
    expect(createTokens).toBeGreaterThan(0)
  }, 300_000)
})
