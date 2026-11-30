# Phase 01 — Engineering foundation

Owner authorized the initial engineering push and remote build validation.

First GitHub Actions run 46469925279: dependency installation, lockfile generation, Chromium installation, format, lint, strict typecheck, 6 Vitest tests, Next.js production build and 4 Playwright tests passed. Security audit failed with critical GHSA-5xrq-8626-4rwp in Vitest 4.0.18. Vercel reported deployment failure; its private logs were not accessible. This corrective commit upgrades Vitest and pins the Vercel bootstrap installer explicitly.

CI will record the genuine lockfile and formatter patch only after the quality and security gates pass, with no force push. Subsequent CI uses the frozen lockfile and checks committed formatting.

Phase 0 deferred gates: raw API contracts, live reference fixtures, geographical address strategy, authoritative calendar data rights and interactive reference UI validation.

Phase 1 acceptance: installed and pinned dependencies, committed lockfile, formatting, lint, typecheck, unit/property tests, production build, browser tests, dependency security and license review, verified deployment. Calculation services are not yet enabled.
