// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { aipListParams, buildAipPage, type Page } from '../../../../_pagination.js'
import { asRecord, invokeWithRetry } from '../../../../_request.js'
import { validateId, validatePageSize } from '../../../../_validation.js'
import type {
  ApproveSuggestion,
  ContextSuggestion,
  ContextSuggestionResolution,
  ContextSuggestionUndo,
} from '../../../../management/types/context-suggestions.js'

/** Generated base for the management `context.suggestions` resource. */
export class ContextSuggestionsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List context suggestions.
   *
   * Returns prioritized context suggestions visible to the caller.
   *
   * **Requires:** `context:read`
   *
   * @param options.pageSize - Items per page. Defaults to 25.
   * @param options.pageToken - Opaque token from the previous suggestion page's nextPageToken. Omit
   *   for the first page.
   * @param options.includeExtendedOptions - Include suggestions that require extended resolution
   *   options. When omitted, a suggestion with any extended option is left out entirely, including
   *   its ordinary options.
   * @returns A page of suggestions.
   */
  list(options: {
    pageSize?: number
    pageToken?: string
    includeExtendedOptions?: boolean
  } = {}): Promise<Page<ContextSuggestion>> {
    const pageSize = options.pageSize ?? 25
    validatePageSize(pageSize, 200)
    return this.listPage(pageSize, options.pageToken, options.includeExtendedOptions)
  }

  protected async listPage(
    pageSize: number,
    pageToken: string | undefined,
    includeExtendedOptions?: boolean,
  ): Promise<Page<ContextSuggestion>> {
    const extra: Record<string, boolean> = {}
    if (includeExtendedOptions !== undefined) extra.includeExtendedOptions = includeExtendedOptions
    const data = asRecord(
      await invokeWithRetry(this.config, this.http, 'ContextSuggestionsController_list', {
        query: aipListParams(pageSize, pageToken, extra) as Record<
          string,
          string | number | boolean | undefined | null
        >,
      }),
    )
    return buildAipPage(
      data,
      'suggestions',
      (raw) => raw as ContextSuggestion,
      (token) => this.listPage(pageSize, token, includeExtendedOptions),
    )
  }

  /**
   * Approve a context suggestion.
   *
   * Applies the selected resolution option to the context items the caller can manage. A source-fix
   * option only recommends a change: the user applies it in the source system, so it cannot be
   * approved.
   *
   * **Requires:** `context:write`
   *
   * @param request - Request body; see `ApproveSuggestion`.
   */
  async approve(
    id: string,
    request: ApproveSuggestion,
  ): Promise<ContextSuggestionResolution> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextSuggestionsController_approve', {
      pathParams: { id },
      jsonBody: request,
    })
    return data as ContextSuggestionResolution
  }

  /**
   * Dismiss a context suggestion.
   *
   * Dismisses an open suggestion visible to the caller.
   *
   * **Requires:** `context:write`
   */
  async dismiss(id: string): Promise<ContextSuggestionResolution> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextSuggestionsController_dismiss', {
      pathParams: { id },
    })
    return data as ContextSuggestionResolution
  }

  /**
   * Undo a resolution and reopen the suggestion.
   *
   * Undoes the resolution and returns the identifier of the reopened suggestion.
   *
   * **Requires:** `context:write`
   */
  async undo(id: string): Promise<ContextSuggestionUndo> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ContextSuggestionsController_undo', {
      pathParams: { id },
    })
    return data as ContextSuggestionUndo
  }
}
