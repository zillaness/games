> **Moved.** This calculator now lives in [zillaness/balatro](https://github.com/zillaness/balatro) (site: https://zillaness.github.io/Balatro/). This folder is the history up to v1.2 and is no longer updated.

# Balatro Calculator (source)

Source for [`../balatro_calculator_v1.2.html`](../balatro_calculator_v1.2.html). Build it with `node balatro/build.js`; edit these sources, never the built file. Plan and decisions:
[`../balatro_calculator_prd_v1.4.md`](../balatro_calculator_prd_v1.4.md).

| Folder | What's in it |
| --- | --- |
| `vendor/` | Scoring engine, joker data, and sprites from EFHIII/balatro-calculator, unmodified. See `vendor/VENDOR.md`. |
| `src/` | Our code. `adapter.js` encodes state for the engine; `search.js` ranks plays and joker orders; `joker_meta.js` holds appearance, tier, ordering class, and counter units per joker; `joker_catalog.js` joins that with upstream rules text and searches it; `save_import.js` reads save.jkr; `sprites.js` layers card and joker art; `app.js` is the UI; `worker_main.js` runs the engine off the main thread; `index.html` and `style.css` are the page template. |
| `tests/` | `node balatro/tests/regression.js` checks our search against upstream's on 23 hands. `node balatro/tests/search_test.js` checks joker metadata and appearance search. `node balatro/tests/save_test.js [save.jkr]` checks the save reader on a synthetic save (or summarises a real one). `node balatro/tests/ui_smoke.js` drives the built page in headless Chromium (needs Playwright). |

Credits: scoring engine by Saffron Haas (EFHIII), MIT. Balatro art by LocalThunk. m6x11 font by managore.
