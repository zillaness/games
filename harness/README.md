---
file: README.md
version: 1.0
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
- Chromium: set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` in the cloud workspace (ev.py does this).

## CHANGELOG
- v1.0 (2026-12-03): Rebuilt in the v1.11 session and added to the repo.
