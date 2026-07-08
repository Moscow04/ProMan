import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ApprovalsService {
  constructor(private prisma: PrismaService) {}

  async submitForReview(taskId: string, user: any) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });
    if (!task) throw new NotFoundException('Task not found');

    const isAssignee = task.assigneeId === user.id;
    if (!isAssignee) throw new ForbiddenException('Only the assignee can submit for review');

    const allowedSubmissions: Record<string, string[]> = {
      PRODUCT: ['IN_PROGRESS'],
      ENGINEERING: ['IN_PROGRESS'],
    };

    const allowedStatuses = allowedSubmissions[task.module];
    if (!allowedStatuses || !allowedStatuses.includes(task.status)) {
      throw new BadRequestException('Task is not in a submittable state');
    }

    const targetStatus = task.module === 'ENGINEERING' ? 'READY_FOR_REVIEW' : 'SUBMITTED_FOR_REVIEW';
    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: { status: targetStatus },
    });

    await this.prisma.approval.create({
      data: {
        taskId,
        reviewerId: user.id,
        status: 'PENDING',
        level: task.module === 'ENGINEERING' ? 'LEAD' : 'LEAD',
      },
    });

    return updated;
  }

  async approve(taskId: string, data: {
    status: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
    comment?: string;
    level?: string;
  }, user: any) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });
    if (!task) throw new NotFoundException('Task not found');

    const userRoles = user.userRoles?.map((ur: any) => ur.role.name) || [];
    const isSuperAdmin = userRoles.includes('SUPER_ADMIN');

    this.validateApprovalLevel(task, data.level || this.determineLevel(task, userRoles), userRoles, user);

    const approval = await this.prisma.approval.create({
      data: {
        taskId,
        reviewerId: user.id,
        status: data.status,
        comment: data.comment,
        level: data.level || this.determineLevel(task, userRoles),
      },
      include: { reviewer: { select: { id: true, name: true, email: true } } },
    });

    if (data.status === 'APPROVED') {
      await this.handleApproved(task, data.level || this.determineLevel(task, userRoles));
    } else if (data.status === 'REJECTED' || data.status === 'CHANGES_REQUESTED') {
      await this.handleRejected(task, data.status);
    }

    return approval;
  }

  async getApprovalHistory(taskId: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    return this.prisma.approval.findMany({
      where: { taskId },
      include: { reviewer: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  private validateApprovalLevel(task: any, level: string, userRoles: string[], user: any) {
    const isSuperAdmin = userRoles.includes('SUPER_ADMIN');
    if (isSuperAdmin) return;

    if (task.module === 'PRODUCT') {
      if (level === 'LEAD' && !userRoles.includes('LEAD') && !userRoles.includes('PM') && !userRoles.includes('PO')) {
        throw new ForbiddenException('Only Lead, PM, or PO can approve at LEAD level');
      }
      if (level === 'CPO' && !userRoles.includes('CPO') && !userRoles.includes('PO')) {
        throw new ForbiddenException('Only CPO or PO can approve at CPO level');
      }
    }

    if (task.module === 'ENGINEERING') {
      if (level === 'LEAD' && !userRoles.includes('LEAD')) {
        throw new ForbiddenException('Only Lead can approve at LEAD level');
      }
      if (level === 'CTO' && !userRoles.includes('CTO')) {
        throw new ForbiddenException('Only CTO can approve at CTO level');
      }
    }
  }

  private determineLevel(task: any, userRoles: string[]): string {
    if (task.module === 'PRODUCT') {
      if (userRoles.includes('CPO') || userRoles.includes('PO')) return 'CPO';
      return 'LEAD';
    }
    if (task.module === 'ENGINEERING') {
      if (userRoles.includes('CTO')) return 'CTO';
      return 'LEAD';
    }
    return 'LEAD';
  }

  private async handleApproved(task: any, level: string) {
    const transitions: Record<string, string> = {
      'PRODUCT:LEAD': 'LEAD_APPROVED',
      'PRODUCT:CPO': 'CPO_APPROVED',
      'ENGINEERING:LEAD': 'LEAD_APPROVED',
      'ENGINEERING:CTO': 'CTO_APPROVED',
    };

    const newStatus = transitions[`${task.module}:${level}`];
    if (newStatus && task.status !== 'DONE') {
      await this.prisma.task.update({
        where: { id: task.id },
        data: { status: newStatus },
      });
    }

    if (level === 'CPO' || level === 'CTO') {
      await this.prisma.task.update({
        where: { id: task.id },
        data: { status: 'DONE' },
      });
    }
  }

  private async handleRejected(task: any, status: string) {
    const newStatus = status === 'CHANGES_REQUESTED' ? 'REWORK' : 'REJECTED';
    const transitions: Record<string, string> = {
      'SUBMITTED_FOR_REVIEW': newStatus,
      'READY_FOR_REVIEW': status === 'CHANGES_REQUESTED' ? 'REWORK_REQUESTED' : 'REJECTED',
      'LEAD_APPROVED': newStatus,
    };

    const targetStatus = transitions[task.status];
    if (targetStatus) {
      await this.prisma.task.update({
        where: { id: task.id },
        data: { status: targetStatus },
      });
    }
  }
}
