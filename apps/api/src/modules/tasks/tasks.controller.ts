import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type { CreateTaskInput, UpdateTaskInput } from '@super-os/contracts';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(@Query('folder') folder?: string) {
    return this.tasksService.findAll(folder);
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

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
