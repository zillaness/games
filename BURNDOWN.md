---
file: BURNDOWN.md
version: 1.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: Token burndown ledger for the Drift Gymkhana night of 2026-12-03 (weekly reset Fri 07:00 PT).
ai_update: Update last_updated and version. Append ledger lines; never rewrite finished lines. Append changelog at bottom.
---

# Burndown 2026-12-03 (weekly reset Fri 07:00 PT; session reset 01:10)

Meter at 23:38: session 16%, week 90%. Ladder: Opus 5.5, then Sonnet, then Haiku subagents.
Queue (Sam: "do all of it"): 1 v1.14 drawn Roval layouts; 2 Rally your-lap Figure-8; 3 Drafter; 4 Hybrid/Rally Turn 1; 5 tiled ground layer; 6-9 PRDs (Rallycross race, track editor, flags + pit lanes, derby + slot cars). Builds publish after headless tests.

## Ledger
- 23:58 ✅ v1.14 drawn Roval layouts: all 5 built-ins redraw within 0.54 m; drawn Figure-8 race (7 CPUs, 4 laps, 0 respawns, 115 cones = built-in); cut priced on drawn Roval (7.8 s vs 7.2 s); real-mouse UI test clean
- 00:02 ✅ v1.14 pushed, gh-pages, artifact published
- 00:20 ✅ item 2: Rally Figure-8 your-lap already within 0.5% (v1.13 fixed it); v1.14.1 caps replay speeds by the follower line's speed plan (Hybrid Short 21.5% to 1.6-2.9%, Rally Infield 10.4% to 2-3%); Momentum Short still erratic (2.5 to 13%)
- 00:20 ✅ PRD draft: Rallycross race
- 00:20 ▶ NEXT: item 3 Drafter personality; then PRDs track editor, flags+pit lanes, derby+slot cars

## Handoff
(filled at soft-stop or limit)

## CHANGELOG
- v1.0 (2026-12-03): Ledger opened.
