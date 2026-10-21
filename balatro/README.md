# Balatro Calculator (source)

Source for `balatro_calculator_v1.0.html` (not built yet). Plan and decisions:
[`../balatro_calculator_prd_v1.2.md`](../balatro_calculator_prd_v1.2.md).

| Folder | What's in it |
| --- | --- |
| `vendor/` | Scoring engine, joker data, and sprites from EFHIII/balatro-calculator, unmodified. See `vendor/VENDOR.md`. |
| `src/` | Our code. `adapter.js` encodes state for the engine; `search.js` ranks plays and joker orders; `joker_meta.js` holds appearance, tier, ordering class, and counter units per joker; `joker_catalog.js` joins that with upstream rules text and searches it. |
| `tests/` | `node balatro/tests/regression.js` checks our search against upstream's on 23 hands. `node balatro/tests/search_test.js` checks joker metadata and appearance search. |

Credits: scoring engine by Saffron Haas (EFHIII), MIT. Balatro art by LocalThunk. m6x11 font by managore.
