import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller()
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get('projects/:projectId/tasks')
  async findAll(
    @Param('projectId') projectId: string,
    @Query('module') module?: string,
    @Query('status') status?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('priority') priority?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Request() req?: any,
  ) {
    return this.tasksService.findAll(projectId, { module, status, assigneeId, priority, page, limit }, req.user);
  }

  @Get('tasks/:id')
  async findById(@Param('id') id: string, @Request() req) {
    return this.tasksService.findById(id, req.user);
  }

  @Post('projects/:projectId/tasks')
  async create(
    @Param('projectId') projectId: string,
    @Body() body: { title: string; description?: string; module: string; status?: string; priority?: string; assigneeId?: string; dueDate?: string; estimatedHours?: number },
    @Request() req,
  ) {
    return this.tasksService.create({ ...body, projectId }, req.user);
  }

  @Patch('tasks/:id')
  async update(
    @Param('id') id: string,
    @Body() body: { title?: string; description?: string; priority?: string; dueDate?: string; estimatedHours?: number; actualHours?: number },
    @Request() req,
  ) {
    return this.tasksService.update(id, body, req.user);
  }

  @Post('tasks/:id/transition')
  async transitionStatus(
    @Param('id') id: string,
    @Body() body: { status: string; comment?: string },
    @Request() req,
  ) {
    return this.tasksService.transitionStatus(id, body.status, req.user, body.comment);
  }

  @Post('tasks/:id/assign')
  async assignTask(
    @Param('id') id: string,
    @Body() body: { assigneeId: string },
    @Request() req,
  ) {
    return this.tasksService.assignTask(id, body.assigneeId, req.user);
  }

  @Post('tasks/:id/dependencies')
  async addDependency(
    @Param('id') id: string,
    @Body() body: { dependsOnTaskId: string; type?: string },
    @Request() req,
  ) {
    return this.tasksService.addDependency(id, body.dependsOnTaskId, body.type || 'BLOCKS', req.user);
  }

  @Delete('tasks/:id/dependencies/:dependencyId')
  async removeDependency(
    @Param('id') id: string,
    @Param('dependencyId') dependencyId: string,
    @Request() req,
  ) {
    return this.tasksService.removeDependency(id, dependencyId, req.user);
  }
}
