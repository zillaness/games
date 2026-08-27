# TEAMTEST — design document, v1.0

A single-file browser recreation of the Swedish Armed Forces (Försvarsmakten)
**Team Test**, the 2011 online recruitment piece by DDB Stockholm and Acne
Production.

---

## 1. What the original was

Four strangers were matched at random on the Försvarsmakten website and sat the
same battery of short cognitive tasks — memory, spatial reasoning,
concentration, multitasking. The twist that made it a campaign rather than a
quiz was the scoring:

- **No point you earned was ever your own.** Solving a task credited health to
  another player at the table. Dropping one debited them.
- Everybody's health drained continuously, so you depended on the person feeding
  you and had no way to help yourself.
- **When any single player hit zero, the test ended for all four.**

The message was the mechanic: in a unit, individual performance is not the
thing that keeps you alive.

Sources consulted for the rules, since the original Flash build is long dead:
[the agency portfolio entry](https://portfolio.picha.se/selected-digital/project-the-team-test),
[OTLand](https://otland.net/threads/forsvarsmakten-swedish-armed-forces-test.96040/),
[GameReplays](https://www.gamereplays.org/community/index.php?showtopic=609556),
[NeoGAF](https://www.neogaf.com/threads/cooperative-online-game-from-the-swedish-armed-forces.388085/),
and [a later fan revival attempt](https://github.com/avodhel/project-team-test).
Where accounts disagreed on detail, this build follows the two things every
account agrees on: points go to somebody else, and one death ends the test.

## 2. What this build changes, and why

The original depended on live matchmaking. A single HTML file with no server
cannot match strangers, so the four chairs are filled two ways:

| Mode | Chairs |
| --- | --- |
| **Solo** | You, plus three simulated recruits with their own aptitudes |
| **Squad** | 2–4 people passing one device, remaining chairs simulated |

Squad mode is the closer recreation — real people, real dependence, real
recrimination at the table — and the handoff screen keeps the clock running so
passing the device costs everybody health, exactly as a slow teammate did.

Everything else is faithful: the ring, the credit direction, the shared drain,
and the single-point-of-failure ending.

## 3. The ring

Four chairs, numbered 01–04. Each chair feeds the next one counter-clockwise:

```
        02
    01      03            01 ▸ 02 ▸ 03 ▸ 04 ▸ 01
        04
```

- `donee(i)  = (i + 1) mod 4` — the chair your results land on
- `patron(i) = (i + 3) mod 4` — the chair that keeps you alive

A solve credits `17 + 5·difficulty`. A drop debits `11 + 6·difficulty`. Health
is capped at 100, so feeding a healthy neighbour wastes points — the ring
punishes you for not reading the table.

## 4. The drain

Every living member loses health continuously while a task is on screen:

```
drain(round) = 1.05 + min(round, 16) × 0.135 + max(0, round − 16) × 0.06
```

Round 1 bleeds 1.19/s; round 12 bleeds 2.67/s. A 12-second task at round 12
costs every chair 32 points. **Speed is not a score bonus — it is everybody's
oxygen.** During a squad handoff the drain runs at half rate, enough to make
dithering expensive without punishing a genuine pass.

The tail past round 16 exists because without it the escalation flattens and a
flawless player can sit at a stable equilibrium indefinitely — an early build
ran to round 35 and showed no sign of ending.

## 5. Difficulty

```
difficulty = clamp((round − 1) / 13, 0, 1)
timeLimit  = 15 − 6 × difficulty      seconds
```

Round 1 is difficulty 0 and allows 15 s. Round 14 onward is difficulty 1 and
allows 9 s. Each module scales at least two independent axes across that range
(memorise window, item count, hazard speed, corridor width, prompt cadence).

## 6. Simulated recruits

Each has a baseline competence (0.62–0.84) and a per-faculty aptitude
(0.82–1.18), so one teammate is reliably good at memory and hopeless at
multitasking. Their success probability each round is

```
p = competence × aptitude[faculty] × fatigue × (1 − 0.42 × difficulty)
fatigue = 0.38 + 0.62 × (hp / 100)^0.85
```

The `fatigue` term is the point of the whole piece in one line: a teammate who
is bleeding out performs worse, which starves the chair they feed, which
starves the next. A weak link does not fail alone — it drags the ring round with
it. Radio chatter on the debrief screen surfaces this, so a player can hear who
is about to go before the bar tells them.

## 7. The six tasks

Each covers one of the four faculties the original tested.

| Module | Name | Faculty | The task |
| --- | --- | --- | --- |
| `mirror_drag` | MIRROR | spatial | Two discs, one mirrored across a centre axis. Both must reach their sockets. Openings in the sweeping walls swing across the axis — because the discs are mirror images, the **only** place both can pass one opening is the axis itself, so the play is: bring them together, wait, slip through as one. |
| `num_memory` | RECALL | memory | Coloured discs carrying numbers flash, then a question: a sum of two named colours, a lookup, which colour held a value, which colour held the highest. Distractors are off-by-one sums and colours that were genuinely on screen. |
| `shape_memory` | PAIRING | memory | A row of shapes in colours, memorised then emptied. Rebuild it from a shuffled palette. Above difficulty 0.4 the palette contains shapes that were never there. |
| `signal_count` | SIGNAL | focus | A stream of glyphs with a stated target. Count them. Near-misses (right shape wrong colour, right colour wrong shape) dominate the stream; above difficulty 0.6 the rule turns conjunctive. A tap-tally is offered as an aid but is not what gets graded. |
| `dual_track` | DUAL | multitask | Track A: hold a wandering needle inside a centre zone with a draggable handle. Track B: answer a prompt that expires. Answering means letting go of the handle. Both feed one stability meter. |
| `path_trace` | TRACE | spatial | Drag from pad to pad down a winding channel without touching a wall or lifting. The channel is a boustrophedon, so it can never shortcut itself. Above difficulty 0.45, shutters open and close on a beat and must be timed. |

The two `mirror_drag` mechanics and the coloured-numbered-disc recall are the
ones described in surviving accounts of the original; the rest are built to the
four faculties it named.

## 8. Architecture

```
build/shell.template.html    engine, HUD, ring, health, AI, screens
build/minigames/<id>.js      one module each, no globals but MINIGAMES.push
build/assemble.js            template + modules -> teamtest_v1.0.html
build/CONTRACT.md            the binding module interface
build/verify.sh              smoke + winnability + build, the gate for a change
build/balance.js             how far a player of a given speed/accuracy gets
```

The shell owns the clock, the health economy, input routing, and every screen.
A module owns one challenge: it gets a 640 × 420 canvas, a difficulty, a seeded
RNG, and `solve()` / `fail()`. It may not touch the DOM, `Math.random`, or any
timer — everything runs off `update(dt)` so a run is reproducible from a seed.

Modules are concatenated verbatim into one file, so any top-level binding other
than the single `MINIGAMES.push` would collide with its five siblings. The
contract forbids them and the assembler refuses unlisted files.

## 9. Verification

`./build/verify.sh` runs both halves and is the gate for any change.

**Smoke** — `build/headless_check.js` loads a module in headless Chromium, runs
900 frames at three difficulties with synthetic pointer and key noise, and fails
on any throw, contract violation, or bad metadata.

**Competent play** — smoke testing proves a module does not crash; it does not
prove it can be *won*. `build/competent_play.js` injects a policy from
`build/solvers.js` that actually knows how to play each module — predicting when
a mirror gap will stay open through a crossing, reading the right answer, timing
a shutter — and asserts it reaches `solve()` across eight seeds at four
difficulties. A module that only a lucky player can beat fails here.

Policies read module internals through an optional `debug()` hook that exists
for this purpose alone; the shell never calls it.

Current results: all six modules win 8/8 at every difficulty. Worst-case
perfect-play times at difficulty 1 run 1.2 s (RECALL) to 6.3 s (SIGNAL), inside
the 9 s the shell allows.

## 10. Balance

Measured with `node build/balance.js <hold-seconds> <solve-rate> <runs>`, which
drives the assembled game headlessly with a synthetic player of a given speed
and accuracy:

| Player | Rounds survived (4 runs) | Mean |
| --- | --- | --- |
| Solves everything, fast (1.4 s per task) | 11, 17, 17, 15 | **15.0** |
| Solves everything, steady (3.0 s per task) | 14, 11, 17, 13 | **13.8** |
| Solves half, steady | 10, 10, 11, 10 | **10.3** |
| Fails everything, steady | 7, 7, 7 | **7.0** |

Both levers move the result and they move it in the right direction.

**Speed is a team resource.** The only difference between the first two rows is
how long the player sat on each task, and it is worth a round or more — because
the drain is charged to all four chairs, not just to you.

**Your competence reaches you the long way round.** Solving well does not
protect you directly; it protects your neighbour, whose health feeds their
performance (the `fatigue` term in §6), which feeds the chair after them, and
three hops later it comes back. An earlier build had a weaker fatigue coupling
and the player's accuracy barely registered — a 50% player and a 100% player
died in the same round, because nothing carried their results around the ring.
The curve above is what a working coupling looks like.

**You cannot save yourself.** A player who solves every single task still dies,
usually in their own chair, because their patron is somebody else. When the
player fails everything, the chair that dies is always the one they were
feeding, never their own.

## 11. Presentation

Clinical instrumentation on a dark panel: 1px rules, monospace for anything
numeric, `system-ui` for prose, and one accent (Försvarsmakten yellow) used
sparingly against a single blue and a red/green outcome pair. The stage is a
fixed 960 × 640 canvas letterboxed to fit, so layout is identical everywhere;
below 820 px in portrait the page asks for landscape rather than rendering a
stamp. Everything is playable with a finger; keyboard is parity, never
required.
