import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Lead, LeadStatus } from '@prisma/client';
import { LeadsGateway } from './leads.gateway';
import { ActivitiesService } from '../activities/activities.service';
import { SearchService } from '../search/search/search.service';
import { AuditService } from '../audit/audit.service';

// Default tenant for development (auto-created on first request)
const DEV_TENANT_ID = 'dev-tenant-001';

@Injectable()
export class LeadsService {
  constructor(
    private prisma: PrismaService,
    private leadsGateway: LeadsGateway,
    private activities: ActivitiesService,
    private search: SearchService,
    private audit: AuditService,
  ) {}



  /**
   * Ensure a default tenant exists for development
   */
  private async ensureDevTenant(): Promise<string> {
    const existing = await this.prisma.tenant.findUnique({
      where: { id: DEV_TENANT_ID },
    });
    if (!existing) {
      await this.prisma.tenant.create({
        data: {
          id: DEV_TENANT_ID,
          name: 'Alpha Development',
          subdomain: 'dev',
          plan: 'STARTER',
          maxAgents: 100,
        },
      });
    }
    return DEV_TENANT_ID;
  }

  async findAll() {
    return this.prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.lead.findUnique({
      where: { id },
      include: {
        calls: true,
        followups: true,
        notes: true,
        activities: true,
        callbacks: true,
      },
    });
  }

  async create(data: any) {
    const tenantId = await this.ensureDevTenant();
    const lead = await this.prisma.lead.create({
      data: {
        tenantId,
        firstName: data.firstName || data.name || 'Unknown',
        lastName: data.lastName || null,
        name: data.name || data.firstName || 'Unknown',
        phone: data.phone || '',
        phoneSecondary: data.phoneSecondary || null,
        email: data.email || null,
        company: data.company || null,
        source: data.source || null,
        status: data.status || LeadStatus.NEW,
        score: data.score || 0,
        priority: data.priority || 1,
        city: data.city || null,
        state: data.state || null,
        customFields: data.customFields || {},
      },
    });
    this.leadsGateway.broadcastUpdate('leadCreated', lead);
    await this.activities.log(lead.id, 'SYSTEM', 'LEAD_CREATED', `Lead ${lead.name} was created via API/Manual entry.`);
    await this.search.indexLead(lead);
    await this.audit.record({
      tenantId: lead.tenantId,
      entityType: 'LEAD',
      entityId: lead.id,
      action: 'CREATE',
      newValues: lead,
    });
    return lead;
  }


  async update(id: string, data: any) {
    const lead = await this.prisma.lead.update({
      where: { id },
      data,
    });
    this.leadsGateway.broadcastUpdate('leadUpdated', lead);
    await this.activities.log(id, 'SYSTEM', 'LEAD_UPDATED', `Lead ${lead.name} was updated. Status: ${lead.status}`);
    await this.search.indexLead(lead);
    await this.audit.record({
      tenantId: lead.tenantId,
      entityType: 'LEAD',
      entityId: lead.id,
      action: 'UPDATE',
      newValues: lead,
    });
    return lead;
  }



  async remove(id: string) {
    const lead = await this.prisma.lead.delete({
      where: { id },
    });
    this.leadsGateway.broadcastUpdate('leadDeleted', { id });
    await this.search.deleteLead(id);
    await this.audit.record({
      tenantId: lead.tenantId,
      entityType: 'LEAD',
      entityId: id,
      action: 'DELETE',
      oldValues: lead,
    });
    return lead;
  }


  async importLeads(buffer: Buffer, filename: string, mimetype: string) {
    const tenantId = await this.ensureDevTenant();
    let rawData: any[] = [];

    // Parse Markdown
    if (filename.endsWith('.md')) {
      const content = buffer.toString('utf8');
      
      // Parse Markdown Tables: | Name | Phone | Email |
      const tableRows = content.split('\n').filter(line => line.trim().startsWith('|'));
      if (tableRows.length > 2) {
        const headers = tableRows[0].split('|').map(h => h.trim().toLowerCase()).filter(h => h);
        for (let i = 2; i < tableRows.length; i++) {
          const cells = tableRows[i].split('|').map(c => c.trim()).filter((_, index, arr) => index > 0 && index < arr.length - 1);
          if (cells.length === headers.length) {
            const rowObj: any = {};
            headers.forEach((h, idx) => { rowObj[h] = cells[idx] });
            rawData.push(rowObj);
          }
        }
      } else {
        // Parse Markdown Lists
        const listItems = content.split('\n').filter(line => line.trim().startsWith('-') || line.trim().startsWith('*'));
        listItems.forEach(item => {
          const rowObj: any = {};
          const pairs = item.replace(/^[\-\*]\s*/, '').split(',');
          pairs.forEach(pair => {
            const [key, val] = pair.split(':').map(s => s.trim());
            if (key && val) rowObj[key.toLowerCase()] = val;
          });
          rawData.push(rowObj);
        });
      }
    } else {
      // Parse CSV / Excel
      try {
        const xlsx = require('xlsx');
        const workbook = xlsx.read(buffer, { type: 'buffer' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        rawData = xlsx.utils.sheet_to_json(worksheet, { defval: '' });
      } catch (err) {
        throw new Error('Failed to parse Excel/CSV file.');
      }
    }

    // Process and Validate
    const leadsToInsert = [];
    let skipped = 0;

    for (const row of rawData) {
      const nameKey = Object.keys(row).find(k => k.toLowerCase().includes('name') || k.toLowerCase() === 'lead');
      const name = nameKey ? row[nameKey] : null;

      const phoneKey = Object.keys(row).find(k => 
        k.toLowerCase().includes('phone') || 
        k.toLowerCase().includes('number') || 
        k.toLowerCase().includes('mobile') ||
        k.toLowerCase().includes('contact')
      );
      const phone = phoneKey ? String(row[phoneKey]) : null;

      if (!name || !phone) {
        skipped++;
        continue;
      }

      const emailKey = Object.keys(row).find(k => k.toLowerCase().includes('email'));
      const email = emailKey ? String(row[emailKey]) : null;

      const sourceKey = Object.keys(row).find(k => k.toLowerCase().includes('source'));
      const source = sourceKey ? String(row[sourceKey]) : 'File Import';

      leadsToInsert.push({
        tenantId,
        firstName: name,
        name,
        phone,
        email,
        source,
        status: LeadStatus.NEW,
        priority: 1,
      });
    }

    if (leadsToInsert.length === 0) {
      return { success: false, message: 'No valid leads found. Name and Number are required.' };
    }

    // Bulk Insert
    await this.prisma.lead.createMany({
      data: leadsToInsert,
      skipDuplicates: true,
    });

    // Notify Frontend
    this.leadsGateway.broadcastUpdate('leadsImported', { count: leadsToInsert.length });

    return { 
      success: true, 
      message: `Successfully imported ${leadsToInsert.length} leads.`,
      skipped
    };
  }
}
