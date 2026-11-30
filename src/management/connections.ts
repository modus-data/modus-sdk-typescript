import { ConnectionsResourceBase } from '../_generated/resources/management/connections.js'
import { asRecord, invokeWithRetry } from '../_request.js'
import { validateId } from '../_validation.js'

/** Manage connections in the organization. */
export class ManagementConnectionsResource extends ConnectionsResourceBase {
  /**
   * Prepare an approval recipient for a connection.
   *
   * @param connectionId - Connection ID.
   * @param approverEmail - Email of the person who will approve.
   * @returns Provider-specific delivery details.
   * @example
   * await management.connections.prepareApprovalDelivery('connection-id', 'approver@example.com')
   */
  async prepareApprovalDelivery(connectionId: string, approverEmail: string): Promise<Record<string, unknown>> {
    validateId(connectionId, 'connectionId')
    return asRecord(asRecord(await invokeWithRetry(this.config, this.http, 'ConnectionCapabilitiesController_preparePublicApprovalDelivery', {
      pathParams: { connectionId }, jsonBody: { approverEmail },
    })).result)
  }
}
