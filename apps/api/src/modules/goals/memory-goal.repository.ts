import { Injectable } from "@nestjs/common";
import type { CreateGoalInput, GoalEntity } from "@super-os/contracts";
import { MemoryBaseRepository } from "../../database/memory/memory-base.repository";
import type { GoalRepository } from "./goal.repository";

@Injectable()
export class MemoryGoalRepository
  extends MemoryBaseRepository<
    GoalEntity,
    CreateGoalInput & { userId: string },
    Partial<CreateGoalInput>
  >
  implements GoalRepository
{
  protected buildEntity(
    id: string,
    input: CreateGoalInput & { userId: string },
    timestamps: { createdAt: string; updatedAt: string },
  ): GoalEntity {
    return { id, ...input, ...timestamps };
  }

  async findAllByUser(userId: string): Promise<GoalEntity[]> {
    return Array.from(this.store.values()).filter((g) => g.userId === userId);
  }
}
