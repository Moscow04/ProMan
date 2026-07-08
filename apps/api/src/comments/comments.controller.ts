import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller()
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Get(':parentType/:parentId/comments')
  async findAll(@Param('parentType') parentType: string, @Param('parentId') parentId: string) {
    return this.commentsService.findAll(parentType, parentId);
  }

  @Post(':parentType/:parentId/comments')
  async create(
    @Param('parentType') parentType: string,
    @Param('parentId') parentId: string,
    @Body() body: { content: string; taskId?: string; projectId?: string },
    @Request() req,
  ) {
    return this.commentsService.create({ ...body, parentType, parentId }, req.user);
  }

  @Delete('comments/:id')
  async delete(@Param('id') id: string, @Request() req) {
    return this.commentsService.delete(id, req.user);
  }
}
