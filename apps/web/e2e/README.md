# E2E Tests (Playwright)

Tests verify the [Enso Ledger MVP Implementation Plan](https://github.com/../.cursor/plans/enso_ledger_mvp_implementation_c4a9e9ee.plan.md) steps.

## Run (no auth)

From repo root or `apps/web`:

```bash
cd apps/web && bun run test:e2e
```

This runs unauthenticated tests: redirects, sign-in page, join page.

## Run with authenticated flows

To run MVP flows that require login (create group → group detail, add expense page):

1. Start the app: `bun run dev` (from repo root).
2. In another terminal, log in once in a browser and save session state, or set up a test user and save `e2e/.auth/user.json` (see Playwright [storage state](https://playwright.dev/docs/auth)).
3. Run: `PLAYWRIGHT_AUTH_STATE=e2e/.auth/user.json bun run test:e2e` (or run the "authenticated" project).

Alternatively, run with UI and log in when prompted:

```bash
bun run test:e2e:ui
```

## What’s covered

- **auth.spec.ts**: Phase 1.3 – Sign-in page, protected route redirects.
- **groups.spec.ts**: Phase 2.2 – Join page.
- **mvp-flows.spec.ts**: Phase 2.1–2.3 – Dashboard, create group (navigates to group detail), group detail, add expense page (requires auth).
