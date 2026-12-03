---
file: drift_gymkhana_backlog_v1.3.1.md
version: 1.3.1
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: Backlog and standing decisions for Drift Gymkhana (single-file HTML game, artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb, repo zillaness/games branch claude/drift-gymkhana), current build v1.10.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana backlog

Current build: v1.10 (in the repo; artifact still shows v1.9 until the publish is approved). Maps: Gymkhana, Drift Track, Roval, Rallycross. Physics: Momentum, Hybrid, Tire, Rally AWD, any physics on any car. Modes: 3 laps, Free laps, Race (Roval and Drift Track). PRD: drift_gymkhana_cpu_racing_prd_v1.0.md.

## Where builds live
- Every build is committed to `zillaness/games`, branch `claude/drift-gymkhana`, as `drift_gymkhana_vX.Y.html`, side by side (Sam, 2026-12-03). The artifact always shows the latest; the repo keeps the history. No file backups in chat.
- GitHub Pages (Sam, 2026-12-03): the repo is public and the `gh-pages` branch is only for the site: `index.html` is the games menu and `drift-gymkhana/index.html` is the latest build. Every new build is also copied there. Site: https://zillaness.github.io/games/ once Pages is set to deploy from gh-pages, root.
- Test harness (headless Playwright, drives the real build): `/home/claude/harness` in the build workspace (run.py, h.js, cmp.sh, ui_smoke.py). Not in the repo yet.

## Standing decisions
- Units default mph (setting U).
- Roval v1.6 layout came from Sam's layout editor: 650 m straights, near-straight figure-8 diagonals, small oval under the X whose corners touch the figure-8 (intentional, usable like a chicane), infield road course with paved Y junctions (painted gore, no grass island) so it runs in a lap or alone, backstretch chicane.
- No pit lane until there is an endurance mode with tire wear or fuel. Sam (2026-12-03): pit lanes for penalties may come eventually.
- Keyboard drift assist on by default (menu toggle); Tire keeps its own slide sustain.
- Keyboard steering (v1.8, Sam): arrows are normal steering at about 50% lock and drive the drift assist; A/D are the extra angle (with an arrow: full lock; alone: full lock, bypassing the assist). W/S and Up/Down are throttle and brake.
- Race defaults (v1.8, Claude's calls, all menu options): CPUs use the player's physics model at race start, 5 opponents, Medium, 5 laps, qualifying on, Auto racing line, Roval layout, counterclockwise, no yielding at the figure-8 X, drift scoring on but not deciding position.
- Top speed about 150 mph on every map for Momentum, Hybrid and Rally AWD, same 0-60 (v1.9, Sam). Tire unchanged.
- Roval race layouts close unused roads with knockable cones; hitting one only breaks the drift chain (v1.9, Sam).
- Cuts (v1.9, Sam: being sent back is too harsh): off-course is free when the track skipped is no more than you drove off it plus 30 m; a bigger skip rejoins where you come back and adds 3 s + 2x the time gained (skipped distance at 35 m/s). A cut voids a qualifying lap. Under revision in item 2.
- Drafting (v1.9, Sam): up to 30 m behind and roughly in line, aero drag drops by up to 20%, for player and CPUs.
- CPU tuning (v1.9): Hard = evolved champion at full pace and power; Medium 96.5% pace / 99% power; Easy 92% / 96%.
- Racecraft (v1.10, Sam): CPUs never cross a car that overlaps them and leave it 3.6 m; no lap-1 caution mode (Sam: not needed).
- Car-to-car contact (v1.10, Sam): softer for everyone, including the player's hits on CPUs ("I shouldn't be trying to PIT people"). Wall hits unchanged.
- Start (v1.10, Sam): standing start stays the default; rolling start is a Race menu option, green flag up to 250 m before the line.

## Done
- v1.8: race mode, Roval layouts, qualifier and grid, CPU drivers, contact, route-based progress, "Mine" racing line, two-tier keyboard steering.
- v1.9: closure cones, cut forgiveness and penalties, drafting, 150 mph physics, evolved CPUs.
- v1.10: Turn 1 fix (side-aware CPUs, softer car contact), rolling start option, Race offered from the Gymkhana screen. Headless Turn 1 test, 60 starts per layout, player starting last: starts where a CPU knocks you sideways in the first 15 s went 18% to 0% on the Roval (Momentum); CPU spins to 0; Hybrid Roval still 27% (from 100%).

## Queue (Sam's order, 2026-12-03)
1. ~~Turn 1 contact~~ (v1.10).
2. Cut penalty: PRD options A (1x), B (1.5x), C (measured gain: racing-line time over the skipped route minus time spent off course, 3 s + 1.0x; recommended). Sam added a detour through the small oval as a penalty option (works on Roval, Oval, Figure-8, Infield; not Short Oval or Drift Track; closure cones block its entries today).
3. Race mode on Rallycross (CPU jump, joker and dirt handling).
4. In-game track editor (see Later).
5. Feel questions (needs Sam's notes).
- Difficulty check after item 1: Sam wins from last on Medium by 9+ s (Momentum, Roval, 5 laps). Measure CPU lap times per difficulty against Sam's best lap; rescale or add a level above Hard.

## Future (Sam, 2026-12-03, not scheduled)
- Demolition derby race or a PIT-allowed contact option.
- Flags for longer races: caution, blue, and the second-to-last-lap (white) flag.
- Pit lanes for penalties.
- Slot car mode on Space.

## Next (candidates)
- Hybrid Turn 1 on the Roval: 27% of starts still get a CPU knock; look at Hybrid's lateral response.
- Re-run the evolutionary tuner with a contact cost (skipped in v1.10: side awareness made it unnecessary for Turn 1 and clean-air pace is unchanged). The tuner (ga.py) needs rebuilding.
- Open questions from the PRD: CPU drift-for-show style, points or championship.
- Optional hotkey to toggle drift assist mid-run (offered, not asked for).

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
- Each frame that lays skid marks re-uploads the whole ground layer (about 11 ms per frame in the headless test). CPU skids are only drawn near the camera. If races stutter, the fix is a tiled ground layer.
- Evolved Momentum CPUs barely brake (corner grip target 48 m/s2): Momentum's yaw-rate cap, not grip, limits its cornering.
- The Roval start line is about 100 m before Turn 1, with the standing grid in the last 43 m of the straight.

## CHANGELOG
- v1.0 (2026-12-03): Initial backlog from the v1.5 to v1.7 session.
- v1.1 (2026-12-03): v1.8 shipped (CPU racing, two-tier keyboard steering).
- v1.2 (2026-12-03): v1.9 shipped (cones, cut rules, drafting, 150 mph, evolved CPUs); new standing decisions and next candidates.
- v1.3 (2026-12-03): v1.10 built (Turn 1 fix, rolling start). Repo is now the build history. Sam's queue order, future items (derby, flags, pit lanes for penalties, slot cars), new standing decisions on racecraft, contact and starts.
- v1.3.1 (2026-12-03): GitHub Pages branch and the copy-each-build rule.
