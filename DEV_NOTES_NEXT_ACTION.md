## Next-Action Audit & Materialization - Developer Notes ✅

Summary:
- Implemented deterministic `PackageCompiler` (frontend) and materialization flow in `createOrder()` to ensure Wizard preview matches persisted tasks.
- Added `task_events` append-only table and `package_compile_snapshot` fields in migration file `supabase/migrations/20260128000001_package_compile_and_task_events.sql`.
- Added backend `TasksModule` (`/admin/tasks/events`) which records `task_events` and an integrity-report endpoint.

Local dev steps to validate changes:
1. Upgrade dev dependencies (already patched in `package.json` in this branch):
   - `ts-jest` -> `^30.0.0`, `jest-environment-jsdom` -> `^30.2.0`, `@types/jest` -> `^31.0.0`
   - Run `npm install` after pulling changes.

2. Run database migrations against your Supabase/Postgres instance:
   - Use your existing dev migration workflow (e.g., `supabase db push` / `psql -f ...`).
   - Migration path: `supabase/migrations/20260128000001_package_compile_and_task_events.sql`

3. Start backend and frontend:
   - Backend: (from `backend/`) `npm run start:dev` (or your dev server command)
   - Frontend: `npm run dev`

4. Validate end-to-end behavior:
   - Create an order from Wizard with a start date + package -> verify the preview matches compiled plan.
   - Place the order -> verify order record has `package_compile_id` and `package_compile_snapshot` stored (DB) and tasks were materialized into `order_tasks`.
   - Check `task_events` table for a `TASKS_MATERIALIZED` event.
   - Visit `GET /admin/tasks/integrity-report` to run integrity check.

Troubleshooting:
- If Jest throws a runtime error (e.g., "Cannot read properties of undefined (reading 'bind')"), ensure you've upgraded `ts-jest` to `^30.0.0` and reinstalled node modules. If it persists, run `npm test --detectOpenHandles --runInBand` for more info.

Next priorities:
- Implement server-side transactional `createOrder()` endpoint to compile package, persist snapshot, materialize tasks, and write `task_events` inside a single DB transaction.
- Add E2E test covering Wizard preview -> place order -> DB assertions. (Added `tests/e2e/order-materialization.spec.ts` — skipped unless `E2E_API_BASE` is set)
- Add admin UI for integrity report and a reconciliation job.

If you want, I can implement the server-side transactional create order flow next and add an end-to-end test. 🔧
