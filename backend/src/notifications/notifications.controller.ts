import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

@Controller()
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  // ── Notifications ──
  @Get('notifications')
  findAll(@Query('recipientId') recipientId?: string) { return this.service.findAll(recipientId); }

  @Get('notifications/unread/:userId')
  findUnread(@Param('userId') userId: string) { return this.service.findUnread(userId); }

  @Post('notifications')
  create(@Body() body: any) { return this.service.create(body); }

  @Patch('notifications/:id/read')
  markRead(@Param('id') id: string) { return this.service.markRead(id); }

  @Patch('notifications/read-all/:userId')
  markAllRead(@Param('userId') userId: string) { return this.service.markAllRead(userId); }

  // ── Suppressions (DNC) ──
  @Get('suppressions')
  findAllSuppressions() { return this.service.findAllSuppressions(); }

  @Post('suppressions')
  addSuppression(@Body() body: any) { return this.service.addSuppression(body); }

  @Get('suppressions/check/:phone')
  checkDnc(@Param('phone') phone: string) { return this.service.checkDnc(phone); }

  @Delete('suppressions/:id')
  removeSuppression(@Param('id') id: string) { return this.service.removeSuppression(id); }

  // ── Audit Logs ──
  @Get('audit-logs')
  getAuditTrail(@Query('entityType') entityType?: string, @Query('entityId') entityId?: string) {
    return this.service.getAuditTrail(entityType, entityId);
  }

  @Post('audit-logs')
  logAction(@Body() body: any) { return this.service.logAction(body); }
}
