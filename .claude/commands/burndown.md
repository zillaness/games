---
description: Show or update the top-down-tactical burndown (ranked backlog + ledger)
argument-hint: [done <what> | next <what> | add <unit> | blank for status]
---

<!--
  file: burndown.md (project command /burndown)
  version: 1.0
  author: Sam Cao
  created: 2026-08-07
  last_updated: 2026-08-07
  description: Project slash command that reads and maintains top-down-tactical/BURNDOWN.md, the ranked backlog and checkpoint ledger.
  ai_update: Update last_updated and bump version here (filename is fixed). Append changelog at bottom. Keep the ledger format compatible with the token-burndown skill.
-->

Read `top-down-tactical/BURNDOWN.md` in full. It follows the token-burndown
ledger convention: a ranked **Backlog** of small partial-completable units, a
**Ledger** of `✅` lines with commit hashes, an always-current `▶ NEXT` line,
and a **Handoff** section.

**If `$ARGUMENTS` is empty — status report:**
- Count backlog units done (☑/✅) vs remaining (☐) and give the ratio.
- Show the current `▶ NEXT` line.
- List the top 3 remaining units in rank order.
- Cross-check the ledger against reality: `git log --oneline -15` and the
  files in `top-down-tactical/` — flag any unit marked done whose artifact
  or commit is missing, and any committed work not yet in the ledger.

**If `$ARGUMENTS` starts with `done`:** mark the matching backlog unit ☑,
append a ledger line `- <date> ✅ <what> — committed <hash>` (find the real
hash from `git log`; if the work isn't committed yet, commit it first —
never log uncommitted work as done), and set a new `▶ NEXT` line to the top
remaining unit.

**If `$ARGUMENTS` starts with `next`:** replace the `▶ NEXT` line with the
given unit (it must exist in the backlog; add it if new).

**If `$ARGUMENTS` starts with `add`:** insert the unit into the backlog at
the rank its value-per-token deserves (ask if unclear), keeping every unit
small and partial-completable — split anything that isn't.

Always: update `last_updated` in the frontmatter, never delete finished
ledger lines, and keep the format parseable by the token-burndown skill.

$ARGUMENTS

<!-- CHANGELOG
  v1.0 (2026-08-07): Initial command.
-->
