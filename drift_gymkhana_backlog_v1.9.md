---
file: drift_gymkhana_backlog_v1.9.md
version: 1.9
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-04
description: Backlog and standing decisions for Drift Gymkhana (single-file HTML game, artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb, repo zillaness/games branch claude/drift-gymkhana), current build v1.15.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana backlog

Current build: v1.15 (artifact, repo and gh-pages all on v1.15). Maps: Gymkhana, Drift Track, Roval, Rallycross, RX Crossover. Physics: Momentum, Hybrid, Tire, Rally AWD, any physics on any car. Modes: 3 laps, Free laps, Race (Roval and Drift Track). PRDs: drift_gymkhana_cpu_racing_prd_v1.0.md, drift_gymkhana_cut_penalty_prd_v1.1.md, drift_gymkhana_cpu_update_prd_v1.0.md (v1.12 to v1.14, done). Draft PRDs awaiting Sam's sign-off: drift_gymkhana_rallycross_race_prd_v1.0.md, drift_gymkhana_track_editor_prd_v1.0.md, drift_gymkhana_flags_pits_prd_v1.0.md, drift_gymkhana_derby_slotcar_prd_v1.0.md.

## Where builds live
- Every build is committed to `zillaness/games`, branch `claude/drift-gymkhana`, as `drift_gymkhana_vX.Y.html`, side by side (Sam, 2026-12-03). The artifact always shows the latest; the repo keeps the history. No file backups in chat.
- GitHub Pages (Sam, 2026-12-03): the `gh-pages` branch is only for the site: `index.html` is the games menu and `drift-gymkhana/index.html` is the latest build. Every new build is also copied there. Site: https://zillaness.github.io/games/
- Pushing from a cloud session: attach the repo to the session first (add_repo, push access); without it the git proxy refuses with 403. Sam approved pushing (2026-12-04).
- Test harness (headless Playwright, drives the real build): `harness/` (ev.py, lib.js, ui.py, README). `harness/tests/` holds the per-release tests (drawn layouts, reverse, hairpin seams, replay accuracy, personalities, render timing, Turn 1, 40-car fields, Medium check, RX Crossover). `harness/ga/` is the CPU tuner: stage 1 and 2 (v1.13), stage 3 mixed-personality sprints (ga3, v1.14.x), stage 3P with a scripted player starting last (ga3p, v1.15). Chromium is at /opt/pw-browsers in the cloud workspace.
- Sample sizes (v1.15): a Turn 1 start costs about 0.2 s headless, so screen candidates at 100 starts and confirm at 400. 40 starts can't separate a 10-point change (v1.14.7's Hybrid 18 to 14/40 was noise: both builds sit near 45% at 200 starts).
- Burndown ledger: `BURNDOWN.md` in the repo.

## Standing decisions
- Units default mph (setting U).
- Roval v1.6 layout came from Sam's layout editor: 650 m straights, near-straight figure-8 diagonals, small oval under the X whose corners touch the figure-8 (intentional, usable like a chicane), infield road course with paved Y junctions, backstretch chicane.
- No pit lane until there is an endurance mode with tire wear or fuel. Sam (2026-12-03): pit lanes for penalties may come eventually (draft PRD written).
- Keyboard drift assist on by default (menu toggle); Tire keeps its own slide sustain.
- Keyboard steering (v1.8, Sam): arrows are normal steering at about 50% lock and drive the drift assist; A/D are the extra angle. W/S and Up/Down are throttle and brake.
- Race defaults (v1.8, Claude's calls, all menu options): CPUs use the player's physics model, 5 opponents, Medium, 5 laps, qualifying on, Auto racing line, Roval layout, counterclockwise, no yielding at the figure-8 X, drift scoring on but not deciding position.
- Top speed about 150 mph on every map for Momentum, Hybrid and Rally AWD, same 0-60 (v1.9, Sam). Tire unchanged.
- Roval race layouts close unused roads with knockable cones; hitting one only breaks the drift chain (v1.9, Sam).
- Cuts (v1.11, Sam): free-skip rule first (skip no more than you drove off plus 30 m); otherwise gain = racing-line time over the skipped route minus time off course; under 0.5 s is free, else 3 s + gain. Forgiven cuts: Give back gain (default) or Free. A cut voids a qualifying lap.
- Detour (v1.11, Sam): Cut penalty = Time (default) / Detour, on Roval, Oval, Figure-8.
- Drafting (v1.9, Sam): up to 30 m behind and roughly in line, aero drag drops by up to 20%.
- CPU tuning (v1.13): CPU_TUNE is the evolved driver; difficulty levels follow the Difficulty rule.
- Racecraft (v1.10, Sam): CPUs never cross a car that overlaps them and leave it 3.6 m; no lap-1 caution mode.
- Car-to-car contact (v1.10, Sam): softer for everyone, including the player's hits on CPUs. Wall hits unchanged.
- Start (v1.10, Sam): standing start default; rolling start is an option; fields above 16 cars, or grids that don't fit the straight, roll automatically (v1.12).
- Publishing (Sam): each release is published (artifact and gh-pages) once it passes the headless tests; "do all of it" (2026-12-03) covered the v1.14.x fixes; "burn down the Next list" (2026-12-04) covered v1.15.
- Fields (v1.12): opponents 3/5/7/15/39. Personalities: Charger, Defender, Steady, Drafter, shuffled in equal shares.
- Difficulty (v1.13): with your best clean lap, CPU pace targets Easy 105%, Medium 101.5%, Hard 99.5%; Alien = evolved CPUs flat out. CPU skill s scales corner speed by s and engine power by s^1.5.
- Sector timing (v1.13.1, Sam): 3 equal sectors per race layout; extras are Race menu toggles.
- CPU tuner rule (v1.13.1): fitness includes an off-track cost.
- Your drivers (v1.12): real CPUs following your recorded line and speeds; v1.14.1: their target speeds are capped by the speed plan on their own line.
- Drawn layouts (v1.14, PRD; v1.14.3 and v1.14.6, Sam's feedback): drawn over the Roval roads, snapping to roads and switching only where roads meet. Hairpins at any junction angle, self-crossings and road used twice (even head-on) are allowed with warnings; only a loop under 600 m blocks saving. The loop closes when you let go near the start. Erasing by dragging back reaches only the last 120 m. Saved routes are fixed (records depend on them); rename, delete, Copy, Reverse copy. Drawn layouts are pinned to the road network by a signature: a road change (for example a pit lane on the Roval network) would hide them unless migrated.
- Reverse (v1.14.4, Sam): editor Start from (any layout) and Reverse; reversing moves the start to the default spot for the new direction.
- Hairpin seams (v1.14.6, Sam: "merged asphalt is fair"): on drawn layouts, where a hairpin's two legs run within 30 m (asphalt joined or only a verge between), the race turns there; the tip is cone-free run-off.
- Jumps (v1.15, Sam: "jumps should not be on turns"): a jump lip goes where a straight 25-50 m flight lands on the road (checked: landing within about 3 m of the centre line), not mid-bend.
- RX Crossover (v1.15, Sam: "build as new map"; Rallycross keeps its layout and records): a crossover jump over the cross road; the ramps wall off the crossing ("there's a landing so they can't" turn there: on the ground the landing ramp is reachable only from the jump approach); a shortcut gap jump is intentional and legal ("intentionally used as a shortcut").

## Done
- v1.15: RX Crossover map (1.8 km; crossover jump; 30 m shortcut gap jump over the small loop, about 65 mph to clear; landing short is grass). Tests: main laps valid, shortcut laps valid and 11 s faster for the autopilot (77.6 to 66.7 s), turning at the crossing blocked at the landing face, a 13 m/s car still crosses. Rallycross jumps 820/1120 to 815/1210 (1120 landed a straight flight 24 m off the road, now 2.4 m; autopilot laps went from invalid to valid). Rally CPU racecraft from ga3p: Turn 1, 200 starts on the final build, hit-starts on you 100 to 69, hits on you 1.44 to 1.00 per start, CPU-CPU first-15 s hits +5%; sprints 2% faster, whole-race CPU contact down 18%, respawns 4 to 2.
- v1.15 harness: `tests/replay_acc.js` fixed. It called startRace() after removing the other CPUs, which rebuilt the field, then timed cpus[0]: a Medium CPU whenever your-lap car wasn't in grid slot 0. That was the whole "Momentum Short Oval erratic 2.5 to 13%". Real Short Oval accuracy: Momentum 2.5% (4 of 4 runs), Hybrid 1.6%, Tire 2.2%, Rally 1.6%. Figures in the v1.14.1 entry below may carry the same artifact on some runs.
- v1.14.7: Hybrid CPU racecraft from the stage-3 tuner. Turn 1 test, 40 starts: hit-starts on you 18 to 14 (at 200 starts the difference is noise), CPU-to-CPU hits 205 to 150, no respawns.
- v1.14.6: hairpin seams on drawn layouts. Sam's screenshot layout rebuilt: his line and the tip both free; 7 CPUs on Hybrid and Momentum, 0 respawns, 0 cuts.
- v1.14.5: tiled ground layer (512 px tiles). Headless render 2.4 to 2.3 ms mean, both about 60 fps with a software GPU; the real-GPU gain needs Sam's browser.
- v1.14.4: reverse layouts. All five built-ins reversed run exactly opposite and race 5 CPUs with no respawns.
- v1.14.3: drawn layouts allow hairpins, crossings, loops with warnings. 153 deg hairpin and small-oval loop layouts race 7 CPUs on two models, 0 respawns, 0 false cuts.
- v1.14.2: Drafter personality drafts for real (tucks into the wake on straights, slingshot pull-out). 16-car Roval and Oval, Momentum and Hybrid: slipstream share 31.5% to 41.6%, within 0.5 s of the car ahead 42.7% to 53.2% (highest of the four).
- v1.14.1: replay drivers capped by their line's speed plan. Hybrid Short Oval 21.5% slow to 1.6 to 2.9%, Rally Infield 10.4% to 2 to 3%.
- v1.14: draw your own Roval layout. All five built-ins redraw within 0.54 m; a drawn Figure-8 races 7 CPUs with the built-in's 115 cones; cuts priced on drawn routes like built-ins.
- v1.13.2 and earlier: see backlog v1.8.1 and v1.7.

## Queue (Sam's order)
1. ~~Turn 1 contact~~ (v1.10). 2. ~~Cut penalty~~ (v1.11). 3. ~~CPU update~~ (v1.12 to v1.15).
4. Race mode on Rallycross: draft PRD drift_gymkhana_rallycross_race_prd_v1.0.md, awaiting sign-off. Should now say whether RX Crossover races too (CPUs would need jump physics: today only your car leaves the ground).
5. In-game track editor: draft PRD drift_gymkhana_track_editor_prd_v1.0.md, awaiting sign-off.
6. Feel questions (needs Sam's notes).
- Open for Sam: Medium check (within 3 s over 5 laps) can't hold at 101.5% against a perfectly consistent player on 46 to 74 s Roval laps; keep 101.5% or tighten Medium? Also his v1.13.1+ race reports vs Hard/Alien.
- Open for Sam: RX Crossover shortcut balance. 11 s a lap for the autopilot makes the small loop pointless at speed; options are a longer gap (needs more speed, more risk) or a smaller loop.

## Future (Sam, 2026-12-03, draft PRDs written, not scheduled)
- Demolition derby or a PIT-allowed contact option; slot car mode on the spacebar: drift_gymkhana_derby_slotcar_prd_v1.0.md.
- Flags (caution, blue, white) and pit lanes for penalties: drift_gymkhana_flags_pits_prd_v1.0.md.

## Next (candidates)
- Hybrid Turn 1: at 200 starts it sits near 45% hit-starts on you; run ga3p for Hybrid the way it worked for Rally (Rally went 50% to 35%).
- Momentum and Tire Turn 1 with ga3p, same method.
- Mid-road U-turns in the editor (dragging back erases, so it needs another gesture), if Sam wants them.
- Cut tuning: if cutting still pays (for example to pass traffic), raise the 3 s base.
- Open questions from the CPU update PRD: CPU drift-for-show style, points or championship.
- Optional hotkey to toggle drift assist mid-run.

## Open feel questions
- Rallycross "feels weird": what exactly after the v1.5.1 handbrake fix.
- Tire mode tight turns: recheck after the v1.8 two-tier keyboard steering.
- RX Crossover: does the crossover feel right in the air, and is the 65 mph gap the right size.

## Known limits
- Ground layer: tiled since v1.14.5; CPU skids still only drawn near the camera.
- Momentum CPU corner target is 187 m/s2 (v1.13.1), so the speed plan barely limits it. If Sam is still faster than Alien, next levers: CPU drifting/handbrake technique, or racing from his recorded lap.
- Your-lap driver accuracy (v1.15 corrected test, Short Oval): 1.6 to 2.5% slow on every model. Tuned on the autopilot's laps, not a human's.
- The Roval start line is about 100 m before Turn 1, with the standing grid in the last 43 m of the straight.
- Drawn layouts store road sample indices; they hide (fall back to the Roval) if the road network changes.
- Rallycross's second half has no truly straight dirt; its jumps sit in S-bends where a straight flight still lands on the road (815, 1210).
- Only your car jumps; CPU physics has no air (no CPU races on the rally maps yet).

## CHANGELOG
- v1.0 (2026-12-03): Initial backlog from the v1.5 to v1.7 session.
- v1.1 to v1.7 (2026-12-03): v1.8 to v1.13.1 shipped; see those versions.
- v1.8 (2026-12-04): Burndown night: v1.14 to v1.14.6 (drawn layouts, reverse, hairpin seams, replay cap, Drafter, tiled ground), four draft PRDs, push access fixed, new standing decisions from Sam's editor feedback.
- v1.8.1 (2026-12-04): v1.14.7 (Hybrid Turn 1 racecraft) shipped; Rally result noted.
- v1.9 (2026-12-04): v1.15 shipped (RX Crossover, Rallycross jumps off the turns, Rally Turn 1 via ga3p); replay test bug found and fixed (the Momentum "erratic" item); sample-size rule; Hybrid v1.14.7 gain re-read as noise.
