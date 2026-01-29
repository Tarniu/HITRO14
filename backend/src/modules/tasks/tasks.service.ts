import { Injectable, Inject, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../../core/database/database.module';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  async addTaskEvent(params: { tenantId?: string; orderId?: string; taskId?: string; eventType: string; payload?: any }) {
    const client = await this.pool.connect();
    try {
      const res = await client.query(
        `INSERT INTO public.task_events (tenant_id, order_id, task_id, event_type, payload) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [params.tenantId || null, params.orderId || null, params.taskId || null, params.eventType, params.payload || {}]
      );
      return res.rows[0];
    } catch (e) {
      this.logger.error('Failed to add task event', e);
      throw e;
    } finally {
      client.release();
    }
  }

  async runIntegrityReport() {
    const client = await this.pool.connect();
    try {
      const findings: any[] = [];

      // 1) Paid orders without tasks
      const paidRes = await client.query(`
        SELECT id, order_number, client_id FROM public.orders WHERE (financials->'baseCompensation'->>'paid')::boolean = true AND (array_length((orders->'tasks')::json[],1) IS NULL OR (orders->'tasks')::jsonb = '[]'::jsonb) LIMIT 100
      `);

      // The above query may be adapted; fallback check by tasks table
      const paidNoTasks = await client.query(`
        SELECT o.id AS order_id, o.order_number
        FROM public.orders o
        LEFT JOIN public.order_tasks ot ON ot.order_id = o.id
        WHERE (o.financials->'baseCompensation'->>'paid')::boolean = true
        GROUP BY o.id
        HAVING COUNT(ot.id) = 0
        LIMIT 100
      `);

      paidNoTasks.rows.forEach(r => findings.push({ level: 'critical', orderId: r.order_id, issue: 'PAID_BUT_NO_TASKS' }));

      // 2) Orders with packageId but missing compile snapshot
      const missingSnapshot = await client.query(`
        SELECT id, order_number FROM public.orders WHERE package_id IS NOT NULL AND (package_compile_id IS NULL OR package_compile_snapshot IS NULL) LIMIT 100
      `);
      missingSnapshot.rows.forEach(r => findings.push({ level: 'high', orderId: r.id, issue: 'PACKAGE_MISSING_COMPILE_SNAPSHOT' }));

      // 3) Tasks referencing package but missing package_task_id
      const tasksMissingTemplate = await client.query(`
        SELECT id, order_id FROM public.order_tasks WHERE package_id IS NOT NULL AND package_task_id IS NULL LIMIT 200
      `);
      tasksMissingTemplate.rows.forEach(r => findings.push({ level: 'high', orderId: r.order_id, taskId: r.id, issue: 'TASK_MISSING_TEMPLATE_LINK' }));

      return { runAt: new Date().toISOString(), findings };
    } finally {
      client.release();
    }
  }
}
