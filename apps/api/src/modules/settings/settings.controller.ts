import { Body, Controller, Get, Put, Req, UseGuards } from "@nestjs/common";
import type { UpdateAppSettingsInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { SettingsService } from "./settings.service";

@UseGuards(OwnerAuthGuard)
@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  get(@Req() req: AuthenticatedRequest) {
    return this.settingsService.get(getRequestUserId(req));
  }

  @Put()
  update(@Req() req: AuthenticatedRequest, @Body() input: UpdateAppSettingsInput) {
    return this.settingsService.update(input, getRequestUserId(req));
  }
}
