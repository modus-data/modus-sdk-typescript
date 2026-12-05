// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import type { Completion, CompletionRequest } from '../../../types/completions.js'

/** Generated base for the consumption `completions` resource. */
export class CompletionsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Generate a text completion.
   *
   * **Requires:** one of `workflows:invoke`, `connections:manage`
   *
   * @param request - Request body; see `CompletionRequest`.
   */
  async create(request: CompletionRequest): Promise<Completion> {
    const data = await invokeWithRetry(this.config, this.http, 'CompletionsController_createCompletion', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as Completion
  }
}
