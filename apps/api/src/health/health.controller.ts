import { Controller, Get, Inject } from '@nestjs/common';
import type { HealthResponse } from '@super-os/contracts';
import { APP_ENV } from '../database/tokens';
import type { AppEnv } from '../config/env';

@Controller('health')
export class HealthController {
  constructor(@Inject(APP_ENV) private readonly env: AppEnv) {}

  @Get()
  check(): HealthResponse {
    return {
      status: 'ok',
      service: 'super-os-api',
      databaseDriver: this.env.databaseDriver,
      timestamp: new Date().toISOString(),
    };
  }
}
