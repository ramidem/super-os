import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { CreateMcpKeyInput } from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { McpKeysService } from './mcp-keys.service';

@UseGuards(OwnerAuthGuard)
@Controller('mcp-keys')
export class McpKeysController {
  constructor(private readonly mcpKeysService: McpKeysService) {}

  @Get()
  list() {
    return this.mcpKeysService.list();
  }

  @Post()
  create(@Body() input: CreateMcpKeyInput) {
    return this.mcpKeysService.create(input);
  }

  @Delete(':id')
  revoke(@Param('id') id: string) {
    return this.mcpKeysService.revoke(id);
  }
}
