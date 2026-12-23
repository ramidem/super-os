import { Module } from '@nestjs/common';
import { BriefController } from './brief.controller';
import { InstructionsController } from './instructions.controller';
import { ReviewsController } from './reviews.controller';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  controllers: [
    TasksController,
    InstructionsController,
    BriefController,
    ReviewsController,
  ],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
