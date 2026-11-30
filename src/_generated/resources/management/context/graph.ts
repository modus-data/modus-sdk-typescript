// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry } from '../../../../_request.js'
import type {
  ContextGraphNodeRelationsResponse,
  ContextGraphViewResponse,
} from '../../../../types/context-operations.js'

/** Generated base for the management `context.graph` resource. */
export class ContextGraphResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Get relations for a Context graph node.
   *
   * **Requires:** `context:read`
   *
   * @example
   * await mgmt.context.graph.getNodeRelations({ uid: "ITEM_ID" })
   */
  async getNodeRelations(options: { uid: string; includeEntities?: boolean }): Promise<ContextGraphNodeRelationsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextGraphController_getNodeRelations', {
      query: { uid: options.uid, includeEntities: options.includeEntities },
    })
    return data as ContextGraphNodeRelationsResponse
  }

  /**
   * Get a filtered Context graph.
   *
   * **Requires:** `context:read`
   *
   * @example
   * await mgmt.context.graph.get()
   */
  async get(options: { platforms?: readonly string[]; objectTypes?: readonly string[]; relationshipTypes?: readonly string[]; entityTypes?: readonly string[]; includeEntities?: boolean; includeFacets?: boolean; nodeLimit?: number } = {}): Promise<ContextGraphViewResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextGraphController_getGraph', {
      query: { platforms: options.platforms, objectTypes: options.objectTypes, relationshipTypes: options.relationshipTypes, entityTypes: options.entityTypes, includeEntities: options.includeEntities, includeFacets: options.includeFacets, nodeLimit: options.nodeLimit },
    })
    return data as ContextGraphViewResponse
  }
}
