import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import type { UpdateAppSettingsInput } from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { SettingsService } from './settings.service';

@UseGuards(OwnerAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  get() {
    return this.settingsService.get();
  }

  @Put()
  update(@Body() input: UpdateAppSettingsInput) {
    return this.settingsService.update(input);
  }
}
