import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CallType, CallStatus } from '@prisma/client';

@Injectable()
export class DialerService {
  constructor(private prisma: PrismaService) {}

  /**
   * Retrieves the next best lead based on score, priority, and campaign logic.
   * Fulfills "Predictive/Preview" requirement from Antigravity Thought 1.
   */
  async getNextLead(campaignId: string, agentId: string) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new NotFoundException('Campaign not found');

    // Priority Queue Logic: sort by score DESC, then priority ASC
    const lead = await this.prisma.lead.findFirst({
      where: {
        campaignId,
        status: 'NEW', // Only dial new leads
        isDnc: false,
      },
      orderBy: [
        { score: 'desc' },
        { priority: 'asc' },
        { createdAt: 'asc' },
      ],
    });

    if (!lead) return null;

    // In a real predictive dialer, we might lock this lead for this agent
    return lead;
  }

  /**
   * Starts a call with simulated AMD (Answering Machine Detection).
   */
  async startCall(leadId: string, agentId: string, mode: CallType = 'PREVIEW') {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException('Lead not found');

    // Simulated AMD: 20% chance of being a machine
    const isAmd = Math.random() < 0.2;
    const status = isAmd ? CallStatus.FAILED : CallStatus.IN_PROGRESS;

    const call = await this.prisma.call.create({
      data: {
        tenantId: lead.tenantId,
        leadId,
        agentId,
        campaignId: lead.campaignId,
        phoneDialed: lead.phone,
        callType: mode,
        status,
        startedAt: new Date(),
        isAmd,
        notes: isAmd ? 'AMD detected: Answering Machine' : 'Call connected',
      },
    });

    // Update lead status
    await this.prisma.lead.update({
      where: { id: leadId },
      data: { 
        status: isAmd ? 'NEW' : 'CONTACTED',
        lastContactedAt: new Date(),
      },
    });

    return { call, isAmd };
  }

  async endCall(callId: string, dispositionId: string, notes?: string) {
    const call = await this.prisma.call.findUnique({ where: { id: callId } });
    if (!call) throw new NotFoundException('Call not found');

    const endedAt = new Date();
    const duration = call.startedAt ? Math.floor((endedAt.getTime() - call.startedAt.getTime()) / 1000) : 0;

    return this.prisma.call.update({
      where: { id: callId },
      data: {
        status: CallStatus.COMPLETED,
        dispositionId,
        notes,
        endedAt,
        durationSeconds: duration,
        talkTimeSeconds: duration, // Simplification
      },
    });
  }
}
