import { Body, Controller, Get, Put } from '@nestjs/common';
import type { UpdateAppSettingsInput } from '@super-os/contracts';
import { SettingsService } from './settings.service';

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
