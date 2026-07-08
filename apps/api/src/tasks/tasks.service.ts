import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const PRODUCT_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ['ASSIGNED'],
  ASSIGNED: ['IN_PROGRESS'],
  IN_PROGRESS: ['SUBMITTED_FOR_REVIEW'],
  SUBMITTED_FOR_REVIEW: ['LEAD_APPROVED', 'REJECTED', 'REWORK'],
  LEAD_APPROVED: ['CPO_APPROVED', 'REJECTED'],
  CPO_APPROVED: ['DONE'],
  REJECTED: ['REWORK'],
  REWORK: ['IN_PROGRESS'],
};

const ENGINEERING_TRANSITIONS: Record<string, string[]> = {
  BACKLOG: ['ASSIGNED'],
  ASSIGNED: ['IN_PROGRESS'],
  IN_PROGRESS: ['READY_FOR_REVIEW'],
  READY_FOR_REVIEW: ['LEAD_APPROVED', 'REWORK_REQUESTED'],
  LEAD_APPROVED: ['CTO_APPROVED', 'REWORK_REQUESTED'],
  CTO_APPROVED: ['DONE'],
  DONE: ['REOPENED'],
  REOPENED: ['IN_PROGRESS'],
};

const TRANSITIONS: Record<string, Record<string, string[]>> = {
  PRODUCT: PRODUCT_TRANSITIONS,
  ENGINEERING: ENGINEERING_TRANSITIONS,
};

const PRODUCT_ROLE_TRANSITIONS: Record<string, string[]> = {
  ASSIGNED: ['PM', 'PO'],
  IN_PROGRESS: ['ASSIGNEE'],
  SUBMITTED_FOR_REVIEW: ['ASSIGNEE'],
  LEAD_APPROVED: ['LEAD'],
  CPO_APPROVED: ['CPO'],
  DONE: ['CPO', 'PM'],
  REJECTED: ['LEAD', 'CPO'],
  REWORK: ['ASSIGNEE'],
};

const ENGINEERING_ROLE_TRANSITIONS: Record<string, string[]> = {
  ASSIGNED: ['LEAD'],
  IN_PROGRESS: ['ASSIGNEE'],
  READY_FOR_REVIEW: ['ASSIGNEE'],
  LEAD_APPROVED: ['LEAD'],
  CTO_APPROVED: ['CTO'],
  DONE: ['CTO', 'LEAD'],
  REOPENED: ['QA'],
  REWORK_REQUESTED: ['LEAD', 'CTO'],
};

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAll(projectId: string, filters: {
    module?: string;
    status?: string;
    assigneeId?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }, user: any) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Project not found');

    const where: any = { projectId };
    if (filters.module) where.module = filters.module;
    if (filters.status) where.status = filters.status;
    if (filters.assigneeId) where.assigneeId = filters.assigneeId;
    if (filters.priority) where.priority = filters.priority;

    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const skip = (page - 1) * limit;

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip,
        take: limit,
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          _count: { select: { approvals: true, comments: true, dependencies: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.task.count({ where }),
    ]);

    return { data: tasks, total, page, limit };
  }

  async findById(id: string, user: any) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
        approvals: { include: { reviewer: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' } },
        comments: { include: { author: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' } },
        dependencies: {
          include: {
            dependsOn: { select: { id: true, title: true, status: true } },
          },
        },
        dependents: {
          include: {
            task: { select: { id: true, title: true, status: true } },
          },
        },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(data: {
    title: string;
    description?: string;
    module: string;
    status?: string;
    priority?: string;
    assigneeId?: string;
    projectId: string;
    dueDate?: string;
    estimatedHours?: number;
  }, user: any) {
    const project = await this.prisma.project.findUnique({ where: { id: data.projectId } });
    if (!project) throw new NotFoundException('Project not found');

    const defaultStatus = data.module === 'ENGINEERING' ? 'BACKLOG' : 'DRAFT';
    const allowedModules = ['PRODUCT', 'ENGINEERING', 'DESIGN', 'MARKETING', 'OTHER'];
    if (!allowedModules.includes(data.module)) throw new BadRequestException('Invalid module');

    const task = await this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        module: data.module,
        status: data.status || defaultStatus,
        priority: data.priority || 'MEDIUM',
        assigneeId: data.assigneeId,
        projectId: data.projectId,
        createdById: user.id,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        estimatedHours: data.estimatedHours,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
      },
    });

    await this.logAudit(user.id, 'Task', task.id, null, task, null);
    return task;
  }

  async update(id: string, data: {
    title?: string;
    description?: string;
    priority?: string;
    dueDate?: string;
    estimatedHours?: number;
    actualHours?: number;
  }, user: any) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const oldValue = { ...task };
    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.priority && { priority: data.priority }),
        ...(data.dueDate && { dueDate: new Date(data.dueDate) }),
        ...(data.estimatedHours !== undefined && { estimatedHours: data.estimatedHours }),
        ...(data.actualHours !== undefined && { actualHours: data.actualHours }),
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
      },
    });

    await this.logAudit(user.id, 'Task', task.id, oldValue, updated, null);
    return updated;
  }

  async transitionStatus(id: string, newStatus: string, user: any, comment?: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const transitions = TRANSITIONS[task.module];
    if (!transitions) throw new BadRequestException(`Unknown module: ${task.module}`);

    const allowedNext = transitions[task.status];
    if (!allowedNext || !allowedNext.includes(newStatus)) {
      throw new BadRequestException(`Cannot transition from ${task.status} to ${newStatus} in ${task.module} module`);
    }

    this.checkTransitionPermission(task, newStatus, user);

    const updated = await this.prisma.task.update({
      where: { id },
      data: { status: newStatus },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
      },
    });

    await this.logAudit(user.id, 'Task', task.id, { status: task.status }, { status: newStatus }, null);

    if (comment) {
      await this.prisma.comment.create({
        data: {
          content: comment,
          taskId: id,
          authorId: user.id,
          parentType: 'TASK',
          parentId: id,
        },
      });
    }

    return updated;
  }

  async assignTask(id: string, assigneeId: string, user: any) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const assignee = await this.prisma.user.findUnique({ where: { id: assigneeId } });
    if (!assignee) throw new NotFoundException('Assignee not found');

    const oldAssigneeId = task.assigneeId;
    const updated = await this.prisma.task.update({
      where: { id },
      data: { assigneeId },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      },
    });

    await this.logAudit(user.id, 'Task', task.id, { assigneeId: oldAssigneeId }, { assigneeId }, null);
    return updated;
  }

  async addDependency(id: string, dependsOnTaskId: string, type: string, user: any) {
    if (id === dependsOnTaskId) throw new BadRequestException('Task cannot depend on itself');

    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const dependsOnTask = await this.prisma.task.findUnique({ where: { id: dependsOnTaskId } });
    if (!dependsOnTask) throw new NotFoundException('Dependency task not found');

    const existing = await this.prisma.taskDependency.findUnique({
      where: { taskId_dependsOnTaskId: { taskId: id, dependsOnTaskId } },
    });
    if (existing) throw new BadRequestException('Dependency already exists');

    return this.prisma.taskDependency.create({
      data: { taskId: id, dependsOnTaskId, type: type || 'BLOCKS' },
      include: { dependsOn: { select: { id: true, title: true, status: true } } },
    });
  }

  async removeDependency(id: string, dependencyId: string, user: any) {
    const dependency = await this.prisma.taskDependency.findUnique({ where: { id: dependencyId } });
    if (!dependency || dependency.taskId !== id) throw new NotFoundException('Dependency not found');

    await this.prisma.taskDependency.delete({ where: { id: dependencyId } });
    return { message: 'Dependency removed successfully' };
  }

  private checkTransitionPermission(task: any, newStatus: string, user: any) {
    const isSuperAdmin = user.userRoles?.some((ur: any) => ur.role.name === 'SUPER_ADMIN');
    if (isSuperAdmin) return;

    const userRoles = user.userRoles?.map((ur: any) => ur.role.name) || [];
    const isAssignee = task.assigneeId === user.id;

    const roleTransitions = task.module === 'PRODUCT' ? PRODUCT_ROLE_TRANSITIONS : ENGINEERING_ROLE_TRANSITIONS;
    const allowedRoles = roleTransitions[newStatus];

    if (!allowedRoles) return;

    const hasRole = allowedRoles.some((r: string) => {
      if (r === 'ASSIGNEE') return isAssignee;
      return userRoles.includes(r);
    });

    if (!hasRole) throw new ForbiddenException(`You do not have permission to transition to ${newStatus}`);
  }

  private async logAudit(actorId: string, entityType: string, entityId: string, oldValue: any, newValue: any, ipAddress?: string) {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId,
          entityType,
          entityId,
          oldValue: oldValue ? JSON.stringify(oldValue) : null,
          newValue: newValue ? JSON.stringify(newValue) : null,
          ipAddress,
        },
      });
    } catch (e) {
      // fail silently - audit should not break core flow
    }
  }
}
