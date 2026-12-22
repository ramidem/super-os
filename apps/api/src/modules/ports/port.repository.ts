import type {
  CreatePortInput,
  PortEntity,
  UpdatePortInput,
} from '@super-os/contracts';
import type { BaseRepository } from '../../database/interfaces/base.repository';

export type PortRepository = BaseRepository<
  PortEntity,
  CreatePortInput,
  UpdatePortInput
>;
