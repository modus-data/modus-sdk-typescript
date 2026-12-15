// Auto-generated resource bases. Do not edit by hand.

import type { ModusConfig } from '../../../_config.js'
import type { HttpClient } from '../../../_http.js'
import { updateMaskQuery } from '../../../_query.js'
import { invokeWithRetry, omitUndefined } from '../../../_request.js'
import { validateId } from '../../../_validation.js'
import type {
  CreateMemberGroup,
  CreateSupportTicket,
  ListSupportTicketsResponse,
  MutateMemberGroupResponse,
  MutateMembers,
  MyMemberGroupIdsResponse,
  OrganizationProfile,
  OrganizationSettings,
  SaveScopeTenant,
  ScopeTenantColumn,
  ScopeTenantOptions,
  ScopeTenantPage,
  ScopeTenantWriteResult,
  SetOrgSetting,
  SettingValueResponse,
  SupportTicket,
  UpdateMemberGroup,
  UpdateOrganization,
  UpdateOrganizationProfile,
  UpdateOrganizationResponse,
  UserPreferenceInput,
  UserPreferences,
} from '../../../types/organization-operations.js'
import type { MemberGroup } from '../../../management/users.js'

/** Generated base for the management `users` resource. */
export class UsersResourceBase {
  /** @internal */
  constructor(
    protected readonly http: HttpClient,
    protected readonly config: ModusConfig,
  ) {}

  /**
   * List support tickets for the active org.
   *
   * Returns the 100 most-recently-created support tickets for the principal’s active organization.
   * Requires `users:read`.
   *
   * **Requires:** `users:read`
   *
   * @example
   * await mgmt.users.listSupportTickets()
   */
  async listSupportTickets(): Promise<ListSupportTicketsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'SupportTicketsController_list')
    return data as ListSupportTicketsResponse
  }

  /**
   * Create a support ticket for the active org.
   *
   * Inserts a row in the tenant `support_ticket` table. `creatorUserId` is taken from the principal
   * — the body fields are creator display metadata. Requires `users:write`.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `CreateSupportTicket`.
   *
   * @example
   * await mgmt.users.createSupportTicket({"title": "title", "description": "description"})
   */
  async createSupportTicket(input: CreateSupportTicket): Promise<SupportTicket> {
    const data = await invokeWithRetry(this.config, this.http, 'SupportTicketsController_create', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SupportTicket
  }

  /**
   * Update the active organization's Clerk public_metadata.
   *
   * Updates public metadata for the active organization. An update mask excluding publicMetadata
   * leaves it unchanged.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `UpdateOrganization`.
   * @param options.updateMask - Comma-separated list of fields to update. Omit to update all
   *   provided fields.
   *
   * @example
   * await mgmt.users.updateOrganization({"publicMetadata": {}})
   */
  async updateOrganization(
    input: UpdateOrganization,
    options: { updateMask?: string } = {},
  ): Promise<UpdateOrganizationResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'OrganizationController_update', {
      query: updateMaskQuery(options.updateMask),
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as UpdateOrganizationResponse
  }

  /**
   * Get the active organization company profile.
   *
   * Returns the description of the active organization.
   *
   * **Requires:** `users:read`
   *
   * @example
   * await mgmt.users.getOrganizationProfile()
   */
  async getOrganizationProfile(): Promise<OrganizationProfile> {
    const data = await invokeWithRetry(this.config, this.http, 'OrganizationController_getProfile')
    return data as OrganizationProfile
  }

  /**
   * Update the active organization company profile.
   *
   * Updates the description of the active organization. Restricted to organization owners.
   *
   * **Requires:** `organization-profile:write`
   *
   * @param input - Request body; see `UpdateOrganizationProfile`.
   *
   * @example
   * await mgmt.users.updateOrganizationProfile({})
   */
  async updateOrganizationProfile(input: UpdateOrganizationProfile): Promise<OrganizationProfile> {
    const data = await invokeWithRetry(this.config, this.http, 'OrganizationController_updateProfile', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as OrganizationProfile
  }

  /**
   * List the calling user's own member-group ids.
   *
   * Returns every group uid the caller belongs to, including "__everyone__" and any
   * directory-sourced groups. Lets the SPA resolve its own membership without the list endpoint
   * exposing other users' directory membership.
   *
   * **Requires:** `users:read`
   *
   * @example
   * await mgmt.users.listMyMemberGroupIds()
   */
  async listMyMemberGroupIds(): Promise<MyMemberGroupIdsResponse> {
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_mine')
    return data as MyMemberGroupIdsResponse
  }

  /**
   * Create a member group.
   *
   * Creates a tenant-scoped member group. Requires `users:write`. Returns 409 when the name
   * collides.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `CreateMemberGroup`.
   *
   * @example
   * await mgmt.users.createMemberGroup({"name": "Weekly report"})
   */
  async createMemberGroup(input: CreateMemberGroup): Promise<MemberGroup> {
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_create', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as MemberGroup
  }

  /**
   * Update a member group.
   *
   * Renames or re-descriptions a tenant member group. Requires `users:write`. Returns 404 for
   * unknown ids and 409 for duplicate names. Pass `?updateMask=<csv>` to restrict the write to
   * specific top-level fields; an absent mask preserves the legacy "write every body field"
   * behaviour.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `UpdateMemberGroup`.
   * @param options.updateMask - Comma-separated list of fields to update. Omit to update all
   *   provided fields.
   *
   * @example
   * await mgmt.users.updateMemberGroup("GROUP_ID", {})
   */
  async updateMemberGroup(
    groupId: string,
    input: UpdateMemberGroup,
    options: { updateMask?: string } = {},
  ): Promise<MutateMemberGroupResponse> {
    validateId(groupId, 'group_id')
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_update', {
      pathParams: { groupId },
      query: updateMaskQuery(options.updateMask),
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as MutateMemberGroupResponse
  }

  /**
   * Delete a member group.
   *
   * Deletes a tenant member group and its memberships, and removes it from every connection access
   * policy that grants it. Returns 409 when the group is the only one granted access to a
   * connection, or holds its last Manage grant. Requires `users:write`.
   *
   * **Requires:** `users:write`
   *
   * @example
   * await mgmt.users.deleteMemberGroup("GROUP_ID")
   */
  async deleteMemberGroup(groupId: string): Promise<MutateMemberGroupResponse> {
    validateId(groupId, 'group_id')
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_delete', {
      pathParams: { groupId },
    })
    return data as MutateMemberGroupResponse
  }

  /**
   * Add Clerk users to a member group.
   *
   * Adds the given Clerk user ids to the group in one call. Each user id is validated against the
   * live Clerk org roster — unknown ids return 400. Requires `users:write`.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `MutateMembers`.
   *
   * @example
   * await mgmt.users.addGroupMembers("GROUP_ID", {"clerkUserIds": ["clerk-user-id"]})
   */
  async addGroupMembers(
    groupId: string,
    input: MutateMembers,
  ): Promise<MutateMemberGroupResponse> {
    validateId(groupId, 'group_id')
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_addMembers', {
      pathParams: { groupId },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as MutateMemberGroupResponse
  }

  /**
   * List the organization's settings.
   *
   * **Requires:** `users:read`
   *
   * @example
   * await mgmt.users.listOrganizationSettings()
   */
  async listOrganizationSettings(): Promise<OrganizationSettings> {
    const data = await invokeWithRetry(this.config, this.http, 'OrgSettingsController_list')
    return data as OrganizationSettings
  }

  /**
   * Set one of the organization's settings.
   *
   * **Requires:** `users:write`
   *
   * @param input - Request body; see `SetOrgSetting`.
   *
   * @example
   * await mgmt.users.setOrganizationSetting("KEY", {"value": "value"})
   */
  async setOrganizationSetting(
    key: string,
    input: SetOrgSetting,
  ): Promise<SettingValueResponse> {
    validateId(key, 'key')
    const data = await invokeWithRetry(this.config, this.http, 'OrgSettingsController_set', {
      pathParams: { key },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SettingValueResponse
  }

  /**
   * Reset one of the organization's settings to its default.
   *
   * **Requires:** `users:write`
   *
   * @example
   * await mgmt.users.resetOrganizationSetting("KEY")
   */
  async resetOrganizationSetting(key: string): Promise<void> {
    validateId(key, 'key')
    await invokeWithRetry(this.config, this.http, 'OrgSettingsController_reset', {
      pathParams: { key },
    })
  }

  /**
   * List the caller's preferences.
   *
   * **Requires:** `users:read`
   *
   * @example
   * await mgmt.users.listPreferences()
   */
  async listPreferences(): Promise<UserPreferences> {
    const data = await invokeWithRetry(this.config, this.http, 'UserPreferencesController_list')
    return data as UserPreferences
  }

  /**
   * Set one of the caller's preferences.
   *
   * **Requires:** `preferences:write`
   *
   * @param input - Request body; see `UserPreferenceInput`.
   *
   * @example
   * await mgmt.users.setPreference("KEY", {"visibility": "shared", "groupPermissions": {}, "sharedWith": []})
   */
  async setPreference(
    key: string,
    input: UserPreferenceInput,
  ): Promise<SettingValueResponse> {
    validateId(key, 'key')
    const data = await invokeWithRetry(this.config, this.http, 'UserPreferencesController_set', {
      pathParams: { key },
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as SettingValueResponse
  }

  /**
   * Reset one of the caller's preferences to the system default.
   *
   * **Requires:** `preferences:write`
   *
   * @example
   * await mgmt.users.resetPreference("KEY")
   */
  async resetPreference(key: string): Promise<void> {
    validateId(key, 'key')
    await invokeWithRetry(this.config, this.http, 'UserPreferencesController_reset', {
      pathParams: { key },
    })
  }

  /**
   * Add a Clerk user to a member group.
   *
   * Adds the Clerk user to the group; a user already in it is left as is. The user id is validated
   * against the live Clerk org roster — an unknown id returns 400. Requires `users:write`.
   *
   * **Requires:** `users:write`
   *
   * @example
   * await mgmt.users.addGroupMember("GROUP_ID", "USER_ID")
   */
  async addGroupMember(
    groupId: string,
    userId: string,
  ): Promise<MutateMemberGroupResponse> {
    validateId(groupId, 'group_id')
    validateId(userId, 'user_id')
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_addMember', {
      pathParams: { groupId, userId },
    })
    return data as MutateMemberGroupResponse
  }

  /**
   * Remove a Clerk user from a member group.
   *
   * Removes the Clerk user from the group. Idempotent — a no-op for a user not in the group.
   * Requires `users:write`.
   *
   * **Requires:** `users:write`
   *
   * @example
   * await mgmt.users.removeGroupMember("GROUP_ID", "USER_ID")
   */
  async removeGroupMember(
    groupId: string,
    userId: string,
  ): Promise<MutateMemberGroupResponse> {
    validateId(groupId, 'group_id')
    validateId(userId, 'user_id')
    const data = await invokeWithRetry(this.config, this.http, 'MemberGroupsController_removeMember', {
      pathParams: { groupId, userId },
    })
    return data as MutateMemberGroupResponse
  }

  /**
   * List active scope tenants, values and columns.
   *
   * **Requires:** `security:read`
   *
   * @param options.search - Search by part of the tenant name.
   * @param options.pageSize - Number of rows to return. Defaults to 25.
   * @param options.pageToken - Continue from nextPageToken.
   *
   * @example
   * await mgmt.users.listScopeTenants()
   */
  async listScopeTenants(options: { search?: string; pageSize?: number; pageToken?: string } = {}): Promise<ScopeTenantPage> {
    const data = await invokeWithRetry(this.config, this.http, 'ScopeTenantsController_list', {
      query: { search: options.search, pageSize: options.pageSize, pageToken: options.pageToken },
    })
    return data as ScopeTenantPage
  }

  /**
   * List tenant choices for a scope without custom cell values.
   *
   * A required scope needs a tenant when starting a chat. Supply threadId to recover boundTenant
   * for an existing chat. The draft view requires management access to the scope.
   *
   * **Requires:** one of `scopes:invoke`
   *
   * @param scopeId - Numeric scope id.
   * @param options.search - Search by part of the tenant name.
   * @param options.pageSize - Number of rows to return. Defaults to 25.
   * @param options.pageToken - Continue from nextPageToken.
   * @param options.view - Draft requires scope management access.
   * @param options.threadId - Conversation thread ID to recover the locked selection. Requires
   *   thread access.
   *
   * @example
   * await mgmt.users.listScopeTenantOptions(42)
   */
  async listScopeTenantOptions(
    scopeId: number | string,
    options: { search?: string; pageSize?: number; pageToken?: string; view?: string; threadId?: string } = {},
  ): Promise<ScopeTenantOptions> {
    validateId(scopeId, 'scope_id')
    const data = await invokeWithRetry(this.config, this.http, 'ScopeTenantsController_options', {
      pathParams: { id: scopeId },
      query: { search: options.search, pageSize: options.pageSize, pageToken: options.pageToken, view: options.view, threadId: options.threadId },
    })
    return data as ScopeTenantOptions
  }

  /**
   * Create, edit or archive a scope tenant.
   *
   * **Requires:** `security:write`
   *
   * @param input - Request body; see `SaveScopeTenant`.
   *
   * @example
   * await mgmt.users.saveScopeTenant({"tenantName": "Aster", "values": {}})
   */
  async saveScopeTenant(input: SaveScopeTenant): Promise<ScopeTenantWriteResult> {
    const data = await invokeWithRetry(this.config, this.http, 'ScopeTenantsController_save', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ScopeTenantWriteResult
  }

  /**
   * Define, relabel, reorder or archive a tenant column.
   *
   * **Requires:** `security:write`
   *
   * @param input - Request body; see `ScopeTenantColumn`.
   *
   * @example
   * await mgmt.users.saveScopeTenantColumn({"key": "project", "label": "Project", "position": 0})
   */
  async saveScopeTenantColumn(input: ScopeTenantColumn): Promise<ScopeTenantWriteResult> {
    const data = await invokeWithRetry(this.config, this.http, 'ScopeTenantsController_saveColumn', {
      jsonBody: omitUndefined(input as Record<string, unknown>),
    })
    return data as ScopeTenantWriteResult
  }
}
