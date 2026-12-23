import { Body, Controller, Get, Param, Put, Req, UseGuards } from "@nestjs/common";
import type { PutWeeklyReviewInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { ReviewsService } from "./reviews.service";

@UseGuards(OwnerAuthGuard)
@Controller("reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.reviewsService.list(getRequestUserId(req));
  }

  @Put(":week")
  put(
    @Req() req: AuthenticatedRequest,
    @Param("week") week: string,
    @Body() input: PutWeeklyReviewInput,
  ) {
    return this.reviewsService.put(week, input, getRequestUserId(req));
  }
}
