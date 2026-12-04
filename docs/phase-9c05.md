# Phase 9C.05 — Frontend cleanup and architecture

## Baseline and release rules

Baseline: testing commit 0d5ceb4, workflow 176, all four jobs passed.
Production baseline: 004c429. Keep the existing testing branch and Vercel
project. The approved page compositions, native requests, religious notices,
location privacy and existing quality gates are protected. No new dependencies.

## Implemented candidate

- Split the homepage into hero, prayer panel, tools, methodology, developer
  workspace, FAQ and closing modules.
- Split the planner into hero, timetable, preferences, education, additional
  events, heading, content and snapshot hook modules. Extract the daily
  dashboard, solar journey, methodology, connected tools, FAQ and closing
  sections into dedicated modules.
- Move common civil-date/event parsing, formatting, location query construction
  and native JSON transport to the product layer. Retain homepage compatibility
  exports; keep distinct response/error semantics in each feature adapter.
- Share device location, clock and schedule-rollover hooks and viewer links.
- Stabilize refresh and settings callbacks; memoize the planner timetable,
  preferences, data-driven sections and both pages' shared header/footer.
- Supply independent hero, educational/methodology, FAQ and closing content
  through server-created React node slots rather than importing those modules
  into the client composition roots.
- Remove the confirmed identical unconditional overflow declaration in the
  homepage cascade. Preserve intentional media, print and artwork rules.
- Add architecture inventory and cross-feature import regression tests,
  shared helper tests and browser performance evidence for both routes.

## Acceptance checklist

| Part                | Candidate evidence                              | Acceptance                                       |
| ------------------- | ----------------------------------------------- | ------------------------------------------------ |
| Repository audit    | Automated source graph, CSS and image inventory | Review output and investigate candidates         |
| Homepage            | Extracted feature components                    | CI and screenshot comparison                     |
| Prayer Times        | Extracted major components and hook             | CI and screenshot comparison                     |
| Shared logic        | Shared product helpers and hooks                | Unit, functional and accuracy tests              |
| CSS                 | Conservative duplicate removal and inventory    | Review cascade and dynamic selectors             |
| React/Next          | Stable callbacks and memoized subtrees          | Measure render and bundle behavior               |
| Assets/performance  | Browser metrics and image inventory             | Establish baseline, review assets and budgets    |
| Final certification | Existing full quality gates plus new checks     | Owner visual review and production authorization |

## Limitations and next checks

The source inventory is based on the TypeScript AST and resolved runtime
imports; computed imports, tooling references and dynamic class construction
need manual review. Unconfirmed selectors or image references are review
candidates, never automatic deletion instructions. Detected runtime cycles and repeated unconditional declarations now fail the
audit. Existing animation dependencies
are demonstrably used through dynamic imports; do not remove them.

Module extraction alone does not make imported modules server components.
The two interactive composition roots retain client state, while independent
content slots originate in the server route modules. Client primitives remain
client components. Measure the resulting bundle rather than assuming savings.
Browser performance samples are lab observations, not field Core Web Vitals. Layout
shift is the observed sum, not the session-window CLS metric; missing LCP
must remain null until an entry is observed. Budgets below use the measured
workflow 180 baseline with explicit headroom. No asset deletion or re-encoding until
references and image fidelity are verified. Full visual comparison and
production acceptance are pending.

## Workflow 179 review

The validated cleanup revision 9024537 passed all four candidate jobs,
21 unit suites (113 tests in the quality job) and 122 browser tests.
The source audit reported 161 files, 146 TypeScript modules, 13 stylesheets,
zero detected runtime import cycles and zero exact repeated unconditional
declarations. These results are limited to the implemented audit scope.

Follow-up: remove two retired page-specific hero selectors, retain the shared
button, badge, layout and surface variants that generate class names at runtime,
and account for CSS references when inventorying images. The four footer
artwork assets are CSS consumers, not unused files. Keep the other brand
variants as a public design asset collection; absence of a literal source
reference is not sufficient grounds to remove them. Other unconfirmed shared
specimen selectors remain review candidates.

Enforce the existing zero-cycle and zero-repeat baseline in the audit. Emit
performance samples into the workflow log as well as the browser report so
they can be reviewed independently without unpacking the large quality artifact.
Do not interpret the observed layout-shift sum as field CLS, or single-run
samples as a proven improvement. No asset or font re-encoding in this increment.

## Workflow 180 evidence and final acceptance candidate

Workflow 180 validated 3c40f4d: all four jobs passed, with 113 unit tests and
122 browser tests in the full quality job. All 161 source files, 146 TS
modules and 13 stylesheets were inventoried. Runtime import cycles and
identical repeated unconditional declarations: zero.

The six remaining unconfirmed selectors were reviewed. HeroPattern in
patterns.tsx generates the center variant; Notice in advanced.tsx generates
success, warning and danger variants, exercised in SystemCatalog. Preserve
these four. MonthCalendar in product.tsx now renders a semantic table, not
the old month grid and day elements. Remove those two obsolete rules from
studio.css. Enforce zero unexplained selectors within the current static
audit scope; future dynamic variants require explicit classification.

All page artwork is referenced; footer artwork is referenced through CSS.
Keep the intentional public brand asset variants. The existing WebP artwork,
responsive Next.js image configuration and font assets are retained without
lossy changes. This is an evidence-based retention decision, not a claim
that every asset is maximally compressed.

### Measured local browser baseline

Homepage desktop/mobile LCP: 108/104 ms; decoded scripts: 532636 bytes,
eight resources. Prayer Times desktop/mobile LCP: 120/88 ms; decoded scripts:
579256 bytes, nine resources. Observed layout-shift sums: 0.004809/0 and
0.010129/0 respectively. These are single-run local CI observations.

### Enforced regression budgets

- Homepage: at most 650 KiB decoded JavaScript and ten script resources.
- Prayer Times: at most 700 KiB decoded JavaScript and eleven script resources.
- Both routes and both existing browser projects: observed LCP at most
  2500 ms and observed layout-shift sum at most 0.1. Require a measured LCP
  and nonzero decoded script bytes; do not silently accept missing metrics.

The byte budgets allow approximately 25% headroom over the measured baseline.
Timing limits intentionally allow CI variability. They are laboratory
guardrails, not a guarantee of field performance, INP or session-window CLS.
Future visual reconstruction must justify any budget change with evidence.

### Release acceptance

The implementation candidate is ready for exact-commit validation. All
eight workstreams retain their acceptance requirements; owner visual
comparison and explicit production promotion approval are still required.
The existing screenshot and accessibility suite must pass, and the
production deployment must be independently verified before release closure.
