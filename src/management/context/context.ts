import { ContextItemActionsResourceBase } from '../../_generated/resources/management/context/itemActions.js'
import { ContextArtifactsResourceBase } from '../../_generated/resources/management/context/artifacts.js'
import { ContextArtifactCommentsResourceBase } from '../../_generated/resources/management/context/artifactComments.js'
import { ContextDashboardAlertsResourceBase } from '../../_generated/resources/management/context/dashboardAlerts.js'
import { ContextGraphResourceBase } from '../../_generated/resources/management/context/graph.js'
import { ContextOrgLearningsResourceBase } from '../../_generated/resources/management/context/orgLearnings.js'
import { ContextReportingResourceBase } from '../../_generated/resources/management/context/reporting.js'
import { ContextSuggestionsResourceBase } from '../../_generated/resources/management/context/suggestions.js'
import type { OperationId } from '../../_generated/operations.js'
import type { ModusConfig } from '../../_config.js'
import type { HttpClient } from '../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../_request.js'
import type { ContextItem, CreatedContextItem } from '../../types/context.js'
import { withCreatedUid } from '../../types/context.js'
import { CustomContextItemsResource } from '../../resources/context/custom-items.js'
import {
  resolveAndUpdateLink,
  resolveAndUpdateNote,
  resolveAndUpdateSavedQuery,
  type UserFeedback,
} from './_content-merge.js'
import { ManagementDashboardsResource } from './dashboards.js'
import { ManagementContextFilesResource } from './files.js'
import { ManagementContextItemsResource } from './items.js'

/** Create and patch typed context content, or delete an authorized context tree. */
export class ContextItemActionsResource extends ContextItemActionsResourceBase {}

/** Review suggestions using the same visibility rules as the Context page. */
export class ContextSuggestionsResource extends ContextSuggestionsResourceBase {}

/** Manage artifact drafts, folders, publications, and versions. */
export class ContextArtifactsResource extends ContextArtifactsResourceBase {}

/** List and manage artifact comment threads. */
export class ContextArtifactCommentsResource extends ContextArtifactCommentsResourceBase {}

/** Configure and manage published dashboard alerts. */
export class ContextDashboardAlertsResource extends ContextDashboardAlertsResourceBase {}

/** Read the Context graph and its node relations. */
export class ContextGraphResource extends ContextGraphResourceBase {}

/** List and manage organization learnings. */
export class ContextOrgLearningsResource extends ContextOrgLearningsResourceBase {}

/** Read Context reports and manage coverage refreshes. */
export class ContextReportingResource extends ContextReportingResourceBase {}

/**
 * Create and update context items (notes, links, saved queries, file uploads).
 *
 * Call path: `mgmt.context` after `new ModusManagement(...)`.
 */
export class ManagementContextResource {
  readonly itemActions: ContextItemActionsResource
  readonly suggestions: ContextSuggestionsResource
  readonly items: ManagementContextItemsResource
  readonly customItems: CustomContextItemsResource
  readonly files: ManagementContextFilesResource
  readonly dashboards: ManagementDashboardsResource
  readonly artifacts: ContextArtifactsResource
  readonly artifactComments: ContextArtifactCommentsResource
  readonly dashboardAlerts: ContextDashboardAlertsResource
  readonly graph: ContextGraphResource
  readonly orgLearnings: ContextOrgLearningsResource
  readonly reporting: ContextReportingResource

  /** @internal */
  constructor(
    private readonly http: HttpClient,
    private readonly config: ModusConfig,
  ) {
    this.itemActions = new ContextItemActionsResource(http, config)
    this.suggestions = new ContextSuggestionsResource(http, config)
    this.items = new ManagementContextItemsResource(http, config)
    this.customItems = new CustomContextItemsResource(http, config)
    this.files = new ManagementContextFilesResource(http, config)
    this.dashboards = new ManagementDashboardsResource(http, config)
    this.artifacts = new ContextArtifactsResource(http, config)
    this.artifactComments = new ContextArtifactCommentsResource(http, config)
    this.dashboardAlerts = new ContextDashboardAlertsResource(http, config)
    this.graph = new ContextGraphResource(http, config)
    this.orgLearnings = new ContextOrgLearningsResource(http, config)
    this.reporting = new ContextReportingResource(http, config)
  }

  /**
   * Add a free-form text note to the knowledge base.
   *
   * @param title - Note title.
   * @param content - Note body (markdown).
   * @returns The created context item.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const note = await mgmt.context.createNote('Runbook', '# Steps\n1. Check logs')
   * ```
   */
  createNote(title: string, content: string): Promise<CreatedContextItem> {
    return this.create('ContextCreatorsController_createNote', omitUndefined({ title, content }))
  }

  /**
   * Update a note's title and markdown body.
   *
   * Preserves server-owned fields on the existing content blob. Pass `existing`
   * to skip a fetch when you already have the item from a list call.
   *
   * @param uid - Context item uid.
   * @param options.title - New title.
   * @param options.body - New markdown body.
   * @param options.existing - Optional cached item to avoid a GET.
   * @returns The updated context item.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const item = await mgmt.context.updateNote('PLACEHOLDER_UID', {
   *   title: 'Runbook',
   *   body: '# Steps\n1. Check logs\n2. Escalate',
   * })
   * ```
   */
  updateNote(
    uid: string,
    options: {
      title: string
      body: string
      existing?: ContextItem
      description?: string
      userFeedback?: UserFeedback
      topics?: string[]
    },
  ): Promise<ContextItem> {
    return resolveAndUpdateNote(this.items, uid, options)
  }

  /**
   * Save a SQL query to the knowledge base.
   *
   * @param name - Display name for the query.
   * @param options.connectionId - Connection the query runs against.
   * @param options.query - SQL text.
   * @param options.path - Optional hierarchy path segments.
   * @returns The created context item.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const query = await mgmt.context.createSavedQuery('Monthly ARR', {
   *   connectionId: 'conn_warehouse',
   *   query: 'select * from arr_monthly',
   * })
   * ```
   */
  createSavedQuery(
    name: string,
    options: {
      query?: string
      connectionId: string
      description?: string
      path?: string[]
    },
  ): Promise<CreatedContextItem> {
    return this.create(
      'ContextCreatorsController_createSavedQuery',
      omitUndefined({
        name,
        query: options.query,
        connectionId: options.connectionId,
        description: options.description,
        path: options.path,
      }),
    )
  }

  /**
   * Update a saved query's name, SQL, and optional connection metadata.
   *
   * @param uid - Context item uid.
   * @param options.name - New display name.
   * @param options.query - New SQL text.
   * @param options.existing - Optional cached item to avoid a GET.
   * @returns The updated context item.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const item = await mgmt.context.updateSavedQuery('PLACEHOLDER_UID', {
   *   name: 'Monthly ARR',
   *   query: 'select sum(amount) from arr_monthly',
   * })
   * ```
   */
  updateSavedQuery(
    uid: string,
    options: {
      name: string
      query: string
      connectionId?: string
      path?: string[]
      existing?: ContextItem
      description?: string
      userFeedback?: UserFeedback
      topics?: string[]
    },
  ): Promise<ContextItem> {
    return resolveAndUpdateSavedQuery(this.items, uid, options)
  }

  /**
   * Add a URL to the knowledge base.
   *
   * @param url - Link URL.
   * @param options.title - Optional display title.
   * @param options.isCrawl - When true, crawl linked pages into context.
   * @param options.pageLimit - Maximum pages to crawl when `isCrawl` is true.
   * @returns The created context item.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const link = await mgmt.context.createLink('https://docs.example.com/runbook', {
   *   title: 'Ops runbook',
   * })
   * ```
   */
  createLink(
    url: string,
    options: { title?: string; isCrawl?: boolean; pageLimit?: number } = {},
  ): Promise<CreatedContextItem> {
    return this.create(
      'ContextCreatorsController_createLink',
      omitUndefined({
        url,
        title: options.title,
        isCrawl: options.isCrawl,
        pageLimit: options.pageLimit,
      }),
    )
  }

  /**
   * Update link metadata on an existing item.
   *
   * Merges `title` and/or `url` into the stored content blob. Does not re-fetch or re-crawl the URL.
   *
   * @param uid - Context item uid.
   * @param options.title - New display title.
   * @param options.url - New URL.
   * @param options.existing - Optional cached item to avoid a GET.
   * @returns The updated context item.
   * @example
   * ```ts
   * const mgmt = new ModusManagement()
   * const item = await mgmt.context.updateLink('PLACEHOLDER_UID', {
   *   title: 'Ops runbook (2025)',
   * })
   * ```
   */
  updateLink(
    uid: string,
    options: {
      title?: string
      url?: string
      existing?: ContextItem
      description?: string
      userFeedback?: UserFeedback
      topics?: string[]
    },
  ): Promise<ContextItem> {
    return resolveAndUpdateLink(this.items, uid, options)
  }

  /** @internal */
  private async create(operationId: OperationId, payload: Record<string, unknown>): Promise<CreatedContextItem> {
    const data = await invokeWithRetry(this.config, this.http, operationId, {
      jsonBody: payload,
    })
    return withCreatedUid(data as Parameters<typeof withCreatedUid>[0])
  }
}

export type { UserFeedback } from './_content-merge.js'
