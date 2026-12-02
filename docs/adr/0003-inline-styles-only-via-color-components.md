# No inline styles except through shared color components

Static styling lives in classes. The only legitimate runtime values are database-driven colors (tribe and team colors), and a class cannot know a color it has never seen. Those go through one or two shared components that set a single CSS variable (`--c`) and let a class read it. Inline `style` is banned everywhere else by lint.

Finite sets (pitch grid positions, heights, gradients) become classes or `data-*` attributes, not inline styles.

## Considered Options

- **Allow inline CSS-variable styles anywhere**: rejected; the project owner prefers classes, and a single component keeps the exception in one file.
