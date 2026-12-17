@AGENTS.md
@CODING_STANDARDS.md

## Agent skills

### Issue tracker

Issues live in GitHub Issues for jtpierson3/pierson-fantasy (via the `gh` CLI). See `docs/agents/issue-tracker.md`.
Workflow: one branch per ticket, PR with "Closes #N". See `docs/agents/workflow.md`.

### Triage labels

Default five-label vocabulary (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Skill routing

Load the matching skill before starting, without waiting to be asked.

| When the work is... | Use |
| --- | --- |
| Something broken, throwing, failing or slow | `diagnosing-bugs`, then `tdd` for the fix |
| New or changed logic in `lib/` | `tdd` (write the failing test first) |
| A vague plan, design choice or new term | `grill-with-docs` before any code |
| An agreed plan that needs tracking | `to-spec`, then `to-tickets` |
| Implementing a ticket or spec | `implement` / `implement-spec` |
| Bugs, ideas or review findings to file | `triage` (labels per `docs/agents/triage-labels.md`) |
| Reviewing a branch or diff | `code-review` |
| Writing a PR body | `pr` |
| A change to `prisma/schema.prisma` | `prisma-schema-change` |
| A new machine-triggered API route | `add-automation-route` |
| New or changed Sportmonks parsing | `verify-sportmonks-shape` |
| Checking automated vs. manual scoring | `validate-scoring` (read-only) |

Rules:
- Present a plan and get approval before editing any code, even when a skill says to proceed.
- When a stage finishes, name the next skill and stop. Don't start it unprompted.
- If two rows apply, run the project skill (the last four rows) alongside the other.
- Skip the table for trivial edits (typos, copy, one-line fixes).
