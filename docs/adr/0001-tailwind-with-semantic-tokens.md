# Stay on Tailwind, themed through semantic tokens

We keep Tailwind v4 rather than moving to CSS Modules, because rewriting ~130 files into a second styling system is large and Tailwind v4 already lets us define tokens and reusable classes in CSS. Class-string reuse comes from shared components (`app/components/ui/`) and CSS classes, not from per-file stylesheets.

Colors are semantic tokens (`--surface`, `--text`, `--accent`, ...) defined in `@theme`, with light and dark values. Raw palette utilities (`bg-white`, `bg-gray-900`, `text-gray-300`) are banned in feature code by an ESLint rule, so the light/dark split (today partly accidental) cannot drift back.

## Considered Options

- **CSS Modules per component**: rejected; high migration cost, loses Tailwind's utilities, and the real problem is repetition, not the mechanism.
- **Keep raw palette classes and use `dark:` variants**: rejected; doubles every class string, which is the problem we are removing.

## Consequences

A page only themes correctly once it is migrated to tokens, so migration happens page by page.
