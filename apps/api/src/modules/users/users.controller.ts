import { Body, Controller, Get, Put, Req, UseGuards } from "@nestjs/common";
import type { UpsertUserInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { UsersService } from "./users.service";

@UseGuards(OwnerAuthGuard)
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get("me")
  async me(@Req() req: AuthenticatedRequest) {
    const userId = getRequestUserId(req);
    const existing = await this.usersService.findById(userId);
    if (existing) return existing;
    return this.usersService.upsert(userId, {
      email: req.userEmail ?? `${userId}@example.com`,
      username: userId === "owner" ? "owner" : undefined,
      name: userId === "owner" ? "Owner" : undefined,
    });
  }

  @Put("me")
  upsertMe(@Req() req: AuthenticatedRequest, @Body() input: UpsertUserInput) {
    return this.usersService.upsert(getRequestUserId(req), input);
  }
}
