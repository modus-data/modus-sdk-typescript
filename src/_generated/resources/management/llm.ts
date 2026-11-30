// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import type {
  LlmProviderCatalog,
  ModelRouting,
  ReplaceModelRouting,
} from '../../../types/provider-catalog.js'

/** Generated base for the management `llm` resource. */
export class LlmResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List LLM provider metadata.
   *
   * Lists provider identifiers, aliases, types, and health without credential or configuration
   * details.
   *
   * **Requires:** `users:write`
   */
  async listProviders(): Promise<LlmProviderCatalog> {
    const data = await invokeWithRetry(this.config, this.http, 'LlmController_listProviderCatalog')
    return data as LlmProviderCatalog
  }

  /**
   * Get model routing configuration.
   *
   * **Requires:** `llm-routing:manage`
   */
  async getModelRouting(): Promise<ModelRouting> {
    const data = await invokeWithRetry(this.config, this.http, 'LlmController_getModelRouting')
    return data as ModelRouting
  }

  /**
   * Replace model routing configuration.
   *
   * **Requires:** `llm-routing:manage`
   *
   * @param request - Request body; see `ReplaceModelRouting`.
   */
  async replaceModelRouting(request: ReplaceModelRouting): Promise<ModelRouting> {
    const data = await invokeWithRetry(this.config, this.http, 'LlmController_replaceModelRouting', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ModelRouting
  }
}
