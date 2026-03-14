import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';

@Controller('campaigns')
export class CampaignsController {
  constructor(private service: CampaignsService) {}

  @Get()
  findAll() { return this.service.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Post()
  create(@Body() body: any) { return this.service.create(body); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.service.update(id, body); }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) { return this.service.updateStatus(id, body.status); }

  @Post(':id/agents')
  assignAgent(@Param('id') id: string, @Body() body: { agentId: string; dailyTarget?: number }) {
    return this.service.assignAgent(id, body.agentId, body.dailyTarget);
  }

  @Delete(':id/agents/:agentId')
  removeAgent(@Param('id') id: string, @Param('agentId') agentId: string) {
    return this.service.removeAgent(id, agentId);
  }

  @Get(':id/stats')
  getStats(@Param('id') id: string) { return this.service.getStats(id); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.service.remove(id); }
}
