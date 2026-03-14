import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { LeadsModule } from './leads/leads.module';
import { AuthModule } from './auth/auth.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { CallsModule } from './calls/calls.module';
import { SheetsModule } from './sheets/sheets.module';
import { ReportsModule } from './reports/reports.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DialerModule } from './dialer/dialer.module';
import { ActivitiesModule } from './activities/activities.module';
import { SearchService } from './search/search/search.service';
import { AuditService } from './audit/audit/audit.service';
import { ScriptsService } from './scripts/scripts.service';
import { ScriptsController } from './scripts/scripts.controller';

@Module({
  imports: [
    PrismaModule,
    LeadsModule,
    AuthModule,
    CampaignsModule,
    CallsModule,
    SheetsModule,
    ReportsModule,
    NotificationsModule,
    DialerModule,
    ActivitiesModule,
  ],
  controllers: [AppController, ScriptsController],
  providers: [AppService, PrismaService, SearchService, AuditService, ScriptsService],
})
export class AppModule {}
