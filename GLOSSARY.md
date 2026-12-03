# Pierson Fantasy

A family fantasy sports app (Premier League football and a Survivor league). This glossary currently covers UI structure terms only; fantasy-domain terms (gameweek, waiver, transfer fund, ...) are still to be added.

## UI language

**Primitive**:
A small, generic, reusable UI component in `app/components/ui/` (Button, Modal, Field, Card, Tabs, Badge) with no knowledge of fantasy concepts.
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
A **Primitive** that shows content in a dialog above the page, closed by a button, Escape or a click outside it, and unavailable for dismissal while a request is in flight. Feature-specific dialogs (confirm, claim, bid) are built from it.
_Avoid_: Popup, overlay, dialog box
