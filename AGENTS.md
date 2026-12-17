<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Pierson Fantasy — Project Context

## What this is
A dual-purpose fantasy sports app (Next.js 16, App Router, TypeScript) covering:
- Fantasy Football (Premier League) — rosters, waivers, transfer funds, live scoring, auto-substitution
- Survivor fantasy league (separate module)

Stack: Next.js 16 + TypeScript, Prisma 7 (`prisma/schema.prisma`, Postgres) + Supabase, Clerk auth,
Vercel Blob storage (`app/api/upload/route.ts`), Sportmonks API (football data), Vercel hosting,
GitHub Actions running Python scripts for scheduled jobs (`.github/workflows/api-usage-rollup.yml`,
`pregameweek-sync.yml`, `process-scoring.yml`, `waiver-processor.yml`).

## Standards and contributing
- Code rules live in `CODING_STANDARDS.md` (loaded through `CLAUDE.md`). Setup, workflow and review
  live in `CONTRIBUTING.md`. Do not duplicate their rules here.

## Commands
- Build: `npm run build`
- Test: `npm run test` (Vitest — `"test": "vitest run"`)
- Dev server: `npm run dev` — use this for local testing, NOT `npm start` (that runs `next start`
  against a stale production build and will not reflect current source edits)
- Node version: use Node 24 (`.nvmrc`). Run `nvm use` before any `npm` or `npx` command; older versions fail
  with a `WebAssembly.Module()` error from Prisma 7.
- Prisma after any schema change: `npx prisma format && npx prisma db push && npx prisma generate`
  — verify the change actually persisted before assuming it's live

## Known environment quirks
- Occasional `Cannot find type definition file for 'X 2'` build errors are local npm/TS cache
  corruption, not a real code bug. Fix: `npm cache clean --force && rm -rf node_modules
  package-lock.json && npm install`. `tsconfig.json` already sets `"types": ["node"]` to reduce
  recurrence.
- `React Hooks purity` lint rule flags `Date.now()`/`new Date()` calls inline in Server Component
  render bodies. For legitimate real-time-window queries (not a render-purity risk in a Server
  Component), an `eslint-disable-next-line react-hooks/purity` with a comment explaining why is
  acceptable.
- One-off diagnostic/admin scripts (run via `npx tsx scripts/whatever.ts`) need explicit env
  loading — static `import` gets hoisted before `dotenv.config()` runs. Use:
```ts
  async function main() {
    const dotenv = await import('dotenv')
    dotenv.config({ path: '.env.local' })
    const { prisma } = await import('@/lib/prisma')
    // ...
  }
  main()
```

## Things intentionally deferred / known incomplete
- `isCurrent`/`isComplete` gameweek transitions on `FantasyGameweek`, and `isComplete` on
  `FantasyMatchup`, are currently MANUAL (admin-triggered via Finalize Week /
  `app/api/admin/league/matchups/finalize-week/route.ts` and toggle-complete), not automated.
- **`finalize-week` reads `FantasyMatchup.homePoints`/`awayPoints` directly** to compute
  standings/results — it does NOT read from `GameweekLineupPlayer.resolvedPlayerId` or
  `PlayerFixturePoints`. This is an intentional two-step pipeline: `homePoints`/`awayPoints` are
  currently set manually while the automated scoring path
  (`resolvedPlayerId`/`PlayerFixturePoints`) is still being validated for bugs. Once that
  automated path is trusted, `homePoints`/`awayPoints` should be derived from it instead of set
  by hand — don't "fix" this by wiring finalize-week to the automated fields until that's
  confirmed ready.
- No shared Modal/ConfirmDialog component exists — roughly a dozen files under `app/admin/`
  each hand-roll their own inline modal markup. Two narrow, single-purpose modals do exist
  (`app/components/ClaimModal.tsx`, `app/components/TransferBidModal.tsx`) but aren't generic.
  Worth extracting a shared component if touching admin modal code.
