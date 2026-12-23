# Mobile experience

A phone layout that looks and behaves differently from desktop, on the same site. Builds on the UI styling overhaul (`docs/specs/ui-styling-overhaul.md`).

## Problem
The dashboard is a fixed sidebar beside a scrolling page, with no phone layout. Squeezing the desktop pages down is not enough: navigation, lineup editing and matchups need their own design on a small touch screen.

## Decisions

### Architecture
- One route tree. The same **Containers**, API routes and `lib/` logic feed either a desktop or a mobile view. No `/m` routes, no separate app.
- The view is chosen by viewport, not user agent: a `useIsMobile` hook (`matchMedia`) and a `ResponsiveView` wrapper taking `desktop` and `mobile`. The mobile branch is lazy-loaded, with a `Skeleton` until the viewport is known.
- One breakpoint at about 768px. No tablet design: 768px and wider gets the desktop layout.
- Pages whose two layouts are close use responsive CSS only and skip `ResponsiveView`.

### Navigation
- A top bar with a menu button on the left and the page title. No bottom tab bar, to avoid accidental taps.
- The button opens a drawer from the left that covers most of the screen, over a dimmed backdrop. It closes on backdrop tap, Escape, swipe left and link tap. It traps focus, returns focus on close and locks background scroll.
- One navigation data source feeds the desktop sidebar and the drawer. It supports groups with children and marks which entries work on mobile. Page titles come from it too, so pages do not declare their own on mobile (their desktop heading is hidden).
- **My Team** is an accordion in the drawer with four children: Latest Lineup, Team Stats, Set Lineup, Waivers. My Team has no in-page tabs on mobile.
- Survivor entries show for users who have Survivor. Admins see only the Admin dashboard under admin.

### Admin
- Only the Admin dashboard (`/admin`) is supported on mobile, for fixing problems away from home.
- Other admin routes show a "use a larger screen" notice on narrow viewports.

### Page designs
- Purpose-built mobile views: My Team (Latest Lineup, Team Stats, Set Lineup, Waivers), the players list, league matchups (who plays whom and the matchup screen), the Admin dashboard.
- Everything else gets a responsive-CSS pass so it is usable, not redesigned: league standings, transactions, cup, team view, fixtures, player profile, sidelined, profile, and all Survivor pages.
- Lineup editing on mobile has **no drag and drop**. Tapping a player opens a bottom sheet with actions (swap with an eligible player, move to the bench, details). The move and eligibility rules stay in `lib/` and are shared with desktop; `@dnd-kit` stays desktop-only.
- The lineup editor and the matchup screen are prototyped and signed off at phone size before they are built.

### Add to home screen
- A web app manifest and icons, so the site can be added to a phone's home screen. No app store listing, no native app, no push notifications.

## Definition of done for mobile work
- `viewport-fit=cover`, with safe-area insets on the top bar, drawer and sheets.
- Touch targets at least 44x44px.
- Form inputs at least 16px text, so iOS does not zoom on focus.
- Checked by eye at 320, 375 and 430px wide, in both themes. Landscape under 768px does not break.
- Desktop layout unchanged.
- The migration rules in `CODING_STANDARDS.md` still apply: tokens, primitives, container and view split.

## Testing
- Pure logic (navigation filtering, titles, any new lineup logic) in `lib/` or `*.helpers.ts` with Vitest tests.
- New primitives and hooks (drawer, bottom sheet, `useIsMobile`, `ResponsiveView`) get Testing Library tests and a `GLOSSARY.md` entry.
- Feature pages get a smoke render at most. No end-to-end tests.

## Tickets
In order. Page tickets also wait for the migration ticket of that page.

1. Mobile shell (`useIsMobile`, `ResponsiveView`, top bar, drawer, shared navigation data)
2. Add to home screen (manifest and icons)
3. Prototype the lineup editor and matchup screen
4. Latest Lineup and Team Stats
5. Lineup editor
6. Waivers
7. Players list
8. League matchups
9. Admin dashboard and the larger-screen notice
10. Responsive-CSS pass over the remaining pages

## Out of scope
- A purpose-built Survivor mobile design (a later spec).
- Admin tools other than the dashboard.
- Tablet-specific layouts, app stores, push notifications, offline support.
