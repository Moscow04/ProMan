import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll(user: any) {
    const isSuperAdmin = user.userRoles?.some((ur: any) => ur.role.name === 'SUPER_ADMIN');
    const isPo = user.userRoles?.some((ur: any) => ur.role.name === 'PO');

    if (isSuperAdmin) {
      return this.prisma.project.findMany({
        include: {
          _count: { select: { members: true, tasks: true } },
          members: { include: { user: { select: { id: true, name: true, email: true } }, role: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (isPo) {
      return this.prisma.project.findMany({
        where: { ownerId: user.id },
        include: {
          _count: { select: { members: true, tasks: true } },
          members: { include: { user: { select: { id: true, name: true, email: true } }, role: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return this.prisma.project.findMany({
      where: { members: { some: { userId: user.id } } },
      include: {
        _count: { select: { members: true, tasks: true } },
        members: { include: { user: { select: { id: true, name: true, email: true } }, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, user: any) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            role: true,
          },
        },
        tasks: {
          include: {
            assignee: { select: { id: true, name: true, email: true } },
            approvals: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        milestones: { orderBy: { dueDate: 'asc' } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });
    if (!project) throw new NotFoundException('Project not found');

    const canAccess = this.canAccessProject(project, user);
    if (!canAccess) throw new ForbiddenException('Access denied');

    return project;
  }

  async create(data: {
    name: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    budget?: number;
  }, user: any) {
    const project = await this.prisma.project.create({
      data: {
        name: data.name,
        description: data.description,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
        budget: data.budget,
        ownerId: user.id,
        status: 'PLANNING',
        members: {
          create: {
            userId: user.id,
            roleId: await this.getRoleIdByName('PO'),
          },
        },
      },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } }, role: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });
    return project;
  }

  async update(id: string, data: {
    name?: string;
    description?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    budget?: number;
  }, user: any) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');

    const isPo = project.ownerId === user.id;
    const isSuperAdmin = user.userRoles?.some((ur: any) => ur.role.name === 'SUPER_ADMIN');
    if (!isPo && !isSuperAdmin) throw new ForbiddenException('Only the PO or SUPER_ADMIN can update this project');

    return this.prisma.project.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.status && { status: data.status }),
        ...(data.startDate && { startDate: new Date(data.startDate) }),
        ...(data.endDate && { endDate: new Date(data.endDate) }),
        ...(data.budget !== undefined && { budget: data.budget }),
      },
      include: {
        members: { include: { user: { select: { id: true, name: true, email: true } }, role: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async addMember(projectId: string, data: { userId: string; roleName: string }, user: any) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Project not found');

    const isPo = project.ownerId === user.id;
    const isSuperAdmin = user.userRoles?.some((ur: any) => ur.role.name === 'SUPER_ADMIN');
    if (!isPo && !isSuperAdmin) throw new ForbiddenException('Only the PO or SUPER_ADMIN can add members');

    const role = await this.prisma.role.findUnique({ where: { name: data.roleName } });
    if (!role) throw new BadRequestException('Role not found');

    const existingMember = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: data.userId } },
    });
    if (existingMember) throw new BadRequestException('User is already a member');

    return this.prisma.projectMember.create({
      data: { projectId, userId: data.userId, roleId: role.id },
      include: { user: { select: { id: true, name: true, email: true } }, role: true },
    });
  }

  async removeMember(projectId: string, userId: string, user: any) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Project not found');

    const isPo = project.ownerId === user.id;
    const isSuperAdmin = user.userRoles?.some((ur: any) => ur.role.name === 'SUPER_ADMIN');
    if (!isPo && !isSuperAdmin) throw new ForbiddenException('Only the PO or SUPER_ADMIN can remove members');

    if (project.ownerId === userId) throw new BadRequestException('Cannot remove the project owner');

    const member = await this.prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (!member) throw new NotFoundException('Member not found');

    await this.prisma.projectMember.delete({ where: { id: member.id } });
    return { message: 'Member removed successfully' };
  }

  async getHealth(id: string, user: any) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        tasks: {
          include: {
            approvals: true,
            dependencies: true,
          },
        },
        milestones: true,
      },
    });
    if (!project) throw new NotFoundException('Project not found');

    const canAccess = this.canAccessProject(project, user);
    if (!canAccess) throw new ForbiddenException('Access denied');

    const tasks = project.tasks;
    const totalTasks = tasks.length;
    if (totalTasks === 0) return { score: 100, breakdown: { onTimePct: 100, overdueTaskPctNormalized: 0, approvalChainCompletenessPct: 100, riskScoreNormalized: 0, budgetHealthScore: 100 }, status: 'healthy' };

    const doneTasks = tasks.filter(t => t.status === 'DONE' || t.status === 'CTO_APPROVED' || t.status === 'CPO_APPROVED');
    const onTimePct = totalTasks > 0 ? (doneTasks.length / totalTasks) * 100 : 100;

    const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE');
    const overdueTaskPctNormalized = totalTasks > 0 ? (overdueTasks.length / totalTasks) * 100 : 0;

    const tasksWithApprovals = tasks.filter(t => t.approvals.length > 0);
    const approvalChainCompletenessPct = totalTasks > 0 ? (tasksWithApprovals.length / totalTasks) * 100 : 100;

    const highRiskTasks = tasks.filter(t => t.priority === 'CRITICAL' || t.priority === 'HIGH').length;
    const riskScoreNormalized = totalTasks > 0 ? (highRiskTasks / totalTasks) * 100 : 0;

    const budgetUsed = project.budgetSpent || 0;
    const budgetTotal = project.budget || 1;
    const budgetUsagePct = (budgetUsed / budgetTotal) * 100;
    const budgetHealthScore = Math.max(0, 100 - budgetUsagePct);

    const score = Math.round(
      0.30 * onTimePct +
      0.25 * (100 - overdueTaskPctNormalized) +
      0.20 * approvalChainCompletenessPct +
      0.15 * (100 - riskScoreNormalized) +
      0.10 * budgetHealthScore
    );

    const status = score >= 80 ? 'healthy' : score >= 50 ? 'warning' : 'critical';

    return {
      score,
      status,
      breakdown: {
        onTimePct: Math.round(onTimePct),
        overdueTaskPctNormalized: Math.round(overdueTaskPctNormalized),
        approvalChainCompletenessPct: Math.round(approvalChainCompletenessPct),
        riskScoreNormalized: Math.round(riskScoreNormalized),
        budgetHealthScore: Math.round(budgetHealthScore),
      },
    };
  }

  private async getRoleIdByName(name: string): Promise<string> {
    const role = await this.prisma.role.findUnique({ where: { name } });
    if (!role) throw new BadRequestException(`Role ${name} not found`);
    return role.id;
  }

  private canAccessProject(project: any, user: any): boolean {
    const isSuperAdmin = user.userRoles?.some((ur: any) => ur.role.name === 'SUPER_ADMIN');
    if (isSuperAdmin) return true;

    const isPo = project.ownerId === user.id;
    if (isPo) return true;

    const isMember = project.members?.some((m: any) => m.userId === user.id || m.user?.id === user.id);
    return !!isMember;
  }
}
