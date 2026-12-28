# Superb Owl

Landscape phone football: drag to throw, called plays, playable defense and kicking, and a general manager mode. The playable file is `superb_owl_vX.Y.html`; every release stays here side by side.

- `src/` holds the parts. `build.sh` joins them into the single HTML file.
- `harness/`: `tune.js` (balance, node), `fuzz.py` (whole games with random input), `ui.py` (screenshots plus three seasons and a gauntlet), `boot.py`, `injuries.py`, `plays.js` (numbers for single plays: sneaks, pass rush, variety, checkdowns, chasing, throw read). The Python ones need Playwright and read the last build from `/tmp/superb_owl_test.html`.
- `site/` holds what makes the website installable on a phone: manifest, `sw.js` (offline play), icons, and `icons.py`, which draws them. Copy everything except `icons.py` next to `index.html` when publishing. `harness/install.py` tests it.
- `BURNDOWN.md` is the work ledger. The design record is `superb_owl_design_vX.Y.md` in the Games project.

Called Sunday Dynasty up to v1.3. Save keys in the browser still use the old name on purpose, so old saves keep working.

## Making another game installable
1. Copy `site/sw.js` unchanged and `site/manifest.webmanifest` with its id, name, description, colors and orientation changed. Draw three square icons (180, 192, 512) with no transparency.
2. Add the head tags from `src/a_head.html` (viewport-fit=cover, web app and status bar tags, theme color, manifest, icons) and the service worker line from the end of `src/f_play.js`.
3. Keep controls clear of the camera cutout and home bar with the `--l --r --t --b` variables on `#app`. A game that turns itself sideways needs the `.rot` set too.
4. A home screen copy on iPhone has its own empty storage, so the game needs a way to load a save code from its first menu.
5. Adapt `harness/install.py` and run it.
