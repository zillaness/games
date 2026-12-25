---
file: drift_gymkhana_backlog_v1.20.md
version: 1.20
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-25
description: Backlog and standing decisions for Drift Gymkhana (single-file HTML game, artifact 482c2de9-a5f5-40aa-b115-0a38a0d463cb, repo zillaness/games branch claude/drift-gymkhana), live build v1.20, beta v1.23.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Drift Gymkhana backlog

Builds: **live site and artifact v1.20; gh-pages beta v1.23 (2026-12-25)** (repo has v1.20.1, v1.21, v1.22 and v1.23). v1.20.1 and v1.21 came out of the 2026-12-11 burndown and v1.22 is the drag strip launch (2026-12-14); none is published to the live page or the artifact yet: that waits for Sam.

Maps: Gymkhana, Drift Track, Mountain Pass (v1.21), Roval, Rallycross, RX Crossover, RX Figure-8, Stadium, Shoreline, Highway, plus the Drag Strip (v1.21). Vehicles: Rotary Coupe, Hatch, Muscle Coupe and Roadster (v1.21), Rally Sedan, Rally Hatch, Stadium Truck. Physics: Momentum, Hybrid, Tire, Rally AWD, Truck, any physics on any car, each with Tune Stock / Street / Race (v1.21). Modes: 3 laps, Free laps, Race and Passing (every circuit); the Highway has Passing, Cruise and Street race. Race formats (v1.21): Sprint, Endurance, Lemons.

PRDs done: cpu_racing v1.0, cut_penalty v1.1, cpu_update v1.0 (v1.12 to v1.14), rallycross_race v1.1 (v1.16), passing_mode v1.1 (v1.17), rx_figure8 v1.2 (v1.18), highway v1.2 (v1.19), stadium_trucks v1.1 and traffic_bubble v1.4 (v1.20; build notes in drift_gymkhana_v1.20_release_plan_v1.9.md). drag_launch v1.1 (v1.22). Draft PRDs awaiting Sam's sign-off: track_editor v1.0 (next), flags_pits v1.0, derby_slotcar v1.0. The audio PRD (v1.0, tabled) now has a synthesized first draft in v1.21. No PRDs were written for the v1.21 features: Sam asked for them built and tested overnight, so every choice in them is listed under Open for Sam.

## Where builds live
- Every build is committed to `zillaness/games`, branch `claude/drift-gymkhana`, as `drift_gymkhana_vX.Y.html`, side by side (Sam, 2026-12-03). The artifact always shows the latest release; the repo keeps the history. No file backups in chat.
- GitHub Pages (Sam, 2026-12-03): the `gh-pages` branch is only for the site: `index.html` is the games menu, `drift-gymkhana/index.html` the latest release, and `drift-gymkhana-beta/index.html` the work in progress (Sam, 2026-12-08: "push to github pages thats how i test": push the beta after every step). Site: https://zillaness.github.io/games/
- Pushing from a cloud session: attach the repo to the session first (add_repo, push access). Sam approved pushing (2026-12-04).
- Test harness (headless Playwright, drives the real build): `harness/` (ev.py, lib.js, ui.py; README v2.5 lists every test). `harness/ga/` is the CPU tuner: stage 1 and 2 (v1.13), ga3, ga3p (a scripted player starting last), gat.py and ga3pt.py (trucks). Chromium is at /opt/pw-browsers in the cloud workspace.
- Sample sizes (v1.15): screen Turn 1 candidates at 100 starts and confirm at 400; 40 starts can't separate a 10-point change.
- v1.20.1 tests: reverse.js, rally_yours.js, stadium_pass_respawns.js, ui_v1201.py. v1.21 tests: weather.js, alien_race.js, drag.js, ui_drag.py, endurance.js, ui_endurance.py, tune.js, touge.js, ui_sound.py. Earlier tests: see the harness README.
- v1.22 tests: drag_launch.js, ui_drag_launch.py (scripted gamepad), ui_drag.py v1.1.
- v1.23 tests: drag_elims.js, ui_drag_elims.py (real keys, mouse, scripted gamepad).
- Burndown ledger: `BURNDOWN.md` in the repo.
- 3D cars (2026-12-14): `drift_gymkhana_3d_cars_prompt_v1.0.md` is a generic brief for Blender models of the seven cars (for pre-rendered sprites and a possible top-down 3D view, Sam), sent with a package of the game's own top-down renders, dimensions and drawing code. Not started.
- Stereo 3D demo (2026-12-20, PRD drift_gymkhana_stereo_3d_prd_v1.1, Sam: "go"): `drift_gymkhana_3d_demo_v0.1.html`, a fork of v1.22 kept beside the game builds. The gymkhana lot as a free drive in real-time Half-SBS for the PlayStation 3D Display, third-person chase camera, placeholder box car, hand-written WebGL2. On gh-pages at `drift-gymkhana-3d/` (its own path: the v1.22 beta is untouched). It keeps its own save. Tests: d3.py, d3_phys.py, d3_stereo.js, d3_drive.js, ui_d3.py (harness README v2.7). Kill gate open: is drifting from behind fun with a box car? Sam's call on the display.

## Standing decisions
- Units default mph (setting U).
- Roval v1.6 layout came from Sam's layout editor: 650 m straights, near-straight figure-8 diagonals, small oval under the X whose corners touch the figure-8 (intentional, usable like a chicane), infield road course with paved Y junctions, backstretch chicane.
- Pit lanes: Sam (2026-12-03) wanted none until there is an endurance mode with tire wear or fuel; v1.21 has that mode with a pit box (not a lane) as a first guess. Pit lanes for penalties stay in the draft flags PRD.
- Keyboard drift assist on by default (menu toggle, K mid-run since v1.20.1); Tire keeps its own slide sustain.
- Keyboard steering (v1.8, Sam): arrows are normal steering at about 50% lock and drive the drift assist; A/D are the extra angle. W/S and Up/Down are throttle and brake.
- Race defaults (v1.8, Claude's calls, all menu options): CPUs use the player's physics model, 5 opponents, Medium, 5 laps, Auto racing line, Roval layout, counterclockwise, no yielding at the figure-8 X, drift scoring on but not deciding position. Qualifying defaults to Best lap (v1.20, Sam).
- Top speed about 150 mph on every map for Momentum, Hybrid and Rally AWD, same 0-60 (v1.9, Sam). Tire unchanged.
- Roval race layouts close unused roads with knockable cones; hitting one only breaks the drift chain (v1.9, Sam).
- Cuts (v1.11, Sam): free-skip rule first (skip no more than you drove off plus 30 m); otherwise gain = racing-line time over the skipped route minus time off course; under 0.5 s is free, else 3 s + gain. Forgiven cuts: Give back gain (default) or Free. A cut voids a qualifying lap.
- Detour (v1.11, Sam): Cut penalty = Time (default) / Detour, on Roval, Oval, Figure-8.
- Drafting (v1.9, Sam): up to 30 m behind and roughly in line, aero drag drops by up to 20%.
- CPU tuning (v1.13): CPU_TUNE is the evolved driver; difficulty levels follow the Difficulty rule.
- Racecraft (v1.10, Sam): CPUs never cross a car that overlaps them and leave it 3.6 m; no lap-1 caution mode.
- Car-to-car contact (v1.10, Sam): softer for everyone. v1.18: no contact between two cars in the air, or between cars 0.5 m or more apart in height. v1.20: a car landing on another rides over it (0.55 m) and slides off instead of locking together.
- Start (v1.10, Sam): standing start default; rolling start is an option; fields above 16 cars, or grids that don't fit the straight, roll automatically (v1.12).
- Publishing (Sam): each release is published (artifact and gh-pages) once it passes the headless tests; v1.20 under "no need to pause for approval" (2026-12-07) and "go" (2026-12-08). Burndown builds (2026-12-11) went to the repo and the beta only, as asked.
- Fields (v1.12): opponents 3/5/7/15/39. Personalities: Charger, Defender, Steady, Drafter, shuffled in equal shares.
- Difficulty (v1.13): with your best clean lap, CPU pace targets Easy 105%, Medium 101.5%, Hard 99.5%; CPU skill s scales corner speed by s and engine power by s^1.5. Alien (v1.21, Sam: "Alien should be harder"): the evolved CPUs flat out in cars with 6% more grip and 8% more power (first guess, see Open).
- Sector timing (v1.13.1, Sam): 3 equal sectors per race layout; extras are Race menu toggles.
- CPU tuner rule (v1.13.1): fitness includes an off-track cost.
- Your drivers (v1.12): real CPUs following your recorded line and speeds, capped by their line's speed plan (v1.14.1). On rally maps since v1.20.1: they take the joker once, mid-race, at CPU pace.
- Drawn layouts (v1.14, v1.14.3, v1.14.6, Sam's feedback): drawn over the Roval roads; hairpins, self-crossings and road used twice allowed with warnings; only a loop under 600 m blocks saving. Saved routes are fixed. Reverse (v1.14.4). Hairpin seams (v1.14.6, "merged asphalt is fair").
- Reverse races (v1.20.1, Sam: "reverse rotation races where you go the opposite direction"): Direction Normal / Reverse in Race and Passing on maps without jumps (Roval, Drift Track, Mountain Pass); a reversed layout is its own layout with its own lines and records.
- Passing mode (v1.17, PRD v1.1): all difficulty levers are menu options; re-passes take the point back; Whole road fields capped at one car per 20 m.
- Clipping zones in races (v1.16.1, Sam): Race menu toggle, default off. Qualifying On / Best lap / Off (v1.16.1).
- Rallycross racing (v1.16): missed joker +10 s; standings show who has jokered; RX Crossover shortcut by personality and level.
- Rally road widths (v1.16, Sam: "varied"): 16 to 28 m; records fresh then (rx~2, rxc~2).
- Jumps (v1.15, Sam: "jumps should not be on turns"): a lip goes where a straight flight lands on the road. v1.20 (Sam: "i want to be able to pass people mid air with jumps, so jump speed should matter"): the kick grows with lip speed (cap about 13 m/s), landings lengthened, CPUs carry speed over lips; rally records fresh.
- RX Crossover (v1.15) and RX Figure-8 (v1.18) as built; RX Figure-8 Surface and Jump settings, records per surface.
- Favicon (v1.18, Sam): a drift car with two tire marks. Games menu favicon (v1.20.1): an orange game cartridge.
- Highway (v1.19, PRD v1.2): 5.13 km one-way loop, 4 lanes, Danger Zone, two interchanges, lane-keeping traffic; signs text only (HWY_SIGNS). Close pass bonus on the Highway.
- Ground on demand (v1.19): tiles painted as they come into view.
- Stadium trucks (v1.20, Sam: "add in stadium supertrucks", PRD v1.1): original truck, courses and liveries, no series, event or sponsor names or art. Truck physics is the fifth model; Air control Manual (default) / Easy, Easy keeps its own records. Rally AWD keeps more grip and speed off the road.
- Truck maps (v1.20, Sam: "long beach first, the other tracks queued"): Stadium (1.3 km, ten ramps, three jump crossings) and Shoreline (3.1 km, modeled on the trucks' Long Beach layout, walls both sides; widened half again, records `shore~2`).
- Traffic bubble (v1.20, Sam): Traffic Around you / Whole road; Highway default Around you; circuits default Whole road. Cars appear and vanish only out of sight.
- Wrong way (v1.20, Sam): Highway only; oncoming traffic doesn't stop for you, two median crossovers, close calls +2, passes paused.
- Open exits (v1.20, Sam): Exits Closed (default) / Open; Tokyo-style elevated loops, original layout.
- Street race (v1.20, Sam): Laps / Sprint / Battle against CPU rivals through the traffic, rolling start, you at the back.
- Car colours (v1.20, Sam): 12 paints plus a picker for body and stripe, per car; CPU liveries avoid your paint.
- Stuck resets (v1.20, Sam): Backspace / gamepad X puts you back on the road; CPUs without 5 m of progress in 6 s are put back.
- Drag strip (v1.22, PRD drag_launch v1.1): bots climb by skill (Easy beaten by flooring it on the green, Medium needs a brake launch, Hard needs leaving on the ambers, Alien a wall); brake-and-throttle launch with a launch window per car (bog under, wheelspin over); Two-step On by default; Manual waits in neutral and launches by shifting into first; right-stick H on the drag strip only, no clutch; records kept.
- Drag strip modes (v1.23, perfect_light PRD): Heads-up / Practice Tree / Eliminations. The bots, launch and heads-up race are v1.22's (240 seeded races give identical results on both builds).
- Cars placed inside a crossover (v1.20.1): a car dealt or reset onto the jump leg between a crossover's ramp faces stands on the deck.

## Done
- v1.23 (2026-12-25): drag strip Practice Tree and eliminations ladder, from perfect_light_prd_v1.0 (branch claude/reaction-drag-racing-game-gwmoty), picked in a Mode row (mouse, N, D-pad down). Practice Tree: stage, go on the tree, the go ends at the beam and the next one sets itself up (about 4 s a go); last, best, average, goes, red lights and rate for the session, the last ten lights as bars, all-time numbers saved. Eliminations: 8 cars, 3 rounds, one run a round, out on a loss; Final Hard (Easy, Medium, Hard) or Alien (Medium, Hard, Alien); the ladder shows between rounds with every pair's light plus ET; lane choice to the better ET; titles, ladders run and best round saved per final. Tests: practice lights match a scripted press to 1 ms (200 goes); 300 whole ladders with a person-like player on Auto who goes on the ambers with a brake launch: 84 of 150 titles with the final on Hard, 0 of 150 on Alien (3 and 4 of 150 in two earlier runs); drag, drag_launch, ui_drag, ui_drag_launch and the ui.py smoke green, no page errors.
- v1.22 (2026-12-14, repo and beta): drag strip launch and fair bots (Sam: "go on the drag upgrade with h shifting"): tree explained in the menu and results; bots retuned (table in the PRD's section 8); launching with brake and throttle, launch windows, bog and wheelspin, two-step; Manual neutral drop; H-pattern on the right stick with an H on the HUD; two players get brakes. Tests green (lights still to 1 ms).
- v1.21 (2026-12-11, beta only): burndown features, all first guesses. Sound synthesized with Web Audio (engine, tires, surfaces, wind, rain, hits, landings, cones, start lights, pass and lap chimes; Off / Low / Medium / High, Q); rumble ticks with the start lights; Rain (asphalt x0.8, dirt x0.9, grass x0.85, CPUs plan for it, spray, lamp reflections, `~wet` records), Storm (x0.72 / 0.84 / 0.8, lightning and thunder, `~storm` records) and Night (headlights); harder Alien; Drag Strip (Pro / Sportsman tree, staging depth, rollout, red lights, a bot per level or 2 players on one keyboard, Auto / Manual shifting, 1/4 or 1/8 mile); Race Format Sprint / Endurance / Lemons with tire wear, fuel, damage and a pit box, Damage On / Off for sprints; Tune Stock / Street / Race; Muscle Coupe and Roadster; Mountain Pass; exhaust pops. Tests: 39-car fields on every layout and model all finished (16 and 26 respawns in two runs against 28 on v1.20); simulation and render cost equal to v1.20 within noise (about 1.5 ms a frame for 39 CPUs on both, measured side by side under load); rain races on 6 map and model pairs all finished (laps 2 to 8% slower) and storm races on 3 (2 to 16% slower); Alien 3% quicker on 10 of 12 layouts, unchanged on Rallycross and the Stadium; drag lights match a scripted press to 1 ms, early presses are red, deep staging gives a shorter rollout and a slower ET; endurance and Lemons races on 14 map and format pairs: every CPU pitted and finished, the scripted player pitted and finished; every map and mode started and ran with real keys under mixed weather, tunes and cars with no page error.
- v1.20.1 (2026-12-11, repo and beta): reverse races; K toggles drift assist; your drivers on rally maps; Momentum and Tire Turn 1 racecraft (ga3p: starts where a CPU hits you, Momentum 34 to 3 of 400, Tire 52 to 1 of 400; race pace unchanged on 10 layouts); cars placed inside a crossover stand on the deck (Stadium Passing, Whole road: about 30 resets in 120 s down to 0 or 1; the earlier "slow trucks stall on ramps" reading was wrong); hwy_wrong head-on check stable (6 of 6); games menu favicon. Rechecks with no change: 39-CPU frame cost alone (v1.19 1.19 ms, v1.20 1.21 ms, 12 runs each); the Shoreline racing line (it already uses the width: corner samples sit at 62% of the allowed offset on average and reach 100%; seven jump-pin variants were all slower or hit walls).
- v1.20 (2026-12-08): stadium trucks and the traffic package (drift_gymkhana_v1.20_release_plan_v1.9.md).
- v1.19 and earlier: see backlog v1.15.

## Queue (Sam's order)
1. to 6. done (Turn 1 contact, cut penalty, CPU update, rallycross racing, RX Figure-8, Highway).
7. In-game track editor: draft PRD drift_gymkhana_track_editor_prd_v1.0.md, awaiting sign-off.
8. Feel questions (needs Sam's notes; list below).
- Queued by Sam: more real-venue truck maps: Lake Elsinore, Gold Coast, Adelaide. Draft PRD drift_gymkhana_truck_maps_prd_v1.0.md (2026-12-25) awaits Sam's sign-off.

## Open for Sam (from the 2026-12-11 burndown)
- **Publish?** v1.20.1 and v1.21 are on the beta only. Say which goes to the live page and the artifact.
- **Sound (v1.21):** synthesized, not the ElevenLabs clips the tabled PRD proposed (no key in the session). Its levels were measured offline (about -9 dB peak at Medium, High just under clipping) but nobody has heard it. It is a draft for your ear: engine character per car, levels, whether squeal and gravel read right. Options: keep the synth; replace voices with generated clips; both (clips for the engine, synth for the rest).
- **Alien (v1.21):** the driver can't go faster in an equal car (tested: its plan driven 2 to 12% faster is slower on every layout), so Alien now has a better car (6% grip, 8% power) and a tighter field (1.5% spread against 3.5%). Options: keep; a bigger or smaller edge; a fifth level above Alien and Alien back to equal cars; a new driver (a bigger job: trail braking, a learned line per layout).
- **Other levels:** Easy / Medium / Hard are unchanged (105 / 101.5 / 99.5% of your best). Say if they should move too.
- **Rain, storm and night (v1.21):** grip factors (rain: asphalt 0.8, dirt 0.9, grass 0.85; storm: 0.72, 0.84, 0.8), how often lightning strikes (every 7 to 16 s), how dark Night is (80%), headlight reach (46 m yours, 30 m CPUs), rain and storm each keep their own records and Night doesn't.
- **Drag Strip (v1.22):** feel the launch (window sizes, bog and wheelspin costs), the bot ladder (PRD drag_launch v1.1 section 8), Two-step defaulting On, Manual having only the neutral drop, H on the drag strip only with no clutch. Still not built from perfect_light: Top Fuel classes, a second tach for 2 players, bracket racing (dial-ins), the 7 s courtesy clock. Burnout box not built.
- **Practice Tree (v1.23):** choices taken: you still stage each go (depth changes your light), from just short of the beams, and must let go of the throttle first; the next go comes by itself 1.8 s after the light; red lights count as goes but not in the average or best; not going within 3 s of the green isn't counted; a session is one car on one tree and lasts until the page closes; all-time numbers are one set for all cars and trees (as the PRD lists them); practice lights don't set the race's best light. Two players can't practise together.
- **Eliminations (v1.23):** choices taken: one run a round (the PRD's first draft of the mode said best of 3); three rounds (its later 8-car ladder), so four levels don't fit and the Final row picks Easy to Hard or Medium to Alien; the first round's lane is your pick; leaving after the tree arms is a loss and R doesn't restart; runs count for the car's best light and ET but not for the heads-up score; a ladder in progress is lost on a reload. The Alien final is close to a wall (about 1 or 2 titles in 100 for the scripted player): keep, or soften it?
- **Lane choice (v1.23):** the two lanes are identical, so it changes nothing but the side. On Auto you almost never earn it (Auto shifts at 88% of redline, the bots later): 0 or 1 time in about 250 rounds; staged shallow on Manual with shifts at 95% you run the quicker ET than Medium every time. Options: keep; drop it; give the lanes a small difference.
- **Drag menu text:** it says shifting yourself is worth about a tenth; measured in the Rotary Coupe it is about 0.02 s (v1.22 text, not changed).
- **Endurance (v1.21):** distances 15 / 30 / 60 km; tires last about 12 km and a tank about 14 km, so 15 km is a one-stop race; grip falls up to 26% on dead tires; service 6 s plus up to 6 s of repairs; an empty tank leaves 30% power. The pit box is a 34 m box on the road's edge at the straightest spot clear of jump landings (not always by the start line: Stadium, RX Figure-8 and some reversed layouts put it elsewhere; it is marked on the map). CPUs brake to a stop on the road near the box and sit there ghosted: it reads as a pit stop but they don't drive into the box. A real pit lane is the alternative.
- **Damage (v1.21):** hits over 3.5 m/s cost up to 35% power and pull the steering; CPUs take 40% of your damage (they rub all race); nobody is ever out of the race. Off by default in sprints.
- **Lemons (v1.21):** six starting faults and four failures (a failure about every 1 to 3 minutes, 8 to 16 s each). No penalties for contact, no judges, no theme: say if you want more of the real thing's rules.
- **Tune (v1.21):** two fixed levels, not a parts shop; CPUs get the same car. Options: leave; per-part upgrades; tunes without their own records.
- **New cars and map (v1.21):** Muscle Coupe and Roadster are new bodies only (they drive like any car on the chosen physics); CPU fields now mix all four road bodies. Mountain Pass is an original layout (2.2 km, 18 m wide); CPUs run wide at the end of its long straight about as often as on the Drift Track.
- **Reverse (v1.20.1):** the painted grid boxes still face the normal direction; jump maps and the Shoreline have no Reverse.
- **Hybrid Turn 1:** a second ga3p run (8 gens x 10, 18 candidates at 100 starts) found nothing again (base 41, best 34 to 36 of 100). It needs a grid or racecraft change, like the trucks.
- From v1.20, still open: truck Turn 1 contact (a wider or longer grid, easing off alongside, or a truck-only caution); street race traffic walls; wrong-way scoring balance; the first guesses to feel (bubble densities, paint distance, street race rules, your reset, exit loops, riding over a car you land on, Truck physics and air control, Shoreline width); Stadium is 1.3 km (PRD said about 1.2).
- Older: Medium check tolerance; joker balance (Claude's pick: about 2 s on both rally maps); RX Crossover shortcut balance (Claude's pick: longer gap over a smaller loop).

## Future (Sam, 2026-12-03, draft PRDs written, not scheduled)
- Demolition derby or a PIT-allowed contact option; slot car mode: drift_gymkhana_derby_slotcar_prd_v1.0.md.
- Flags and pit lanes for penalties: drift_gymkhana_flags_pits_prd_v1.0.md.

## Next (candidates)
- Truck and Hybrid Turn 1: a grid or racecraft change (the tuner found nothing, twice for Hybrid).
- Drag Strip: a second tach for the right lane, per the PRD; burnout box; an H-pattern gearbox on the circuits (they have no gears today).
- 3D cars: Blender models from the brief, then sprites or a top-down 3D view (the single-file rule means models get embedded as text; three.js would have to be inlined or replaced).
- Endurance: a real pit lane; CPUs driving into it; tire compounds; a time-based race.
- Weather: a drying line, weather that changes mid-race, fog.
- Sound: recorded or generated clips per the audio PRD.
- Reverse on the Shoreline; grid boxes painted for the direction.
- Mid-road U-turns in the editor, if Sam wants them.
- Cut tuning: raise the 3 s base if cutting still pays.
- CPU drift-for-show style, points or championship (open questions from the CPU update PRD).

## Open feel questions
- Rallycross "feels weird": what exactly after the v1.5.1 handbrake fix.
- Tire mode tight turns after the v1.8 steering.
- RX Crossover: the crossover in the air, and the 65 mph gap.
- Highway: densities, camera reach at top speed, the 150 mph against 55 to 80 mph gap.
- RX Figure-8: the jump's cost against the Bridge, and Drop's 52 mph.
- Momentum at about 105 mph overshoots Rallycross jump 2's straight onto the verge.

## Known limits
- Ground layer tiled; CPU skids only drawn near the camera; faint lines at tile edges at some zooms.
- Momentum CPU corner target is 187 m/s2 (v1.13.1); Momentum CPUs very fast on rally maps.
- Your-lap driver accuracy 1.6 to 2.5% slow on every model.
- The Roval start line is about 100 m before Turn 1, the standing grid in the last 43 m of the straight.
- Drawn layouts hide if the road network changes.
- RX Figure-8: labels of cars under the deck draw on top of it; Drop on Dirt with Tire is the hardest combination.
- Highway: knocked traffic drives on your physics until it's back in a lane; at Heavy the Danger Zone pinch jams (stops up to about 20 s). Rain doesn't slow the Highway's traffic.
- Rare: a CPU on RX Crossover didn't finish (2 of 16 in one soak, 0 since). Rare: two cars lock together after a Rallycross landing (1 run in 5 of 4 races each on v1.20.1, 1 in 6 on v1.21; they are reset).
- Sound (v1.21) was checked headless by its event log and voice levels, not by ear.
- Hybrid CPUs on the Roval Figure-8 respawn 0 to 3 times a race on every build since v1.20 (noise between runs is larger than any difference between builds).
- The drag strip's headless UI test runs in slow motion when the software renderer is busy (timeouts are set long).

## Open for Sam: 3D demo v0.1 (2026-12-20)
- The kill gate: fun from behind, or stop.
- On the display: are the eyes the right way round (X swaps), is the default depth comfortable (- and =), and is the ground at the bottom edge a problem (\[ pulls the convergence closer).
- Camera: Velocity, Heading or Blend as the default (B); distance, height and field of view are first guesses.
- Frame rate on the workstation (the cloud has no GPU to measure it).
- If it passes: Phase 1 is the Rotary Coupe in Blender (the 3D cars brief needs amending for a camera behind the car) and an export script.

## CHANGELOG
- v1.0 (2026-12-03): Initial backlog from the v1.5 to v1.7 session.
- v1.1 to v1.7 (2026-12-03): v1.8 to v1.13.1 shipped; see those versions.
- v1.8 (2026-12-04): Burndown night: v1.14 to v1.14.6, four draft PRDs, push access fixed.
- v1.8.1 (2026-12-04): v1.14.7 shipped.
- v1.9 (2026-12-04): v1.15 shipped; replay test bug fixed; sample-size rule.
- v1.10 (2026-12-04): v1.16 shipped.
- v1.11 (2026-12-05): v1.16.1 shipped.
- v1.12 (2026-12-05): v1.17 shipped; audio PRD tabled.
- v1.13 (2026-12-06): RX Figure-8 PRD queued ahead of the track editor.
- v1.14 (2026-12-06): v1.18 shipped.
- v1.15 (2026-12-06): v1.19 shipped; Sam's five new requests queued for PRDs.
- v1.16 (2026-12-08): v1.20 shipped (stadium trucks, traffic package, colours, stuck resets).
- v1.17 (2026-12-11): Burndown: v1.20.1 (reverse races, Turn 1 tunes, deck placement fix, small items, rechecks) and v1.21 (sound, weather, Alien, drag strip, endurance and Lemons, damage, tunes, two cars, Mountain Pass) on the beta; Open for Sam rewritten around the v1.21 first guesses.
- v1.18 (2026-12-14): v1.22 drag strip launch on the beta; 3D cars brief.
- v1.19 (2026-12-20): Stereo 3D demo v0.1 (fork of v1.22) built and on gh-pages at drift-gymkhana-3d; PRD stereo_3d v1.1.
- v1.20 (2026-12-25): v1.23 drag strip Practice Tree and eliminations ladder built (repo).
