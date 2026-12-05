// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  CreateOrgLearning,
  ListOrgLearningsResponse,
  OrgLearningUidResponse,
  UpdateOrgLearning,
} from '../../../../types/context-operations.js'

/** Generated base for the management `context.orgLearnings` resource. */
export class ContextOrgLearningsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List organization learnings.
   *
   * **Requires:** `context:read`
   *
   * @param options.pageToken - Opaque page token from a previous response's `nextPageToken`. Omit
   *   for the first page.
   * @param options.pageSize - Max items per page. Defaults to 25. Must be between 1 and 200.
   *
   * @example
   * await mgmt.context.orgLearnings.list()
   */
  async list(options: { pageToken?: string; pageSize?: number } = {}): Promise<ListOrgLearningsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'OrgLearningsController_list', {
      query: { pageToken: options.pageToken, pageSize: options.pageSize },
    })
    return data as ListOrgLearningsResponse
  }

  /**
   * Create an organization learning.
   *
   * **Requires:** `context:write`
   *
   * @param input - Request body; see `CreateOrgLearning`.
   *
   * @example
   * await mgmt.context.orgLearnings.create({"learningType": "glossary", "text": "text"})
   */
  async create(input: CreateOrgLearning): Promise<OrgLearningUidResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'OrgLearningsController_create', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as OrgLearningUidResponse
  }

  /**
   * Update an organization learning.
   *
   * **Requires:** `context:write`
   *
   * @param uid - Organization learning ID.
   * @param input - Request body; see `UpdateOrgLearning`.
   *
   * @example
   * await mgmt.context.orgLearnings.update("UID", {})
   */
  async update(
    uid: string,
    input: UpdateOrgLearning,
  ): Promise<OrgLearningUidResponse> {
    validateId(uid, 'uid')
    const data = await invokeWithRetry(this.config, this.http, 'OrgLearningsController_update', {
      pathParams: { uid },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as OrgLearningUidResponse
  }

  /**
   * Delete an organization learning.
   *
   * **Requires:** `context:write`
   *
   * @param uid - Organization learning ID.
   *
   * @example
   * await mgmt.context.orgLearnings.delete("UID")
   */
  async delete(uid: string): Promise<OrgLearningUidResponse> {
    validateId(uid, 'uid')
    const data = await invokeWithRetry(this.config, this.http, 'OrgLearningsController_retire', {
      pathParams: { uid },
    })
    return data as OrgLearningUidResponse
  }
}
