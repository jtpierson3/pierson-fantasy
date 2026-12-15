# Coding Standards

The rules this codebase's code is written and reviewed against. `CONTRIBUTING.md` covers setup and
workflow. Rules that tooling already enforces (lint, formatting, the type checker) are not repeated here.

## Separation of concerns
- **API routes contain only API code:** authenticate, validate input, call a function in `lib/`, and
  return the response. Routes hold no business rules.
- **Business logic lives only in `lib/`**, as small pure functions with tests. Database work that belongs
  to one operation lives together in one `lib/` function, not spread across routes.
- **UI lives in React components.** Presentational components do not touch Prisma, `auth()` or fetching.
- Keeping routes thin is also what makes them easy to put under test later. Today they are verified
  manually and by the build (see Testing).

## Before writing new code
- **Search before creating.** Grep for an existing type or function, and for similar functionality
  that already exists, before writing a new one. Also check for a name that clashes with an existing
  export.
- Check `lib/` for an existing pure-function utility before writing new logic inline.

## Naming and imports
- Spell names out, with no abbreviations. A name says what the thing is or does.
- Do not give a variable the name of a global (`window`, `document`, `name`).
- Imports between files use `@/` paths, not relative paths.

## Types
- When a value has distinct states, model it as a discriminated union with literal types, so
  impossible combinations do not compile.
- When a type's shape already exists, derive it (import it, or use `NonNullable<...>`, `Pick<...>`)
  and do not retype it.

## Auth patterns — always use these, never hand-roll
- `lib/apiAuth.ts`: `requireUser()` / `requireSiteAdmin()` — for routes a logged-in person calls
  directly (Clerk session-based)
- `lib/automationAuth.ts`: `requireAutomationSecret(req)` — for scheduled/machine-triggered
  routes (bearer token), e.g. anything called by a Python/GitHub Actions script
- **Any new automation route MUST be covered by `proxy.ts`'s public routes matcher**, or
  Clerk will intercept the unauthenticated request and return a misleading 404 before it reaches
  the route handler. Currently public: `/sign-in`, `/api/webhooks`, `/api/sportmonks`,
  `/api/sync(.*)`, `/api/survivor`, `/api/waivers`, `/api/transfer-and-waiver-processing`,
  `/api/admin/api-usage/rollup`. New automation routes should live under `/api/sync/...` where
  possible, since that prefix is already covered.

## Critical data-correctness pattern: real match data over stored defaults
**Always trust match-specific / event-specific data over a player's general stored defaults.**
`Player.position_id` / `Player.detailed_position_id` are general fallback fields and can be stale
or wrong for a specific match. Wherever position matters for a SPECIFIC match/gameweek — scoring
calculation, real-match lineup rendering, auto-substitution — use
`PlayerMatchStats.positionPlayedId` (captured live from Sportmonks per-match data) instead. This
class of bug has been found and fixed independently in multiple places in this codebase.

GK detection specifically: Sportmonks sometimes returns `24` (the broad "Goalkeeper" type) as the
value in a match's `positionPlayedId` field, not a real detailed sub-position. Treat
`positionPlayedId === 24` as authoritative GK detection for match context, regardless of what the
player's stored `position_id` says. See `app/dashboard/fixtures/[id]/RealMatchView.tsx`.

Note: `prisma/schema.prisma` itself mixes camelCase (`positionPlayedId`) and snake_case
(`position_id`, `detailed_position_id`) field naming — this is real, not a typo; don't "fix" the
casing without checking both API code and DB columns.

## Slot-assignment / matching logic: process fixed before flexible
Any algorithm that assigns players to position "slots" (some FIXED to one specific position, some
FLEXIBLE across a small set) must process FIXED slots first, then FLEXIBLE slots with whoever's
left. Processing in the opposite order (or naively, by highest score first) can "strand" a
narrowly-eligible player when a flexible slot greedily claims someone who had other options. This
logic lives in `lib/autoSubstitution.ts`, `lib/lineupAssignment.ts`, and
`lib/realMatchLineupAssignment.ts` — three related but distinct files, not duplicates of each
other. Any future slot-matching logic should follow this same pattern from the start.

## Timezone handling
Always compute date-grouping/comparison logic using UTC-explicit methods (`getUTCFullYear()`,
`getUTCMonth()`, etc.), never local-timezone methods (`getFullYear()`, `getMonth()`), when working
with stored timestamps. `lib/apiUsageRollup.ts` does this correctly for its grouping logic — but
note it currently uses a non-UTC `cutoff.setMonth(cutoff.getMonth() - monthsToKeep)` for its
retention cutoff, a latent inconsistency worth fixing if touching that file.

## Sportmonks integration notes
- Base URL: `https://api.sportmonks.com/v3/football` (`lib/sportmonks.ts`)
- Always verify field names/response shapes against REAL API responses before writing parsing
  code — assumed field names and include paths have turned out subtly wrong before. When in
  doubt, fetch one real example and inspect it before writing code against an assumed shape.
- API call budget is tracked in `ApiCallLog`/`ApiUsageMonthlySummary` (`lib/apiCallBudget.ts`) —
  any new Sportmonks-calling code should log its usage via `logApiCall()` with an appropriate
  `ApiCallSource` enum value (defined in `prisma/schema.prisma`).
- Starter tier subscription covers a limited set of leagues — do not assume broader data access
  without verifying against the actual subscription scope.
- Rate limit on the `football-starter` plan is **2000 calls per entity, per hour** (per-entity
  buckets, not one global bucket) — keep this in mind when adding bulk/backfill sync code.

## Testing philosophy
- Pure business logic goes in `lib/`, gets real unit tests (Vitest) covering edge cases —
  reference examples: `lib/autoSubstitution.test.ts`, `lib/scoringCalculation.test.ts`,
  `lib/waiverWindowCalculation.test.ts`, `lib/transferBidResolution.test.ts`,
  `lib/transferCascade.test.ts`
- Testing scope is split across two Vitest projects (`vitest.config.ts`):
  - `lib` (node): pure business logic in `lib/*.test.ts`, and UI-only helpers in `app/**/*.helpers.test.ts`.
  - `ui` (jsdom + Testing Library): shared UI primitives and hooks get real tests in `*.test.tsx`.
    Feature pages get a smoke render at most.
- API routes are NOT unit tested (deliberate scope decision for this project's size) - verification
  there is manual/build-time
- When in doubt about a non-trivial algorithm's correctness, write the test FIRST with a concrete
  example, especially for anything involving "maximize X across a set of choices" — this project
  has caught real bugs in greedy-first-guess algorithms this way
- Test boundaries exactly: at the boundary, just before it and just after it.
- Build expected values from the fixture, not by retyping the same literal.
- A test's name says what it asserts.

## Migrating a page to primitives and tokens
Spec: `docs/specs/ui-styling-overhaul.md`; decisions in ADRs 0001-0003; vocabulary in `GLOSSARY.md`.
Reference page: `app/dashboard/sidelined/`. Copy its shape.
- **Done when:** no raw palette colors, no inline `style` outside color components, no hand-rolled
  modals, correct in light and dark, repeated class strings gone, about 300 lines or fewer per file.
- **Page folder shape:**
    - `page.tsx`: thin. A `Suspense` boundary and a small local skeleton built from `Skeleton`; no data code.
  - `<Feature>Container.tsx`: loads data (async server component) or owns state and API calls
    (`'use client'`), then hands plain props to the view.
  - `<Feature>View.tsx` and smaller PascalCase pieces: presentational. No Prisma, no `auth()`, no fetching.
- **Logic placement:** mapping or grouping of data goes in `lib/<feature>View.ts` with a test. UI-only
  decisions (a label, a variant, a sort) go in `<Component>.helpers.ts` with a
  `<Component>.helpers.test.ts`. Keep helpers free of CSS imports so they run in node.
- **Styling:** use tokens and primitives. A class string of four or more utilities, or one used in more
  than one place, goes in a single `<Feature>.module.css` for the folder; short one-offs stay inline.
  A module class beats Tailwind utilities, so don't rely on `classNames()` to override one.
- **Before adding a class to a CSS module:** search the other `*.module.css` files and
  `app/globals.css` for the same declarations. If the styles already exist, or a second feature
  would use them, promote them to a shared place (a primitive in `app/components/ui/`, or
  `globals.css`) instead of copying them.
- **Missing primitive:** create it in `app/components/ui/` with a test, a CSS module if needed, and a
  `GLOSSARY.md` entry. Dates use `LocalDate`, loading states use `Skeleton`, open/close sections use `Expandable`.
- **Commit order:** primitives and tokens first; then styling with no structural change; then the
  container/view split with tests; class-string consolidation as its own commit. PR says "Closes #N".
- **Verify:** `npm run lint` shows no palette or inline-style warnings on the files you touched,
  `npm run test` and `npm run build` pass, then check both themes by eye on `npm run dev`.
