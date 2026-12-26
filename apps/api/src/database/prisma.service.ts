import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import type { AppConfig } from '../config/app.config';

export interface DatabaseHealthStatus {
  status: 'up' | 'down';
  configured: boolean;
  latencyMs?: number;
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  private readonly databaseConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const appCfg = configService.get<AppConfig>('app');
    const url = appCfg?.databaseUrl ?? process.env.DATABASE_URL?.trim();
    super(url ? { datasources: { db: { url } } } : undefined);
    this.databaseConfigured = Boolean(url);
  }

  isConfigured(): boolean {
    return this.databaseConfigured;
  }

  async onModuleInit(): Promise<void> {
    if (!this.databaseConfigured) {
      this.logger.warn(
        'DATABASE_URL is not configured; PrismaClient will remain disconnected until configured.',
      );
      return;
    }

    try {
      await this.$connect();
      this.logger.log('Connected to PostgreSQL via Prisma.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Initial PostgreSQL connection failed: ${message}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.databaseConfigured) return;
    await this.$disconnect();
  }

  async checkHealth(): Promise<DatabaseHealthStatus> {
    if (!this.databaseConfigured) {
      return {
        status: 'down',
        configured: false,
      };
    }

    const startedAt = Date.now();
    try {
      await this.$queryRaw`SELECT 1`;
      return {
        status: 'up',
        configured: true,
        latencyMs: Date.now() - startedAt,
      };
    } catch {
      return {
        status: 'down',
        configured: true,
      };
    }
  }
}
