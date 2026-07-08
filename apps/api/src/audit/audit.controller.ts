import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('audit')
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  async findAll(
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.auditService.findAll(entityType, entityId, page || 1, limit || 50);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.auditService.findByUser(userId, page || 1, limit || 50);
  }
}
