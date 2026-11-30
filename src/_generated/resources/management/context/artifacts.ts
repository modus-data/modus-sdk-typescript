// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../../_config.js'
import type { HttpClient } from '../../../../_http.js'
import { invokeWithRetry, omitUndefined } from '../../../../_request.js'
import { validateId } from '../../../../_validation.js'
import type {
  ArtifactDirectoryResponse,
  ArtifactDraftResponse,
  ArtifactEditionSavedResponse,
  ArtifactFolderResponse,
  ArtifactPublishedResponse,
  ArtifactReportDownloadResponse,
  ArtifactRestoredResponse,
  ArtifactTitleResponse,
  ArtifactVersionDownloadResponse,
  ArtifactVersionResponse,
  CreateArtifactFolder,
  CreateDocumentDraft,
  PlaceArtifact,
  PublishArtifact,
  PublishedArtifactDownload,
  PublishedArtifactListResponse,
  RenameDocument,
  SaveArtifactEdition,
  SaveGeneratedReport,
  SavedArtifactResponse,
  SavedReportLookupResponse,
  VersionPin,
} from '../../../../types/context-operations.js'

/** Generated base for the management `context.artifacts` resource. */
export class ContextArtifactsResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List artifacts and folders.
   *
   * **Requires:** `context:read`
   *
   * @example
   * await mgmt.context.artifacts.list()
   */
  async list(options: { page?: number; search?: string; folderId?: string; kind?: string; selectedId?: string; selectedKind?: string } = {}): Promise<ArtifactDirectoryResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_list', {
      query: { page: options.page, search: options.search, folderId: options.folderId, kind: options.kind, selectedId: options.selectedId, selectedKind: options.selectedKind },
    })
    return data as ArtifactDirectoryResponse
  }

  /**
   * Get an artifact download URL.
   *
   * **Requires:** `context:read`
   *
   * @param id - Artifact ID.
   * @param options.view - Artifact edition to download.
   * @param options.includeSourceFiles - Include the source files needed to reopen the working
   *   edition. Requires manage access to the artifact.
   *
   * @example
   * await mgmt.context.artifacts.getDownload('ARTIFACT_ID', { view: 'draft', includeSourceFiles: true })
   */
  async getDownload(
    id: string,
    options: { view?: string; includeSourceFiles?: boolean } = {},
  ): Promise<ArtifactReportDownloadResponse> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_download', {
      pathParams: { id },
      query: { view: options.view, includeSourceFiles: options.includeSourceFiles },
    })
    return data as ArtifactReportDownloadResponse
  }

  /**
   * Find a report saved from a conversation.
   *
   * **Requires:** `context:read`
   *
   * @param input - Request body; see `SaveGeneratedReport`.
   *
   * @example
   * await mgmt.context.artifacts.findSavedReport({"threadId": "thread-id", "filePath": "reports/weekly.html"})
   */
  async findSavedReport(input: SaveGeneratedReport): Promise<SavedReportLookupResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_findSavedReport', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SavedReportLookupResponse
  }

  /**
   * Save a report from a conversation.
   *
   * **Requires:** `context:write`
   *
   * @param input - Request body; see `SaveGeneratedReport`.
   *
   * @example
   * await mgmt.context.artifacts.saveReport({"threadId": "thread-id", "filePath": "reports/weekly.html"})
   */
  async saveReport(input: SaveGeneratedReport): Promise<SavedArtifactResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_saveReport', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SavedArtifactResponse
  }

  /**
   * Create an artifact draft.
   *
   * **Requires:** `context:write`
   *
   * @param input - Request body; see `CreateDocumentDraft`.
   *
   * @example
   * await mgmt.context.artifacts.createDraft({"requestId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "kind": "report"})
   */
  async createDraft(input: CreateDocumentDraft): Promise<ArtifactDraftResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_createDraft', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactDraftResponse
  }

  /**
   * Rename an artifact.
   *
   * **Requires:** `context:write`
   *
   * @param id - Artifact ID.
   * @param input - Request body; see `RenameDocument`.
   *
   * @example
   * await mgmt.context.artifacts.rename("ID", {"title": "title", "expectedTitle": "expected-title"})
   */
  async rename(
    id: string,
    input: RenameDocument,
  ): Promise<ArtifactTitleResponse> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_rename', {
      pathParams: { id },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactTitleResponse
  }

  /**
   * Set or clear an artifact version pin.
   *
   * **Requires:** `context:write`
   *
   * @param kind - Artifact kind.
   * @param id - Artifact ID.
   * @param input - Request body; see `VersionPin`.
   *
   * @example
   * await mgmt.context.artifacts.setVersionPin("dashboard", "ID", {"versionId": "65fe8d02-3bb0-41d4-980a-10dc9ebbc6ba", "name": null})
   */
  async setVersionPin(
    kind: string,
    id: string,
    input: VersionPin,
  ): Promise<void> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    await invokeWithRetry(this.config, this.http, 'ArtifactsController_setVersionPin', {
      pathParams: { kind, id },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
  }

  /**
   * List artifact versions.
   *
   * **Requires:** `context:read`
   *
   * @param id - Artifact ID.
   *
   * @example
   * await mgmt.context.artifacts.listVersions("ID")
   */
  async listVersions(id: string): Promise<ArtifactVersionResponse[]> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_versions', {
      pathParams: { id },
    })
    return data as ArtifactVersionResponse[]
  }

  /**
   * Get an artifact version download URL.
   *
   * **Requires:** `context:read`
   *
   * @param id - Artifact ID.
   * @param versionId - Artifact version ID.
   *
   * @example
   * await mgmt.context.artifacts.getVersionDownload("ID", "VERSION_ID")
   */
  async getVersionDownload(
    id: string,
    versionId: string,
  ): Promise<ArtifactVersionDownloadResponse> {
    validateId(id, 'id')
    validateId(versionId, 'version_id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_versionDownload', {
      pathParams: { id, versionId },
    })
    return data as ArtifactVersionDownloadResponse
  }

  /**
   * Restore an artifact version.
   *
   * **Requires:** `context:write`
   *
   * @param id - Artifact ID.
   * @param versionId - Artifact version ID.
   * @param input - Request body; see `PublishArtifact`.
   *
   * @example
   * await mgmt.context.artifacts.restoreVersion("ID", "VERSION_ID", {"expectedRevision": "expected-revision", "expectedTitle": "expected-title"})
   */
  async restoreVersion(
    id: string,
    versionId: string,
    input: PublishArtifact,
  ): Promise<ArtifactRestoredResponse> {
    validateId(id, 'id')
    validateId(versionId, 'version_id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_restore', {
      pathParams: { id, versionId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactRestoredResponse
  }

  /**
   * Publish an artifact.
   *
   * **Requires:** `context:write`
   *
   * @param id - Artifact ID.
   * @param input - Request body; see `PublishArtifact`.
   *
   * @example
   * await mgmt.context.artifacts.publish("ID", {"expectedRevision": "expected-revision", "expectedTitle": "expected-title"})
   */
  async publish(
    id: string,
    input: PublishArtifact,
  ): Promise<ArtifactPublishedResponse> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_publish', {
      pathParams: { id },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactPublishedResponse
  }

  /**
   * Save an artifact edition from a conversation.
   *
   * **Requires:** `context:write`
   *
   * @param id - Artifact ID.
   * @param input - Request body; see `SaveArtifactEdition`.
   *
   * @example
   * await mgmt.context.artifacts.saveEdition("ID", {"threadId": "thread-id", "filePath": "reports/weekly.html", "previewSha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "expectedRevision": "expected-revision"})
   */
  async saveEdition(
    id: string,
    input: SaveArtifactEdition,
  ): Promise<ArtifactEditionSavedResponse> {
    validateId(id, 'id')
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_saveEdition', {
      pathParams: { id },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactEditionSavedResponse
  }

  /**
   * Move an artifact to a folder.
   *
   * **Requires:** `context:write`
   *
   * @param kind - Artifact kind.
   * @param id - Artifact ID.
   * @param input - Request body; see `PlaceArtifact`.
   *
   * @example
   * await mgmt.context.artifacts.move("dashboard", "ID", {"folderId": "00000000-0000-4000-a000-000000000001"})
   */
  async move(
    kind: string,
    id: string,
    input: PlaceArtifact,
  ): Promise<void> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    await invokeWithRetry(this.config, this.http, 'ArtifactsController_place', {
      pathParams: { kind, id },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
  }

  /**
   * Create an artifact folder.
   *
   * **Requires:** `context:write`
   *
   * @param input - Request body; see `CreateArtifactFolder`.
   *
   * @example
   * await mgmt.context.artifacts.createFolder({"name": "Weekly report"})
   */
  async createFolder(input: CreateArtifactFolder): Promise<ArtifactFolderResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'ArtifactsController_createFolder', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ArtifactFolderResponse
  }

  /**
   * Delete an artifact folder.
   *
   * **Requires:** `context:write`
   *
   * @param folderId - Artifact folder ID.
   *
   * @example
   * await mgmt.context.artifacts.deleteFolder("FOLDER_ID")
   */
  async deleteFolder(folderId: string): Promise<void> {
    validateId(folderId, 'folder_id')
    await invokeWithRetry(this.config, this.http, 'ArtifactsController_deleteFolder', {
      pathParams: { folderId },
    })
  }

  /**
   * Delete an artifact.
   *
   * **Requires:** `context:write`
   *
   * @param kind - Artifact kind.
   * @param id - Artifact ID.
   *
   * @example
   * await mgmt.context.artifacts.delete("dashboard", "ID")
   */
  async delete(
    kind: string,
    id: string,
  ): Promise<void> {
    validateId(kind, 'kind')
    validateId(id, 'id')
    await invokeWithRetry(this.config, this.http, 'ArtifactsController_delete', {
      pathParams: { kind, id },
    })
  }

  /**
   * Get a published file.
   *
   * Returns a published artifact by name. Access is limited to users who can use the scope that
   * published the file.
   *
   * **Requires:** `scopes:read`
   *
   * @param name - Published display name.
   *
   * @example
   * await mgmt.context.artifacts.getPublishedFile("NAME")
   */
  async getPublishedFile(name: string): Promise<PublishedArtifactDownload> {
    validateId(name, 'name')
    const data = await invokeWithRetry(this.config, this.http, 'PublishedArtifactsController_get', {
      pathParams: { name },
    })
    return data as PublishedArtifactDownload
  }

  /**
   * List published files for a scope.
   *
   * Returns published artifacts owned by the given scope.
   *
   * **Requires:** `scopes:read`
   *
   * @param scopeId - Numeric scope id.
   *
   * @example
   * await mgmt.context.artifacts.listScopePublishedFiles(42)
   */
  async listScopePublishedFiles(scopeId: number | string): Promise<PublishedArtifactListResponse> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopePublishedArtifactsController_list', {
      pathParams: { id: scopeId },
    })
    return data as PublishedArtifactListResponse
  }

  /**
   * Unpublish a file for a scope.
   *
   * Removes a published artifact by name for the given scope.
   *
   * **Requires:** `scopes:write`
   *
   * @param scopeId - Numeric scope id.
   * @param name - Published display name.
   *
   * @example
   * await mgmt.context.artifacts.unpublishScopeFile(42, "NAME")
   */
  async unpublishScopeFile(
    scopeId: number | string,
    name: string,
  ): Promise<void> {
    validateId(scopeId, 'scope_id')
    validateId(name, 'name')
    await invokeWithRetry(this.config, this.http, 'ScopePublishedArtifactsController_unpublish', {
      pathParams: { id: scopeId, name },
    })
  }
}
