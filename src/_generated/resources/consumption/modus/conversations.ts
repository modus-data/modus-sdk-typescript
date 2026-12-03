// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  Conversation,
  ConversationRecipients,
  ForkConversationRequest,
  ForkConversationResult,
  ShareConversationRequest,
  SharedConversations,
} from '../../../../types/conversations.js'

/** Generated base for the consumption `modus.conversations` resource. */
export class ModusConversationsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * Get a Modus conversation.
   *
   * Returns the full message history for a conversation thread.
   *
   * **Requires:** `scopes:read`
   *
   * @param threadId - Thread id from a conversation list or chat response.
   */
  async get(threadId: string): Promise<Conversation> {
    validateId(threadId, 'thread_id')
    const data = await invokeWithRetry(this.config, this.http, 'ModusConversationsController_get', {
      pathParams: { threadId },
    })
    return data as Conversation
  }

  /**
   * List shared conversations.
   *
   * Returns conversations shared with the authenticated user.
   *
   * **Requires:** `scopes:read`
   *
   * @param options.pageToken - Token from the previous page.
   * @param options.pageSize - Maximum results per page; defaults to 100.
   *
   * @example
   * ```ts
   * const shared = await client.modus.conversations.listShared()
   * ```
   */
  async listShared(options: { pageToken?: string; pageSize?: number } = {}): Promise<SharedConversations> {
    const data = await invokeWithRetry(this.config, this.http, 'ConversationSharingController_received', {
      query: { pageToken: options.pageToken, pageSize: options.pageSize },
    })
    return data as SharedConversations
  }

  /**
   * List conversation recipients.
   *
   * Returns user IDs with access to a conversation owned by the caller.
   *
   * **Requires:** `scopes:read`
   *
   * @param threadId - Conversation thread ID.
   * @param options.pageToken - Token from the previous page.
   * @param options.pageSize - Maximum results per page; defaults to 100.
   *
   * @example
   * ```ts
   * const readers = await client.modus.conversations.listRecipients(threadId)
   * ```
   */
  async listRecipients(
    threadId: string,
    options: { pageToken?: string; pageSize?: number } = {},
  ): Promise<ConversationRecipients> {
    validateId(threadId, 'thread_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConversationSharingController_recipients', {
      pathParams: { threadId },
      query: { pageToken: options.pageToken, pageSize: options.pageSize },
    })
    return data as ConversationRecipients
  }

  /**
   * Share a conversation.
   *
   * Grants a member of the organization read access to the conversation and its files.
   *
   * **Requires:** `scopes:write`
   *
   * @param threadId - Conversation thread ID.
   * @param userId - Organization member user ID.
   * @param request - Request body; see `ShareConversationRequest`.
   * @returns Conversation access granted.
   *
   * @example
   * ```ts
   * await client.modus.conversations.share(threadId, userId, { title: 'Quarterly review' })
   * ```
   */
  async share(
    threadId: string,
    userId: string,
    request: ShareConversationRequest,
  ): Promise<void> {
    validateId(threadId, 'thread_id')
    validateId(userId, 'user_id')
    await invokeWithRetry(this.config, this.http, 'ConversationSharingController_share', {
      pathParams: { threadId, userId },
      jsonBody: request,
    })
  }

  /**
   * Revoke conversation access.
   *
   * Revokes a member’s access to a shared conversation.
   *
   * **Requires:** `scopes:write`
   *
   * @param threadId - Conversation thread ID.
   * @param userId - Organization member user ID.
   * @returns Conversation access revoked.
   *
   * @example
   * ```ts
   * await client.modus.conversations.revokeShare(threadId, userId)
   * ```
   */
  async revokeShare(
    threadId: string,
    userId: string,
  ): Promise<void> {
    validateId(threadId, 'thread_id')
    validateId(userId, 'user_id')
    await invokeWithRetry(this.config, this.http, 'ConversationSharingController_revoke', {
      pathParams: { threadId, userId },
    })
  }

  /**
   * Fork a conversation.
   *
   * Creates a private copy of a readable conversation without changing the source. Assistant fork
   * points include the reply. User fork points return an unsent draft unless includeReply is true,
   * which copies the user message and following reply.
   *
   * **Requires:** `scopes:invoke`
   *
   * @param threadId - ID of a conversation the caller can read.
   * @param request - Request body; see `ForkConversationRequest`.
   *
   * @example
   * ```ts
   * const fork = await client.modus.conversations.fork(threadId, { messageId: 'message-id' })
   * ```
   */
  async fork(
    threadId: string,
    request: ForkConversationRequest,
  ): Promise<ForkConversationResult> {
    validateId(threadId, 'thread_id')
    const data = await invokeWithRetry(this.config, this.http, 'ConversationForkController_fork', {
      pathParams: { threadId },
      jsonBody: request,
    })
    return data as ForkConversationResult
  }
}
