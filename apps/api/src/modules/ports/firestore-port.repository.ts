import { Injectable } from '@nestjs/common';
import type {
  CreatePortInput,
  PortEntity,
  PortStatus,
  UpdatePortInput,
} from '@super-os/contracts';
import { FirebaseService } from '../../database/firebase/firebase.service';
import { FirestoreBaseRepository } from '../../database/firebase/firestore-base.repository';
import type { PortRepository } from './port.repository';

@Injectable()
export class FirestorePortRepository
  extends FirestoreBaseRepository<
    PortEntity,
    CreatePortInput & Record<string, unknown>,
    UpdatePortInput & Record<string, unknown>
  >
  implements PortRepository
{
  protected readonly collectionName = 'ports';

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): PortEntity {
    return {
      id,
      name: String(data.name ?? ''),
      url: String(data.url ?? ''),
      expectedStatus:
        typeof data.expectedStatus === 'number' ? data.expectedStatus : null,
      lastStatus: (data.lastStatus as PortStatus) ?? 'unknown',
      lastStatusCode:
        typeof data.lastStatusCode === 'number' ? data.lastStatusCode : null,
      lastLatencyMs:
        typeof data.lastLatencyMs === 'number' ? data.lastLatencyMs : null,
      lastCheckedAt:
        typeof data.lastCheckedAt === 'string' ? data.lastCheckedAt : null,
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  override async create(input: CreatePortInput): Promise<PortEntity> {
    return super.create({
      ...input,
      expectedStatus: input.expectedStatus ?? null,
      lastStatus: 'unknown',
      lastStatusCode: null,
      lastLatencyMs: null,
      lastCheckedAt: null,
    });
  }
}
