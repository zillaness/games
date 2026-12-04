---
file: BURNDOWN.md
version: 1.2
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-04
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
- 00:05 ✅ item 3: v1.14.2 Drafter tucks into wakes on straights, slingshot pull-out at the straight's end; 16-car Roval/Oval x Momentum/Hybrid: slipstream share 31.5% to 41.6%, within 0.5 s 42.7% to 53.2% (highest of the four), 0 respawns
- 00:05 ✅ PRD drafts: track editor, flags + penalty pit lane, derby + slot car (spacebar)
- 00:20 ✅ v1.14.3 (Sam's feedback): hairpins at any junction angle, crossings over older line, road reuse and loops all allowed with warnings; close on release near start. 153 deg hairpin and small-oval loop layouts raced 7 CPUs x 2 models, 0 respawns, 0 false cuts
- 00:22 ✅ v1.14.3 published (gh-pages, artifact)
- 00:15 ▶ stage-3 tuner (harness/ga/ga3.*) running for Hybrid and Rally in the cloud workspace: mixed-personality 2-lap sprints, Turn 1 contact x4
- 00:30 ✅ v1.14.4 (Sam: draw in reverse): editor Start from list + Reverse button, Copy / Reverse copy on saved layouts; all 5 built-ins reversed run opposite (tangent dot -1), 5 CPUs drive them, 0 respawns
- 00:31 ✅ v1.14.4 published
- 00:45 ✅ item 5: v1.14.5 tiled ground (512 px tiles, skids touch only their tiles, only visible tiles drawn); headless render 2.4 to 2.3 ms mean, both ~60 fps with a software GPU; real-GPU gain needs Sam's browser
- 00:50 ✅ v1.14.6 (Sam: merged asphalt is fair): drawn hairpins whose legs run within 30 m turn there (U-turn leg to leg), tip is cone-free run-off; Sam's layout: his line and the tip both free, 7 CPUs x 2 models 0 respawns 0 cuts
- 00:52 ✅ v1.14.6 published
- 01:00 ✅ backlog v1.8 written
- 01:00 ~ stage-3 Turn 1 check, 20 starts: Hybrid cand 2 hit-starts 9 to 7/20, CPU-CPU hits 103 to 62; Rally cand 3 10 to 8/20, CPU-CPU same; confirming at 40 starts
- 00:50 ✅ item 4: 40 starts: Hybrid hit-starts 18 to 14/40, CPU-CPU 205 to 150 -> shipped v1.14.7; Rally hit-starts 18 to 20/40 (CPU-CPU 500 to 375) -> not shipped
- 00:52 ✅ backlog v1.8.1 to repo and project; PRDs to project

## Handoff
- Done tonight: v1.14 drawn Roval layouts; v1.14.1 replay cap; v1.14.2 Drafter; v1.14.3 hairpins/crossings/loops allowed with warnings; v1.14.4 reverse layouts; v1.14.5 tiled ground; v1.14.6 hairpin seams (merged asphalt is fair); v1.14.7 Hybrid Turn 1 racecraft. Four draft PRDs (Rallycross race, track editor, flags + pit lanes, derby + slot car). Backlog v1.8.1.
- In flight: nothing. Cloud workspace has ga3 state files for Hybrid and Rally (not in the repo).
- Next session: Sam signs off (or edits) the four PRDs and the Medium question; then the queue order is Rallycross race, then track editor. Open small items: Rally Turn 1, Momentum Short Oval replay accuracy, mid-road U-turns in the editor if wanted.

## Session 2 (2026-12-04 00:51 to 02:15, Sam: "burn down the Next list")
- 01:00 ▶ ga3p tuner (stage 3 plus a scripted player starting last), Rally, 12 gens (workspace paused ~50 min, stopped at gen 12 of 14)
- 01:00 ✅ Sam (00:55): jumps off turns, crossover jump, intentional shortcut jump; sketch signed off as a new map, crossing walled off by the landing ramp
- 01:55 ✅ Rally Turn 1: 21 candidates x 100 starts, top 4 x 400; c18 shipped (hit-starts 51% to 37% at 400, 50% to 35% on the final build at 200; sprints 2% faster)
- 02:05 ✅ v1.15 built and tested (tests/rx_crossover.js): RX Crossover, Rallycross jumps 815/1210, Rally tune; pushed, gh-pages, artifact
- 02:12 ✅ Momentum Short Oval "erratic": a test bug (replay_acc.js timed a Medium CPU when your-lap car wasn't in slot 0); fixed, all models 1.6 to 2.5%
- 02:15 ✅ backlog v1.9 to repo and project

## Handoff (session 2)
- Done: v1.15 (RX Crossover, Rallycross jumps off the turns, Rally Turn 1), replay test fix, backlog v1.9.
- In flight: nothing. ga3p state for Rally is in the cloud workspace only (/home/claude/work), not the repo.
- Next: Sam tries RX Crossover (shortcut balance, crossover feel); ga3p for Hybrid, Momentum and Tire Turn 1; PRD sign-offs (Rallycross race should now cover RX Crossover and CPU jumps).

## Session 3 (2026-12-04 02:26 to 04:00, Sam: "burn down Next", then "rallycross racing first", "sign off")
- 02:48 ▶ ga3p Hybrid, 14 gens x 12 (background)
- 02:53 ✅ Sam signed off the Rallycross race PRD with answers: RX Crossover races too, wider roads that vary, +10 s, show who has jokered, 5 laps; then records fresh, shortcut by personality. PRD v1.1 to repo and project
- 03:05 ✅ varied road widths (per-sample width, ribbon rendering, on-road test per road)
- 03:15 ✅ race mode on both rally maps: joker and shortcut as alternative routes, CPU air time and jump planning, crossover ramps, joker/shortcut choices, joker tower
- 03:25 ✅ kDirt sweep (0.6 to 0.9) on solo laps, squaring up before lips, decision window, difficulty fit fallback
- 03:35 ✅ Hybrid ga3p: screened 25 at 100 starts, top 3 at 400: no gain, not shipped
- 03:45 ✅ regression battery v1.15 vs v1.16: same within noise; 16 rally races, Medium check on Rallycross
- 03:55 ✅ v1.16 published (repo, gh-pages, artifact); backlog v1.10

## Handoff (session 3)
- Done: v1.16 (rallycross racing, varied widths, records fresh); Hybrid ga3p tried, not shipped.
- In flight: nothing. ga3p_hybrid state is in the cloud workspace only.
- Next: Sam plays Rallycross / RX Crossover races (widths, joker tower, shortcut takers); joker balance (Rallycross joker costs nothing, RX Crossover about 7 s); ga3p for Momentum and Tire Turn 1; track editor PRD sign-off.

## CHANGELOG
- v1.0 (2026-12-03): Ledger opened.
- v1.1 (2026-12-04): Session 2 ledger and handoff.
- v1.2 (2026-12-04): Session 3 ledger and handoff.
