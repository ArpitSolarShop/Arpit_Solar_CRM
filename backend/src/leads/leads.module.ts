import { Module } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';
import { LeadsGateway } from './leads.gateway';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [LeadsController],
  providers: [LeadsService, LeadsGateway, PrismaService],
})
export class LeadsModule {}
