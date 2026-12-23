import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import type { PutWeeklyReviewInput } from '@super-os/contracts';
import { OwnerAuthGuard } from '../../auth/owner-auth.guard';
import { TasksService } from './tasks.service';

@UseGuards(OwnerAuthGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  list() {
    return this.tasksService.listReviews();
  }

  @Put(':week')
  put(@Param('week') week: string, @Body() input: PutWeeklyReviewInput) {
    return this.tasksService.putReview(week, input);
  }
}
