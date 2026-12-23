import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import type { CreateAttachmentInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { AttachmentsService } from "./attachments.service";

@UseGuards(OwnerAuthGuard)
@Controller("attachments")
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  @Get()
  findByEntry(@Req() req: AuthenticatedRequest, @Query("entryId") entryId: string) {
    return this.attachmentsService.findByEntry(entryId, getRequestUserId(req));
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() input: CreateAttachmentInput) {
    return this.attachmentsService.create(input, getRequestUserId(req));
  }

  @Delete(":id")
  remove(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.attachmentsService.remove(id, getRequestUserId(req));
  }
}
