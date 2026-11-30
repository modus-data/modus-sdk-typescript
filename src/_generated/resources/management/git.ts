// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import type {
  ConnectGitFork,
  GitConnectFork,
  GitDisconnect,
  GitForkState,
  GitStatus,
  GitSyncState,
} from '../../../types/git.js'

/** Generated base for the management `git` resource. */
export class GitResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Get git connection status.
   *
   * **Requires:** `users:read`
   */
  async getStatus(): Promise<GitStatus> {
    const data = await invokeWithRetry(this.config, this.http, 'GitSyncController_getStatus')
    return data as GitStatus
  }

  /**
   * List git sync state.
   *
   * **Requires:** `users:read`
   */
  async listSyncState(): Promise<GitSyncState> {
    const data = await invokeWithRetry(this.config, this.http, 'GitSyncController_listSyncState')
    return data as GitSyncState
  }

  /**
   * Get git fork state.
   *
   * **Requires:** `users:read`
   */
  async getForkState(options: { connectionId: string }): Promise<GitForkState> {
    const data = await invokeWithRetry(this.config, this.http, 'GitSyncController_listForkState', {
      query: { connectionId: options.connectionId },
    })
    return data as GitForkState
  }

  /**
   * Disconnect git.
   *
   * **Requires:** `users:write`
   */
  async disconnect(): Promise<GitDisconnect> {
    const data = await invokeWithRetry(this.config, this.http, 'GitSyncController_disconnect')
    return data as GitDisconnect
  }

  /**
   * Connect a git fork.
   *
   * **Requires:** `users:write`
   *
   * @param request - Request body; see `ConnectGitFork`.
   */
  async connectFork(request: ConnectGitFork): Promise<GitConnectFork> {
    const data = await invokeWithRetry(this.config, this.http, 'GitSyncController_connectPublicFork', {
      jsonBody: omitUndefined(request as Record<string, unknown>),
    })
    return data as GitConnectFork
  }
}
