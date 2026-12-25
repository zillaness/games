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

## Session 4 (2026-12-11 03:25 to 07:00, Sam: "Token burndown ... ship any finished ones as v1.20.1 ... then continue")
Queue: v1.20.1 candidates 1 to 4 plus reverse races; checkpoint; then features (sound, weather, Alien, drag strip, damage and endurance) as v1.21 on the beta.
- 03:32 ✅ recheck: 39-CPU frame cost alone, 12 runs each: v1.19 1.19 ms, v1.20 1.21 ms (noise; the 1.23 against 1.07 was load)
- 03:36 ✅ Direction Normal / Reverse on the Roval (all layouts, drawn too) and the Drift Track: tests/reverse.js, 24 races, every car finished, 0 respawns
- 03:38 ✅ hwy_wrong.js head-on: the target holds its lane until impact; 6 of 6 runs pass (was about 2 of 3)
- 03:43 ✅ Stadium Passing Whole road respawns: not slow trucks on ramps; cars dealt (or reset) onto the jump leg inside a crossover stood under the deck and bounced off the landing ramp's back. Placed on the deck now: about 30 resets in 120 s down to 0 to 1 — committed 23647aa
- 03:47 ✅ Shoreline line: already uses the width (corner samples 62% of the allowed offset on average, 100% at the limits); a 7-way sweep of the jump-pin settings was slower or hit walls every time (83.3 s shipped against 84.6 to 89.0). No change
- 03:49 ✅ your drivers on the rally maps (tests/rally_yours.js: all three maps, each took the joker exactly once, 0 respawns)
- 03:50 ✅ K toggles drift assist mid-run; games menu favicon (gh-pages index v1.2.12)
- 04:03 ✅ Momentum and Tire Turn 1 (ga3p 6 gens x 10 each): Momentum cand 10, 34 to 3 of 400; Tire cand 0, 52 to 1 of 400; race pace within noise on 10 layouts, 0 respawns. Shipped in v1.20.1
- 04:05 ✅ v1.20.1 battery (jump_land, stuck_wedge, pass_bubble, race_options, rx_race, drawn_laps, replay_acc, turn1, ui_v1201): clean
- 04:05 ✅ v1.20.1 pushed: repo d191930, gh-pages beta 03d8c88
- 04:10 ✅ v1.21 sound: Web Audio synth (engine, tires, surfaces, hits, landings, cones, lights, chimes), Sound row and Q; tests/ui_sound.py
- 04:14 ✅ v1.21 weather: Rain and Night; tests/weather.js (6 pairs, all finished, laps 2 to 8% slower)
- 04:17 ✅ v1.21 Alien: the driver is at its limit in an equal car (plan x1.02 to x1.12 slower on all 9 layouts tried), so Alien's cars get +6% grip and +8% power; tests/alien_race.js (about 3% quicker on 10 of 12 layouts)
- 04:21 ✅ v1.21 drag strip (the never-built perfect_light PRD's core); tests/drag.js, ui_drag.py
- 04:22 ✅ committed cf2dbde (v1.21 WIP)
- 04:30 ✅ v1.21 damage, endurance, pit box, Lemons; tests/endurance.js (14 map and format pairs), ui_endurance.py
- 04:33 ✅ v1.21 tunes (Stock / Street / Race); tests/tune.js
- 04:35 ✅ v1.21 battery clean (jump_land, stuck_wedge, pass_bubble, race_options, rx_race, drawn_laps, replay_acc, turn1, field40, reverse, hwy_pass, hwy_race, hwy_wrong, rally_yours, weather, alien_race, drag, 8 UI tests)
- 04:46 ✅ v1.21 pushed: repo 0732a61, gh-pages beta c249b3c
- 04:49 ~ Hybrid Turn 1, second ga3p run (8 gens x 10, 18 candidates at 100 starts): base 41, best 34 to 36 of 100: nothing to ship
- 04:52 ✅ v1.21 Muscle Coupe, Roadster, Mountain Pass (tests/touge.js), exhaust pops; pushed: repo ef20146, gh-pages beta fb959d6
- 05:00 ✅ backlog v1.17 (repo and project)
- 05:06 ✅ sound mix measured offline (Medium about -9 dB peak; High lowered to stay under clipping); engine quiet under menus; pushed
- 05:11 ✅ Storm weather (lightning, thunder, own records), wet-road lamp reflections, Lemons faults in results; storm races on 3 pairs all finished; pushed
- 05:18 ✅ drag strip 2 players on one keyboard; found and fixed: you could not launch once the bot had left (it only showed against Hard and Alien bots); a red light now ends the run; pushed: repo d9f180b, gh-pages beta bd78716
- 05:26 ✅ final battery on the build (20 headless tests, 11 UI tests): clean. Rallycross landings compared over 5 runs of 4 races: v1.20.1 19 resets, v1.21 21 (noise)

## Handoff (session 4)
- Done: v1.20.1 (reverse races, K hotkey, your drivers on rally maps, Momentum and Tire Turn 1, deck placement fix, hwy_wrong head-on fix, menu favicon; perf and Shoreline rechecks closed with no change) and v1.21 (sound, rain and night, harder Alien, drag strip with 2 players, damage, endurance with a pit box, Lemons, tunes, Muscle Coupe, Roadster, Mountain Pass, Storm). Both are in the repo; the gh-pages beta shows v1.21. The live page and the artifact still show v1.20.
- In flight: nothing. Tuner states for this session are in harness/ga/state (momentum_t1_v1201, tire_t1_v1201); the Hybrid run's state stayed in the cloud workspace (nothing shipped from it).
- Next: Sam plays the beta and answers Open for Sam in backlog v1.17 (publish or not; sound by ear; the Alien edge; endurance numbers and pit box against a pit lane; what of the drag PRD to build next). No PRDs exist for the v1.21 features: write them from Sam's answers before building further on any of them.

## Session 5 (2026-12-25, part of a burndown run mostly on Sunday Dynasty)
- DONE v1.23: drag strip Practice Tree and eliminations ladder; drag_elims.js and ui_drag_elims.py pass, heads-up races identical to v1.22; on the beta
- DONE draft PRD for three truck maps (drift_gymkhana_truck_maps_prd_v1.0.md)
- Next: Sam plays the beta; the choices to settle are in backlog v1.20.

## CHANGELOG
- v1.0 (2026-12-03): Ledger opened.
- v1.1 (2026-12-04): Session 2 ledger and handoff.
- v1.2 (2026-12-04): Session 3 ledger and handoff.
- v1.3 (2026-12-11): Session 4 ledger.
- v1.4 (2026-12-11): Session 4 completed: v1.21 units and handoff.
- v1.5 (2026-12-25): Session 5: v1.23 and the truck maps PRD.
