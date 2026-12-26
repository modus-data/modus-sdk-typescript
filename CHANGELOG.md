# Changelog

Published versions come from the `sdk-typescript/v*` tags; the current release is
whatever [npm](https://www.npmjs.com/package/@getmodus/sdk) is serving. This file
records what changed, not which version is live.

Record concise, customer-visible release notes under `[Unreleased]` for every SDK
release, including pre-1.0 (`0.x`) releases.

## [Unreleased]

## [0.18.0] — 2026-12-26

### Added

- A conversation, a forked conversation and an active run now have `scopeIds`, the scopes the latest turn or the run uses. It is absent when they were not recorded or you may only read the conversation; a fork lists only the scopes you can use.
- Continue a chat you took part in with other scopes: send the thread id of the conversation as `sessionId` and start a run of any scopes you can use. `runs.interrupt` and `runs.editQueued` accept `scopeIds` to change the scopes of the follow-up. An approval or a connection resumes the scope the last turn ran.
- Use `claude-sonnet-5.6` and `claude-opus-5.6`, Anthropic's Claude Sonnet 5.6 and Claude Opus 5.6, as chat model ids.
- A context suggestion now has `sourceState`. It is `changed` when text the suggestion quotes, or a value it would replace, is no longer in its items; each quote that is gone has `changed` set. Pass `acceptChangedSources: true` to approve one. These suggestions used to be missing from the list.
- `mgmt.context.suggestions.list` also returns suggestions with status `obsolete`: closed automatically because the change is already in place. Suggestions about a deleted item are not listed.
- Delete a managed table with `mgmt.context.items.delete` using its Context item UID. Dashboards and saved artifacts remain available. Tiles that use the table show “Data unavailable” on refresh.
- Patch custom items in bulk, move paths, delete directed relations and prune collections. Preview UID deletion, source deletion or pruning with `validateOnly`. Batch changes return `contextItems` entries with a UID for each affected item.
- Filter custom items by context type.
- Filter Content items, data assets and facet counts by sensitivity level. Level counts distinguish sensitive, flagged and fully inspected non-sensitive items.
- Create, list, share, and comment on interactive data apps using the `data_app` artifact kind.
- Set `data.condition.modelCategory` to `decision` (default for new AI conditions) or `llm`. Existing conditions without a category continue to use `llm`.
- Start a Workflow when a GitHub Actions run completes with the `workflow.run.completed` app event. Repeat a filter `field` that has no `picker`, with the same `operator`, to accept any of several values, and read the accepted ones from a filter's `options`.
- Set an optional `name` on an app event trigger filter to keep the picked option's display name. It never affects matching.

### Changed

- A workflow condition branch must be `{ id, text }`, both strings, where `text` is the condition the branch tests. Saving a changed condition node with a branch missing either returns 422 naming the field.

## [0.17.0] — 2026-12-20

### Added

- Use `mgmt.security.getFindingCounts()` to count sensitive and flagged items without loading the full security summary.
- Set `data.condition.modelCategory` to `decision` or `llm` (default) on each AI condition in a workflow.
- Schedule a Workflow once with `frequency: "once"` and `run_at`. A successful scheduled run removes the Workflow and keeps its run history.
- Set `layout.sticky` on a dashboard filter to keep it visible above the grid while scrolling across tabs.
- Manage the tenant directory and name a tenant in the chat message when using a guided scope. Guidance leaves data access unchanged.
- List Workflow events by platform, list workspace tree children allowed by saved preferences, and configure an App event trigger.
- Workflow agent steps accept `data.agent.timeoutMinutes` from 1 to 60 whole minutes. The default is 20 minutes.
- `gpt-6.3-astra` and `muse-ember-1.1` models. The chat request `model` union accepts both ids.
- `scopes.evaluations(id).triggerRun({ caseIds })` runs only the selected evaluation cases; an unknown case id is rejected with `BadRequestError`. A manual run can be rejected with `ConflictError` while another manual run of the same scope is still executing. Evaluation results can carry `scopeRunId` and `sessionId`, and a run that is still executing lists its unfinished cases in `inProgress`.
- Skill evaluation runs carry `triggeredByUserId`: the user, or service account (`sat_…`), that started a manual run, or the scope owner a scheduled run ran as. It is null when the run recorded nobody. (CU-z93r0baw36, CU-z93r0bfdc0)
- Context items expose optional `dataClassification` findings and inspection coverage. Organization settings can configure sampling, detectors and inspection budgets. Detector selection defaults to the text-compatible Google catalog and can be narrowed explicitly. Exact internal email domains are non-sensitive. Classification is informational and does not change access.
- A scoped Context item read can include optional `file` metadata and processing status for an uploaded file. (CU-z93r0bdnuq)
- Scope instructions can target groups and email addresses, with exclusions for overlapping audiences. Scope use permissions still apply.
- Connection setup, workspace access and discovery responses now report remaining setup steps and whether the connection is configured for Context mining.
- Context items carry `entityType`, `integration` and `managedBy` as stored, and `canDelete` and `canMove` saying whether deleting or moving the item is expected to succeed for the caller (they do not check the `context:write` scope those operations require). Deleting a dashboard's Context item deletes the dashboard and attempts to delete its alert Workflows. (CU-z93r0be33v)
- Create, list, query, edit, and export managed tables with `client.tables`. Queries can join other readable tables by SQL name and return the source revisions.
- Dashboard tiles and dashboard elements accept an optional `managedTable` reference. Pass `tableId`, the ID of a published scope in `scopeId`, and optional `joinTables` to query additional tables.
- `scopes.applySelectionOps` accepts `connectionId: "custom"` for `setConnectionPreferences` and `removeConnection`: a scope's custom context is selected as one preferences entry, and `mode: "all"` also covers custom sources pushed later. (CU-z93r0be2zw)
- Manage organization-wide integration tool exclusions separately for personal and workspace connections through the security resource. Empty exclusions restore access to every tool.

### Changed

- Dashboard tile and dropdown queries now default to a 30-second timeout. Saved timeouts still apply.

### Deprecated

- The scope context item and context item action routes remain available. New integrations can use the Context API with `viaScope` for scope actions or `mode=safe` for edits without a scope. Safe deletes require `confirm=true`. (CU-z93r0bdnuq)

### Removed

- Removed the unreleased `auto_remove` option from one-time schedules. Omit it when updating staging clients.
- Scope `citeSources` is removed before release; answers cite sources by default, except in unattended workflow steps. (CU-z93r0be5ub)
- **Breaking:** a run's `userContext.userId`. The run's user is the one the credential names; a request that sends it is refused. (CU-z93r0bdceq)

## [0.16.0] — 2026-12-12

### Changed

- SDK fixes from production release.

## [0.15.0] — 2026-12-12

### Added

- Context suggestions carry an optional `reason` saying why each exists: `conflict`, `duplicate`, `outdated`, `inaccurate`, `ambiguous` or `missing_info` (`ContextSuggestionReason`). Suggestions published before reasons were recorded have none. (CU-z93r0bc9c6)

### Changed

- Deferred classification retries store progress only. Retry age, attempts and source read limits are configurable.

- Security summaries count distinct Context items across overlapping classifications. Chart nodes expose `itemCount` for the number of matching items. (CU-z93r0bdf8c)

- Artifact viewers can add and reply to comments, edit their own messages, and assign or resolve threads with `context:read`; `context:write` is no longer required for commenting. Artifact access still applies. (CU-z93r0bd320)
- **MAJOR:** Model routing is one ordered list of provider accounts with a Modus fall-back switch: `llm.getModelRouting` returns `accountOrder` and `fallBackToModus` instead of `mappings` and `defaultChain`, and `llm.replaceModelRouting` is now `llm.updateModelRouting`, which takes either or both fields and keeps the one you omit. (CU-z93r0bdqqq)
- Run requests made with an API token follow the same rules as the web app: the 32,000-character message limit, the model allow-list and the scope-draft refusal no longer apply, and a `source` you send is kept. A request with no `source` still records `modus_api` (Modus) or `api` (scope, Workflow). (CU-z93r0bdceq)
- Dashboard copilot and assistant runs require `scopes:invoke`; the person requirement for API tokens is removed. (CU-z93r0bdceq)
- **Deprecated:** a run's `userContext.userId` is ignored; the run's user comes from the signed credential. The field will be removed in a later version. (CU-z93r0bdceq)

### Removed

- **Breaking:** `users.getModelSettings()` and `users.updateModelSettings()` moved to `llm.getModelAvailability()` and `llm.updateModelAvailability()`; the `OrganizationModelSettings` type is now `ModelAvailability`. (CU-z93r0bdqqq)
- **Breaking:** Pipedream app discovery, account listing, authorization, action categorization and disconnection methods. Use native connections or external MCP servers. Saved Pipedream tool selections are retired. (CU-z93r0bdtf5)

### Added

- Data assets take `parentPath`: with `connectionId`, the list holds the assets one level below that path instead of the connection's top-level assets.
- Context entity search in picker mode accepts `leafIds` with `connectionIds` and `maxDepth`: one unpaged request returns every entity at exactly that depth whose path ends in one of the ids, such as channels by channel id. (CU-z93r0be255)
- Request temporary scope access with `durationMinutes` (1 minute to 1 year), starting on approval. Responses include `expiresAt`; omitting the duration keeps access permanent.

- Workflow webhook configuration, one-time secret generation and rotation, revocation, and the `webhook` run source.
- Model identifiers for the complete GPT-6 family and newly priced Anthropic, Google, Qwen, MiniMax, Moonshot, Meta, and Thinking Machines models.
- Context item search and filter counts can narrow one selected connection to some context types (`dataAssets[].contextTypes`) and a source kind to some context types (`sourceKindContextTypes`); data assets can return each connection's count per context type (`include=contextTypeCounts`).
- Resolve published scope membership for nodes already loaded in a graph, without fetching the graph again.
- Context item search and filter counts can also match items people added or Modus learned next to selected data assets (`sourceKinds`) and leave out context types (`excludeContextTypes`); filter counts can return `sourceKindCounts`, and data assets take `excludeContextTypes`.
- A scope's variation includes `citeSources`: whether the scope follows each statement that relies on retrieved context with a citation of the item it came from.
- Resource access accepts `visibility: "custom"` to combine group and individual grants. Legacy `shared` and `private` policies retain their existing behavior; workflow individuals can receive Use or Manage.
- Scope access requests let members request Use or Manage, and owners immediately grant individual access on any scope while preserving access for other people and groups.
- Integration setup requirements, credential testing and connection creation, hosted authorization and additional authentication, including Pipedream apps and MCP servers.

- Context item actions for typed creation, partial editing and authorized subtree deletion without a scope.
- Scope context item tools: list, fetch, create user or custom content, edit and delete with caller permissions, including immediate access to newly created items.
- Request, accept, cancel or decline ownership transfers for custom assistants and their connected scopes together. Personal assistants remain non-transferable.

### Added

- `context.suggestions.list({ includeExtendedOptions: true })` returns `extendedResolutionOptions`: options that amend scoped or personal learnings or promote a shared fact to an organization learning. Without it, a suggestion with any such option is omitted, ordinary options included.
- Mark nodes in a published scope on graph reads with `scopeId` (`scope_id` in Python); `meta.scope.nodeIds` identifies members without removing surrounding nodes.
- Save per-tool approvals for the authenticated user and scope with `scopes.setWriteApproval`; workflows use their owner’s saved approvals. Chats without a named scope can send a conversation-only tool allowlist in `config.writeApproval`. Other tools still ask.
- `extendedResolutionOptions` can include a `fix_in_source` option: a fix to apply in the source system, with a link to the source when one is known. It cannot be approved.

- Filter connection views by workspace or personal connection type.
- Dashboard element updates accept `display` for colored markdown banners and KPI precision, currency, compact notation, colors and secondary values. Bar chart settings accept `barLabels` for values and stack totals.
- Run read-only openCypher with `context.graph.query` to filter graph paths or return aggregate rows, with query parameters and explicit truncation metadata.
- Organization settings include `directory_sync_map_step_dismissed`: whether an admin skipped the optional Directory Sync group-mapping step. It is `false` by default and while Directory Sync is not available to the organization.
- Dashboard definitions accept `queryTimeoutSeconds` for tile and dropdown queries: 1–30 seconds, defaulting to 15. Publish the draft to apply the setting to viewers.
- Resume reads that need a fresh caller credential with `reauthorize` and the interrupt ID from `authorization_required`, separately from write approvals.
- Dashboard definitions accept `allowPublishedComments` (off by default). Comment thread updates accept `message` with `id`, `expectedBody`, and replacement `body` to edit your own comment without overwriting a concurrent change.
- Fork your own or a shared conversation at a selected message with `modus.conversations.fork`.
- Read connection status, manage connection access, start connection discovery with `connections.startDiscovery(connectionId)` (the server picks the connection's platform; no request body), and inspect credential-free LLM and directory synchronization metadata.

### Changed

- Request scope access immediately after a previously approved grant is removed.

### Removed

- **MAJOR:** Git sync is removed: `ModusManagement.git` (`getStatus`, `listSyncState`, `getForkState`, `connectFork`, `disconnect`) and the `GitStatus`, `GitSyncState`, `GitForkState`, `GitConnectFork`, `GitDisconnect` and `ConnectGitFork` types are gone, and the API's `/git` endpoints return 404. Deploying a scope or workflow (`POST /scopes/{id}/deploy`, `POST /workflows/{id}/deploy`) no longer takes a request body: its only field, `expectedMainShaOverride`, is gone, and a body that is still sent is ignored.
- **MAJOR:** the connection setup response renames `supportsDataSelection` to `supportsScopedAccess` and `selectionRequired` to `preferencesRequired`; connection lists return `rootModel` (type `RootModelDto`, roots `RootObjectTypeDto`) instead of `selectionModel` (`SelectionModelDto`).
- **MAJOR:** `selection_id` is no longer a column of the `context_items` table that `context.items.query()` runs SQL over; a statement naming it returns 400. `connection_id` and `data_path` place an item.

### Added

- Dashboard definitions support `cacheTtlSeconds`: override connection caching for tiles and query dropdowns, default to 24 hours, or set `0` to disable caching.

## [0.14.0] — 2026-12-06

### Added

- Usage breakdowns group by `activity` (`llm_call`, `composition`, `tool_call`), `composition_mode` (`fast`, `deep`), `tool_family`, `tool_name` and `tool_source`, and filter by `activity`, `tool_family` and `tool_source`. `tool_source` is `mcp` for tool calls made through a Modus MCP server and `run` for tool calls inside a scope chat or workflow run. Compositions and tool calls appear only for organizations billed for them, which is enabled per organization; elsewhere all usage is `llm_call`. Usage a grouping does not apply to is `""`.
- Manage dashboard tabs through `updateLayout({ tabs: ... })`, choose a destination with `tabId` when creating elements, and read or update tile explanations through `description`. Element listings include tab names and assignments.
- Run resumes accept an optional interrupt ID to answer one approval or connection request while leaving other requests pending.
- `auditEvents.list` and `auditEvents.count` accept `outcome` to filter by `success` or `failure`.
- Share conversations with organization members, list recipients and revoke access.
- Conversation detail includes `canSend` so clients can disable sending in conversations shared with the caller.
- Browse connection workspace trees, discover and invoke integration actions, and generate text completions.
- Manage Context reporting, graphs, organization learnings, artifacts and comments, and dashboard alerts and queries through `ModusManagement.context`.
- Discuss Context suggestions and answer pending approvals through `workflows.runs.createSuggestion` and `workflows.runs.resumeSuggestion`.
- Read connection and Git synchronization status, manage connection access, and inspect credential-free LLM and directory synchronization metadata.
- Get user activity and the service accounts active in a usage window.
- Manage a workflow's inbound email address, including rotation, disabling delivery, re-enabling delivery and revoking the previous address.
- List, approve, dismiss and undo context suggestions through `management.context.suggestions`.
- `scopes.applySelectionOps` accepts `enableToolAction` with a built-in tool and action key to enable one action in a scope draft while preserving its other settings.
- `management.auditEvents.list()` reads your organization's audit log, filterable by time range, actor, action and resource (owners and admins; events are kept for 92 days).

### Changed

- Usage credits and `call_count` include context compositions and tool calls for organizations billed for them, which is enabled per organization. Compositions and tool calls carry no tokens.
- Usage breakdowns return `workflow` as the interface of workflow runs that no client started, `chat` for the home chat with Modus in the scope and attribution breakdowns, and `no_scope` in the attribution breakdown for a request of your own with no scope or workflow, such as a context request through the API. `workflow` and `chat` also work as `interface` and `skill_id` filters. A `skill_id` filter of `0` no longer matches the home chat; filter by `chat` instead.
- Connection access grants `use` and `manage` separately once separate grants are enabled for your organization: `connections.updateAccess()` with `{ use: true, manage: false }` then grants Use only (until then it is stored as both), `{ use: false, manage: true }` is stored as both, and the update returns 400 unless a group with members keeps `manage` and you keep it too. `connections.listViews()` items carry `canManage`; an item with `accessDenied: false`, no `error` and `canManage: false` returns `settings: {}`; denied and `error` items carry no `settings`.
- **MAJOR:** `scopes.applySelectionOps()` now calls `POST /scopes/{id}/apply-selection`. The server removed `POST /scopes/{id}/apply-selection-ops`, so every earlier SDK version gets a 404 on it until it upgrades. Release this SDK after the server.
- **MAJOR:** `customItems.createRelations()` now calls `POST /context/custom-items/relations/batch`; the server removed `POST /context/custom-items/relations`, so an earlier SDK version cannot create relations. Release this SDK after the server.
- **MAJOR:** `context.files.createUploadUrls()` and `uploadFromUrls()` now call `/upload-urls/batch` and `/upload-from-urls/batch`. The server removed `POST /context/files/upload-urls` and `POST /context/files/upload-from-urls`, so every earlier SDK version gets a 404 on bulk upload (including `uploadDir`) until it upgrades. Release this SDK after the server. Release this SDK after the server.
- Scope supervision writes and `scopes.update()` manager moves now return 422 when they add a missing, deleted, or inaccessible subordinate scope. Existing subordinate entries can still be kept or removed.
- File uploads (`context.files` upload-url, upload-urls, upload-from-url, upload-from-urls), `customItems.batchDelete` and `scopes.applySelectionOps` now call kebab-case paths (`/upload-url`, `/batch-delete`, `/apply-selection-ops`, ...). The camelCase paths are removed; no external caller used them in 30 days of production access logs.
- **MAJOR:** Custom context relation types `duplicates`, `contradicts`, and `refers_to` are reserved for system-managed learning links and cannot be written through `customItems.createRelations()`.
- **MAJOR:** Custom context relation type `overlaps` is reserved for system-managed learning links and cannot be written through `customItems.createRelations()`.

### Removed

- **MAJOR, BREAKING:** the conversation file listing no longer returns `signedUrl` and `expiresAt` on each file (`ConversationFile`); download a file with its path.
- **MAJOR, BREAKING:** `management.context.artifacts.getDownload()` and `getVersionDownload()`, `management.context.reporting.getImagePreview()` and `scopes.getUploadContentUrl()` send `POST` instead of `GET`, so the audit log records each download; the old `GET .../download`, `GET .../image-preview` and `GET .../files/{uploadId}/content` endpoints are gone. `getUploadContentUrl(threadId, uploadId, request)` takes the file name in a request body (`{ fileName }`) instead of an `options.fileName` query parameter.
- **MAJOR, BREAKING:** `management.context.artifacts.setVersionPin()` takes the artifact's `kind` and `id` as arguments (`setVersionPin(kind, id, { versionId, name })`); the old `PUT /context/artifacts/version-pin` endpoint is gone.
- **MAJOR, BREAKING:** `management.context.artifacts.move()` and `delete()` take the artifact's `kind` and `id` as arguments (`move(kind, id, { folderId })`, `delete(kind, id)`); the old `POST /context/artifacts/place` and `/delete` endpoints are gone.
- **MAJOR, BREAKING:** `management.context.reporting.refreshCoverage(connectionId, { integrationType })` takes the connection as an argument; the `connectionId` query parameter and its endpoint are gone.
- **MAJOR, BREAKING:** `management.context.reporting.clearItemError()` is removed, and `clearItemErrors()` clears a context type across the organization only (`connectionId` and `dataPath` are gone). Call `clearConnectionErrors(connectionId, { contextType, dataPath? })` to clear a connection or one row.
- **MAJOR, BREAKING:** `management.git.connectFork(connectionId, request)` takes the connection as an argument; the old endpoint with `connectionId` in its body is gone. `management.context.customItems.batchDelete()` keeps its signature but calls `POST /context/custom-items/sources/{sourceId}/delete`, so it needs a server that has the new route.
- **MAJOR, BREAKING:** `workflows.interfaces(id).deleteAll()` is removed; the endpoint behind it, `DELETE /workflows/{id}/interfaces`, is gone. Call `delete(interfaceId)` for each interface.
- **MAJOR:** `selectionId` is removed from context items and from the row `context.items.lookup()` returns; the API no longer sends it. `dataPath` places the item (for custom context, `dataPath[1]` is the source id).

### Fixed

- Usage filtered on `skill_id`, `agent_id` or `interface` no longer includes Work by Modus usage, so it equals that group in the matching `group_by` breakdown. This mattered for an empty value (usage with no scope, no workflow or no interface), which used to count all Work by Modus usage.

## [0.13.0] — 2026-11-29

### Removed

- **MAJOR:** `connections.listSelections()` and `connections.iterSelections()` and the `ConnectionSelection` type are removed; the endpoint behind them is gone. A scope's `connectionSet` entry names parts through `preferences`.
- **MAJOR:** Custom context item relations no longer accept `content`. Use `edgeProperties` (`edge_properties` in Python) for a flat map of primitives or primitive arrays; omitting it replaces the map with `{}`.

### Added

- **`gemini-4-neon` model.** Google's Gemini 4 Neon is an accepted chat model id.
- **`qualityScore` on a context item.** Context item reads include `qualityScore`, from 0 to 1: `0` means answers do not use the item unless a user approved it (`userFeedback` is `positive`), `null` means it has no score and is used. Read-only; omitted by readers that do not return it.
- **`entities` on a usage report.** `usage.list()` reports, which break usage down by scope, include `entities` (`UsageEntity`): one entry per scope id in `buckets`, with `status` (`accessible`, `restricted` or `deleted`) and the owner's `owner_user_id` and `owner_email` when it has one. A restricted or deleted entry exposes only its id and owner. Absent on responses from older servers.
- **Personal tools in a toolset.** `PlatformToolsetEntry.personal` (`{ actions, rules? }`, beside `byConnection`) grants actions on the personal connection of whoever runs the skill. A runner who has not connected the platform is asked to connect it in chat, or gets a tool error elsewhere; nobody else's connection is used. Only platforms people connect personally (Gmail, Google Calendar, Google Drive and others) take it.
- **`personal` MCP exposure family.** `McpExposureFamily` includes `personal`: the MCP exposure catalog lists a platform's personal grant as one row (`toolset_personal:<platform>`, with `toolset_action:<platform>:personal:<action>` per tool) that runs on the own personal connection of whoever calls it.
- **`email` run source.** `RunSource` and `SupplementalContextSource` include `email`, for runs started by an email sent to a workflow's address; the conversation list's `source` filter accepts it. Only the email trigger records it: an API-token run asking for it still records its server-owned source (`api`, or `modus_api` for Modus runs), and `supplementalContext.source: 'email'` is refused with 400.
- **`attachments` and `origin` on a workflow run.** `workflows.runs.get()` (the run detail) includes `attachments`, the files the run was started with by name, with MIME type and size when known (a file the trigger left out carries `skipped.reason`, `too_large` or `too_many`), and `origin`, where the run came from (`source`, such as `api` or `schedule`; `unknown` for a run that did not record it). An email-started run will also carry `from`, `fromName` and `subject` when the email has them. Both fields can be absent on responses from older servers. File contents are not returned.
- **`includeOrgLearnings` on `scopes.create`.** The org-wide learnings path is added to a new scope's selections unless `includeOrgLearnings: false`, or `contextSelections` already mention learnings or are context filters without a rule-based query; the scope reads the entries the caller can see. They are a learnings path in the scope's context selections (`auto_generated:org`), so they can be removed or added later like the scope's own learnings; `includeOrgLearnings: false` only skips adding the path, and selections that already name it still read them.
- **Move into a folder path.** `mgmt.context.items.move(uid, { destinationFolderPath })` moves a file or folder to a root-relative path such as `reports/2026`; missing folders on the path are created with the move, and existing ones are reused. `{ destinationFolderUid }` is unchanged.
- Context item access updates now support organization learnings, with the same user and group sharing controls as notes.

### Changed

- **MAJOR:** Custom context relation types `mentions` and `defines` are reserved for system-managed entity links and cannot be written through `customItems.createRelations()`.
- **Custom context item writes work for every organization.** `customItems` writes no longer reject with `PermissionDeniedError` ("Custom context item writes are not enabled"); a token with `context:write` is all they need.
- **`workflows.chat()` runs a workflow without a message or a model.** `message` defaults to `''` and `options` is optional, so `await client.workflows.chat(workflowId)` triggers a run with no input, like Run Now in the app. `workflows.runs.create()` accepts a body without `message` or `sessionId` too.
- A scope save that adds a personal connection's UUID to `<platform>.byConnection`, or adds actions to one stored there, is refused with 422 (`UnprocessableError`, rule `toolset.personal_connection`); grant it with `personal` instead. Sending a stored entry back unchanged, or with fewer actions, still saves.
- **Changed:** a workflow created without `accessConfig` (`workflows.create()`) is now private, with no group grants and no invitees; its creator can share it later. Pass an `accessConfig` with `visibility: 'shared'` for the previous behaviour. A service account token that omits it still creates the workflow shared with the whole organization. Existing workflows are unchanged.
- **Changed:** an unfiltered scope conversation list (or one filtered by user or timeframe) now includes conversations you did not take part in, but such a conversation carries only who took part and when: an empty first message, a null title and source, a message count of 0 and no tools. Each item has a new optional `ownedByCaller` that says whether you took part. Getting such a conversation, its files, or renaming it now fails with 404, whatever your role. A `toolName` or `source` filter matches only conversations you took part in, and combining either with another member's user id fails with 400.
- Custom context relation documentation lists reserved system names (`contains`, `reads`, `joins_with`, `has_context`, `has_feedback`, `filters_by`, `context_relation`) and explains that dotted names are reserved.

### Deprecated

- **`model` on `workflows.chat()`** (`WorkflowChatOptions.model`). A workflow's steps run with the models set in the workflow, so the option was never used; it is no longer sent. The `config`, `fileThreadId`, `debug`, `experimentalFeatures` and `streamProtocolVersion` fields of a workflow run body are deprecated for the same reason: the server accepts and ignores them.

### Removed

- **Breaking (pre-1.0): a scope read returns one `connectionSet` entry per connection.** `variation.connectionSet` is `{ connection_id: string; preferences?: Record<string, unknown> }[]`: `path` (one row per included path) and `context_enabled` are removed, so a connection appears once, with its `preferences`. `preferences` is absent only on the entry of a deleted connection, whose `connection_id` is a placeholder and which grants nothing. An entry with `preferences` can be sent back unchanged in `scopes.update()`; drop one without `preferences` first, or the write fails with 400 `legacy_entry`. Migration: read what a connection selects from its `preferences` instead of `path`.
- **Breaking (pre-1.0): `context_enabled` and `contextEnabled` are removed from scope writes.** A `connectionSet` entry in `scopes.create()` and `scopes.update()` is `{ connection_id, preferences }`, and a `setConnectionPreferences` op in `applySelectionOps()` is `{ op, connectionId, preferences }`. A scope reads context from every connection it lists. Sending `false` fails with 400 (`info.reason` `legacy_entry` on a `connectionSet` entry); `true` is ignored.

## [0.12.0] — 2026-11-21

### Removed

- **MAJOR:** Custom context item relations no longer accept `content`. Use `edgeProperties` (`edge_properties` in Python) for a flat map of primitives or primitive arrays; omitting it replaces the map with `{}`.

### Added

- **Personal tools in a toolset.** `PlatformToolsetEntry.personal` (`{ actions, rules? }`, beside `byConnection`) grants actions on the personal connection of whoever runs the skill. A runner who has not connected the platform is asked to connect it in chat, or gets a tool error elsewhere; nobody else's connection is used. Only platforms people connect personally (Gmail, Google Calendar, Google Drive and others) take it.
- **`personal` MCP exposure family.** `McpExposureFamily` includes `personal`: the MCP exposure catalog lists a platform's personal grant as one row (`toolset_personal:<platform>`, with `toolset_action:<platform>:personal:<action>` per tool) that runs on the own personal connection of whoever calls it.
- **`email` run source.** `RunSource` and `SupplementalContextSource` include `email`, for runs started by an email sent to a workflow's address; the conversation list's `source` filter accepts it. Only the email trigger records it: an API-token run asking for it still records its server-owned source (`api`, or `modus_api` for Modus runs), and `supplementalContext.source: 'email'` is refused with 400.
- **`attachments` and `origin` on a workflow run.** `workflows.runs.get()` (the run detail) includes `attachments`, the files the run was started with by name, with MIME type and size when known (a file the trigger left out carries `skipped.reason`, `too_large` or `too_many`), and `origin`, where the run came from (`source`, such as `api` or `schedule`; `unknown` for a run that did not record it). An email-started run will also carry `from`, `fromName` and `subject` when the email has them. Both fields can be absent on responses from older servers. File contents are not returned.
- **`includeOrgLearnings` on `scopes.create`.** The org-wide learnings path is added to a new scope's selections unless `includeOrgLearnings: false`, or `contextSelections` already mention learnings or are context filters without a rule-based query; the scope reads the entries the caller can see. They are a learnings path in the scope's context selections (`auto_generated:org`), so they can be removed or added later like the scope's own learnings; `includeOrgLearnings: false` only skips adding the path, and selections that already name it still read them.
- **Move into a folder path.** `mgmt.context.items.move(uid, { destinationFolderPath })` moves a file or folder to a root-relative path such as `reports/2026`; missing folders on the path are created with the move, and existing ones are reused. `{ destinationFolderUid }` is unchanged.
- Context item access updates now support organization learnings, with the same user and group sharing controls as notes.

### Changed

- **`workflows.chat()` runs a workflow without a message or a model.** `message` defaults to `''` and `options` is optional, so `await client.workflows.chat(workflowId)` triggers a run with no input, like Run Now in the app. `workflows.runs.create()` accepts a body without `message` or `sessionId` too.
- A scope save that adds a personal connection's UUID to `<platform>.byConnection`, or adds actions to one stored there, is refused with 422 (`UnprocessableError`, rule `toolset.personal_connection`); grant it with `personal` instead. Sending a stored entry back unchanged, or with fewer actions, still saves.
- **Changed:** a workflow created without `accessConfig` (`workflows.create()`) is now private, with no group grants and no invitees; its creator can share it later. Pass an `accessConfig` with `visibility: 'shared'` for the previous behaviour. A service account token that omits it still creates the workflow shared with the whole organization. Existing workflows are unchanged.
- **Changed:** an unfiltered scope conversation list (or one filtered by user or timeframe) now includes conversations you did not take part in, but such a conversation carries only who took part and when: an empty first message, a null title and source, a message count of 0 and no tools. Each item has a new optional `ownedByCaller` that says whether you took part. Getting such a conversation, its files, or renaming it now fails with 404, whatever your role. A `toolName` or `source` filter matches only conversations you took part in, and combining either with another member's user id fails with 400.
- Custom context relation documentation lists reserved system names (`contains`, `reads`, `joins_with`, `has_context`, `has_feedback`, `filters_by`, `context_relation`) and explains that dotted names are reserved.

### Deprecated

- **`model` on `workflows.chat()`** (`WorkflowChatOptions.model`). A workflow's steps run with the models set in the workflow, so the option was never used; it is no longer sent. The `config`, `fileThreadId`, `debug`, `experimentalFeatures` and `streamProtocolVersion` fields of a workflow run body are deprecated for the same reason: the server accepts and ignores them.

### Removed

- **Breaking (pre-1.0): a scope read returns one `connectionSet` entry per connection.** `variation.connectionSet` is `{ connection_id: string; preferences?: Record<string, unknown> }[]`: `path` (one row per included path) and `context_enabled` are removed, so a connection appears once, with its `preferences`. `preferences` is absent only on the entry of a deleted connection, whose `connection_id` is a placeholder and which grants nothing. An entry with `preferences` can be sent back unchanged in `scopes.update()`; drop one without `preferences` first, or the write fails with 400 `legacy_entry`. Migration: read what a connection selects from its `preferences` instead of `path`.
- **Breaking (pre-1.0): `context_enabled` and `contextEnabled` are removed from scope writes.** A `connectionSet` entry in `scopes.create()` and `scopes.update()` is `{ connection_id, preferences }`, and a `setConnectionPreferences` op in `applySelectionOps()` is `{ op, connectionId, preferences }`. A scope reads context from every connection it lists. Sending `false` fails with 400 (`info.reason` `legacy_entry` on a `connectionSet` entry); `true` is ignored.

## [0.11.0] — 2026-11-14

### Added

- **`model` on a conversation.** Conversation reads include `model` (`string | null`), the identifier of the model the conversation's most recent turn ran on. `null` when no turn recorded a model; absent when it could not be read.
- **`context.items.query({ sql, maxRows? })`.** Runs one read-only SQL statement over the `context_items` table and returns `{ rows, rowCount, truncated }`. The query sees only the items you can read. At most 1,000 rows come back (`maxRows` lowers it); `truncated` says when there were more. A query that is not read-only or not valid fails with 400, and one that runs past 20 s with 422. Off by default per organization; ask Modus to enable it. `ContextItemsQuery` and `ContextItemsQueryResult` import from `@getmodus/sdk`.

### Removed

- **Breaking (pre-1.0): scope writes send a connection's selection only as `preferences`.** Each `connectionSet` entry `scopes.create()` and `scopes.update()` send is `{ connection_id, preferences, context_enabled? }`: `path` is removed from the request and `preferences` is required. An entry with `path` or without `preferences` is rejected with 400 and `info.reason` `legacy_entry`. `applySelectionOps()` no longer takes `selectRoot`, `deselectRoot` or `setRootDeepRules`, nor their `path`, `includes` and `excludes` fields: set a connection with `setConnectionPreferences` and remove it with the new `removeConnection`. Reads still return one row per included path, with `path`, so turn a read into one entry per connection before you write it back.

## [0.10.0] — 2026-11-08

### Added

- **`generatedDescription` on a scope.** Scope reads include `generatedDescription` (`string | null`), the summary written for the scope so a caller can choose it. Null when none has been written.
- **Breaking (pre-1.0): `SupervisionView`.** `mgmt.scopes.supervision(id).get({ view })` takes `SupervisionView` (`'active' | 'draft'`). `published` is not a supervision view. `VariationView` now also allows `'published'`, so a value typed as `VariationView` no longer type-checks there. Migration: type it as `SupervisionView`. Runtime values are unchanged.
- **`view: 'published'` on scope and workflow list and get.** Returns the published version you can use. A scope or workflow that is only a draft, deleted, or that you can manage but not use is left out. For workflows it is also type workflow only; a task is left out. `active` and `draft` are unchanged.
- **`scopes.applySelectionOps()`.** Apply selection changes to a scope. Pass `{ validateOnly: true }` to run the same checks and return the scope that would be saved, without writing. A preview result carries `validateOnly: true`; a committed one does not, and every other field keeps its stored value, so a preview still needs a second call to save. Send `setConnectionPreferences`. `selectRoot`, `deselectRoot`, and `setRootDeepRules` are deprecated.
- **`claude-haiku-5.5` model.** Anthropic's Claude Haiku 5.5 is an accepted chat model id.
- **`gemini-3.8-flash` model.** Google's generally available Gemini 3.8 Flash is an accepted chat
  model id.
- **`mgmt.scopes.mcpExposureCatalog(scopeId, request)`.** Lists the tools a scope can expose to MCP clients. A field you send replaces the current draft for this call; a field you omit stays as stored. Nothing is saved. Rows you cannot access are left out, and stored selections on them are counted. `McpExposureCatalogRequest` and `McpExposureCatalog` import from `@getmodus/sdk/management`.
- **Every type a public method takes or returns is exported.** The resource classes (`WorkflowRunsResource`, `ManagementScopesResource`, …), `ModusConfig`, the custom context item inputs and results (`CreateCustomContextItemInput`, `CreatedCustomContextItem`, …), and the evaluation, usage, interface, supervision and user types import from `@getmodus/sdk` or `@getmodus/sdk/management`, so a variable that holds a result can be annotated.
- **`access` on custom context item creates.** `context.customItems.create()` and `batchCreate()` inputs take `access` (`scope`, `groupIds`, `userIds`), which the endpoint already accepted. Omitted, everyone in the organization can see the item; to change it, delete and re-create the item.
- **A trace id for every call.** Each request sends a W3C `traceparent` (a new trace per call, kept across its retries, each re-send also carrying `X-Modus-Retry-Attempt`), and every `ModusError` from an HTTP call carries it as `traceId`. Quote `traceId` with `requestId` to support: it also names a call that never reached Modus. A `traceparent` you set in `defaultHeaders` is sent as is.
- **`access` on file finalize and URL uploads.** `FinalizeUploadDto`, each `BulkFinalizeItemDto`, `UploadFromUrlDto` and each `BulkUploadFromUrlItemDto` take an optional `access` (visibility, group permissions, shared-with) that applies only when the file is first created; omitted, the file is shared with everyone with you as owner. A service-account token cannot set it.
- **Access on notes, saved queries, links and uploaded files.** `mgmt.context.items.updateAccess(uid, { visibility, groupPermissions, sharedWith })` replaces who can view and manage one of these items; an item with no owner becomes yours. `ContextItem` reads of these types carry `access` and `canManage`.
- **Resume a dropped run stream.** Every run event, `approval_required` included, carries `id`, its SSE event id (`RunEventBase`), when the server sends one, so `runs.stream(runId, { lastEventId: event.id })` resumes after that event instead of replaying the run from the start.
- **`ErrorEvent.requestId`.** A run that fails after it started ends with an `error` event that carries the id to quote to support; a chat stream throws `ModusError` with it as `requestId`.
- **`client.workflows.chat()`.** Send a published workflow a message and stream its node output; `await` it for the workflow's final output.
- **`AssistantContentResetEvent.subAgent`** marks a correction to a sub-agent's output; a reset without it corrects the assistant's own reply.
- **Approvals on chat.** A run that stops for a write approval returns `result.approval`; `chat.resume({ decision: 'approve' | 'deny' })` continues the same conversation.
- **Connection selection preferences on scopes.** A `connectionSet` entry on create and update takes
  `preferences` (`mode` `all` or `manual`, `include` / `exclude` rules of id steps); reads return
  `preferences` on the connection's first row.
- **`deepseek-v4.1-flash-1017` model.** The October 17, 2026 snapshot of DeepSeek V4.1 Flash is an
  accepted chat model id.
- **`BadRequestError`** for HTTP 400 (a schema or parse failure), a `ModusError` subclass, so
  existing `catch (e instanceof ModusError)` code is unaffected.
- **`ModusError.info`** carries the error envelope's structured detail, for example
  `info.missing` (the token scopes a 403 lacks) or `info.violations` on a 422.
- **`ModusError.retryable`** says whether the SDK's retry rule allowed re-sending the failed call.
- **`Retry-After` as an HTTP date, and `retry-after-ms`,** fill `RateLimitError.retryAfter`.
- **An organization owner can give an ownerless scope an owner.** A scope created with a service-account token has no owner. `scopes.requestOwnershipTransfer(id, { newOwnerUserId })` by an organization owner now assigns one: naming yourself takes effect at once, naming another member waits for them to accept. `scopes.cancelOwnershipTransfer(id)` lets the organization owner withdraw that request.

### Changed

- **Breaking (pre-1.0): MCP tool exposure keys name a connection (CU-z93r0b9hub).** In `mcpToolExposure.allowedIntegrationKeys`, `toolset:<connectionId>` exposes every tool granted on that connection, now and later, and never another connection's; `toolset_action:<platform>:<connectionId>:<action>` exposes one tool, a SQL connection's query tool included (`toolset_action:postgresql:<connectionId>:query`). `toolset:<platform>`, `data_connection:<connectionId>` and `data_connection_tool:` keys are retired: a stored `toolset:<platform>` key became the `toolset:<connectionId>` key of each connection the scope grants on that platform, a stored `data_connection:` key on a SQL connection became that connection's `toolset:<connectionId>`, and a retired key naming no such connection was removed, and a write adding one returns 422. `mcpExposureCatalog` lists one row per connection, and `McpExposureFamily` no longer has `data_connection`.
- **`workflows.runs.events()` returns `RunEventsPollResponse`** instead of `unknown`: `events` (each with its stream `id` and `type`), `cursor`, `status` and `done`. The response is unchanged.
- **A numeric id that is not a whole number throws `ValidationError` before any request.** `1.5`, `NaN` or `Infinity` as a scope, workflow or other numeric id was sent, and the server answered 400.
- **Breaking (pre-1.0): the `access` body on note, saved-query and link creates is dashboard-shaped.** The generated `CreateNoteDto`, `CreateSavedQueryDto` and `CreateLinkDto` types now take `access` as `UpdateContextItemAccessDto` (`visibility`, `groupPermissions`, `sharedWith`, the body `mgmt.context.items.updateAccess` takes) instead of `AccessPolicyDto` (`scope`, `groupIds`, `userIds`); the old shape is rejected with 400. Omitting `access` shares the item with everyone in the organization, with you as owner. `createNote`, `createSavedQuery` and `createLink` send no `access` and are unchanged.
- **Context compose no longer fails at 30 seconds.** `scopes.getContext()` and `modus.getContext()` now call `POST /agent/v1/scopes/{id}/context` and `POST /agent/v1/modus/context` on the agent host, the host `chat()` uses. The old routes sat behind a 30-second gateway limit, so a slower compose came back as a bare 503 and was retried up to twice more while the first one was still running. Same arguments and result; a compose may now run for up to 90 seconds, and one still running then fails with `UPSTREAM_TIMEOUT` (504). Keep `timeoutMs` above 90 seconds (the default is 300). The agent host is derived the same way as for chat: `agentHost` (or `MODUS_AGENT_HOST`), else from `baseUrl`; with a custom `baseUrl` and neither set, compose throws `ModusError` before sending anything, as chat does. If your network allows only the API host, allow the agent host too.
- **A resume with nothing to answer raises `ConflictError`.** `runs.resume` on a conversation with no write approval or connection request pending now fails with HTTP 409 (`code` `CONFLICT`) before any event, and the conversation stays usable. It used to yield one error event and leave every later turn on that conversation failing.
- **A refused run raises before any event.** When the agent host refuses a run (an empty turn, a scope you cannot see, a conflicting `Idempotency-Key`, a full conversation queue), `runs.create*`, `runs.resume` and `workflowActions` streams now raise the typed error for the HTTP status (`NotFoundError`, `PermissionDeniedError`, `ConflictError`, `RateLimitError`, or `ModusError` with `statusCode` 400) with the server's `code` and message, instead of yielding one `error` event. No SDK code changed: the host now answers with the real status. An `error` event still ends a run that fails after it started.
- **Evaluation types are now accurate (were `Record<string, never>`).** `EvaluationRun` `finishedAt` and `avgScore`, and the result fields `actualOutput`, `passed`, `score`, `reasoning` and `wasPassingBefore`, are `string | null`, `number | null` or `boolean | null`, so they no longer need a cast. An evaluation recipient's `name` is `string | null`, and `slackUserIdByRecipient` is a string-keyed map. `startedAt` and `finishedAt` are ISO 8601 strings (the server sent a JavaScript date string before).
- **Run request types document the API-token rules.** `message` notes the 32,000-character limit the server holds API tokens to, and `config.model` lists the models an API token may send.
- **Breaking (pre-1.0): scope `connectionSet` rows have one shape.** `scopes.create` and `scopes.update` accept each entry only as `{ connection_id, path?, preferences?, context_enabled? }`, where `path` is an array of strings, required unless `preferences` is sent and ignored when it is, `preferences` an object and `context_enabled` a boolean. An empty path selects the whole connection. Any other field, a non-string path segment or an empty or null `connection_id` is rejected with 400; a null `connectionSet` clears the list. `variation.connectionSet` is now `{ connection_id: string; path: string[]; preferences?: Record<string, unknown>; context_enabled?: boolean }` instead of `Record<string, unknown>[]`.
- **Breaking (pre-1.0): workflow `guardrails` removed.** `workflows.create` and `workflows.update` no longer take `guardrails`. The workflow access configuration has no guardrails, so every call that set it failed with 400 and changed nothing. Scope `guardrails` are unchanged.
- **Breaking (pre-1.0): `scopes.memories(id).update()` returns `Promise<void>`.** The server answers 204 with no body; the method returned `null` typed as `Memory`.
- **Breaking (pre-1.0): `managerId` is `number | null`.** `scopes.update({ managerId })` takes the numeric id of the manager scope, or `null` to detach. It was typed `string`, which the server rejects with 400.
- **Breaking (pre-1.0): evaluation runs `pageSize` is checked.** `scopes.evaluations(id).listRuns()` rejects a `pageSize` outside 1..100 with 400, like every other list (it was clamped above 100).
- **Breaking (pre-1.0): a POST that fails after being sent now throws instead of being
  re-sent.** Retries depend on the method: GET, PUT, PATCH and DELETE retry 408, 429, 500, 502,
  503, 504, dropped connections and timeouts. A POST retries only on 429 or a connection that
  never opened, except the POSTs that only read or set a state (context compose, item lookup, memory search, active-run lookup, run cancel, run interrupt, workflow-action cancel, workflow toggle, ingested-data upload), which retry like
  a GET. Before, a `scopes.create` that hit a gateway 502 or a timeout was sent again and could
  create a second scope; now it throws and you decide whether to re-create.
- **A `Retry-After` over 60 s throws `RateLimitError` at once** (with `retryAfter` set)
  instead of sleeping that long. Up to 60 s is still waited out.
- **Reading a workflow needs use or manage permission, not manage alone.** `workflows.get(id)` returns a workflow you can run or change; `canUse` and `canManage` say which. A workflow you cannot access is a 404 `NotFoundError` instead of a 403. `workflows.interfaces(id).list()` still needs manage permission (403), and is a 404 when you cannot access the workflow.
- **Deploying a scheduled workflow with no owner is a 409.** `workflows.deploy(id)` no longer reports an ownerless scheduled workflow as enabled when no schedule could be created.
- **A non-UUID interface id is a 400.** `workflows.interfaces(id).update()` and `.delete()` with an id that is not a UUID return 400 instead of a retried 500.
- **Dashboard and element titles must contain a non-whitespace character.** A blank title on `context.dashboards.create`, `.updateDraft`, and `.elements(id).create` / `.update` returns 400.
- **Delete docs match the server.** Deleting a workflow or scope that is already deleted returns 404; deleting a memory that no longer exists returns 404 (it returned 422). Neither is a no-op.
- **Custom context item writes are documented as opt-in.** `customItems` writes
  reject with `PermissionDeniedError` ("Custom context item writes are not
  enabled") until Modus enables them for the organization.
- **Breaking (pre-1.0): `runs.interrupt` and `runs.editQueued` take the turn to send.** `runs.interrupt(runId, nextRun, { lastSeenEventId? })` and `runs.editQueued(runId, nextRun)` send `nextRun` (`message` and `sessionId`, the run's conversation id) and return the admitted run as `RunAdmission` (`{ runId, status }`). For `interrupt`, that is the new run that carries the follow-up turn; stream it with `runs.stream(runId)`. The old signatures sent an empty body, which the server always rejected, so no working call changes behaviour. `interrupt` sets `nextRun.runId` when you omit it, so a retried request returns the same run instead of starting a second turn. On a run that has already finished, `interrupt` starts a follow-up turn.
- **`runs.resume` sends no message.** The documented example now sends only `decision` and `sessionId`; a non-empty `message` is rejected by the server. A blank `sessionId` is refused before any request instead of being replaced by a new random conversation.
- **Breaking (pre-1.0): `chat()` streams from the agent host.** `client.scopes.chat()`, `client.modus.chat()` and `client.workflows.chat()` return a `ChatSession`. Iterate `textStream()` / `eventStream()` for the reply as it arrives, or `await` it (or `.then` / `.catch` / `.finally`) for `{ content, threadId, runId }` as before; an invalid model or id still rejects rather than throwing. The request is sent when you first iterate or await the session. Runs are no longer cut off after 30 seconds, and `content` is the server's final answer: interim narration and sub-agent output are left out. A session sends one request; iterating it again replays what arrived. A session that reaches `done` releases its connection; call `close()` if you stop reading before then. Iterating `textStream()` after the run applies the server's mid-run corrections (`assistant_content_reset`), so the text matches what `content` was built from.
- **Workflow streams show their output.** Node tokens are unwrapped, `workflow_done` carries the workflow's final output, and a workflow that fails or is cancelled throws instead of ending the stream silently.
- **Streams time out on silence, not length.** `timeoutMs` now bounds the gap between chunks of a stream, so a run that keeps streaming is never cut off.
- **Breaking (pre-1.0): a custom `baseUrl` needs `agentHost` to chat.** When the agent host cannot be derived from `baseUrl` (anything other than `api.<env>.getmodus.com`), chat and runs throw instead of sending your key to the production agent host. Pass `agentHost` or set `MODUS_AGENT_HOST`; a blank value counts as unset.

### Removed

- **Breaking (pre-1.0): `chatStream()`, `ChatStream` and `ChatRequest`.** Use `chat()`, which streams. `getFinalResult()` is replaced by `await`ing the session.
- **Breaking (pre-1.0): `version: 'draft'` on scope chat.** API tokens run published scopes only.

### Deprecated

- **`api-skill-<scopeId>-…` thread ids.** Continuing a conversation with the id an earlier `scopes.chat()` returned still works: the server reads it as the `agent_<scopeId>_…` thread it named. Store the `agent_<scopeId>_…` id the response now returns; the old form is accepted only by the chat continuation call and goes away with it.

### Fixed

- **`EvaluationConfig.cadence.frequency` can be `null`.** The API returns `null` for a schedule without a frequency, but the type did not allow it.
- **`@getmodus/sdk/management` resolves under `moduleResolution: "node"`.** A `typesVersions` entry points the subpath at its types, so a tsconfig on the older `node` (node10) resolution no longer fails with TS2307. `node16`, `nodenext` and `bundler` are unchanged.
- **README.** It shows how to reach staging or a self-hosted API (`baseUrl` / `MODUS_BASE_URL`, `agentHost` / `MODUS_AGENT_HOST`); the error-handling example handles a client-side `ValidationError`, which has no `statusCode`, `code` or `requestId`; tokens are shown as `modus_pat_…`; and the example scripts are said to live in the GitHub repository, not the npm package. `agentHost` is documented as a public option.
- **`workflows.runs.create()`, `createScope()` and `createModus()` accept a body without `sessionId`.** The types required it, so the documented examples did not compile; the SDK already starts a new conversation when it is omitted. `resume`, `interrupt` and `editQueued` still require it.
- **Errors from `@getmodus/sdk/management` are `instanceof` the root error classes under CommonJS.** Each CommonJS entrypoint bundled its own copy of `ModusError` and the other classes, so `err instanceof ModusError` was `false` for a `ModusManagement` error under `require`. ESM was not affected.
- **The `context.items.lookup()` and `scopes.conversations(id).get()` examples compile.**
- **Server: `conversations.list({ kind })` filters.** `kind: 'modus'` returns only Modus threads and `kind: 'scopes'` only scope threads; before, both returned every conversation.
- **Server: resuming a finished run ends at once.** `runs.stream(runId, { lastEventId })` with the id of the run's final `done`/`error`/`cancelled` event now ends with no events, instead of waiting forever.
- **Server: errors use Scope and Workflow.** A missing scope is `Scope not found` with `info.scopeId` (was `Skill not found`, `info.skillId`); a missing workflow is `Workflow not found` with `info.workflowId` (was `Agent not found`, `info.agentId`). Code that read `info.skillId` or `info.agentId` must read the new key.
- **Every rejected argument now throws `ValidationError`.** An invalid page size, chat model, `kind`, blank
  `runId` or `sessionId`, empty `updateMask`, a `beforeMessageIndex` without `messageLimit`, too many
  `sessionIds`, a bad `waitUntil`, `concurrency` or upload path (including one that does not exist or runs through a regular file), and `getNextPage()` on the last page threw a
  plain `Error` before any request; they now throw `ValidationError`, a `ModusError` subclass, as the Python
  SDK does. Code that catches `Error` still catches it. The CLI now exits 3 on these, not 1.
- **A path id of `'..'` could target the parent resource, e.g. delete the scope.** `scopes.memories(7).delete('..')` sent `DELETE /scopes/7`. Every path id that is blank, `'.'` or `'..'` now raises `ValidationError` before any request; a blank id no longer returns the list page as one item.
- **Paging no longer skips items.** `scopes.list()`, `workflows.list()`, `connections.list()` and their auto-paging iterators return every item: a page boundary no longer drops items created in the same millisecond, and `connections.list()` no longer drops a connection or ends early when other members' connections are hidden from you.
- **Numeric ids above 2147483647 return 404.** Such a scope or workflow id now throws `NotFoundError` instead of a 500 that was retried three times.
- **Evaluation runs page in a stable order.** Runs that started at the same time are no longer repeated or skipped across pages.
- **A run started while you page evaluation runs is not repeated.** The `listRuns` page token is now an opaque position in the list, not a row offset, so a run that starts between two pages no longer shows up again on the next page (and a deleted one no longer makes the next page skip a run). A numeric page token from before this release is rejected with 400 (`BadRequestError`); restart from the first page.
- **`updateConfig` returns what it stored.** The first `scopes.evaluations(id).updateConfig({ judgeModel })` on a scope returned `judgeModel: null` (and the defaults for every other field), although the value was saved; a later partial update could also turn `enabled` back off. The server now reads the configuration it just wrote.
- **`scopes.chat()` returns the conversation's thread id.** `threadId` is now `agent_<scopeId>_…`, the id `scopes.conversations(id).list()` shows, so `get(threadId)` accepts it. It was `api-skill-<scopeId>-…`, which those calls answered with 404.
- **`context.createLink()` on a page that cannot be read throws `UnprocessableError` (422), not a 500.** An unreachable or empty page names the URL in the message.
- **`updateMask` clears the fields it names.** A field named in `updateMask` and left unset is sent as `null`, so the server clears it, on `scopes.update`, `workflows.update`, `context.items.update`, and both `interfaces(id).update`. Before, it was dropped from the body and nothing was cleared.
- **`suggestions.list({ scopeIds: [] })` throws `ValidationError`** before any request. It sent `scopeIds=`, which the server rejects with 400.
- **Clearing a masked field no longer fails with 500.** `scopes.update` with `updateMask` naming `description` or `expectedOutput` (or `workflows.update` naming `description`) and the field left unset raised `InternalServerError` three times. A cleared field now takes its empty value: text `''`; a list `[]`; a map `{}`; a context item's `userFeedback` `neutral`; and a memory's `metadata` `{}`. A field with no empty value throws `BadRequestError` saying it cannot be cleared. These are `name`, `accessConfig`, a workflow's `type` and `workflowStructure`, a context item's `content` and `contextType`, a memory's `memory`, and an interface's `name` and `config`.
- **Updating or deleting a memory that does not exist throws `NotFoundError`.** `scopes.memories(id).update()` and `.delete()` resolved as if they had succeeded when memory is off for the organization.
- **Docs: ids are numeric.** The getting-started example took a slug (`scopes.get('revenue-analysis')`), which the server rejects with 400; it now takes an id from `list()`. Docs no longer say "id or slug". `type: 'task'` is documented as a deprecated alias on create; `workflows.update` accepts only `workflow`.
- **`requestId` is set on every API error.** It was always `undefined`, because the API sends
  it in the error body, not in an `x-request-id` header. The header is still used when the body
  has none.
- **A 2xx response that is not JSON** throws a `ModusError` naming the status, content type and
  the first 200 characters, after one request. It was an `APIConnectionError` ("check
  connectivity") retried three times.
- **`UnprocessableError` documentation:** 422 is a business-rule failure; schema failures are
  400 (`BadRequestError`).
- **Breaking (pre-1.0): `context.items.listValues` pages one item's array.** The
  server used to ignore the uid and return one row per item of the context type,
  with each item's whole `content`. It now reads only the item named by `uid`
  (not found when it is missing, unreadable, or of another context type) and pages
  the elements of the array at `contentKeyPath`. `ContextValueRow` is
  `{ index, value }`: the element's 0-based position and the element itself.
- **Conversation messages carry text.** `conversations.get` returns `content` as a
  string for every message, as typed; tool calls stay in `toolCalls`.
- **Oversized request bodies say so.** A request body over an operation's size
  limit fails with HTTP 413 and error code `PAYLOAD_TOO_LARGE` instead of
  `BAD_REQUEST`. Dashboards, a custom context item and a note now accept up to
  1 MiB, and `customItems.batchCreate` up to 8 MiB.

### Deprecated

- **`connectionSet[].path`.** Send `preferences` instead; `path` is derived from it on reads.
- **`connectionSet[].context_enabled`.** A scope always reads context from its connections; omit the field.
  `false` is accepted only when the connection is already stored with `false`.

## [0.9.0] — 2026-10-24

### Added

- **List selectable units.** `client.connections.listSelections(connectionId)` and
  `iterSelections(connectionId)` page the units a scope can select on a connection
  (`GET /connections/{id}/selections`). `client.connections.list()` items may include
  `selectionModel`.
- **Evaluation case methods.** `scopes.evaluations(id).addCase()`, `.updateCase(caseId)`, and `.deleteCase(caseId)` add, change, or remove one evaluation case. Omit `id` on add and the client assigns one, so a retry sends the same id. A retry whose id is already stored returns a conflict; an identical body is not treated as success. An empty `task` is allowed. An update with neither field is rejected.

### Changed

- **MCP config is checked on write.** `scopes.create`, `scopes.update`, and `PATCH /scopes/{id}/mcp-config` return the effective core tools and tool exposure. A changed value must use true or false for each core tool, and version 1 with mode subset or discovery for tool exposure. A newly added exposure key must be one the scope can expose. A key already stored can be sent again or removed.
- **Breaking (pre-1.0): typed evaluation cases.** `scopes.update` `evaluations` items are `{ id?, task, expectedOutput }`. `task` and `expectedOutput` are required, and any other key, such as `createdAt` or `updatedAt`, is rejected with 400. Omit `id` on a new case and one is assigned. A repeated `id` is rejected. An empty `task` is allowed.
- **Breaking (pre-1.0): scope `interfaces` have one shape.** `scopes.create` and `scopes.update` (`POST /api/v1/scopes` and `PATCH /api/v1/scopes/{id}`) accept only MCP interface rows. `type` must be `mcp`. Each row has an optional id and name and a config of core tools and exposed integrations. A row without an id or name is assigned one. Responses return only id, type, name, and config; extra stored keys such as `enabled` are no longer returned.
- **Workflow responses declare their shapes.** `Workflow` variation fields `trigger`, `workflowStructure`, and `agentSelection` are `WorkflowTriggerResponseDto`, `WorkflowStructureResponseDto`, and `AgentSelectionResponseDto` instead of open objects. A non-schedule trigger has `schedule: null`, and a schedule leaves unused cadence fields null. A workflow interface `config` describes Slack and Teams (`accessMode`, `allowedEmails`, `availableChannelIds`) and an empty object for MCP.
- **Scope create and update describe `connectionSet`.** An entry selects a whole connection (`path: []`) or one selectable unit of it, never anything below. Lists replace the stored list.
- **Scope `connectionSet` rows must be a selectable unit.** `scopes.create` and `scopes.update` reject a new row whose path is neither the whole connection nor one selectable unit of it, with 422 `root.not_a_root`. A row already stored can stay, and removing it still succeeds.
- **Workflow interface config.** Slack and Teams `config` on a workflow interface is `accessMode` (`all`, `allow-list`, or `allow-org`), `allowedEmails`, and `availableChannelIds`. An MCP interface accepts no config keys. An unknown key or invalid value in a changed config returns 422 with violations; `config: null` returns 400. Unchanged stored values are accepted.
- **`searchQuery` documents word search.** `context.customItems.list({ searchQuery })` (`GET /context/custom-items`) describes
  word search: it returns rows that contain every word of the query, case-insensitive.
- **Known toolset values are validated by the API.** Integration entries require per-connection grants (see **Removed** below).
  General tools retain their formats: `file_publish` takes `{ actions: string[], rules?: { nameMode: "any" | "restricted", allowedNames: string[] } }`;
  Coding tools take an array of `{ connectionUid, repoOwner, repoName, branch }`.
  Invalid nonintegration values return `422` with rule `toolset.bad_value`; unknown keys use `toolset.unknown_key`.
  Unchanged stored nonintegration values can still be resent or removed.

### Removed

- **Breaking (MAJOR), CU-z93r0b8wwz: implicit integration toolset binding and retired layouts.**
  Use `{ <platform>: { byConnection: { <lowercase connection UUID>: { actions: [...], rules? } } } }`.
  SQL grants use the SQL platform key (for example `postgresql`) with `actions: ['query']`.
  Flat `{ actions }`, integration action arrays, `scope`/personal encodings, action suffixes,
  `sql_runner`, `looker_bi`, `langfuse_observability` and `*_analytics` are rejected with
  `UnprocessableError` (422), including unchanged stored entries. General tools, MCP, Pipedream
  and Coding are unchanged. `PlatformToolsetEntry`, `ToolsetSlot` and `ToolsetRules` are
  exported from `@getmodus/sdk/management`; `ToolsetInput` remains an open map.
  The SQL example now takes `MODUS_SQL_PLATFORM` and `MODUS_SQL_CONNECTION_ID`, not `MODUS_SQL_SELECTOR`.
- **Breaking: `ToolsetDto` and `ToolsetToolDto`.** Both are removed from `components["schemas"]`. Scope create and update `toolset` is a map of tool key to its configuration; type it with `ToolsetInput` from `@getmodus/sdk/management`. The generated `{ tools: [{ id, enabled, config }] }` models are gone. Unknown keys are rejected.
- **Breaking (pre-1.0): evaluation case timestamps.** Scope evaluation cases no longer include `createdAt` or `updatedAt`.

## [0.8.0] — 2026-10-18

### Removed

- **Breaking: evaluation Slack `nangoConnectionId`.** Send `connectionId`, the
  Slack connection's Modus UUID, in notification settings instead. The generated
  `EvaluationSlackChannelDto` type uses `connectionId`. No deprecation window;
  requires a major release.

### Added

- **`includeOwnLearnings` on `scopes.create`.** A new scope reads what is taught while
  using it by default; pass `false` to create it without its own learnings.
- **`defaultHeaders` client option.** `Modus` and `ModusManagement` accept headers to
  send on every request. They override the SDK's own defaults, except `Authorization`,
  which always comes from `apiKey`.
- **`X-Modus-Client: sdk` request header.** Every request names the SDK as the client.
- **`gpt-6-luna` model.** The chat request `model` union accepts the new
  OpenAI model.
- **`gpt-5.6-luna` model.** The chat request `model` union accepts the new
  OpenAI model.
- **Move Files items.** `mgmt.context.items.move(uid, { destinationFolderUid })`
  relocates a live file or folder. Pass `null` for the Files root.
- **Generic context item browse.** `client.context.items.list()` and
  `mgmt.context.items.list()` accept optional `connectionIds`, `parentUids`,
  and `ancestorUids` arrays. Omit a filter to leave it unrestricted; pass `[]`
  for the known-empty / match-none forms (`parentUids: []` is the Files root).
- **Upload destinations.** Upload helpers accept an optional `folderPath`
  prefix for single files, batches, and directories.

### Changed

- **Scope context file handling.** `scopes.getContext()` returns bounded inline
  previews for large bodies; full file content is not available through this REST method.
- **Connected-integration toolset entries bind to a connection.** A scope toolset entry
  given as `{ actions: [...], rules }` is bound on create/update to the organization's
  newest workspace connection of that integration and returned as
  `{ byConnection: { <connection id>: {...} } }`. A create or update whose entry has no
  workspace connection to bind to returns `422`; re-sending an entry already stored
  unchanged is accepted.
- Deleting a Files folder through context items also deletes its contained files,
  subfolders, and parsed file items.

## [0.7.0] — 2026-09-30

### Added

- **Scope Slack/Teams interfaces.** `scopes.interfaces(scopeId)` lists, adds, updates and
  removes the Slack and Microsoft Teams interfaces of a scope.
- **`claude-sonnet-5.5` model.** The chat request `model` union accepts the new
  Anthropic model.
- **`deepseek-v4-pro`, `deepseek-v4-flash-latest`, and `kimi-k3` models.** The
  chat request `model` union accepts these models.
- **Optional `ancestry` on context items.** List, get, lookup, and custom-item
  responses may include ordered ancestors (`uid`, `display_name`, `type`). The
  field is omitted on older responses, `null` when stored ancestry is unknown,
  and `[]` when the item has no ancestors.
- **`contextItemUids` on composed context.** `POST /modus/context` and
  `POST /scopes/{id}/context` now return the UIDs of the context items the composer
  kept, in selection order. Previously the response reported `selectedCount` with no
  way to learn which items it counted — `contextItems` has been an empty array for
  some time and remains deprecated.
- **`claude-opus-5.5` and `grok-4.7` models.** The chat request `model` union
  accepts the two new models.

### Removed

- **`RunConfigDto.strategies`.** The run API no longer publishes context-composer
  strategy IDs, so the generated `RunConfigDto` type no longer carries
  `strategies`. These IDs are the composer's internal vocabulary and get renamed,
  so a pinned value could silently stop doing anything. Strategy selection is
  chosen by the service.

### Added

- **Dashboard documents.** `mgmt.context.dashboards` document operations: list, get, create,
  updateDraft, publish, delete, versions, draft snapshots, access, ownership transfer
  (`list()`, `get()`, `create()`, `updateDraft()`, `publish()`, `delete()`,
  `listVersions()`, `getVersion()`, `restoreVersion()`, `listDraftSnapshots()`,
  `updateAccess()`, `requestOwnershipTransfer()`, `acceptOwnershipTransfer()`,
  `cancelOwnershipTransfer()`). New types `DashboardVersion`, `DashboardDraftSnapshot`,
  `DashboardPublishResult` and `DashboardView`, and the input types `CreateDashboardInput`,
  `UpdateDashboardDraftInput`, `PublishDashboardInput`, `UpdateDashboardAccessInput` and
  `TransferDashboardOwnershipInput`; version definitions are returned as stored, so older versions
  may lack newer fields.

- **Dashboard draft elements and layout.** `mgmt.context.dashboards.elements(dashboardId)`
  lists, reads, creates and updates the tiles and filters of a dashboard draft
  (`list()`, `get()`, `create()`, `update()`), and `mgmt.context.dashboards.updateLayout()`
  moves or resizes several of them in one change. Every write takes the `expectedRevision`
  it is based on and throws `ConflictError` when the draft changed.

- Ingested-data uploads accept an optional source HTTP `response.status` from 100 through 599.

- **File uploads: optional `folderPath`.** `uploadFromUrl`, `finalize`, and directory
  uploads now accept an optional relative folder label that is stored with the file and
  returned on the file resource. `uploadDir` sets it automatically from each file's path
  relative to the upload root, so directory structure is preserved.

- **Conversation lists: optional `source` and `sourceRef` filters.** `client.modus.conversations.list`
  and `client.scopes.conversations(scopeId).list` now accept `source` to restrict results to
  one UI surface (e.g. `"context_chat"`, `"dashboard_copilot"`, `"slack"`) and `sourceRef` to
  narrow `source` to one instance of that surface — for `dashboard_copilot`, a dashboard id.
  `sourceRef` requires `source`; sent on its own it is rejected with a 422. Conversations
  recorded before the filter shipped carry no instance key and do not match it.

### Changed

- **Scope MCP: Get Answer works alone.** `management.scopes.patchMcpConfig` now
  rejects a config that turns `coreTools.chat` (`get_answer`) on together with
  `getContext`, `teachModus` or any tool exposure, with HTTP 422. The call replaces the
  whole config and omitted keys take their defaults: `chat` off, `getContext` on,
  `teachModus` off, every tool exposed. To turn Get Answer on, send `chat: true`,
  `getContext: false` and an empty `subset` exposure in one call.

- **Breaking (pre-1.0):** Ingested-data upload results now contain only `checksum`;
  object keys are internal storage details.

- **Breaking (pre-1.0):** Directory-managed member groups no longer include member IDs.
  Use the member count to determine their size. Native member groups are unchanged.

## [0.6.0] — 2026-08-15

### Changed

- Public OpenAPI updates from production release.

## [0.5.0] — 2026-08-08

### Changed

- Public OpenAPI updates from production release.

## [0.4.0] — 2026-08-01

### Changed

- Public OpenAPI updates from production release.

## [0.3.0] — 2026-07-26
