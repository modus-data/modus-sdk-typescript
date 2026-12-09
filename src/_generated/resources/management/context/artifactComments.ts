// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  ArtifactCommentCountsResponse,
  ArtifactCommentThreadIdResponse,
  ArtifactCommentThreadResponse,
  Message,
  NewThread,
  UpdateThread,
} from '../../../../types/context-operations.js'

/** Generated base for the management `context.artifactComments` resource. */
export class ContextArtifactCommentsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List artifact comment threads.
   *
   * **Requires:** `context:read`
   *
   * @param id - Artifact ID.
   *
   * @example
   * await mgmt.context.artifactComments.list("dashboard", "ID")
   */
  async list(
    kind: string,
    id: string,
  ): Promise<ArtifactCommentThreadResponse[]> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactCommentsController_list', {
      pathParams: { kind, id },
    })
    return data as ArtifactCommentThreadResponse[]
  }

  /**
   * Get artifact comment counts.
   *
   * **Requires:** `context:read`
   *
   * @param id - Artifact ID.
   *
   * @example
   * await mgmt.context.artifactComments.getCounts("dashboard", "ID")
   */
  async getCounts(
    kind: string,
    id: string,
  ): Promise<ArtifactCommentCountsResponse> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactCommentsController_counts', {
      pathParams: { kind, id },
    })
    return data as ArtifactCommentCountsResponse
  }

  /**
   * Add an artifact comment.
   *
   * Artifact viewers can comment without permission to edit artifact content.
   *
   * **Requires:** one of `context:read`, `context:write`
   *
   * @param id - Artifact ID.
   * @param input - Request body; see `NewThread`.
   *
   * @example
   * await mgmt.context.artifactComments.create("dashboard", "ID", {"requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "body": "Please review this report.", "mentions": []})
   */
  async create(
    kind: string,
    id: string,
    input: NewThread,
  ): Promise<ArtifactCommentThreadIdResponse> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactCommentsController_create', {
      pathParams: { kind, id },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactCommentThreadIdResponse
  }

  /**
   * Reply to an artifact comment thread.
   *
   * Artifact viewers can reply without permission to edit artifact content.
   *
   * **Requires:** one of `context:read`, `context:write`
   *
   * @param id - Artifact ID.
   * @param threadId - Comment thread ID.
   * @param input - Request body; see `Message`.
   *
   * @example
   * await mgmt.context.artifactComments.reply("dashboard", "ID", "THREAD_ID", {"requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "body": "Please review this report.", "mentions": []})
   */
  async reply(
    kind: string,
    id: string,
    threadId: string,
    input: Message,
  ): Promise<ArtifactCommentThreadIdResponse> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    validateId(threadId, 'thread_id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactCommentsController_reply', {
      pathParams: { kind, id, threadId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactCommentThreadIdResponse
  }

  /**
   * Update an artifact comment thread.
   *
   * Viewers can assign or resolve threads and edit their own messages. Message edits require the
   * exact current text, preserve the location, clear mention tags, and return 409 if the text
   * changed. Send message edits separately from assignment or resolution.
   *
   * **Requires:** one of `context:read`, `context:write`
   *
   * @param id - Artifact ID.
   * @param threadId - Comment thread ID.
   * @param input - Request body; see `UpdateThread`.
   *
   * @example
   * await mgmt.context.artifactComments.update("dashboard", "ID", "THREAD_ID", { message: { id: "MESSAGE_ID", expectedBody: "Original note", body: "Revised note" } })
   */
  async update(
    kind: string,
    id: string,
    threadId: string,
    input: UpdateThread,
  ): Promise<void> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    validateId(threadId, 'thread_id')
    await invokeWithRetry(this.config, this.http, 'ArtifactCommentsController_update', {
      pathParams: { kind, id, threadId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
  }
}
