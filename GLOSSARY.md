# Pierson Fantasy

A family fantasy sports app (Premier League football and a Survivor league). This glossary currently covers UI structure terms only; fantasy-domain terms (gameweek, waiver, transfer fund, ...) are still to be added.

## UI language

**Primitive**:
A small, generic, reusable UI component in `app/components/ui/` (Button, Modal, Field, TextInput, Select, TextArea, Card, Tabs, Badge) with no knowledge of fantasy concepts.
_Avoid_: Base component, atom, widget

**Token**:
A named, theme-aware design value (a color such as `--surface`) that components use instead of raw palette colors.
_Avoid_: Variable, theme color

**Feature component**:
A component that knows about the fantasy domain and lives next to the route that uses it, built from **Primitives**.
_Avoid_: Smart component, page component

**Container**:
The part of a feature that owns state and API calls and hands data to presentational **Feature components**.
_Avoid_: Controller, wrapper

**Tile**:
A self-contained summary card on the football dashboard, in `app/components/tiles/`.
_Avoid_: Widget, panel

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

**Card**:
A **Primitive** for a bordered, rounded surface that groups related content, with a choice of inner padding. It has no header, footer, or click behavior of its own.
_Avoid_: Panel, box

**Tabs**:
A **Primitive** for switching between views that share one content area. It shows a row of tabs and only the panel matching the selected tab, and works from the keyboard (arrow keys, Home, End). The caller holds which tab is selected.
_Avoid_: Tab bar, segmented control, tab strip

**Color fill**:
A **Primitive** that paints an element with a color that comes from the database (a tribe or challenge-team color) through a single CSS variable, and picks readable text for it. The only place inline style is allowed.
_Avoid_: Swatch, color chip, tinted box
