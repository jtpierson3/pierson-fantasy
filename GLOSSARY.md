# Pierson Fantasy

A family fantasy sports app (Premier League football and a Survivor league). This glossary covers UI structure terms and, so far, the lineup terms of the fantasy game; the other fantasy-domain terms (waiver, transfer fund, ...) are still to be added.

## UI language

**Primitive**:
A small, generic, reusable UI component in `app/components/ui/` (Button, Modal, Field, TextInput, Select, TextArea, Card, Tabs, Badge, Notice, Avatar) with no knowledge of fantasy concepts.
_Avoid_: Base component, atom, widget

**Token**:
A named, theme-aware design value (a color such as `--surface`) that components use instead of raw palette colors.
_Avoid_: Variable, theme color

**Feature component**:
A component that knows about the fantasy domain and lives next to the route that uses it, built from **Primitives**.
_Avoid_: Smart component, page component

**Container**:
The part of a feature that loads its data or owns its state and API calls, and hands the result to **Presentational components**. It is a server component when it only loads data, and a client component when the page has interactive state.
_Avoid_: Controller, wrapper

**Presentational component**:
A **Feature component** that only turns the data it is given into markup. It does no data loading and makes no API calls.
_Avoid_: Dumb component, view model

**Tile**:
A self-contained summary card on the football dashboard, in `app/components/tiles/`.
_Avoid_: Widget, panel

**Admin dashboard**:
The `/admin` landing page for league admins and site admins. It shows **Admin tiles** grouped into sections such as "All Leagues".
_Avoid_: Admin home, admin overview

**Admin tile**:
A status card on the **Admin dashboard** that is gray, red or green to show whether something needs an admin's attention. It is separate from the football dashboard's **Tile**.
_Avoid_: Widget, status card

**Profile**:
The signed-in user's own area of the app: a sidebar section and a page where they manage personal preferences such as their **Theme**.
_Avoid_: Account, settings

**Theme**:
A user's chosen appearance (`light`, `dark` or `system`), stored on their profile.
_Avoid_: Mode, skin

**Modal**:
A **Primitive** that shows content in a dialog above the page, closed by a button, Escape or a click outside it unless the caller makes it non-dismissable. Feature-specific dialogs (confirm, claim, bid) are built from it.
_Avoid_: Popup, overlay, dialog box

**Field**:
A **Primitive** that pairs one form control with its label, optional hint and error text, and links them so assistive technology reads them together.
_Avoid_: Form group, form row, form item

**TextInput**:
A **Primitive** for a single-line control that takes typed text, numbers, dates or passwords. It does not cover checkboxes, radios, file pickers or color pickers.
_Avoid_: Input (too broad)

**Badge**:
A **Primitive** for a small rounded label that tags something with a short status or category, such as "Active" or "Out". It uses the theme's colors, so a color that comes from the database needs a **Color fill** instead.
_Avoid_: Pill, chip, tag

**Notice**:
A **Primitive** for a short message placed in the page that tells the user something about its state, in a neutral, info, warning, or danger tone. It announces nothing on its own; a caller whose message must be announced, such as an error, sets the role.
_Avoid_: Banner, alert, callout, toast

**Card**:
A **Primitive** for a bordered, rounded surface that groups related content, with a choice of inner padding. It has no header, footer, or click behavior of its own.
_Avoid_: Panel, box

**Tabs**:
A **Primitive** for switching between views that share one content area. It shows a row of tabs and only the panel matching the selected tab, and works from the keyboard (arrow keys, Home, End). The caller holds which tab is selected.
_Avoid_: Tab bar, segmented control, tab strip

**Color fill**:
A **Primitive** that paints an element with a color that comes from the database (a tribe or challenge-team color) and picks readable text for it.
_Avoid_: Swatch, color chip, tinted box

**Expandable**:
A **Primitive** that shows a header button and a panel that opens and closes when the header is pressed. It keeps track of whether it is open itself, and several can be open at once.
_Avoid_: Accordion, disclosure, collapsible

**Dropdown menu**:
A **Primitive** that shows a heading and a list of links beneath it. The list opens when the heading is hovered, focused or clicked, and closes on Escape. It knows nothing about which links to show or which one is current; the caller decides.
_Avoid_: Hover menu, flyout, popover

**Skeleton**:
A **Primitive** that shows a pulsing placeholder block while content is loading.
_Avoid_: Loader, spinner, placeholder

**LocalDate**:
A **Primitive** that shows a date in the viewer's own locale and timezone.
_Avoid_: Date formatter, formatted date

**Avatar**:
A **Primitive** for a small round image of a person or thing, showing an empty circle when there is no image.
_Avoid_: Profile picture, headshot, thumbnail

## Waivers

**Waiver window**:
The stretch of time during which pending transfer bids and waiver claims can be processed. It opens when claiming closes (2 hours before the first kickoff of the next gameweek, or 5pm Central the day before when that kickoff is before 9am Central) and ends when that gameweek kicks off. The same window applies to every league.
_Avoid_: Waiver period, processing window

**Waiver run**:
One completed processing of every league's pending transfer bids and waiver claims for a **Waiver window**, started either automatically or by a league admin. A window has at most one waiver run, and it counts as run even when nothing was pending.
_Avoid_: Waiver processing job, waiver sweep

## Fantasy language

**Lineup**:
The players a team fields for one gameweek, arranged by the chosen formation into starters and substitutes.
_Avoid_: Squad, team sheet, XI

**Roster slot**:
The place a player holds on a team's roster: starter, substitute, reserve or injured reserve. Substitutes and reserves are numbered in order.
_Avoid_: Spot, role, bench position

**Target gameweek**:
The upcoming gameweek that Set Lineup edits, chosen from the league's gameweeks by the current time.
_Avoid_: Next gameweek, active gameweek

**Lineup lock**:
The moment a gameweek's lineup can no longer be changed: the first kickoff of that gameweek.
_Avoid_: Deadline, cutoff

**Transfer lock**:
The moment waiver claims and transfer bids for a gameweek close, which opens the **Waiver window**. It comes before the **Lineup lock**.
_Avoid_: Waiver deadline, bid deadline

**League admin**:
A league member who can manage that league's settings, members and draft.
_Avoid_: Commissioner, owner, moderator

**Site admin**:
A user who can manage every league and the site itself. Some league actions, such as scoring and finalizing, belong only to a site admin.
_Avoid_: Superuser, global admin

**Draft order**:
The order teams pick in a league's draft, from first pick to last. Its reverse seeds the waiver order before the season starts.
_Avoid_: Pick order

**Matchup**:
Two teams in a league facing each other in one gameweek. A matchup is _complete_ once its scores are settled.
_Avoid_: Fixture (a real Premier League match), game

**Finalize**:
Closing a gameweek once every **Matchup** in it is complete, which counts its results in the standings. A gameweek is then _finalized_; before that it is _in progress_ (the current one) or _upcoming_.
_Avoid_: Complete (for a gameweek), close out
