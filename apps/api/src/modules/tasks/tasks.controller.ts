import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type {
  CreateTaskInput,
  MigrateTaskInput,
  TaskNoteInput,
  TaskStateFilter,
  UpdateTaskInput,
} from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { TasksService } from './tasks.service';

@UseGuards(OwnerAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(
    @Query('folder') folder?: string,
    @Query('state') state?: TaskStateFilter,
  ) {
    return this.tasksService.findAll(folder, state);
  }

  @Get('next')
  findNext() {
    return this.tasksService.findNext();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findById(id);
  }

  @Post()
  create(@Body() input: CreateTaskInput) {
    return this.tasksService.create(input);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() input: UpdateTaskInput) {
    return this.tasksService.update(id, input);
  }

  @Post(':id/done')
  done(@Param('id') id: string) {
    return this.tasksService.act(id, 'done');
  }

  @Post(':id/drop')
  drop(@Param('id') id: string) {
    return this.tasksService.act(id, 'drop');
  }

  @Post(':id/skip')
  skip(@Param('id') id: string) {
    return this.tasksService.act(id, 'skip');
  }

  @Post(':id/reopen')
  reopen(@Param('id') id: string) {
    return this.tasksService.act(id, 'reopen');
  }

  @Post(':id/migrate')
  migrate(@Param('id') id: string, @Body() input?: MigrateTaskInput) {
    return this.tasksService.migrate(id, input);
  }

  @Post('reminders/check')
  checkReminders(@Body() body?: { webhookUrl?: string }) {
    return this.tasksService.fireDueReminders(body?.webhookUrl);
  }

  @Post(':id/note')
  addNote(@Param('id') id: string, @Body() input: TaskNoteInput) {
    return this.tasksService.addNote(id, input);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
