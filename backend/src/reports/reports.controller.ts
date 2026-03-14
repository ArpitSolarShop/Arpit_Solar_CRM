import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get('agent-performance')
  agentPerformance(@Query('agentId') agentId?: string, @Query('from') dateFrom?: string, @Query('to') dateTo?: string) {
    return this.service.agentPerformance(agentId, dateFrom, dateTo);
  }

  @Get('campaign')
  campaignReport(@Query('campaignId') campaignId?: string) {
    return this.service.campaignReport(campaignId);
  }

  @Get('lead-funnel')
  leadFunnel() { return this.service.leadFunnel(); }

  @Get('source-analysis')
  sourceAnalysis() { return this.service.sourceAnalysis(); }

  @Get('daily-call-volume')
  dailyCallVolume(@Query('days') days?: string) {
    return this.service.dailyCallVolume(Number(days) || 30);
  }
}
