// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  SetSupervisionRequest,
  Supervision,
} from '../../../../management/scopes/supervision.js'
import type { SupervisionView } from '../../../../types/views.js'

/** Generated base for the management `scopes.supervision` resource. */
export class ScopesSupervisionResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
    protected readonly scopeId: number | string,
  ) {}

  /**
   * Read the scope subordinate supervision list.
   *
   * Returns the list of subordinate scope ids managed by this scope. `?view=active` (default) reads
   * the deployed supervision set; `?view=draft` reads the most recent builder snapshot. Returns 404
   * when the caller cannot at least `use` the scope.
   *
   * **Requires:** `scopes:read`
   *
   * @param options.view - Which variation snapshot to read. Defaults to `active`.
   */
  async get(options: { view?: SupervisionView } = {}): Promise<Supervision> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeSupervisionController_get', {
      pathParams: { id: this.scopeId },
      query: { view: options.view },
    })
    return data as Supervision
  }

  /**
   * Replace draft subordinate supervision list.
   *
   * Replaces the draft subordinate list; an empty array clears it. Each scope you add must exist
   * and be one you can use; scopes already listed can be kept or removed. Requires manage
   * permission on the supervisor. A deployed scope picks it up at the next deploy; a never-deployed
   * one shows it at once.
   *
   * **Requires:** `scopes:write`
   *
   * @param request - Request body; see `SetSupervisionRequest`.
   */
  async set(request: SetSupervisionRequest): Promise<Supervision> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeSupervisionController_set', {
      pathParams: { id: this.scopeId },
      jsonBody: request,
    })
    return data as Supervision
  }

  /**
   * Replace active subordinate supervision list.
   *
   * Replaces the active subordinate list without a deploy; an empty array clears it. Each scope you
   * add must exist and be one you can use; scopes already in the list can be kept or removed.
   * Requires manage permission on the supervisor.
   *
   * **Requires:** `scopes:write`
   *
   * @param request - Request body; see `SetSupervisionRequest`.
   */
  async setActive(request: SetSupervisionRequest): Promise<Supervision> {
    validateId(this.scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeSupervisionController_setActive', {
      pathParams: { id: this.scopeId },
      jsonBody: request,
    })
    return data as Supervision
  }
}
