## Order Wizard - Compiled Snapshot (server-side)

Purpose: provide a single source-of-truth compiled package snapshot used both for preview and for transactional task materialization when an order is placed.

API:
- POST /admin/wizard/compile
  - Body: { packageId, startDate?, idempotencyKey?, createdBy? }
  - Response: { snapshotId, packageCompileId, compiledSnapshot }

DB:
- `compiled_plan_snapshots` table (see `supabase/migrations/20260129000001_compiled_plan_snapshots.sql`)

Frontend changes:
- `ProductionPlanStep` uses server-side compile for preview when `VITE_API_URL` is set and `startDate` provided
- `OrderWizardV3` stores `compiledPlanSnapshot` and `compiledSnapshotId` in `orderData` when date is chosen
- `OrderWizardV3` attaches snapshot to order object passed to `onComplete`
- `ClientDashboard.handleCreateOrder` creates order via `POST /admin/orders/transactional` passing `packageCompileSnapshot` and `tasks` mapped from snapshot for deterministic materialization

Testing:
- Backend unit tests for `WizardService` added
- Orders service tests already cover transactional creation

Migration:
- Run: `supabase db push --file supabase/migrations/20260129000001_compiled_plan_snapshots.sql`

Next steps:
- Add missing-info detector to package compiler to produce `missingFields`
- Add SOP metrics hooks to record actual durations and outcomes
