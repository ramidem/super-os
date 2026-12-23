import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { CreateGoalInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { GoalsService } from "./goals.service";

@UseGuards(OwnerAuthGuard)
@Controller("goals")
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get()
  list(
    @Req() req: AuthenticatedRequest,
    @Query("today") today: string,
    @Query("offset") offset?: string,
  ) {
    return this.goalsService.list(today, Number(offset), getRequestUserId(req));
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() input: CreateGoalInput) {
    return this.goalsService.create(input, getRequestUserId(req));
  }

  @Put(":id")
  update(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() input: CreateGoalInput,
  ) {
    return this.goalsService.update(id, input, getRequestUserId(req));
  }

  @Delete(":id")
  remove(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.goalsService.remove(id, getRequestUserId(req));
  }
}
