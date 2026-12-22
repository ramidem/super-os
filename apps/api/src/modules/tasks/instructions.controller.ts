import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import type { TaskNoteInput } from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { TasksService } from './tasks.service';

@UseGuards(OwnerAuthGuard)
@Controller('instructions')
export class InstructionsController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  listPending() {
    return this.tasksService.listPendingInstructions();
  }

  @Post(':noteId/reply')
  reply(@Param('noteId') noteId: string, @Body() input: TaskNoteInput) {
    return this.tasksService.replyToInstruction(noteId, input);
  }
}
