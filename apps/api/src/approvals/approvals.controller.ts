import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApprovalsService } from './approvals.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller()
export class ApprovalsController {
  constructor(private approvalsService: ApprovalsService) {}

  @Post('tasks/:taskId/approvals')
  async submitOrApprove(
    @Param('taskId') taskId: string,
    @Body() body: { action?: string; status?: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'; comment?: string; level?: string },
    @Request() req,
  ) {
    if (body.action === 'submit' || (!body.status)) {
      return this.approvalsService.submitForReview(taskId, req.user);
    }
    return this.approvalsService.approve(taskId, {
      status: body.status,
      comment: body.comment,
      level: body.level,
    }, req.user);
  }

  @Get('tasks/:taskId/approvals')
  async getHistory(@Param('taskId') taskId: string) {
    return this.approvalsService.getApprovalHistory(taskId);
  }
}
