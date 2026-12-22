import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type {
  CreatePortInput,
  PortEntity,
  PortsResponse,
  UpdatePortInput,
} from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { PortsService } from './ports.service';

@UseGuards(OwnerAuthGuard)
@Controller('ports')
export class PortsController {
  constructor(private readonly portsService: PortsService) {}

  @Get()
  list(): Promise<PortsResponse> {
    return this.portsService.list();
  }

  @Post()
  create(@Body() input: CreatePortInput): Promise<PortEntity> {
    return this.portsService.create(input);
  }

  @Post('ping')
  pingAll(): Promise<PortsResponse> {
    return this.portsService.pingAll();
  }

  @Post(':id/ping')
  pingOne(@Param('id') id: string): Promise<PortEntity> {
    return this.portsService.pingOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() input: UpdatePortInput,
  ): Promise<PortEntity> {
    return this.portsService.update(id, input);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<{ deleted: true }> {
    return this.portsService.remove(id);
  }
}
