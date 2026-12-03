import { describe, expectTypeOf, it } from 'vitest'
import type { UpdateDashboardDraftInput } from '../src/management/index.js'

describe('dashboard cache input', () => {
  it('lets existing callers omit caching and use the server default', () => {
    const input: UpdateDashboardDraftInput = {
      expectedRevision: 1,
      definition: { tiles: [], filters: [] },
    }
    expectTypeOf(input.definition.cacheTtlSeconds).toEqualTypeOf<number | undefined>()
  })
})
