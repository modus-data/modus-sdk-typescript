// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import type {
  ContextGraphCypherRequest,
  ContextGraphCypherResponse,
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

  /**
   * Query the Context graph with openCypher.
   *
   * Runs a read-only query in your organization’s graph. Returns result rows and a graph
   * visualization. Queries are limited to 20 seconds and bounded result sizes. Invalid queries and
   * writes return 400; timeouts return 422.
   *
   * **Requires:** `context:read`
   *
   * @param query - Request body; see `ContextGraphCypherRequest`.
   *
   * @example
   * await mgmt.context.graph.query({ cypher: "MATCH p=(:DataAsset)-[:READS]->(:DataAsset) RETURN p LIMIT 20" })
   */
  async query(query: ContextGraphCypherRequest): Promise<ContextGraphCypherResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextGraphController_queryGraph', {
      jsonBody: omitUndefined(query as Record<string, unknown>),
    })
    return data as ContextGraphCypherResponse
  }
}
