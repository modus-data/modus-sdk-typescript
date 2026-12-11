// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import type {
  LlmProviderCatalog,
  ModelAvailability,
  ModelRouting,
  UpdateModelRouting,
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
   * Returns the organization's LLM provider accounts in the order they are tried for every model,
   * and whether Modus's own accounts back them up.
   *
   * **Requires:** `llm-routing:manage`
   */
  async getModelRouting(): Promise<ModelRouting> {
    const data = await invokeWithRetry(this.config, this.http, 'LlmController_getModelRouting')
    return data as ModelRouting
  }

  /**
   * Update model routing configuration.
   *
   * Saves the order the organization's provider accounts are tried in, the Modus fall-back switch,
   * or both; an omitted field keeps its saved value. `accountOrder` must list every account exactly
   * once, and fall-back cannot be off with no accounts (400). Returns the saved routing.
   *
   * **Requires:** `llm-routing:manage`
   *
   * @param request - Request body; see `UpdateModelRouting`.
   */
  async updateModelRouting(request: UpdateModelRouting): Promise<ModelRouting> {
    const data = await invokeWithRetry(this.config, this.http, 'LlmController_updateModelRouting', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ModelRouting
  }

  /**
   * Get organization model availability.
   *
   * Returns the models hidden from new selections in the active organization.
   *
   * **Requires:** `users:read`
   *
   * @example
   * await mgmt.llm.getModelAvailability()
   */
  async getModelAvailability(): Promise<ModelAvailability> {
    const data = await invokeWithRetry(this.config, this.http, 'ModelAvailabilityController_getModelAvailability')
    return data as ModelAvailability
  }

  /**
   * Update organization model availability.
   *
   * Sets the models hidden from new selections in the active organization. Restricted to
   * organization owners and admins.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `ModelAvailability`.
   *
   * @example
   * await mgmt.llm.updateModelAvailability({"disabledModelIds": ["gpt-5-mini"]})
   */
  async updateModelAvailability(input: ModelAvailability): Promise<ModelAvailability> {
    const data = await invokeWithRetry(this.config, this.http, 'ModelAvailabilityController_updateModelAvailability', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ModelAvailability
  }
}
