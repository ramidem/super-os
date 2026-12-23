import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import type {
  CreateEntryInput,
  EntryStateFilter,
  EntryType,
  MigrateEntryInput,
  UpdateEntryInput,
} from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { EntriesService } from "./entries.service";

@UseGuards(OwnerAuthGuard)
@Controller("entries")
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query("folder") folder?: string,
    @Query("state") state?: EntryStateFilter,
    @Query("type") type?: EntryType,
  ) {
    return this.entriesService.findAll(getRequestUserId(req), folder, state, type);
  }

  @Get("next")
  findNext(@Req() req: AuthenticatedRequest) {
    return this.entriesService.findNext(getRequestUserId(req));
  }

  @Get(":id")
  findOne(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.entriesService.findById(id, getRequestUserId(req));
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() input: CreateEntryInput) {
    return this.entriesService.create(input, getRequestUserId(req));
  }

  @Patch(":id")
  update(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() input: UpdateEntryInput,
  ) {
    return this.entriesService.update(id, input, getRequestUserId(req));
  }

  @Post(":id/done")
  done(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.entriesService.act(id, "done", getRequestUserId(req));
  }

  @Post(":id/drop")
  drop(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.entriesService.act(id, "drop", getRequestUserId(req));
  }

  @Post(":id/skip")
  skip(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.entriesService.act(id, "skip", getRequestUserId(req));
  }

  @Post(":id/reopen")
  reopen(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.entriesService.act(id, "reopen", getRequestUserId(req));
  }

  @Post(":id/migrate")
  migrate(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() input?: MigrateEntryInput,
  ) {
    return this.entriesService.migrate(id, input, getRequestUserId(req));
  }

  @Post("reminders/check")
  checkReminders(@Req() req: AuthenticatedRequest, @Body() body?: { webhookUrl?: string }) {
    return this.entriesService.fireDueReminders(getRequestUserId(req), body?.webhookUrl);
  }

  @Delete(":id")
  remove(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.entriesService.remove(id, getRequestUserId(req));
  }
}
