# UI styling overhaul

Move styling and repetition out of large `.tsx` files; add a user-selectable light/dark theme. See ADRs 0001–0003 and `GLOSSARY.md`.

## Problem
129 `.tsx` files, several 500–900 lines, mix state, fetching, helpers and markup. The same class strings repeat (~20 secondary buttons, ~33 green primary buttons), 16 files hand-roll modals, 36 use inline `style`, and light (55 files) and dark (22 files) palettes are mixed with no theme choice.

## Decisions
- Tailwind stays; reuse via **Primitives** + CSS classes; variants via `clsx`, `tailwind-merge`, `class-variance-authority` behind `cn()`.
- Semantic **Tokens** with light/dark values; ESLint bans raw palette colors and non-variable inline `style` in feature code.
- `User.theme` (`light|dark|system`, default `system`) + cookie mirror; schema change follows `prisma-schema-change`.
- Sidebar gets a third always-visible "Profile" section with one "Preferences" link to `/dashboard/profile`, which for now holds only the theme picker (radio group; applies to `<html>` immediately, reverts if saving fails). The sidebar itself moves to Tokens in the same ticket. Clerk `UserButton` stays until Profile is complete (log out).
- Database colors (tribe/team) go through shared component(s) setting `--c`; everything else static becomes classes.
- Structure: primitives in `app/components/ui/`; feature components beside routes; pure logic in `lib/` (tested); UI-only helpers in `*.helpers.ts`; move `app/lib/survivorHelpers.ts` to `lib/`; PascalCase component files, renamed as each page migrates.
- Testing: jsdom Vitest project + Testing Library; primitives and hooks tested, feature pages smoke render at most; update AGENTS.md. Looks verified by eye in both themes.
- Process: one GitHub issue → one branch → small commits → PR ("Closes #N"); never push to main directly.

## Order of work
1. Theme foundation (tokens, `User.theme`, root layout, lint rules)
2. UI test setup
3. Primitives (Button, Modal absorbing ConfirmDialog/ClaimModal/TransferBidModal, Field, Card, Tabs, Badge) and color components
4. Profile section + page
5. Reference page migration (small page, chosen after surveying)
6. One ticket per page/route area, biggest pain first (`setLineup.tsx`, then `leagueSettings`, survivor admin tabs, ...); styling commit first, file split second.

## Done for a migrated page
No raw palette colors; no inline `style` outside color components; no hand-rolled modals; correct in both themes; repeated class strings gone; ~300 lines or fewer (guideline).
