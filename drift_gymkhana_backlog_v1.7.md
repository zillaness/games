---
file: drift_gymkhana_backlog_v1.7.md
version: 1.7
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
description: Backlog and standing decisions for Drift Gymkhana (single-file HTML game, artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb, repo zillaness/games branch claude/drift-gymkhana), current build v1.13.1.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana backlog

Current build: v1.13.1 (artifact on v1.13.1; v1.13 and v1.13.1 committed locally in the cloud session but NOT pushed: push access to zillaness/games was refused, so repo and gh-pages are still on v1.12. Push from that session or a bundle before it expires). Maps: Gymkhana, Drift Track, Roval, Rallycross. Physics: Momentum, Hybrid, Tire, Rally AWD, any physics on any car. Modes: 3 laps, Free laps, Race (Roval and Drift Track). PRDs: drift_gymkhana_cpu_racing_prd_v1.0.md, drift_gymkhana_cut_penalty_prd_v1.1.md, drift_gymkhana_cpu_update_prd_v1.0.md (v1.12 to v1.14).

## Where builds live
- Every build is committed to `zillaness/games`, branch `claude/drift-gymkhana`, as `drift_gymkhana_vX.Y.html`, side by side (Sam, 2026-12-03). The artifact always shows the latest; the repo keeps the history. No file backups in chat.
- GitHub Pages (Sam, 2026-12-03): the repo is public and the `gh-pages` branch is only for the site: `index.html` is the games menu and `drift-gymkhana/index.html` is the latest build. Every new build is also copied there. Site: https://zillaness.github.io/games/ once Pages is set to deploy from gh-pages, root.
- Test harness (headless Playwright, drives the real build): in the repo under `harness/` (ev.py runs a script in the page, lib.js has race setup and a path-following autopilot, ui.py is the menu and HUD smoke test, README). Chromium is at /opt/pw-browsers in the cloud workspace.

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
- CPU tuning (v1.13 replaces v1.9): CPU_TUNE is the v1.13 two-stage evolved driver; difficulty levels are set by the Difficulty rule below, not fixed pace fractions.
- Racecraft (v1.10, Sam): CPUs never cross a car that overlaps them and leave it 3.6 m; no lap-1 caution mode (Sam: not needed).
- Car-to-car contact (v1.10, Sam): softer for everyone, including the player's hits on CPUs ("I shouldn't be trying to PIT people"). Wall hits unchanged.
- Start (v1.10, Sam): standing start stays the default; rolling start is a Race menu option, green flag up to 250 m before the line. v1.12: fields above 16 cars, or grids that don't fit the straight behind the line, roll automatically.
- Publishing (Sam, 2026-12-03): approval given for the whole CPU update PRD; each release (v1.12 to v1.14) is published once it passes the headless tests.
- Fields (v1.12, Sam): opponents 3/5/7/15/39. Personalities (Claude's defaults, in the PRD): Charger, Defender, Steady, Drafter, shuffled in equal shares.
- Difficulty (v1.13, Claude's defaults from the PRD): with your best clean lap on the layout and model (qualifying, race; Drift Track free/3-lap laps too, not Roval free laps), CPU pace targets Easy 105%, Medium 101.5%, Hard 99.5% of it; Alien = evolved CPUs flat out, always shown. Without a lap, levels match v1.12. A faster qualifying lap re-targets the field. CPU skill s scales corner speed by s and engine power by s^1.5 (Claude's call; s^3 cut power too hard).
- Sector timing (v1.13.1, Sam): 3 equal-length sectors per race layout; top-left race panel always shows splits vs your best sectors plus the fastest CPU split (for difficulty tuning); split popups, results-table sector columns and minimap marks are Race menu toggles (Claude's defaults: popups off, table on, marks on). Best sectors saved per layout and model (store.sb).
- CPU tuner rule (v1.13.1): fitness includes an off-track cost; CPU laps stay on the track (0 m off per flying lap).
- Your drivers (v1.12): real CPUs following your recorded line and speeds (not drive-through ghosts); menu Off / Last lap / Last race / Both, default Both. Recordings in localStorage key SAVE_KEY + '.rec', per layout and physics model.

## Done
- v1.13.1: Momentum CPUs retuned with the corner-speed cap lifted and an off-track cost (Alien Roval 45.2 to 40.5 s, Infield 16.9 to 14.6, Drift Track 35.3 to 29.6; 0 m off track). Sector timing. Headless Momentum Roval vs a clean player at a 40.7 to 40.9 s best: Medium CPU1 +2.5 to +5.5 s over 5 laps, Hard -1.7 to +1.1 s. Sam (before the retune, v1.13 Momentum Roval): best laps sub-40 vs CPUs sub-50; Hard was harder but he still won by about 5 s; Medium by 10 s with a 6.5 s penalty. He carries far more speed through the chicanes and the infield road course.
- v1.13: relative difficulty plus Alien; tuner rebuilt (harness/ga, two stages: laps + contact, then racecraft only). Alien vs v1.12 Hard: Momentum 4 to 11% faster (Oval flat out, tied), Rally 0.3 to 3.5%, Tire 0.2 to 1.4%, Hybrid 0.1 to 0.7% (grip-limited). Hits in 8 identical-CPU races: Hybrid 240 to 102, Rally 212 to 112, Tire 14 to 0. 40-car races: no stuck cars, respawns 25 to 11. Medium vs a clean scripted player at its best lap every lap (5 laps, Roval): CPU1 finishes Momentum +3.2 to +3.9 s, Tire +2 to +6, Hybrid +4.5 to +10.5, Rally +4.7 to +11.7.
- v1.8: race mode, Roval layouts, qualifier and grid, CPU drivers, contact, route-based progress, "Mine" racing line, two-tier keyboard steering.
- v1.9: closure cones, cut forgiveness and penalties, drafting, 150 mph physics, evolved CPUs.
- v1.10: Turn 1 fix (side-aware CPUs, softer car contact), rolling start option, Race offered from the Gymkhana screen. Headless Turn 1 test, 60 starts per layout, player starting last: starts where a CPU knocks you sideways in the first 15 s went 18% to 0% on the Roval (Momentum); CPU spins to 0; Hybrid Roval still 27% (from 100%).
- v1.12: 40-car fields, personalities, your-lap and your-race drivers. 40-car races on all six layouts and four models: no stuck cars, sim 1.3 to 1.8 ms per frame, 60 fps in a real browser.
- v1.11: cut penalty v2 (measured gain, tiny gains free, forgiveness toggle, small-oval detour option). Headless: infield-skip and chicane cuts end 1.8 to 3.3 s behind clean across all four models (Momentum chicane 1.8 s is just outside the PRD's 3 +/- 1 s); detour serve and miss correct on Roval, Oval, Figure-8; no CPU cuts in 5-lap races.

## Queue (Sam's order, 2026-12-03)
1. ~~Turn 1 contact~~ (v1.10).
2. ~~Cut penalty~~ (v1.11).
3. CPU update, PRD drift_gymkhana_cpu_update_prd_v1.0.md (approved). v1.12 and v1.13 done. Next: **v1.14** draw your own Roval layout (drag along the roads, snaps, closes the loop, saved to the Layout list). Sam to report: v1.13.1 races against his sub-40 laps (Alien is about 40.5 on the Roval, so Hard and Alien may still be capped). Open for Sam: the PRD's Medium check (within 3 s over 5 laps) can't hold at 101.5% against a perfectly consistent player on 46 to 74 s Roval laps (1.5% alone is 3.4 to 5.5 s); keep 101.5% or tighten Medium?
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
- Hybrid and Rally Turn 1: in the v1.13 test (you last of 8, any hit over 1.2 m/s in 15 s) Hybrid 13/20 starts (v1.12 18/20), Rally 10/20 (same), Tire 6/20 (4/20). CPU packs on Hybrid and Rally still lose seconds to each other on lap 1. Stage 2 tuned racecraft without personalities; a stage with the personality mix may help.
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
- Momentum CPU corner target is 187 m/s2 (v1.13.1), so the speed plan barely limits it; the steering controller and staying on the track do. If Sam is still faster than Alien, next levers: CPU drifting/handbrake technique, or racing from his recorded lap. Hybrid, Tire and Rally CPUs drive near their grip limit, so evolution only buys tenths there.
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
- v1.6 (2026-12-03): v1.13 built and published to the artifact (push to the repo pending). New standing decision on difficulty; Medium check question for Sam; Turn 1 numbers.
- v1.7 (2026-12-03): v1.13.1 (Momentum retune, sector timing) published to the artifact; Sam's race reports; tuner off-track rule.
