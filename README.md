# SalahAxis

Faith. Time. Precision.

Independent Islamic calculation infrastructure, under development. Original TypeScript logic; no PHP, database or production AlAdhan dependency.

## Development

Use Node.js 24.x and pnpm 10.34.6. On the initial bootstrap only, run pnpm install --lockfile-only, then pnpm install --frozen-lockfile. Install the browser with pnpm exec playwright install chromium. Run pnpm dev for local development. For a full production-equivalent quality gate, run node scripts/geography/stage-release.mjs, node scripts/geography/stage-rules.mjs, node scripts/calendar/stage-uaq.mjs, then pnpm check after pnpm format. The build stages pinned data and requires tar, unzip, make and a C compiler; no runtime network dependency is added. Run pnpm audit --audit-level high for security review.

### Fast preflight

After installing the pinned dependencies, enable the tracked hook in your
local clone once:

```sh
git config core.hooksPath .githooks
```

Before committing, run `pnpm format`, stage the intended changes, then run
`pnpm preflight`. The hook rejects unstaged tracked changes and untracked
files, and runs the same formatting, lint, typecheck and unit checks.
Generated ignored outputs are permitted. GitHub API commits bypass local
hooks; the testing branch workflow enforces preflight before the expensive
candidate and quality jobs. Full `pnpm check` and the existing independent
engine, security and API validations remain mandatory.

The lockfile is committed. Quality checks include independent offline numerical validation of the native prayer engine; no live AlAdhan requests are required.

## Hosting

Production is deployed exclusively from GitHub main to the existing Vercel project. Cloudflare Workers is not required or configured.

## Status

- Homepage: foundation status, not prayer timings.
- /status: human-readable API status dashboard; live response, versions, provenance and formatted JSON.
- GET /api/health: reports engineering service status, calculations unavailable.
- Read AGENTS.md and docs/phase-03.md through docs/phase-06.md before development.
- Phase 06 engineering scope: independent Qibla and names-engine probes, recorded candidate research; names/audio not distributed pending review.
