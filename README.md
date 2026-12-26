# Superb Owl

Landscape phone football: drag to throw, called plays, playable defense and kicking, and a general manager mode. The playable file is `superb_owl_vX.Y.html`; every release stays here side by side.

- `src/` holds the parts. `build.sh` joins them into the single HTML file.
- `harness/`: `tune.js` (balance, node), `fuzz.py` (whole games with random input), `ui.py` (screenshots plus three seasons and a gauntlet), `boot.py`, `injuries.py`. The Python ones need Playwright and read the last build from `/tmp/superb_owl_test.html`.
- `BURNDOWN.md` is the work ledger. The design record is `superb_owl_design_vX.Y.md` in the Games project.

Called Sunday Dynasty up to v1.3. Save keys in the browser still use the old name on purpose, so old saves keep working.
