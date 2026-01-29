1) Apply DB migration:

   - Using Supabase CLI:
     supabase db push --file supabase/migrations/20260127000001_dayplan_presets.sql

   - Or with psql:
     psql <DB_CONNECTION_STRING> -f supabase/migrations/20260127000001_dayplan_presets.sql

2) Restart backend server (NestJS):

   - In project root:
     cd backend
     npm run build
     npm run start:prod

3) Frontend changes automatically consume `/dayplan/presets` endpoint. No additional config required.

4) Verify:

   - GET /dayplan/presets returns seeded presets
   - DayPlan Generator UI shows presets in selector
   - Auto-generate (preset) produces day plan without low-impact smart questions for small cases

5) Optional: Add or edit presets via Admin → Day Plan Presets card (delete currently implemented; create/update available via API)
