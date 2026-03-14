import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  // ── Agent Performance Report ──
  async agentPerformance(agentId?: string, dateFrom?: string, dateTo?: string) {
    const where: any = {};
    if (agentId) where.agentId = agentId;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const agents = await this.prisma.user.findMany({
      where: { role: { in: ['AGENT', 'TEAM_LEAD'] }, ...(agentId ? { id: agentId } : {}) },
      select: { id: true, firstName: true, lastName: true, role: true, agentStatus: true },
    });

    const results = [];
    for (const agent of agents) {
      const [totalCalls, completedCalls, totalTalkTime, assignedLeads, convertedLeads] = await Promise.all([
        this.prisma.call.count({ where: { agentId: agent.id, ...where } }),
        this.prisma.call.count({ where: { agentId: agent.id, status: 'COMPLETED', ...where } }),
        this.prisma.call.aggregate({ where: { agentId: agent.id, ...where }, _sum: { talkTimeSeconds: true } }),
        this.prisma.lead.count({ where: { assignedTo: agent.id } }),
        this.prisma.lead.count({ where: { assignedTo: agent.id, status: 'CONVERTED' } }),
      ]);

      results.push({
        agent: { id: agent.id, name: `${agent.firstName} ${agent.lastName}`, role: agent.role, status: agent.agentStatus },
        metrics: {
          totalCalls,
          completedCalls,
          answerRate: totalCalls > 0 ? ((completedCalls / totalCalls) * 100).toFixed(1) + '%' : '0%',
          totalTalkTime: totalTalkTime._sum.talkTimeSeconds || 0,
          avgTalkTime: totalCalls > 0 ? Math.round((totalTalkTime._sum.talkTimeSeconds || 0) / totalCalls) : 0,
          assignedLeads,
          convertedLeads,
          conversionRate: assignedLeads > 0 ? ((convertedLeads / assignedLeads) * 100).toFixed(1) + '%' : '0%',
        },
      });
    }
    return results;
  }

  // ── Campaign Report ──
  async campaignReport(campaignId?: string) {
    const campaigns = await this.prisma.campaign.findMany({
      where: campaignId ? { id: campaignId } : undefined,
      include: { _count: { select: { leads: true, calls: true, campaignAgents: true } } },
    });

    const results = [];
    for (const campaign of campaigns) {
      const [answeredCalls, convertedLeads, totalTalkTime] = await Promise.all([
        this.prisma.call.count({ where: { campaignId: campaign.id, status: 'COMPLETED' } }),
        this.prisma.lead.count({ where: { campaignId: campaign.id, status: 'CONVERTED' } }),
        this.prisma.call.aggregate({ where: { campaignId: campaign.id }, _sum: { talkTimeSeconds: true } }),
      ]);

      results.push({
        campaign: { id: campaign.id, name: campaign.name, status: campaign.status, type: campaign.type },
        metrics: {
          totalLeads: campaign._count.leads,
          totalCalls: campaign._count.calls,
          answeredCalls,
          answerRate: campaign._count.calls > 0 ? ((answeredCalls / campaign._count.calls) * 100).toFixed(1) + '%' : '0%',
          convertedLeads,
          conversionRate: campaign._count.leads > 0 ? ((convertedLeads / campaign._count.leads) * 100).toFixed(1) + '%' : '0%',
          totalTalkTime: totalTalkTime._sum.talkTimeSeconds || 0,
          assignedAgents: campaign._count.campaignAgents,
        },
      });
    }
    return results;
  }

  // ── Lead Funnel ──
  async leadFunnel() {
    const statuses = ['NEW', 'CONTACTED', 'FOLLOW_UP', 'INTERESTED', 'NEGOTIATION', 'CONVERTED', 'LOST', 'DNC'];
    const funnel: any = {};
    for (const status of statuses) {
      funnel[status] = await this.prisma.lead.count({ where: { status: status as any } });
    }
    return { funnel, total: Object.values(funnel).reduce((a: number, b: any) => a + b, 0) };
  }

  // ── Source Analysis ──
  async sourceAnalysis() {
    const leads = await this.prisma.lead.groupBy({
      by: ['source'],
      _count: true,
      orderBy: { _count: { source: 'desc' } },
    });
    return leads.map(l => ({ source: l.source || 'Unknown', count: l._count }));
  }

  // ── Daily Call Volume ──
  async dailyCallVolume(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const calls = await this.prisma.call.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, status: true },
    });

    const dayMap: any = {};
    calls.forEach(c => {
      const day = c.createdAt.toISOString().split('T')[0];
      if (!dayMap[day]) dayMap[day] = { total: 0, completed: 0 };
      dayMap[day].total++;
      if (c.status === 'COMPLETED') dayMap[day].completed++;
    });

    return Object.entries(dayMap).map(([date, data]: any) => ({ date, ...data })).sort((a, b) => a.date.localeCompare(b.date));
  }
}
