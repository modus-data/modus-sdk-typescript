import { UsersResourceBase } from '../_generated/resources/management/users.js'
import type { components } from '../_generated/v1.js'
import { invokeWithRetry } from '../_request.js'

export type MemberGroup = components['schemas']['MemberGroupDto']
export type OrgMember = components['schemas']['OrgMemberDto']

export class ManagementUsersResource extends UsersResourceBase {

  /** List member groups in the organization. */
  async listMemberGroups(): Promise<MemberGroup[]> {
    const data = (await invokeWithRetry(
      this.config, this.http, 'MemberGroupsController_list',
    )) as { groups: MemberGroup[] }
    return data.groups
  }

  /** List organization members. */
  async listOrgMembers(): Promise<OrgMember[]> {
    const data = (await invokeWithRetry(
      this.config, this.http, 'OrgMembersController_list',
    )) as { members: OrgMember[] }
    return data.members
  }
}
