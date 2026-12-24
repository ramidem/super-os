import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { type CreateGoalInput, type GoalEntity, type GoalReport } from "@super-os/contracts";
import { GOAL_REPOSITORY } from "../../database/tokens";
import { EntriesService } from "../entries/entries.service";
import { scoreGoal } from "./goal-score";
import type { GoalRepository } from "./goal.repository";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function parseResult(result: CreateGoalInput["result"]) {
  if (!result) return result;
  const current = Number(result.current);
  const target = Number(result.target);
  if (!Number.isFinite(current) || !Number.isFinite(target) || current < 0 || target <= 0) {
    throw new BadRequestException("A result needs a target above 0");
  }
  return { current, target, unit: String(result.unit ?? "").trim() };
}

function parseGoal(input: CreateGoalInput): CreateGoalInput {
  const title = input.title?.trim();
  const list = Array.isArray(input.tags) ? input.tags : [];
  const tags = [
    ...new Set(list.map((tag) => String(tag).trim().replace(/^#/, "").toLowerCase())),
  ].filter(Boolean);
  const { startDate, endDate } = input;
  if (!title || !tags.length) throw new BadRequestException("A goal needs a name and a tag");
  if (!DAY.test(startDate) || !DAY.test(endDate) || endDate < startDate) {
    throw new BadRequestException("The end date must be on or after the start date");
  }
  const result = parseResult(input.result);
  return { title, tags, startDate, endDate, ...(result !== undefined && { result }) };
}

@Injectable()
export class GoalsService {
  constructor(
    @Inject(GOAL_REPOSITORY)
    private readonly goals: GoalRepository,
    private readonly entriesService: EntriesService,
  ) {}

  async list(today: string, offset: number, userId = "owner"): Promise<GoalReport[]> {
    if (!DAY.test(today)) throw new BadRequestException("today must be YYYY-MM-DD");
    const [goals, entries] = await Promise.all([
      this.goals.findAllByUser(userId),
      this.entriesService.findAll(userId),
    ]);
    return goals
      .sort((a, b) => a.endDate.localeCompare(b.endDate))
      .map((goal) => scoreGoal(goal, entries, today, offset || 0));
  }

  async create(input: CreateGoalInput, userId = "owner"): Promise<GoalEntity> {
    return this.goals.create({ ...parseGoal(input), userId });
  }

  async update(id: string, input: CreateGoalInput, userId = "owner"): Promise<GoalEntity> {
    await this.requireOwned(id, userId);
    const goal = await this.goals.update(id, parseGoal(input));
    if (!goal) throw new NotFoundException(`Goal ${id} not found`);
    return goal;
  }

  async remove(id: string, userId = "owner"): Promise<{ deleted: true }> {
    await this.requireOwned(id, userId);
    if (!(await this.goals.delete(id))) throw new NotFoundException(`Goal ${id} not found`);
    return { deleted: true };
  }

  private async requireOwned(id: string, userId: string): Promise<void> {
    const goal = await this.goals.findById(id);
    if (!goal || goal.userId !== userId) throw new NotFoundException(`Goal ${id} not found`);
  }
}
