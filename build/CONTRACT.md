# TEAMTEST — minigame module contract

Recreation of the Swedish Armed Forces (Försvarsmakten) **Team Test**: a
four-player cooperative cognitive test where every point you earn is credited to
your *neighbour*, never to yourself, and the whole team dies when any single
member's health hits zero.

The shell (`shell.js`) owns health, teammates, timers, rounds, HUD and input
routing. A **minigame module** owns one challenge and nothing else.

## Registration

Each module is one file, `build/minigames/<id>.js`, containing exactly one
top-level statement:

```js
MINIGAMES.push({ id, name, faculty, blurb, create });
```

`MINIGAMES` is a pre-existing global array. Do **not** declare it. Do **not**
create any other global. Wrap all helpers inside `create` or inside an IIFE
assigned to nothing — the file is concatenated verbatim into one big HTML file
alongside five sibling modules, so any bare `const helper = ...` at top level
**will collide**. Use unique names or keep helpers inside `create`.

| field | type | notes |
| --- | --- | --- |
| `id` | string | snake_case, must equal the filename stem |
| `name` | string | ≤ 10 chars, UPPERCASE, shown in the HUD |
| `faculty` | string | one of `memory`, `spatial`, `focus`, `multitask` |
| `blurb` | string | ≤ 60 chars, the one-line briefing shown before the round |
| `create` | function | `create(api) -> instance` |

## `api` (passed to `create`, valid for the module's lifetime)

| member | notes |
| --- | --- |
| `api.W`, `api.H` | play-area size in logical px. **Always 640 × 420.** |
| `api.difficulty` | number `0..1`. 0 = round 1, 1 = brutal. Read it in `create` and scale speed / count / memorise-time from it. |
| `api.timeLimit` | seconds the shell will allow before it force-fails you. Read-only; use it to draw your own urgency cues if you like. Typically 6–14 s. |
| `api.rng()` | deterministic `0..1`. **Use this, never `Math.random()`** — runs must be reproducible from a seed. |
| `api.solve()` | call **exactly once** on success, then stop accepting input. |
| `api.fail()` | call **exactly once** on failure, then stop accepting input. |
| `api.prompt(text)` | set the instruction line the shell renders above the play area. Call whenever the instruction changes. |
| `api.beep(kind)` | `'tick' \| 'good' \| 'bad' \| 'blip'`. Optional audio cue. Never throws. |
| `api.P` | palette, see below. |

After `solve()`/`fail()` the shell keeps calling `update`/`draw` for ~0.7 s so
you can show a resolution flourish, then calls `destroy()`.

## Instance (the object `create` returns)

| method | required | notes |
| --- | --- | --- |
| `update(dt)` | yes | `dt` = seconds since last frame, already clamped to ≤ 0.05 |
| `draw(ctx)` | yes | 2D context. Origin is already translated to the play area's top-left; a clip rect of `0,0,640,420` is already applied. Do not call `save`/`restore` imbalanced. |
| `pointer(type, x, y)` | yes | `type` is `'down' \| 'move' \| 'up'`; `x,y` in play-area coords. Mouse and touch are unified by the shell. |
| `key(type, code)` | no | `type` is `'down' \| 'up'`; `code` is `event.code`. Provide keyboard parity where it is natural, but **pointer must be sufficient to win** — the game must be playable on a phone. |
| `destroy()` | no | release anything you allocated |

## Palette (`api.P`)

```js
{ bg:'#0f1216', panel:'#161b21', panel2:'#1d242c', line:'#2a333d',
  ink:'#e8edf2', dim:'#8b98a5', accent:'#ffcc00', blue:'#4a90d9',
  good:'#4ade80', bad:'#ef4444',
  swatch:['#ffcc00','#4a90d9','#4ade80','#ef4444','#c084fc','#fb923c'] }
```

Use `swatch` for any "coloured token" content so the six modules look like one
game. Background of the play area is already painted `P.panel` by the shell —
you may paint over it, but stay inside the palette.

## Hard rules

1. **No DOM, no `document`, no `window`, no timers** (`setTimeout`,
   `setInterval`, `requestAnimationFrame`). Drive everything off `update(dt)`.
2. **No external assets** — no images, fonts, URLs. Canvas drawing only.
   `ctx.font` may use `system-ui, sans-serif` and `ui-monospace, monospace`.
3. **No `Math.random()`** — use `api.rng()`.
4. Must reach a terminal state on its own for a competent player well inside
   `api.timeLimit`; the shell's timeout is a backstop, not the design.
5. Must be winnable with **pointer input alone**, with touch-sized hit targets
   (≥ 34 px).
6. Never throw. Guard array indices; `pointer` can arrive before the first
   `update`.
7. Idempotent terminal state: calling `solve()` twice is a bug. Latch it.
8. Text must stay inside the 640 × 420 box, and must be legible at 14 px on a
   dark panel — measure with `ctx.measureText` when you centre.

## Difficulty scaling

`api.difficulty` runs 0 → 1 across the session. Scale at least two axes, e.g.
memorise window `1.9s → 0.75s`, token count `3 → 6`, hazard speed `×1 → ×2.2`.
A round-1 player should almost always succeed; a round-12 player should
sometimes fail. **Failure must feel fair** — never fail the player for something
they were not shown or could not react to in 250 ms.

## Local verification

```
node build/headless_check.js <id>     # smoke: registers, 600 frames, synthetic input, no throws
node build/headless_check.js <id> --difficulty 1
```
Open `build/harness.html?g=<id>` in a browser to play it by hand.
