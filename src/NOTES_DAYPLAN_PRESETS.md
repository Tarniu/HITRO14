⚠️ DayPlan Presets - Admin API changes

- Admin access: A new `AdminGuard` is implemented server-side which accepts a real `req.user.type === 'admin'` when an auth middleware is present, and falls back to `x-user-type: admin` header as a temporary convenience. Replace this with a proper auth-based guard when integrating real auth.
- Admin access: A new `AdminGuard` is implemented server-side which requires auth populated by middleware (`req.user.type === 'admin'`). The fallback header `x-user-type` is removed for production safety. For test/e2e convenience, `AuthMiddleware` accepts a `TEST_ADMIN_TOKEN` (env or default `TEST_ADMIN_TOKEN`) which sets `req.user = { type: 'admin' }` in test/CI (set secret `TEST_ADMIN_TOKEN` in CI). Replace this with full auth in production.
- Frontend Admin UI (`DayPlanPresetsManager`) will send `Authorization: Bearer <authToken>` when available in localStorage (`authToken`). Do not rely on `x-user-type` in production.

CI notes:
- GitHub Actions workflow is added (`.github/workflows/ci.yml`) and will run unit tests and Playwright e2e (Playwright installs browsers and runs tests against dev server). Ensure secret `TEST_ADMIN_TOKEN` is set in repository secrets to match CI test token.
- `POST /api/dayplan/presets` and `PUT /api/dayplan/presets/:id` validate `key` (lowercase letters, numbers, - or _) and require `name`.
- Smart question answers are now supported via `POST /api/dayplan/session/:sessionId/answer` which merges answers into the original DTO and regenerates options.
- Prefill mapping extended: `preferredCameraCount` in presets maps to `camera_count` smart question; answering `camera_count` maps back to `preferredCameraCount` in the DTO.

Developer notes:
- If you have a proper auth middleware, replace the temporary `x-user-type` header check with role-based guard.
- Add integration tests and server-side role enforcement when auth is available.
