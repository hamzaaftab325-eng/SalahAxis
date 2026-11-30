# SalahAxis

Faith. Time. Precision.

Independent Islamic calculation infrastructure, under development. Original TypeScript logic; no PHP, database or production AlAdhan dependency.

## Development

Use Node.js 24.x and pnpm 10.34.6. On the initial bootstrap only, run pnpm install --lockfile-only, then pnpm install --frozen-lockfile. Install the browser with pnpm exec playwright install chromium. Run pnpm dev for local development, and pnpm check for all quality gates after pnpm format. Run pnpm audit --audit-level high for security review.

The initial CI run captures the actual lockfile and formatting changes for review. Phase 1 remains open until all checks, committed lockfile and deployment verification pass.

## Status

- Homepage: foundation status, not prayer timings.
- GET /api/health: reports engineering service status, calculations unavailable.
- Read AGENTS.md and docs/phase-01.md before development.
