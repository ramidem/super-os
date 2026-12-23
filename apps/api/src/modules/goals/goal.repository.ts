import type { CreateGoalInput, GoalEntity } from "@super-os/contracts";
import type { BaseRepository } from "../../database/interfaces/base.repository";

export interface GoalRepository extends BaseRepository<
  GoalEntity,
  CreateGoalInput & { userId: string },
  Partial<CreateGoalInput>
> {
  findAllByUser(userId: string): Promise<GoalEntity[]>;
}
