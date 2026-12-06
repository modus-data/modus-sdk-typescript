// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import type {
  ContextGraphCypherRequest,
  ContextGraphCypherResponse,
  ContextGraphNodeRelationsResponse,
  ContextGraphScopeRequest,
  ContextGraphScopeResponse,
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
   * @param options.scopeId - Mark nodes belonging to this published scope. Keeps the surrounding
   *   graph; meta.scope returns the scope ID and member node IDs in this slice.
   *
   * @example
   * await mgmt.context.graph.getNodeRelations({ uid: "ITEM_ID" })
   */
  async getNodeRelations(options: { uid: string; includeEntities?: boolean; scopeId?: number }): Promise<ContextGraphNodeRelationsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextGraphController_getNodeRelations', {
      query: { uid: options.uid, includeEntities: options.includeEntities, scopeId: options.scopeId },
    })
    return data as ContextGraphNodeRelationsResponse
  }

  /**
   * Get a filtered Context graph.
   *
   * **Requires:** `context:read`
   *
   * @param options.scopeId - Mark nodes belonging to this published scope. Keeps the surrounding
   *   graph; meta.scope returns the scope ID and member node IDs in this slice.
   *
   * @example
   * await mgmt.context.graph.get()
   */
  async get(options: { platforms?: readonly string[]; objectTypes?: readonly string[]; relationshipTypes?: readonly string[]; entityTypes?: readonly string[]; includeEntities?: boolean; includeFacets?: boolean; nodeLimit?: number; scopeId?: number } = {}): Promise<ContextGraphViewResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextGraphController_getGraph', {
      query: { platforms: options.platforms, objectTypes: options.objectTypes, relationshipTypes: options.relationshipTypes, entityTypes: options.entityTypes, includeEntities: options.includeEntities, includeFacets: options.includeFacets, nodeLimit: options.nodeLimit, scopeId: options.scopeId },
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

  /**
   * Resolve scope membership for graph nodes.
   *
   * Matches nodes already on the canvas against a published scope and the caller’s context access.
   * Returns member IDs without fetching the graph again. Does not change the scope or any stored
   * data.
   *
   * **Requires:** `context:read`
   *
   * @param request - Request body; see `ContextGraphScopeRequest`.
   *
   * @example
   * await mgmt.context.graph.getScopeMembership({ scopeId: 7, anchors: [{ uid: "context-item-id", dataPath: [] }] })
   */
  async getScopeMembership(request: ContextGraphScopeRequest): Promise<ContextGraphScopeResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ContextGraphController_getGraphScope', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as ContextGraphScopeResponse
  }
}
