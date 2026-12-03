---
file: drift_gymkhana_backlog_v1.2.md
version: 1.2
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: Backlog and standing decisions for Drift Gymkhana (single-file HTML game, artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb), current build v1.9.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana backlog

Current build: v1.9 (published to artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb). Maps: Gymkhana, Drift Track, Roval, Rallycross. Physics: Momentum, Hybrid, Tire, Rally AWD, any physics on any car. Modes: 3 laps, Free laps, Race (Roval and Drift Track). PRD: claude/drift_gymkhana_cpu_racing_prd_v1.0.md.

## Standing decisions
- Units default mph (setting U).
- Roval v1.6 layout came from Sam's layout editor: 650 m straights, near-straight figure-8 diagonals, small oval under the X whose corners touch the figure-8 (intentional, usable like a chicane), infield road course with paved Y junctions (painted gore, no grass island) so it runs in a lap or alone, backstretch chicane.
- No pit lane until there is an endurance mode with tire wear or fuel.
- Keyboard drift assist on by default (menu toggle); Tire keeps its own slide sustain.
- Keyboard steering (v1.8, Sam): arrows are normal steering at about 50% lock and drive the drift assist; A/D are the extra angle (with an arrow: full lock; alone: full lock, bypassing the assist). W/S and Up/Down are throttle and brake.
- Race defaults (v1.8, Claude's calls, all menu options): CPUs use the player's physics model at race start, 5 opponents, Medium, 5 laps, qualifying on, Auto racing line, Roval layout, counterclockwise, no yielding at the figure-8 X, drift scoring on but not deciding position.
- Top speed about 150 mph on every map for Momentum, Hybrid and Rally AWD, same 0-60 (v1.9, Sam). Tire unchanged (it already kept pulling).
- Roval race layouts close unused roads with knockable cones; hitting one only breaks the drift chain (v1.9, Sam).
- Cuts (v1.9, Sam: being sent back is too harsh): off-course is free when the track skipped is no more than you drove off it plus 30 m; a bigger skip rejoins where you come back and adds 3 s + 2x the time gained (skipped distance at 35 m/s). A cut voids a qualifying lap.
- Drafting (v1.9, Sam): up to 30 m behind and roughly in line, aero drag drops by up to 20%, for player and CPUs.
- CPU tuning (v1.9, Sam asked for adversarial evolutionary tuning): Hard = evolved champion at full pace and power; Medium 96.5% pace / 99% power; Easy 92% / 96%.

## Done
- v1.8: race mode, Roval layouts, qualifier and grid, CPU drivers, contact, route-based progress, "Mine" racing line, two-tier keyboard steering.
- v1.9: closure cones, cut forgiveness and penalties, drafting, 150 mph physics, evolved CPUs (lap time gains on the six layouts vs the v1.8 tune at the new speeds: Momentum about 19%, Hybrid about 7%, Rally about 6%, Tire about 2%).

## Next (candidates, Sam to pick)
- Playtest the new difficulty. In a scripted race, a CPU-driven player at 97% pace finished P3 against Medium on the Roval (Momentum).
- Cut penalty size: a half-lap cut across the Oval infield costs about 65 s (3 s + 2x about 31 s gained). Lower the multiplier if it feels harsh.
- Drive-through penalty using the small oval as a diversion (Sam's idea; parked because of the no-pit-lane decision and because it only works on layouts that don't use the small oval).
- Open questions from the PRD: CPU drift-for-show style, points or championship, rolling starts on ovals.
- Optional hotkey to toggle drift assist mid-run (offered, not asked for).
- Race mode on Rallycross (needs CPU jump, joker and dirt handling).
- Re-run the evolutionary tuner after any physics change (harness: ga.py in the build workspace; 24 generations x 16 per model took about 10 minutes each).

## Later: in-game track editor
- Built from the Roval layout editor (same base units, Catmull roads, junctions).
- Roads as control-point splines plus junctions; save to localStorage, export and import JSON.
- Auto-generate clip zones, timing gates, walls, and closure cones (v1.9 already derives cones from any route over a road network).
- Allow crossing roads (figure-8) but warn that they cause crashes with CPU traffic.
- Near-miss and crossing checks become track validation.
- Record a new layout by driving.
- Race layouts as data: route pieces over the road network.

## Open feel questions
- Rallycross "feels weird": what exactly (layout, dirt grip, jumps, camera, joker) after the v1.5.1 handbrake fix.
- Tire mode tight turns: recheck after playing the v1.8 two-tier keyboard steering.

## Known limits
- Each frame that lays skid marks re-uploads the whole ground layer (about 11 ms per frame in the headless test, already true in v1.7 while drifting). CPU skids are only drawn near the camera. If races stutter, the fix is a tiled ground layer.
- Evolved Momentum CPUs barely brake (corner grip target 48 m/s2): Momentum's yaw-rate cap, not grip, limits its cornering.

## CHANGELOG
- v1.0 (2026-12-03): Initial backlog from the v1.5 to v1.7 session.
- v1.1 (2026-12-03): v1.8 shipped (CPU racing, two-tier keyboard steering).
- v1.2 (2026-12-03): v1.9 shipped (cones, cut rules, drafting, 150 mph, evolved CPUs); new standing decisions and next candidates.