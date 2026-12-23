import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import type { CreateMcpKeyInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { McpKeysService } from "./mcp-keys.service";

@UseGuards(OwnerAuthGuard)
@Controller("mcp-keys")
export class McpKeysController {
  constructor(private readonly mcpKeysService: McpKeysService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.mcpKeysService.list(getRequestUserId(req));
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() input: CreateMcpKeyInput) {
    return this.mcpKeysService.create(input, getRequestUserId(req));
  }

  @Delete(":id")
  revoke(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.mcpKeysService.revoke(id, getRequestUserId(req));
  }
}
