import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import type { CreateCollectionInput, UpdateCollectionInput } from "@super-os/contracts";
import {
  getRequestUserId,
  OwnerAuthGuard,
  type AuthenticatedRequest,
} from "../../auth/owner-auth.guard";
import { CollectionsService } from "./collections.service";

@UseGuards(OwnerAuthGuard)
@Controller("collections")
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.collectionsService.findAll(getRequestUserId(req));
  }

  @Get(":id")
  findOne(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.collectionsService.findById(id, getRequestUserId(req));
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() input: CreateCollectionInput) {
    return this.collectionsService.create(input, getRequestUserId(req));
  }

  @Patch(":id")
  update(
    @Req() req: AuthenticatedRequest,
    @Param("id") id: string,
    @Body() input: UpdateCollectionInput,
  ) {
    return this.collectionsService.update(id, input, getRequestUserId(req));
  }

  @Delete(":id")
  remove(@Req() req: AuthenticatedRequest, @Param("id") id: string) {
    return this.collectionsService.remove(id, getRequestUserId(req));
  }
}
