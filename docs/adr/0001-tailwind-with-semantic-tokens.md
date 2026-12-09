# Stay on Tailwind, themed through semantic tokens

We keep Tailwind v4 rather than moving to CSS Modules, because rewriting ~130 files into a second styling system is large and Tailwind v4 already lets us define tokens and reusable classes in CSS. Class-string reuse comes from shared components (`app/components/ui/`) and from stylesheets: long or repeated utility strings live in a `.module.css` file beside the component, written with `@reference` and `@apply` (see `app/dashboard/profile/ThemePicker.module.css`), rather than inline in the markup. Short, one-off utility lists may stay inline in the JSX.

Colors are semantic tokens (`--surface`, `--text`, `--accent`, ...) defined in `@theme`, with light and dark values. Raw palette utilities (`bg-white`, `bg-gray-900`, `text-gray-300`) are banned in feature code by an ESLint rule, so the light/dark split (today partly accidental) cannot drift back.

Tokens are mostly generic (`--surface`, `--accent`, `--danger`), but a status that appears in several places may get its own named pair, such as `--injured` and `--suspended`. This keeps a meaning like "injured" from being tied to whatever `--warning` happens to look like. Primitives stay generic; feature code applies these tokens through its own CSS module.

## Considered Options

- **Plain CSS Modules instead of Tailwind**: rejected; high migration cost, loses Tailwind's utilities, and the real problem is repetition, not the mechanism. CSS Modules that `@apply` Tailwind utilities and tokens are used as the home for long class strings (see above).
- **Keep raw palette classes and use `dark:` variants**: rejected; doubles every class string, which is the problem we are removing.

## Consequences

A page only themes correctly once it is migrated to tokens, so migration happens page by page.
