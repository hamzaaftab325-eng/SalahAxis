# SalahAxis design-system audit — foundation pass

Scope: existing design-system workspace only. The owner has retired the
assembled homepage. No API, engine, data, contract, licensing, deployment or
indexing policy changes are included.

## Findings and decisions

- Brand colors, vector identity, local fonts and existing component previews
  are retained. Hardcoded control sizes, duplicated button markup and
  inconsistent component geometry are replaced with shared tokens and
  typed primitives.
- CSS tokens define spacing, type, control heights, radii, semantic states
  and motion. Use semantic surface and text roles in both themes.
- Use native buttons for actions and anchors for destinations. Shared
  components preserve their native attributes, refs and disabled semantics.
  No simulated controls or new dependency is needed.
- Primitive specimens expose actual form validation, selection, disclosure,
  disabled, reset and status states. They are local UI examples, not data
  from the calculation services.
- Reduced-motion preference disables the orbit control as well as playback.
- Existing product specimens retain their limitations and native API links.

## Component rules

Use the shared Button, ButtonLink, Badge, Field, Switch and PreviewCard.
Use primitives.css for common primitive rules, tokens.css for values,
and studio.css for the catalog layout and existing product-specific styles.
Keep a single token scale; do not create arbitrary values per page.
Use 44px minimum height for normal action controls, 52px for prominent
actions, consistent focus outlines, and text labels for status.
Use native semantics and document every supported state before composing
larger product components.

## Review sources

Actual uploaded StageShow v1.1.1 craft and looks instructions informed
consistent geometry, purposeful spacing, restraint and token reuse.
Its faux-product stage and animation kit are not production UI primitives
and were not imported. Vercel React Best Practices and full-story
verification informed the shared API and verification plan.
WCAG 2.2 is the accessibility reference (https://www.w3.org/TR/WCAG22/).
Automated checks are not a claim of complete conformance.

## Acceptance

The reset revision passed all three jobs. This audit revision must pass
the existing exact formatting, typecheck, lint, unit, browser, security
and API regression gates. New browser tests cover primitive interaction,
validation, reduced motion and responsive screenshots. Visual inspection
and owner acceptance remain required. Future work proceeds one component
family at a time; no assembled homepage or production promotion in this pass.

## Second foundation pass — independent component families

Added a 24-icon vector vocabulary, typed text/select/checkbox controls,
layout utilities, native modal and keyboard tabs, disclosure and notices.
Added reusable circular countdown, prayer rows, true-north bearing and
date display components with explicit unavailable states. The Qibla specimen
uses the unchanged native engine for fixed sample coordinates. No fake prayer
times, device heading or religious content are supplied.

The independent feature directory, feature tile, editorial block and footer
patterns demonstrate composition without assembling a homepage. Motion uses
the existing preference gates and shared transition tokens. The catalog adds
responsive screenshots and interaction tests, retaining existing API tests.
No dependencies or server files changed. StageShow craft and bento guidance
informed the composition; its simulated stage kit is not used for live controls.

Remaining acceptance: exact CI pass, manual review of captured component
screenshots, owner approval, then separate page composition authorization.

## Third foundation pass

Replaced the dialog render callback with native form submission and explicit
confirmation handling; refs are read only in event handlers. Added native
radio, range and multiline input controls, loading states, contextual help,
a compact countdown, schematic daylight arc, reusable Gregorian month
table and code panel. The existing location selection and native request
links remain available. Added separate navigation, hero, bento, trust, FAQ
and grouped footer specimens. Reusable intersection-based reveal and stagger
patterns, entry transitions, press feedback and loading animation respect
the existing motion setting and reduced-motion preference.

These are independently reviewable design-system components, not a new
homepage or completed product integration. The quality gates and manual
visual acceptance remain mandatory. No public data or calculation changes.

## Phase 9C.04 — Final acceptance matrix

The existing no-deployment testing branch reconciles the typography/layout
candidate with the production technical accessibility fixes. The final browser
audit covers Homepage, Prayer Times, Design System, API Explorer, Service
Status and Data Notices at 320, 390, 768, 1440 and 1920 CSS pixels in light
and dark themes. It captures reviewable screenshots at 390 and 1440,
checks document overflow, keyboard skip navigation, single page heading and
uncaught browser errors, and runs axe-core WCAG 2.1 A/AA checks against the
whole document at both screenshot sizes. Existing functional and API tests
remain required.

Axe cannot establish full WCAG conformance or aesthetic acceptance. Review
screenshots for clipped text, alignment, contrast, artwork fidelity, layout
rhythm and focus visibility. Test real keyboard navigation, text enlargement
and reduced motion. Record any exceptions and their disposition before owner
approval. Do not infer an approval from a green build alone.

Production promotion requires successful preflight, check, candidate and
quality jobs for the exact integrated revision and explicit owner authorization.
