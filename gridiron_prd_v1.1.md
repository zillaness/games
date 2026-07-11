---
file: gridiron_prd_v1.1.md
version: 1.1
author: Sam Cao
created: 2026-07-11
last_updated: 2026-07-11
description: PRD for Gridiron — a single-file, top-down arcade football game (low-fi Madden / Yahoo Kids feel). Phase 1 is a full playable exhibition game vs CPU (offense, defense, special teams, game flow). Phase 2 is a RetroBowl-style franchise layer (roster, season, draft, player development) built on the Phase 1 engine.
ai_update: Update last_updated and version. Rename file to match. Append changelog at bottom.
---

# Gridiron — Design PRD

**Target build (Phase 1):** `gridiron_v0.1.html` → iterating to `gridiron_v0.x.html`
**Target build (Phase 2):** `gridiron_v1.0.html` and beyond
**Base build:** none — fresh build. The prior `gridiron.html` single-pass prototype is **reference only** and is not ported.
**Status:** **Phase 1 built, playable, and verified — current build `gridiron_v0.6.html`.** All six Phase 1 chunks (field → offense → defense/CPU → special teams → game flow → teaching layer) are implemented, headless-verified in Chromium, and pushed. Phase 2 (the RetroBowl-style franchise: draft + player development) is designed at a high level here but not yet started.

---

## 1. Vision

A top-down browser football game that feels like **low-fidelity Madden** — specifically the **Yahoo Kids** football game Sam played as a kid: simple, readable, snappy, fun to win. You directly control the action on both sides of the ball. Special teams are quick skill mini-games. Over time it grows a **RetroBowl-inspired** meta layer — drafting and developing players — because that management loop is where a football game earns replay.

The design splits cleanly into two phases so the hard part (a good on-field moment) is nailed before the meta is built on top of it.

**The differentiator.** Both sibling games in this repo are pure play. Gridiron's identity is that **it teaches football while you play it** — positions (who lines up where and why), rules (downs, scoring, clock, penalties), offensive concepts (routes, why a play beats a coverage, run vs pass), and defensive concepts (man vs zone, blitz, pursuit). The teaching is woven into the moment, never a lecture: a newcomer should finish their first game understanding *why* they just won, not only *that* they did. This is a first-class pillar, spec'd in §6.6.

**Feel targets:** instant to pick up, hard to put down, generous enough that a new player wins their first game, deep enough that the draft and roster keep them coming back — and quietly educational the whole way.

---

## 2. Goals

- Deliver a **complete, self-contained exhibition game vs CPU** in Phase 1 — kickoff to final whistle — that is genuinely fun on its own.
- **Teach football while it's played** — positions, rules, offensive and defensive concepts — as the game's signature differentiator (§6.6). A newcomer finishes their first game understanding *why*.
- **Full player control of both offense and defense**, matching the Yahoo Kids arcade feel.
- **Readable at a glance:** flat-vector top-down field where you always know down, distance, who has the ball, and where the first-down line is.
- Keep special teams as **fast, skill-based mini-games** (aim bar + power bar + wind), never a chore.
- Architect Phase 1 players with a **hidden attribute model** so the Phase 2 franchise layer plugs in without a rewrite.
- Phase 2: make **the draft and player development the reason to keep playing** — the RetroBowl hook.

## 3. Non-Goals (for now)

- **No franchise layer in Phase 1.** Roster, season, draft, and development are Phase 2. Phase 1 uses fixed generic teams.
- **No mobile/touch controls initially.** Click-to-throw + WASD is a desktop mouse+keyboard design. Touch is a possible later port, not a Phase 1 requirement.
- **No local/online multiplayer initially.** Single-player vs CPU. Local hotseat is a possible later add.
- **No audio in Phase 1.** (Known gap, same as `naval_commander`. Deferred, but flagged as the eventual biggest polish gap.)
- **No build step, no framework, no external assets.** (See Technical Constraints.)

---

## 4. Phasing (build order)

Each phase ships a playable file. Phase 1 sub-chunks are individually reviewable increments.

### Phase 1 — The Exhibition Game (`gridiron_v0.x.html`)

| Chunk | Version | Deliverable |
|---|---|---|
| **1.1 Field & motion** | v0.1 | Rendered top-down field (yard lines, numbers, hashes, end zones, LOS + first-down lines), a controllable player with WASD, horizontal scrolling camera, HUD shell. The "does it feel good to move" slice. |
| **1.2 Offense** | v0.2 | Snap, routes, click-to-throw (lead pass) + open-receiver indicator, click-to-handoff, catch/incompletion/interception, ball-carrier control (WASD + hurdle + spin + stiff-arm), tackles, down & distance, first downs, turnover on downs. |
| **1.3 Defense & CPU offense** | v0.3 | Click-to-select a defender, control it (WASD, spin, click-to-tackle), other defenders auto-play their assignments. CPU-controlled opposing offense (QB reads, throws/handoffs, ball-carrier runs). |
| **1.4 Special teams** | v0.4 | Field-goal & punt mini-game (aim bar → power bar → wind), automatic kickoffs with starting field position around the 25, 4th-down decision menu (go / FG / punt), PAT + 2-point option after TD. |
| **1.5 Game flow & polish** | v0.5 | Quarters, game clock, halftime, scoreboard, safeties, win/loss end screen, difficulty select at kickoff, messaging/feedback polish. This is the "full game" milestone. |
| **1.6 Teaching layer** | v0.6 | Coaching tips, the Codex (positions/rules/concepts), a guided first game, and **pre-snap audibles** (read the defense, check the play). The differentiator, landed once the core loop is solid. |

**Teaching threads through the earlier chunks too:** play-call cards with plain-language concept blurbs arrive with the playbook in **1.2**; the open-receiver highlight in 1.2 is itself a teaching aid; the difficulty select in 1.5 wires the tips on/off. Chunk 1.6 is where the dedicated teaching surfaces (Codex, guided game, audibles) come together.

### Phase 2 — The Franchise (`gridiron_v1.x.html`)

Its own PRD (`gridiron_prd_v2.0.md`) when we get there. High-level scope in §9. Built entirely on the Phase 1 engine; on-field games are the Phase 1 game with real rosters feeding attributes.

---

## 5. The Field & Rendering

- **Orientation:** horizontal top-down. 100 yards of play + two 10-yard end zones (120 total), 53⅓ yards wide.
- **Camera:** scrolls horizontally, easing to follow the ball/carrier; clamps at field ends. Vertical fits in view.
- **Flat-vector look:**
  - Turf with subtle 5-yard alternating banding; white yard lines every 5 yards; yard numbers every 10; hash marks; end zones filled in team colors with a team wordmark.
  - **Line of scrimmage** = blue dashed line. **First-down line** = yellow dashed line (the "to-gain" marker), the single most important readability aid.
  - **Players** = bold colored discs with white jersey numbers; a small chevron indicates facing/heading. Team color = fill; offense vs defense always distinguishable at a glance.
  - **Controlled player** = bright selection ring. **Ball carrier** = ball glyph + subtle highlight. **Open receiver** = pulsing green ring during the pass window.
  - **Ball in air** = shadow + arc (height cue) so throws read clearly.
- **HUD (top bar):** Home/Away score, quarter, game clock, down & distance, field position, possession arrow. Matches the compact scoreboard language of the prototype but corrected and complete.

---

## 6. On-Field Gameplay (Phase 1)

### 6.1 Offense (you)

- **Pre-snap:** offense lined up in a formation; a **small play-select** (a few pass concepts + a few run concepts) sets routes and the RB's path. Snap on click/Enter. *(Depth of the Phase-1 playbook is an open question — see §11.)*
- **The pass window:** after the snap, receivers run their routes; defenders cover. Receivers with separation show the green open-ring.
  - **Click a receiver → throw** a lead pass to that player. Catch chance scales with how open he is and his `catch` attribute; contested throws can be broken up or **intercepted**.
  - **Click the RB → hand off** (or a quick screen/pitch depending on the play).
  - Hold the ball too long and the pass rush gets home → **sack** (loss of yards).
- **Ball carrier control:** on catch or handoff you take over the carrier.
  - **WASD / arrows** — move. **Space** — hurdle (evades a low tackle, brief). **Q / E** — spin left / right (evade + brief speed pop). **Click a nearby defender** — stiff-arm (chance to stun him, scaled by `strength`).
  - Defenders auto-pursue; contact rolls a tackle check modified by your active move (spin/hurdle beat certain tackles). Down where tackled → spot the ball, update down & distance.
- **Scoring the ball across the goal line = touchdown.**

### 6.2 Defense (you)

- **At the snap you click a defender to control.** (Default to a sensible one — e.g. a middle linebacker — if you don't click immediately.)
- **Same control verbs:** WASD to move, Q/E to spin/shed, **click the ball carrier to attempt a tackle** when close. Space reserved (dive/knockdown — optional).
- **Other defenders auto-play assignments:** light man/zone coverage on receivers, rushers pressure the QB, pursuit on the ball carrier. Good enough to be a real opponent, simple enough to read.
- **CPU offense:** the QB drops, reads coverage, throws to its most-open receiver or hands off; its ball carrier runs for daylight. Interceptions and stops flip possession.

### 6.3 Special Teams

- **Field goal / punt mini-game** (two clicks):
  1. **Aim** — an oscillating marker on a left↔right bar; click to lock direction (center = dead straight).
  2. **Power** — a rising bar; click to lock power.
  - **Wind** (arrow + mph) pushes the kick; aim tolerance tightens with distance and crosswind.
  - **FG:** good if power clears the distance threshold and aim is within tolerance → 3 points. Miss → turnover at the spot.
  - **Punt:** power → distance, aim → drift; nets new field position, with touchback handling and a reward for pinning deep (coffin corner).
- **Kickoffs:** automatic. Receiving team starts with field position around the 25 (touchback default with mild variance). Kept simple per the concept; a live return is a later option.
- **4th down:** decision menu — **Go for it / Field Goal / Punt** (FG offered when plausibly in range; punt always).
- **After a touchdown:** **PAT** kick (quick reuse of the FG mini-game) for 1, or **go for 2** (a single offensive play from the 2). *(Simplify to auto-PAT if we want a faster Phase-1 slice — see §11.)*

### 6.4 Game Flow

- **Scoring:** TD 6 (+1 PAT or +2 conversion), FG 3, Safety 2.
- **Clock:** four quarters on a shortened arcade clock; runs during live play, stops on incompletions, out-of-bounds, and scores; halftime with possession swap per football rules; end-of-half urgency.
- **Turnovers:** interception, downs, punt; fumbles optional (from big hits) — flagged as a stretch item.
- **End of regulation:** higher score wins; win/loss screen. Overtime deferred.

### 6.5 Difficulty / CPU tuning

- A **difficulty setting** (Rookie / Pro / All-Pro) scales CPU speed, reaction time, catch/tackle/coverage rates, and playcalling sharpness.
- **The player chooses difficulty at kickoff** — a difficulty-select screen before each game (no forced default). Rookie is tuned "Yahoo Kids" generous (win-your-first-game), All-Pro is a real fight.
- **Difficulty gates the teaching aids:** Rookie shows the most coaching (open-receiver highlights, tips, plain-language play cards); All-Pro hides them for players who already know the game.

### 6.6 Teaching Layer (the differentiator)

Gridiron teaches football *through play*, not through a manual. Four knowledge domains, delivered by four lightweight surfaces that never block the action.

**What it teaches**

| Domain | Examples |
|---|---|
| **Positions** | What each of QB/RB/WR/TE/OL/DL/LB/CB/S/K does, why they align where they do, what makes one good |
| **Rules** | Downs & distance, the first-down line, scoring (TD/FG/safety/2-pt), the clock, common penalties, turnovers |
| **Offensive concepts** | Route trees, why a concept beats a coverage, run vs pass, play-action, ball-carrier moves, pre-snap reads |
| **Defensive concepts** | Man vs zone, coverage shells (Cover 1/2/3), the blitz, contain & pursuit angles, when to jump a route |

**How it's delivered**

1. **Play-call cards.** Every play in the small playbook shows a plain-language card: its name, a diagram, one line on *what it does* and *when to use it* ("Slant–Flat — quick throws that beat man coverage and the blitz"). Calling plays becomes learning concepts.
2. **Contextual coaching tips.** Short, situation-aware, dismissible callouts tied to the moment — "3rd & 8: convert or you'll likely punt," "They're in Cover 2 — the seam up the middle is open," "Red zone: the field's shorter, deep routes have no room." Frequency scales with difficulty.
3. **The Codex.** A browsable reference (positions, rules, concepts) you can open any time. Plain-language by default, with an **advanced tier that teaches the authentic QB play-call "code"** — the real verbal nomenclature (formation + protection + concept), so a curious player can graduate from "Slant–Flat" to the language a real quarterback speaks.
4. **Guided first game.** An optional onboarding that walks a total newcomer through a possession — snap, read, throw, tackle — with the tips turned all the way up.

**Audibles (read-and-react, the QB skill).** At the line, the player can **change the play pre-snap based on the defense shown** — the core quarterback read turned into a mechanic. The teaching overlay makes the *why* explicit ("They walked a safety down — that's blitz look; check to a quick slant"). Audibles are where positions, coverages, and concepts all click together, so they're the capstone of the teaching layer. *(Targeted for a Phase-1.x pass once the base offense/defense loop is solid — see §11.)*

**Constraint:** teaching must stay optional and fast. A player who already knows football (All-Pro, tips off) should never be slowed by it; a newcomer (Rookie, tips on) should never feel lectured. The win state is understanding *why*, delivered in the flow of play.

---

## 7. Player Attribute Model (the Phase 1 ↔ Phase 2 bridge)

Even in Phase 1's fixed teams, **every player carries a small 0–99 attribute set** so Phase 2 ratings and development plug in with no rewrite. On-field math (speed, catch odds, tackle odds, throw accuracy, block-shed, stiff-arm) reads from these instead of hardcoded constants.

| Attribute | Drives |
|---|---|
| **Speed (SPD)** | Movement speed, pursuit, separation |
| **Accuracy (ACC)** | QB throw placement / lead quality |
| **Catch (CAT)** | Reception odds, contested catches |
| **Carry / Elusiveness (ELU)** | Spin/hurdle success, breaking tackles |
| **Strength (STR)** | Stiff-arm, block-shed, tackle-breaking |
| **Tackle (TAK)** | Tackle success, wrap-up |
| **Coverage (COV)** | DB tightness, break-up / INT odds |
| **Kick Power / Accuracy (KPW/KAC)** | FG range, punt distance, aim tolerance |

Positions: **QB, RB, WR, TE, OL, DL, LB, CB, S, K** (P folded into K). Phase 1 assigns reasonable spreads by position; Phase 2 makes them real, drafted, and developable.

---

## 8. Controls (Phase 1)

**Desktop, mouse + keyboard.**

| Input | Action |
|---|---|
| **Mouse click** | Contextual: throw to a receiver · hand off to the RB · select a defender · stiff-arm / tackle a target · lock the aim/power bars · menu buttons |
| **Mouse move** | Aim intent / hover feedback |
| **W A S D** / **Arrows** | Move the controlled ball carrier or defender |
| **Space** | Hurdle (offense) / reserved dive (defense) |
| **Q / E** | Spin left / right (shed / evade) |
| **Enter / click** | Snap the play (offense) |
| **1–9 / click** | Pre-snap play select |
| **P / Esc** | Pause |

---

## 9. Phase 2 — Franchise Layer (RetroBowl-inspired), high-level

Detailed in a future `gridiron_prd_v2.0.md`. Scope intent:

- **Your team:** name, colors, a roster of rated players by position. Ratings feed the Phase 1 attribute model directly.
- **Season:** schedule vs CPU teams, standings, playoffs, a championship. On-field games are the Phase 1 engine with real rosters.
- **The Draft (the hook):** end-of-season rookie draft — scout prospects with rated **potential**, pick to fill roster needs. The satisfaction of landing a late-round gem is a first-class goal.
- **Player development:** players improve with playing time and performance; **training-point allocation** (RetroBowl-style); age and decline curves; injuries optional. Watching a rookie grow is the retention loop.
- **Light roster economy:** cut/sign, a simple cap or budget — kept lean, not a spreadsheet sim.
- **Persistence:** `localStorage` autosave + JSON export/import (mirrors `naval_commander`'s save approach).
- **Custom play designer (future feature, Sam):** draw and name your own plays — set routes, blocking, and the RB path — then call them in games and audible to them. A natural extension of the play-card system and the deepest expression of the teaching pillar (you design the concept, so you understand it).
- **Scouting as teaching:** the draft doubles as instruction — scouting reports explain *why* a prospect's attributes matter for his position, reinforcing §6.6 in the meta layer.

The Phase 1 attribute model (§7) exists specifically so this layer is additive, not a rebuild.

---

## 10. Technical Constraints

- **Single-file HTML.** Vanilla HTML/CSS/JS, **Canvas 2D**. No build step, no server, no external assets, no dependencies. Hard constraint — matches `naval_commander` and the whole `games` repo.
- **Modern vanilla JS (ES6+).** `const`/`let`, arrow functions, classes/modules-in-file are fine for evergreen browsers. *(Minor, deliberate deviation from `naval_commander`'s ES5 style — noted so it's a conscious choice, not drift. Still single-file, still no transpile.)*
- **`requestAnimationFrame` game loop**, fixed logical field units → pixels, delta-time aware where it matters.
- **Revision-control conventions apply.** Metadata block after `<!doctype html>`, changelog before `</html>`, filename `gridiron_vX.Y.html`. PRD as `gridiron_prd_vX.Y.md` with frontmatter + changelog.
- **`localStorage`-only persistence** (Phase 2). Gamepad support optional and, if added, must **fail silently** when blocked by the artifact viewer's permissions policy (same caveat as `naval_commander`).
- **Playable by double-click** and inside the Claude artifact viewer.

---

## 11. Decisions & Open Questions

**Resolved at sign-off (2026-07-11):**

- **Teaching football is a core pillar** — positions, rules, offensive & defensive concepts (§6.6). The differentiator vs the sibling games.
- **Difficulty: chosen at kickoff** (Rookie / Pro / All-Pro), no forced default; difficulty gates teaching aids.
- **Playbook: small pre-snap play-select** in Phase 1 (not auto-routes-only, not a full playbook).
- **Audibles: Phase 1.x** (chunk 1.6), once the base offense/defense loop is solid.
- **Custom play designer: future feature** (Phase 2+).
- **Platform: desktop-first**, mobile/touch deferred. **Mode: single-player vs CPU**, no local 2-player yet. (Working defaults — veto anytime.)
- **Fumbles: later** (stretch item, not Phase 1). **Teams: themed placeholders** in exhibition.

**Still open:**

- **PAT handling in Phase 1:** PAT kick mini-game + 2-pt option vs auto-PAT for a leaner first slice? (Recommended: quick PAT kick + 2-pt.)
- **Quarter/clock length:** how arcade-short should quarters feel? (Needs a starting value + playtest.)
- **Depth of the authentic "QB code" advanced Codex tier:** how far into real play-call nomenclature should it go before it's more than a curious player wants?
- **Any specific Yahoo Kids mechanics** you remember beyond the concept (celebrations, camera behavior, playcall style, anything) that should shape the feel?

---

## CHANGELOG
- v1.1 (2026-07-11): Status update — **Phase 1 built end to end and playable** (`gridiron_v0.1` → `gridiron_v0.6`), each chunk headless-verified in Chromium and pushed to `claude/gridiron-claude-code-build-ifpnh2`. Delivered autonomously overnight against the "playable concept by morning" goal: field/motion (v0.1), offense with the teaching play-cards (v0.2), player defense + CPU offense with real possession changes (v0.3), the field-goal/punt/PAT/2-pt special-teams mini-game (v0.4), the four-quarter game with clock/halftime/difficulty-select/win-loss (v0.5), and the teaching layer — Codex, contextual coaching tips, pre-snap reads + audibles (v0.6). Design content otherwise unchanged from v1.0; Phase 2 (franchise) remains next.
- v1.0 (2026-07-11): Initial PRD, direction locked with Sam. Fresh top-down arcade football design (prior `gridiron.html` prototype is reference-only, not ported): single-file HTML + Canvas 2D; on-field exhibition game first (Phase 1), RetroBowl-style franchise second (Phase 2); full player control of both offense and defense; flat-vector art. Specifies field/rendering, offense/defense/special-teams gameplay, game flow, a hidden player-attribute model bridging to the franchise layer, controls, phased chunking, and technical constraints. Sign-off refinements folded in the same session: **teaching football (positions, rules, offensive & defensive concepts) established as the core differentiator and spec'd as a Teaching Layer (§6.6)** — play-call cards, coaching tips, a positions/rules/concepts Codex with an advanced authentic-play-call tier, a guided first game, and pre-snap audibles (Phase 1.x); **difficulty chosen at kickoff** (no forced default) and gating the teaching aids; **small pre-snap play-select** confirmed for Phase 1; **custom play designer** added as a future feature (Phase 2+); teaching threaded into the chunk plan (1.2 play cards → 1.6 dedicated teaching surfaces).
