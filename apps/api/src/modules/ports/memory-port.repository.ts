import { Injectable } from '@nestjs/common';
import type {
  CreatePortInput,
  PortEntity,
  UpdatePortInput,
} from '@super-os/contracts';
import { MemoryBaseRepository } from '../../database/memory/memory-base.repository';
import type { PortRepository } from './port.repository';

@Injectable()
export class MemoryPortRepository
  extends MemoryBaseRepository<PortEntity, CreatePortInput, UpdatePortInput>
  implements PortRepository
{
  protected buildEntity(
    id: string,
    input: CreatePortInput,
    timestamps: { createdAt: string; updatedAt: string },
  ): PortEntity {
    return {
      id,
      name: input.name,
      url: input.url,
      expectedStatus: input.expectedStatus ?? null,
      lastStatus: 'unknown',
      lastStatusCode: null,
      lastLatencyMs: null,
      lastCheckedAt: null,
      ...timestamps,
    };
  }
}
