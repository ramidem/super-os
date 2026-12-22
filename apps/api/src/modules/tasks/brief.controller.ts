import { Body, Controller, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import type {
  ChecklistMarkInput,
  ChecklistScope,
  DayCountsInput,
  PutBriefInput,
} from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { TasksService } from './tasks.service';

@UseGuards(OwnerAuthGuard)
@Controller()
export class BriefController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('brief')
  getBrief(@Query('on') on?: string) {
    return this.tasksService.getBrief(on);
  }

  @Put('brief')
  putBrief(@Body() input: PutBriefInput) {
    return this.tasksService.putBrief(input);
  }

  @Post('checklists/:scope')
  markChecklist(
    @Param('scope') scope: ChecklistScope,
    @Body() input: ChecklistMarkInput,
  ) {
    return this.tasksService.markChecklist(scope, input);
  }

  @Get('metrics')
  getMetrics() {
    return this.tasksService.getMetrics();
  }

  @Patch('days/:day')
  patchDay(@Param('day') day: string, @Body() counts: DayCountsInput) {
    return this.tasksService.patchDay(day, counts);
  }
}
