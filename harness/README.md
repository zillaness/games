---
file: README.md
version: 1.2
author: Sam Cao
created: 2026-12-03
last_updated: 2026-12-03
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
- Chromium: set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` in the cloud workspace (ev.py does this).

## CHANGELOG
- v1.0 (2026-12-03): Rebuilt in the v1.11 session and added to the repo.
- v1.1 (2026-12-03): GA tuner and v1.13 tests.
- v1.2 (2026-12-03): v1.14 editor tests.
