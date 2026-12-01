# SalahAxis

Faith. Time. Precision.

Independent Islamic calculation infrastructure, under development. Original TypeScript logic; no PHP, database or production AlAdhan dependency.

## Development

Use Node.js 24.x and pnpm 10.34.6. On the initial bootstrap only, run pnpm install --lockfile-only, then pnpm install --frozen-lockfile. Install the browser with pnpm exec playwright install chromium. Run pnpm dev for local development, and pnpm check for all quality gates after pnpm format. Run pnpm audit --audit-level high for security review.

The lockfile is committed. Quality checks include independent offline numerical validation of the native prayer engine; no live AlAdhan requests are required.

## Hosting

Production is deployed exclusively from GitHub main to the existing Vercel project. Cloudflare Workers is not required or configured.

## Status

- Homepage: foundation status, not prayer timings.
- GET /api/health: reports engineering service status, calculations unavailable.
- Read AGENTS.md, docs/phase-03.md and docs/phase-04.md before development.
