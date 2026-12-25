# Sunday Dynasty

Landscape phone football: drag to throw, called plays, playable defense and kicking, and a general manager mode. The playable file is `sunday_dynasty_vX.Y.html`; every release stays here side by side.

- `src/` holds the parts. `build.sh` joins them into the single HTML file.
- `harness/`: `tune.js` (balance, node), `fuzz.py` (whole games with random input), `ui.py` (screenshots plus three seasons and a gauntlet), `boot.py`, `injuries.py`. The Python ones need Playwright and read the last build from `/tmp/sunday_dynasty_test.html`.
- `BURNDOWN.md` is the work ledger. The design record is `sunday_dynasty_design_vX.Y.md` in the Games project.
