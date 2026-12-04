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
candidates, never automatic deletion instructions. Cycle reporting is
informational until each cycle is classified. Existing animation dependencies
are demonstrably used through dynamic imports; do not remove them.

Module extraction alone does not make imported modules server components.
The two interactive composition roots retain client state, while independent
content slots originate in the server route modules. Client primitives remain
client components. Measure the resulting bundle rather than assuming savings. Browser
performance samples are lab observations, not field Core Web Vitals. Layout
shift is the observed sum, not the session-window CLS metric; missing LCP
must remain null. Establish repeatable budgets after reviewing the first
samples, not by inventing scores. No asset deletion or re-encoding until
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
