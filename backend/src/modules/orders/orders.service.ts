import { Injectable, Inject, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../../core/database/database.module';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  /**
   * Creates an order and materializes tasks inside a single DB transaction.
   * Expects `payload.tasks` to be an array of tasks already compiled (id, title, status, templateId etc).
   */
  async createOrderTransactional(payload: {
    id: string;
    tenantId: string;
    clientId: string;
    clientName: string;
    packageId?: string | null;
    packageCompileId?: string | null;
    packageCompileSnapshot?: any | null;
    startDate?: string | null;
    status?: string;
    tasks?: Array<any>;
  }) {
    // If packageId provided but tasks not provided, compile server-side
    if (payload.packageId && (!payload.tasks || payload.tasks.length === 0)) {
      try {
        // Lazy require to avoid cycles
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { compilePackageServer } = require('./package-compiler');
        const compiled = compilePackageServer(payload.packageId, payload.startDate || new Date().toISOString());
        payload.packageCompileId = compiled.id;
        payload.packageCompileSnapshot = compiled;
        // Convert compiled tasks to DB task shape expected by insertion block
        payload.tasks = compiled.tasks.map((t: any) => ({
          id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          template_id: t.packageTaskId,
          title: t.name,
          status: 'not_started',
          assigned_to: null,
          assignee_name_snapshot: null
        }));
      } catch (e) {
        this.logger.error('Failed to compile package on server', e);
        throw e;
      }
    }
    const client = await this.pool.connect();
    const now = new Date().toISOString();
    try {
      await client.query('BEGIN');

      const orderInsertSQL = `INSERT INTO public.orders (id, tenant_id, client_id, client_name_snapshot, package_id, package_compile_id, package_compile_snapshot, status, created_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`;
      const orderValues = [
        payload.id,
        payload.tenantId,
        payload.clientId,
        payload.clientName,
        payload.packageId || null,
        payload.packageCompileId || null,
        payload.packageCompileSnapshot || null,
        payload.status || 'draft',
        now,
        now,
      ];

      await client.query(orderInsertSQL, orderValues);

      if (payload.tasks && payload.tasks.length > 0) {
        const insertTasksSQL = `INSERT INTO public.order_tasks (id, tenant_id, order_id, assigned_to, template_id, title, status, assignee_name_snapshot, created_at, updated_at) VALUES `;
        // Build values and param list
        const params: any[] = [];
        const rows: string[] = [];
        payload.tasks.forEach((t, idx) => {
          const base = idx * 10;
          rows.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10})`);
          params.push(
            t.id,
            payload.tenantId,
            payload.id,
            t.assigned_to || null,
            t.template_id || (t.templateId || 'custom'),
            t.title,
            t.status || 'not_started',
            t.assignee_name_snapshot || t.ownerName || null,
            now,
            now
          );
        });

        const finalTasksSQL = insertTasksSQL + rows.join(',');
        await client.query(finalTasksSQL, params);
      }

      // Insert task event: TASKS_MATERIALIZED
      await client.query(
        `INSERT INTO public.task_events (tenant_id, order_id, event_type, payload) VALUES ($1, $2, $3, $4)`,
        [payload.tenantId, payload.id, 'TASKS_MATERIALIZED', { count: payload.tasks ? payload.tasks.length : 0, compileId: payload.packageCompileId || null, packageId: payload.packageId || null }]
      );

      await client.query('COMMIT');
      return { success: true, orderId: payload.id };
    } catch (e) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to create transactional order', e);
      throw e;
    } finally {
      client.release();
    }
  }
}
