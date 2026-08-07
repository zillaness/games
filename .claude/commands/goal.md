---
description: Show or update the top-down-tactical project goal (GOAL.md)
argument-hint: [proposed change, or blank to review]
---

<!--
  file: goal.md (project command /goal)
  version: 1.0
  author: Sam Cao
  created: 2026-08-07
  last_updated: 2026-08-07
  description: Project slash command that reviews or updates top-down-tactical/GOAL.md.
  ai_update: Update last_updated and bump version here (filename is fixed). Append changelog at bottom.
-->

Read `top-down-tactical/GOAL.md` in full.

**If `$ARGUMENTS` is empty:** report the current goal back concisely — the
one-sentence goal, the design pillars, and the success criteria — then check
the current state of the project (files present, `BURNDOWN.md` ledger) and
say in 2-3 sentences whether the work so far is still pointed at the goal,
and call out anything that has drifted into a stated non-goal.

**If `$ARGUMENTS` contains a proposed change:** treat it as an edit to the
goal. Apply it to `GOAL.md`, keeping the document's structure (one-sentence
goal, pillars, success criteria, non-goals, deliverables). Per the file's
`ai_update` rules: bump the version in frontmatter, update `last_updated`,
append a changelog entry. If the change contradicts an existing pillar or
promotes a non-goal, say so and ask before writing.

$ARGUMENTS

<!-- CHANGELOG
  v1.0 (2026-08-07): Initial command.
-->
