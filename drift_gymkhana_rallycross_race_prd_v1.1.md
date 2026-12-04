---
file: drift_gymkhana_rallycross_race_prd_v1.1.md
version: 1.1
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-04
description: PRD for Race mode on Rallycross and RX Crossover (queue item 4): CPU jumps, the joker lap, dirt handling, the shortcut gap and varied road width. Signed off by Sam 2026-12-04.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Race mode on Rallycross and RX Crossover (signed off 2026-12-04)

## Current workflow and where it breaks
Rallycross (v1.5) is a 1.4 km mix of asphalt and dirt with two jumps and a joker loop over the top. Today it only runs as a timed run (4 laps on this map) and **Free laps**, alone. The joker is a gate on road 1: take it once per run or get +10 s. Race mode exists only on the Roval and the Drift Track (`raceMap`).

What blocks a race here:
- **Routes are one loop.** Race progress, cut pricing, sectors, cones and the racing line all assume one closed route. The joker is a second way round, so a car taking it would look like it skipped part of the main route (a cut).
- **CPUs don't know about jumps.** In the air there's no steering, and landing crossed up costs speed. The CPU speed plan and steering controller assume the wheels are always on the ground.
- **CPUs don't know about dirt.** Grip is lower on dirt, but the CPU speed plan has one cornering limit (`T.aLat`) per model, tuned on asphalt.
- **No joker strategy.** Each CPU has to pick a lap to take the joker. Real rallycross makes this tactical (take it in clear air, or to jump a car that's ahead).

## Proposal
- **Race on Rallycross**, same menu as the Roval race (opponents, difficulty, laps, qualifying, start, your drivers), default 5 opponents and 5 laps (Sam).
- **Two routes, one race.** The race keeps the main loop as the route. The joker is a declared alternative between its two junctions: driving it is never a cut, and progress jumps from the joker's entry to its exit. Each car's `jokers` count is tracked; finishing without one adds +10 s (the current rule) or a drive-through (open question).
- **Joker strategy for CPUs:** each CPU picks its joker lap at the start (spread across laps 1 to N-1), and moves it earlier if it is stuck behind a car on the lap before (the "joker pass"). Personalities shift it: Charger jokers early to find clear air, Steady jokers mid-race, Drafter jokers when the car ahead does.
- **Jumps:** the CPU straightens the car before the lip (steering target to zero heading error over the last 10 m) and plans speed so it lands straight. Air time gets no steering and no throttle effect, as for the player.
- **Dirt:** the speed plan uses a per-surface cornering limit (asphalt `aLat`, dirt `aLat * k_dirt` per model, measured headless), so CPUs brake earlier for dirt corners.
- **Re-evolve** the CPU driver on Rallycross with the existing GA (stage 1 with jumps and dirt, stage 2 racecraft), per physics model.

## Success criteria
- 8-car races on Rallycross and RX Crossover under all four models finish with no stuck cars and no more than 1 respawn per race on average.
- Every CPU takes the joker exactly once per race; no CPU is charged a cut for the joker.
- Medium lands within 3 s of a scripted player over 5 laps (same check as the Roval).
- No CPU lands crossed up by more than 25 deg off either jump in 20 headless races per model.

## Scope
- **In:** race on Rallycross and RX Crossover; varied road width on both; joker as an alternative route; CPU joker choice, jump and dirt handling; GA retune; results show joker lap per car.
- **Out:** new rallycross layouts, heats or finals format, a second joker, damage. A track editor for rallycross (see the track editor PRD).

## Constraints
- Single HTML file, no libraries; 60 fps with 8 cars.
- The route machinery is shared with the Roval: the alternative-route support has to keep every Roval and Drift Track test passing.

## Plan
1. Alternative route support (joker) in route tracking, cut pricing and sectors; headless joker-not-a-cut test.
2. Surface-aware speed plan and jump-straightening in the CPU driver.
3. Joker strategy and personalities.
4. GA retune per model on Rallycross; difficulty tables for the new layout.
5. Menu, results and HUD (joker done marker per car).

## Decisions (Sam, 2026-12-04, sign-off)
- Rallycross racing goes ahead of the ga3p Turn 1 runs.
- **RX Crossover races too.** CPUs need air physics for the crossover jump and the shortcut gap.
- **Shortcut gap (RX Crossover): by personality.** Charger and Drafter go for it when they can reach the speed; Steady and Defender stay on the main loop; harder difficulties go for it more. Taking it is legal, never a cut.
- **Missed joker: +10 s** (as today).
- **Joker marker:** standings show whether each car has already taken its joker (not which lap it plans to).
- **5 laps** by default.
- **Road width varies** on both rally maps: wider in some places, narrower in others (was a flat 18 m). Claude picks the sections; Sam reviews in the build.
- **Records start fresh** for both rally maps (old times archived under a separate key, not deleted).

## Open questions
- None blocking. Width sections are Claude's first pass, for Sam to tune by feel.

## CHANGELOG
- v1.0 (2026-12-03): Draft written in the burndown session from backlog queue item 4. Not approved.
- v1.1 (2026-12-04): Signed off. RX Crossover in scope, shortcut by personality, +10 s, joker-done marker, 5 laps, varied road width, records fresh.
