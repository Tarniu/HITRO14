import { Injectable, Logger, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../../core/database/database.module';

@Injectable()
export class WizardService {
  private readonly logger = new Logger(WizardService.name);
  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  /**
   * Persist compile snapshot in `compiled_plan_snapshots` table and return stored row
   * If idempotencyKey provided and found, return existing
   */
  async persistCompiledSnapshot(params: {
    id: string;
    tenantId?: string;
    packageId: string;
    packageCompileId: string;
    compiledSnapshot: any;
    idempotencyKey?: string;
    createdBy?: string;
  }) {
    const client = await this.pool.connect();
    const now = new Date().toISOString();

    try {
      // If idempotency key provided, try to find existing
      if (params.idempotencyKey) {
        const existing = await client.query(
          'SELECT id, package_id, package_compile_id, compiled_snapshot, idempotency_key, created_at FROM public.compiled_plan_snapshots WHERE idempotency_key = $1 LIMIT 1',
          [params.idempotencyKey]
        );
        if (existing.rows.length > 0) {
          return existing.rows[0];
        }
      }

      const insertSQL = `INSERT INTO public.compiled_plan_snapshots (id, tenant_id, package_id, package_compile_id, compiled_snapshot, idempotency_key, created_by, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, package_id, package_compile_id, compiled_snapshot, idempotency_key, created_at`;

      const values = [
        params.id,
        params.tenantId || 'default',
        params.packageId,
        params.packageCompileId,
        params.compiledSnapshot,
        params.idempotencyKey || null,
        params.createdBy || null,
        now
      ];

      const res = await client.query(insertSQL, values);
      return res.rows[0];
    } catch (e) {
      this.logger.error('Failed to persist compiled snapshot', e);
      throw e;
    } finally {
      client.release();
    }
  }
}
