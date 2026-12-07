---
file: README.md
version: 2.0
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-07
description: Headless Playwright test harness for Drift Gymkhana builds.
ai_update: Update last_updated and version. Append changelog at bottom.
---

# Drift Gymkhana headless harness

- `ev.py build.html script.js`: loads the build in headless Chromium and runs `script.js` as an async function body in the page; prints the returned JSON and any page errors. Prepend `lib.js` to the script to use the helpers.
- `lib.js`: `H_setup(layout, model, pen, forgive, opp)` starts a race with no CPUs (or `opp` CPUs); `H_place`, `H_teleport`; `H_drive(path, stop, maxT, onStep)` drives the player with the CPU driver along the race line or any path; `H_viaPath`, `H_roadPts`, `H_cutPath` build scripted cut paths; `H_compare` times clean vs cut; `H_detourLoop` builds the small-oval loop.
- `ui.py build.html`: menu and HUD smoke test with screenshots.
- `ga/` (v1.13): evolutionary CPU tuner. `ga.py build.html model gens pop state.json` runs stage 1 (driving genes: clean laps on all six layouts plus 8-car races with a contact cost); `ga2.py build.html model gens pop stage1.json state2.json [top|hof]` runs stage 2 (racecraft only, 8 identical cars). State files checkpoint every generation. `champ.js` compares genomes on laps and contact.
- `tests/` (v1.13, prepend `lib.js`): `medium_check.js` (scripted player vs a Medium field, 5 laps; set `window.T2ARGS`), `turn1.js` (contact in the first 15 s, you last of 8), `field40.js` (39 CPUs on every layout and model), `ui_difficulty.py build.html` (Difficulty menu, qualifying re-target, race start).
- `tests/` (v1.14, prepend `lib.js`): `drawn_builtins.js` (redraw the five built-in layouts in the editor and compare routes), `drawn_race.js` (sloppy drawing, then a 7-CPU race and cut search on a drawn Figure-8), `drawn_cut.js` (infield-skip cut, built-in vs drawn Roval), `drawn_laps.js` (autopilot laps, built-in vs drawn); `ui_editor.py build.html shotprefix` (real-mouse draw, save, reload, rename, delete).
- `ga/ga3p.py build.html model gens pop state.json [full starts]` (v1.15): stage 3 plus a scripted player stand-in (shipped tune, pace 0.97) starting last; contact on it in the first 15 s of many short starts is its own fitness term. Screen candidates with `tests/turn1.js` at 100+ starts and confirm at 400: 40 starts can't separate a 10-point change.
- `tests/rx_crossover.js` (v1.15, standalone): RX Crossover laps on the main route and via the shortcut gap jump, turning at the crossing (must be blocked), a slow crossover, and Rallycross laps with the moved jumps.
- `tests/rx_race.js` (v1.16): full races on Rallycross and RX Crossover per physics model (window.RRARGS: maps, models, opp, laps, diff, detail): CPUs without exactly one joker, respawns, cuts, worst landing, shortcut uses. `tests/rx_laps.js`: solo CPU laps on each route and alt variant (window.RLARGS, T overrides such as kDirt). `tests/ui_rx.py build.html prefix [rx|rxc]`: menu, race HUD screenshots and a joker lap by you. `tests/medium_check.js` takes `map` (rally maps: the scripted player jokers mid-race).
- `ga/screen.py build.html model state.json n [ranks|all] [out.json]` (v1.16): screens ga3p candidates (the union of each generation's top 3, best fit first) with tests/turn1.js.
- `tests/rxf8.js` (v1.18, standalone; window.F8ARGS parts/laps/model): RX Figure-8 autopilot laps per surface and jump setting, the joker's cost (a flying lap on the joker variant against the main lap), a car parked under the flight path while you lap at race pace and slowly, a lip-speed sweep (clearance over the road below, deck rides, drops), and turning onto the jump leg from the under leg (must be blocked). `tests/rx_race.js` v1.1 takes `f8: { surf, jump }` and reports contacts at the X between a car on each leg, and drops.
- `tests/hwy_traffic.js` (v1.19, standalone; window.HTARGS secs/sets/rush): Highway traffic alone for N seconds per density and lane-change setting: overlapping cars (separating-axis check 4 times a second), the longest any car sat under 1 m/s and where, the Danger Zone queue, lane changes by kind (left, right, must, keep right), short blinkers, unsignalled changes, exits, on-ramp spawns. `tests/hwy_pass.js` (window.HPARGS models/secs/dens/lc/rush/ram): a scripted weaver in Passing; the score must equal the sum of each car's pass stack minus hits. `tests/ui_hwy.py build.html prefix`: menu clicks, Passing and Cruise with screenshots. `tests/perf_hwy.py build.html [dens]`: render and simulation time per frame in the real loop with the weaver driving.
- `tests/race_options.js` v1.1 reads the ground painter's clip flag (v1.19 paints the ground on demand).
- `tests/jumps.js` (v1.20, standalone; window.JMARGS maps/models/parts/f8jump): per rally lip, a speed sweep (flight distance, height, landing on the road), the autopilot flat out over every lip on the no-jump speed plan (does each flight land on the road), and two cars at a lip (side by side and in one lane, one faster): contacts between them and who leads after landing.
- Chromium: set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` in the cloud workspace (ev.py does this).
- `tests/hwy_wrong.js` (v1.20, standalone; window.HWARGS parts/secs/dens/model): wrong-way driving on the Highway. `oncoming`: a ghost against the traffic down one lane of each carriageway per lane-change setting (cars that slowed under 2 m/s for it, how far they moved over); `headon`: impact against closing speed; `cross`: both median crossovers there and back, the barrier and the far guardrail elsewhere; `score`: wrong-way runs with contact on (score must equal stacks plus bank minus hits plus close calls; nothing appears or vanishes in view; cost). `tests/ui_wrong.py build.html prefix`: screenshots of the crossover, both sides and the results rows. `hwy_pass.js` and `hwy_traffic.js` take `traffic` (default 'whole').
- `tests/jump_land.js` (v1.20, standalone; window.JLARGS parts/maps/models/opp/laps/races/detail): jump landings. `drop`: a car parked exactly where a flight off each lip comes down at four speeds, then the flight (you onto a CPU and a CPU onto you): landings that came down on the parked car, pairs locked inside each other, how long the flier rode over the roof. `race`: full CPU races per jump map: landings on another car, landings under a deck, locked pairs, cars crawling inside a deck crossing, stalls.
- `tests/hwy_exits.js` (v1.20, prepend `lib.js`; window.HEARGS parts/secs/sets/models): the Highway's open exits. `closed`: the Closed map against the numbers of the build before open exits (roads, walls, guardrail gaps). `traffic`: traffic alone with the exits open, per density and lane-change setting: overlapping cars at the same height (checked 8 times a second, both carriageways and the loops), the longest any car sat still, cars round each loop (onto loop A, merged on the other side, into the exit lane on the other side, arrived on our on-ramp), each side's car count at the start and end. `drive`: the autopilot from our exit lane round loop A to the other carriageway and from theirs round loop B back, per physics model (arrived, height reached, off-road steps, wall touches and where). `under`: along both carriageways under every bridge in each lane and along the edges (nothing may touch you, and you stay on the ground). `tests/ui_exits.py build.html prefix`: the Exits menu row, record key, and screenshots on the spiral, the bridge, the other side and from above. `hwy_pass.js`, `hwy_traffic.js`, `hwy_wrong.js` and `hwy_bubble.js` take `exits` (default 'closed'); `perf_hwy.py build.html [dens] [exits] [traffic]`.
- Known: `hwy_wrong.js` `headon` is noisy (about 1 run in 5 fails its spread check on any build: the car it picks can change lanes before the hit, or be a heavier kind).

## CHANGELOG
- v1.0 (2026-12-03): Rebuilt in the v1.11 session and added to the repo.
- v1.1 (2026-12-03): GA tuner and v1.13 tests.
- v1.2 (2026-12-03): v1.14 editor tests.
- v1.3 (2026-12-04): ga3p tuner and the RX Crossover test.
- v1.4 (2026-12-04): rally race tests (rx_race, rx_laps, ui_rx), medium_check map option, ga/screen.py.
- v1.5 (2026-12-06): rxf8.js and rx_race v1.1 (RX Figure-8).
- v1.6 (2026-12-06): Highway tests (hwy_traffic, hwy_pass, ui_hwy, perf_hwy); race_options v1.1.
- v1.7 (2026-12-06): jumps.js (v1.20 jumps that reward speed).
- v1.8 (2026-12-07): hwy_wrong.js and ui_wrong.py (v1.20 step 6); hwy_pass.js and hwy_traffic.js take a traffic argument; score checks count the bank and close calls.
- v1.9 (2026-12-07): jump_land.js (cars landing on each other, Sam's report).
- v2.0 (2026-12-07): hwy_exits.js and ui_exits.py (v1.20 step 7, open exits); exits argument on the other Highway tests; perf_hwy.py v1.1.
