import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  async findAll(@Request() req) {
    return this.projectsService.findAll(req.user);
  }

  @Get(':id')
  async findById(@Param('id') id: string, @Request() req) {
    return this.projectsService.findById(id, req.user);
  }

  @Post()
  async create(@Body() body: { name: string; description?: string; startDate?: string; endDate?: string; budget?: number }, @Request() req) {
    return this.projectsService.create(body, req.user);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: { name?: string; description?: string; status?: string; startDate?: string; endDate?: string; budget?: number }, @Request() req) {
    return this.projectsService.update(id, body, req.user);
  }

  @Post(':id/members')
  async addMember(@Param('id') id: string, @Body() body: { userId: string; roleName: string }, @Request() req) {
    return this.projectsService.addMember(id, body, req.user);
  }

  @Delete(':id/members/:userId')
  async removeMember(@Param('id') id: string, @Param('userId') userId: string, @Request() req) {
    return this.projectsService.removeMember(id, userId, req.user);
  }

  @Get(':id/health')
  async getHealth(@Param('id') id: string, @Request() req) {
    return this.projectsService.getHealth(id, req.user);
  }
}
