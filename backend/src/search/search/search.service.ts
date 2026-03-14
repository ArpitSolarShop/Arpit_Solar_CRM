import { Injectable, OnModuleInit } from '@nestjs/common';
import { MeiliSearch } from 'meilisearch';

@Injectable()
export class SearchService implements OnModuleInit {
  private client: MeiliSearch;

  constructor() {
    this.client = new MeiliSearch({
      host: 'http://localhost:7700',
      apiKey: 'alpha-search-key',
    });
  }

  async onModuleInit() {
    // Ensure the index exists
    try {
      await this.client.index('leads').updateSettings({
        searchableAttributes: ['name', 'phone', 'email', 'city', 'source'],
        filterableAttributes: ['status', 'score', 'tenantId'],
      });
    } catch (e) {
      console.warn('Meilisearch not ready, skipping index config');
    }
  }

  async indexLead(lead: any) {
    return this.client.index('leads').addDocuments([lead]);
  }

  async searchLeads(query: string, filters?: any) {
    return this.client.index('leads').search(query, {
      filter: filters,
    });
  }

  async deleteLead(leadId: string) {
    return this.client.index('leads').deleteDocument(leadId);
  }
}
