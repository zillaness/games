---
file: drift_gymkhana_backlog_v1.5.md
version: 1.5
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: Backlog and standing decisions for Drift Gymkhana (single-file HTML game, artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb, repo zillaness/games branch claude/drift-gymkhana), current build v1.12.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana backlog

Current build: v1.12 (repo, gh-pages and artifact all on v1.12). Maps: Gymkhana, Drift Track, Roval, Rallycross. Physics: Momentum, Hybrid, Tire, Rally AWD, any physics on any car. Modes: 3 laps, Free laps, Race (Roval and Drift Track). PRDs: drift_gymkhana_cpu_racing_prd_v1.0.md, drift_gymkhana_cut_penalty_prd_v1.1.md, drift_gymkhana_cpu_update_prd_v1.0.md (v1.12 to v1.14).

## Where builds live
- Every build is committed to `zillaness/games`, branch `claude/drift-gymkhana`, as `drift_gymkhana_vX.Y.html`, side by side (Sam, 2026-12-03). The artifact always shows the latest; the repo keeps the history. No file backups in chat.
- GitHub Pages (Sam, 2026-12-03): the repo is public and the `gh-pages` branch is only for the site: `index.html` is the games menu and `drift-gymkhana/index.html` is the latest build. Every new build is also copied there. Site: https://zillaness.github.io/games/ once Pages is set to deploy from gh-pages, root.
- Test harness (headless Playwright, drives the real build): `/home/claude/harness` in the build workspace, rebuilt in the v1.11 session (ev.py runs a script in the page, lib.js has race setup and a path-following autopilot for scripted cuts, ui.py is the menu and HUD smoke test). Chromium is at /opt/pw-browsers. Not in the repo yet, and the workspace is not permanent. The harness is now in the repo under `harness/` (ev.py, lib.js, ui.py, README).

## Standing decisions
- Units default mph (setting U).
- Roval v1.6 layout came from Sam's layout editor: 650 m straights, near-straight figure-8 diagonals, small oval under the X whose corners touch the figure-8 (intentional, usable like a chicane), infield road course with paved Y junctions (painted gore, no grass island) so it runs in a lap or alone, backstretch chicane.
- No pit lane until there is an endurance mode with tire wear or fuel. Sam (2026-12-03): pit lanes for penalties may come eventually.
- Keyboard drift assist on by default (menu toggle); Tire keeps its own slide sustain.
- Keyboard steering (v1.8, Sam): arrows are normal steering at about 50% lock and drive the drift assist; A/D are the extra angle (with an arrow: full lock; alone: full lock, bypassing the assist). W/S and Up/Down are throttle and brake.
- Race defaults (v1.8, Claude's calls, all menu options): CPUs use the player's physics model at race start, 5 opponents, Medium, 5 laps, qualifying on, Auto racing line, Roval layout, counterclockwise, no yielding at the figure-8 X, drift scoring on but not deciding position.
- Top speed about 150 mph on every map for Momentum, Hybrid and Rally AWD, same 0-60 (v1.9, Sam). Tire unchanged.
- Roval race layouts close unused roads with knockable cones; hitting one only breaks the drift chain (v1.9, Sam).
- Cuts (v1.11, Sam): the v1.9 free-skip rule first (skip no more than you drove off plus 30 m). Otherwise gain = racing-line time over the skipped route (full-pace CPU lap table) minus time off course; under 0.5 s is free, else 3 s + gain. Forgiven (bumped within 1.5 s, or a stopped/spinning/much slower car in your lane within 30 m): Race menu toggle, Give back gain (default) or Free. A cut voids a qualifying lap.
- Detour (v1.11, Sam): Race menu Cut penalty = Time (default) / Detour. Detour on Roval, Oval, Figure-8 only, for cuts worth at least half a small-oval lap; 2 passes of the entry to take it, else it converts to owed + detour value (also at the flag).
- Drafting (v1.9, Sam): up to 30 m behind and roughly in line, aero drag drops by up to 20%, for player and CPUs.
- CPU tuning (v1.9): Hard = evolved champion at full pace and power; Medium 96.5% pace / 99% power; Easy 92% / 96%.
- Racecraft (v1.10, Sam): CPUs never cross a car that overlaps them and leave it 3.6 m; no lap-1 caution mode (Sam: not needed).
- Car-to-car contact (v1.10, Sam): softer for everyone, including the player's hits on CPUs ("I shouldn't be trying to PIT people"). Wall hits unchanged.
- Start (v1.10, Sam): standing start stays the default; rolling start is a Race menu option, green flag up to 250 m before the line. v1.12: fields above 16 cars, or grids that don't fit the straight behind the line, roll automatically.
- Publishing (Sam, 2026-12-03): approval given for the whole CPU update PRD; each release (v1.12 to v1.14) is published once it passes the headless tests.
- Fields (v1.12, Sam): opponents 3/5/7/15/39. Personalities (Claude's defaults, in the PRD): Charger, Defender, Steady, Drafter, shuffled in equal shares.
- Your drivers (v1.12): real CPUs following your recorded line and speeds (not drive-through ghosts); menu Off / Last lap / Last race / Both, default Both. Recordings in localStorage key SAVE_KEY + '.rec', per layout and physics model.

## Done
- v1.8: race mode, Roval layouts, qualifier and grid, CPU drivers, contact, route-based progress, "Mine" racing line, two-tier keyboard steering.
- v1.9: closure cones, cut forgiveness and penalties, drafting, 150 mph physics, evolved CPUs.
- v1.10: Turn 1 fix (side-aware CPUs, softer car contact), rolling start option, Race offered from the Gymkhana screen. Headless Turn 1 test, 60 starts per layout, player starting last: starts where a CPU knocks you sideways in the first 15 s went 18% to 0% on the Roval (Momentum); CPU spins to 0; Hybrid Roval still 27% (from 100%).
- v1.12: 40-car fields, personalities, your-lap and your-race drivers. 40-car races on all six layouts and four models: no stuck cars, sim 1.3 to 1.8 ms per frame, 60 fps in a real browser.
- v1.11: cut penalty v2 (measured gain, tiny gains free, forgiveness toggle, small-oval detour option). Headless: infield-skip and chicane cuts end 1.8 to 3.3 s behind clean across all four models (Momentum chicane 1.8 s is just outside the PRD's 3 +/- 1 s); detour serve and miss correct on Roval, Oval, Figure-8; no CPU cuts in 5-lap races.

## Queue (Sam's order, 2026-12-03)
1. ~~Turn 1 contact~~ (v1.10).
2. ~~Cut penalty~~ (v1.11).
3. CPU update, PRD drift_gymkhana_cpu_update_prd_v1.0.md (approved). v1.12 done (fields, personalities, your drivers). Next: **v1.13** difficulty relative to your best lap (Easy 105%, Medium 101.5%, Hard 99.5%, new Alien) plus a rebuilt evolutionary tuner with a contact cost; then **v1.14** draw your own Roval layout (drag along the roads, snaps, closes the loop, saved to the Layout list). Still waiting on Sam: which model and difficulty he raced when he won easily, and by how much.
4. Race mode on Rallycross (CPU jump, joker and dirt handling).
5. In-game track editor (see Later).
6. Feel questions (needs Sam's notes).
- Difficulty data so far: Sam wins from last on Medium by 9+ s (Momentum, Roval, 5 laps); the headless autopilot at Hard pace also beats Medium fields. Feeds item 3.

## Future (Sam, 2026-12-03, not scheduled)
- Demolition derby race or a PIT-allowed contact option.
- Flags for longer races: caution, blue, and the second-to-last-lap (white) flag.
- Pit lanes for penalties.
- Slot car mode on Space.

## Next (candidates)
- Drafter personality isn't measurably different from the others on time-near-the-car-ahead in 40-car tests; give it a stronger draft-and-pull-out behaviour.
- Hybrid Turn 1 on the Roval: 27% of starts still get a CPU knock; look at Hybrid's lateral response.
- Re-run the evolutionary tuner with a contact cost (skipped in v1.10). Now part of queue item 3; the tuner (ga.py) needs rebuilding.
- Cut tuning: under rule C a cut nets about 3 s; if cutting still pays (for example to pass traffic), raise the 3 s base.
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
- Your-lap driver accuracy (clean air, per-model target lead in REPLAY): within about 2.5% of your lap on Roval, Figure-8 and Infield, except Rally on the Figure-8 (about 14% slow). Tuned on the autopilot's laps, not a human's.
- The Roval start line is about 100 m before Turn 1, with the standing grid in the last 43 m of the straight.

## CHANGELOG
- v1.0 (2026-12-03): Initial backlog from the v1.5 to v1.7 session.
- v1.1 (2026-12-03): v1.8 shipped (CPU racing, two-tier keyboard steering).
- v1.2 (2026-12-03): v1.9 shipped (cones, cut rules, drafting, 150 mph, evolved CPUs); new standing decisions and next candidates.
- v1.3 (2026-12-03): v1.10 built (Turn 1 fix, rolling start). Repo is now the build history. Sam's queue order, future items (derby, flags, pit lanes for penalties, slot cars), new standing decisions on racecraft, contact and starts.
- v1.3.1 (2026-12-03): GitHub Pages branch and the copy-each-build rule.
- v1.4 (2026-12-03): v1.10 published; v1.11 built (cut penalty v2). New standing decisions on cuts and the detour; Sam's CPU update ideas (evolved difficulty, personalities, your-race and your-lap drivers) queued as item 3.
- v1.5 (2026-12-03): v1.11 and v1.12 published. CPU update PRD approved; v1.12 shipped; v1.13 and v1.14 next. Harness in the repo.
