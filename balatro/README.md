# Balatro Calculator (source)

Source for `balatro_calculator_v1.0.html` (not built yet). Plan and decisions:
[`../balatro_calculator_prd_v1.1.md`](../balatro_calculator_prd_v1.1.md).

| Folder | What's in it |
| --- | --- |
| `vendor/` | Scoring engine, joker data, and sprites from EFHIII/balatro-calculator, unmodified. See `vendor/VENDOR.md`. |
| `src/` | Our code. `adapter.js` encodes state for the engine; `search.js` ranks plays and joker orders. |
| `tests/` | `node balatro/tests/regression.js` checks our search against upstream's on 23 hands. |

Credits: scoring engine by Saffron Haas (EFHIII), MIT. Balatro art by LocalThunk. m6x11 font by managore.
