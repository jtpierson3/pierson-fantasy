# Contributing

How to set up the project, how work gets in, and how it is reviewed. The rules the code itself must
follow are in `CODING_STANDARDS.md`.

## Setup
- Use **Node 24**. Run `nvm use` in the project folder (it reads `.nvmrc`). Older versions fail: Prisma 7
  throws a `WebAssembly.Module()` error on Node 16.
- Install dependencies with `npm install`.
- Create `.env.local` with the project's environment variables.
- Run the app with `npm run dev`. Do not use `npm start`: it serves a stale production build.
- Known local quirks (cache corruption, the `Date.now()` lint rule, one-off scripts) are in `AGENTS.md`
  under "Known environment quirks".

## Workflow
The ticket-to-PR steps are in `docs/agents/workflow.md`: one branch per ticket named
`<N>-<short-slug>`, a PR whose body contains `Closes #<N>`, and never push to `main`. In addition:
- Keep commits small and focused.
- A code move or refactor gets its own commit with no other edits inside it, so the diff shows only
  the move.
- A schema change gets its own commit.
- Before opening a PR, run `npm run lint`, `npm run test` and `npm run build`.
- After a change to `prisma/schema.prisma`, run
  `npx prisma format && npx prisma db push && npx prisma generate`, then check that the change exists
  in the database and not just in the generated client.

## Review
A PR is reviewed on two things: whether it follows `CODING_STANDARDS.md`, and whether it does what
its ticket asked.
- Run the `/mattpocock-skills:code-review` skill against `main` before opening the PR. It reviews the
  diff on both axes at once: standards (this repo's documented rules) and spec (the ticket).
- Fix the real findings first, then open the PR. Write the PR body with the `pr` skill.
