# Naval Commander v3.0 — Implementation Plan (for review)

**Base:** `naval_commander_v2.0.html` (~2,651 lines, single-file ES5) → **Target:** `naval_commander_v3.0.html`
**Scope:** 6 pillars + controller rumble + save migration.
**Status:** ✅ IMPLEMENTED in `naval_commander_v3.0.html` (2026-07-11). All six pillars, rumble,
save migration, and the high-impact graphics quick wins are built and verified in a headless
browser (0 runtime errors; save round-trip, disable-and-board, sinking-yields-nothing, grape
skeleton-crew floor, ammo role separation, backup respawn, and merchant-attack reputation all
behave correctly). Open-question defaults from §3.2 were adopted as written. The sections below
are the plan of record that the build followed.

Line numbers below cite the actual v2.0 source, established by a per-subsystem read
of the base build (combat/ammo, health, aiming, boarding/economy,
reputation/factions/AI, save/load, input/rumble, rendering).

---

## 1. Recommended Sequence & Milestones

The six pillars are **not** independent. The binding constraint: **combat effect (ammo)
is welded to health resolution at exactly one line** — `Ball.checkHits` → `hz(this.z)`
→ `s.hit(zone,ammo)` (line 577). Ammo separation, aiming removal, and the health model
all pass through that seam and must move together. Boarding depends on health (crew bar,
disabled-not-sunk state) and on the sink-reward change. Reputation depends on the boarding
menu (its biggest new rep source/sink). Rumble and save are cross-cutting and land last.

### Ordering rationale (dependency-driven)

- **Health model must precede ammo separation.** Ammo roles *target specific bars*
  (ball→hull, chain→masts, grape→crew). Crew must exist as a first-class, capped,
  damageable stat on *enemy* ships before grape can "target crew" — enemy ships take no
  crew damage today (`Ship.hit` 521-526 does hull only; grape only hits the *player* via
  `phit` 696). Build the bars first, then wire ammo to them.
- **Aiming removal must be co-scheduled with ammo separation.** Deleting `hz()`/`bh()`/`br()`
  and the `z` arc removes the very mechanism that currently chooses the hit zone. The moment
  elevation dies, `s.hit` can no longer receive a height-derived zone — ammo type must become
  the sole selector in the same edit. One atomic change, not two.
- **Sinking-destroys-prize precedes boarding.** The boarding menu only makes sense once
  "floating = boardable, sunk = worthless" is true. `.boardable` is currently set *only* in
  `doSink` (line 515) — that coupling must be inverted first.
- **Boarding menu precedes reputation build-out.** Ransom/recruit/spare/scuttle are the
  primary new rep deltas (PRD 4.4) and the backup-ship bank. Signed rep needs those call
  sites to exist.
- **Neutral faction rides with reputation.** Merchant/patrol behavior "keys entirely off
  reputation" (PRD 7.2) — a signed rep scale must exist before patrol/bounty-hunter logic
  can read it.
- **Rumble is last-but-one.** It hooks fire/hit/sink/board/storm/collision events that only
  stabilize after combat and boarding are rebuilt.
- **Save migration is the final gate.** The schema can only be frozen once every persisted
  field (health semantics, signed rep, backup ship) is final.

### Stages

| Stage | Pillar(s) | Why here |
|---|---|---|
| **S0 — Scaffolding** | Version bump, `node --check` harness, changelog/metadata block | De-risk before touching logic |
| **S1 — Health foundation** | Three-bar health model (crew cap, leak→status, HUD) | Prerequisite for ammo targeting |
| **S2 — Combat core (atomic)** | Ammo role separation **+** powder-only aiming (elevation deletion) | Share the `hz`/`s.hit` seam |
| **S3 — Prize economy** | Sinking destroys prize → Boarding menu + backup ship | Depends on S1 (crew) + S2 (grape clears defenders) |
| **S4 — World reactivity** | Reputation build-out + neutral faction (merchants/patrols/bounty hunters) | Depends on S3 rep call sites |
| **S5 — Feedback** | Controller rumble | Hooks S2/S3 events |
| **S6 — Persistence** | Save schema v3 + migration | Freeze after all fields final |

Each stage ends at a **buildable, playable checkpoint** (`node --check` clean + manual
smoke test) before the next begins.

---

## 2. Per-Pillar Implementation Detail

### PILLAR A — Three-Bar Health Model (Stage S1)

**Goal (PRD 4.2):** Crew / Hull / Masts bars; Leaks becomes a droplet indicator on the Hull
bar, not a bar.

**Add:**
- `P.maxCrew` to player init (`P` at 627-642; crew:12 at 629). Per-tier crew cap sourced from
  `SHIP_TIERS` (2202-2222) so it scales with tier.
- `ship.maxCrew` seeded from the `S` stat table (417) alongside `crew`.
- A **crew `.srow` bar** in HUD markup (190-193) mirroring the hull/mast bar structure
  (reuses `.srow/.sbg/.sfill` CSS, 21-25).
- A leak **droplet+percent indicator overlaid on the hull bar** (new small render in `updHUD`).

**Change:**
- `updHUD` (1136-1142): drop the `$('lbar')/$('lval')` writes at 1140; add crew-bar width
  (`crew/maxCrew`) and the droplet-on-hull render. **Must** be in the same commit as the HTML
  row deletion or `updHUD` throws a null-property every frame.
- Player leak drain: re-enable the disabled block in `updPlayer` (1834-1836) with a **slow**
  coefficient (§3.2).
- Enemy leak drain: reduce the `0.06` coefficient at `Ship.update` line 443 to the same slow rate.

**Delete:**
- The Leaks `.srow` HUD row (HTML 191).
- `P.repairT` (641) — declared, never read; dead field.

**Integrates with:** Masts already double as the speed system (`mf=0.25+masts/100*0.75`,
1821/489/492) — do **not** touch that coupling. Repair pathways (`doPassiveRepair` 765-837,
port menu 1289-1294, `getRepairRate` 401-409) keep patching leaks; village free-patch (780-782)
stays. The `#repairs` indicator text (804-834) enumerates old leak/mast strings — update its copy.

---

### PILLAR B — Ammo Role Separation + Powder-Only Aiming (Stage S2, atomic)

One edit because both converge on `Ball.checkHits` line 577 (`hz(this.z)` → `s.hit(zone,ammo)`).

#### B1 — Ammo roles (PRD 4.1)

**Target contract:** cannonball → hull damage + chance to start a leak; chain → masts only;
grape → crew only. No bleed-over.

**Change:**
- `Ship.prototype.hit(zone,ammo)` (521-526): rewrite so the **ammo string**, not the zone
  string, selects the effect. Ball→hull (keep the `22`×`dmgMult()` and the `<18hp` magazine
  instakill) + leak chance. Chain→masts only (drop hull/leak fallbacks). Grape→**subtract enemy
  crew** (new path — does not exist today) and nothing else.
- `phit(zone,ammo)` (694-700): mirror it. Ball→hull (`18`) + leak chance; chain→masts (`32`);
  grape→crew (`ri(1,3)`, already present at 696 — decouple from the hull branch so grape does
  *not* also hit player hull).
- `Ball.prototype.checkHits` (568-614): remove the `hz(this.z)` zone dispatch at 577/598/601;
  pass ammo type directly. Keep proximity test (`dst<sz+10`).
- Fort/village direct-damage branches (582/589): keep flat ammo scaling (see §3.2 #7).

**Delete:** the per-zone ternaries that gave every ammo a fallback.

#### B2 — Powder-only aiming (PRD 5)

**Keep:** `mv(p)` (340) — the powder→velocity curve. Powder cost per shot (`P.powder-=a.pwd` at
976/995). `adjPwd` (1875), `-`/`=` keys (1497-1498), `#psldr`/`#pwdlbl`.

**Add:** a **powder-only range function** `powderRange(pwd)` — reuse the shape `300+P.up.range*150`
from `simpleMaxRange` (2095) and the `min(5,2+P.up.range)` powder cap from `simpleMaxPwd` (2096)
so the **Range upgrade keeps meaning** (else `P.up.range` bought at 1370 becomes dead money). A
plain powder+range text readout replaces the trajectory canvas.

**Delete (elevation sweep — atomic):**
- Physics: `bh()` (341), `br()` (342, replace with `powderRange`), `hz()` (343).
- `Ball` ctor `elev` arg + `th/vz/z` arc (555-560); `Ball.update` `vz-=G*dt` and `z<-10` death
  (561-567) — **replace death with a max-range/lifetime cutoff** (else balls never despawn).
- **All Ball call sites** update to new signature: player 975/994; enemy/fort **464, 512, 851,
  858, 869** (strip `ri(15,28)` etc. elev args — miss one and enemy args shift by one).
- `P.aim.elev` (638). SIM/ADV toggle end-to-end: `SIMPLE_AIM` (2085), `toggleSimpleAim`
  (2086-2093, 2614 bootstrap), `fireSel`'s simple branch (1003), gamepad X (2177), `#aimtoggle`
  button (204) + CSS (152-159).
- Auto-aim: `autoAimCalc` (2098-2105), `fireSimpleSide` (2107-2130), `simpleMaxRange`/
  `simpleMaxPwd` (fold into `powderRange` first).
- `drawAim` (1032-1134) → **replace with a plain powder/range readout stub** (~10 callers at
  981/998/1019/1027/1494-1502/1739/2613 — a stub keeps them working during cutover). Remove
  `#aimcvs` (205), `AC/AX` (332), `#hpred` (207), `#zonebadge` (208) + CSS (43-45).
- Elevation controls across all three input paths: keyboard `[`/`]` (1494-1495), slider
  `#esldr`/`#elvlbl` (210-211, listener 1501), `adjElev` (1874), gamepad d-pad up/down
  (2183-2184), touch Elev± buttons (317-318), shortcut-row elev hints (225).
- World fire cone: `br(P.aim.elev,P.aim.pwd)` at 1647 → `powderRange(P.aim.pwd)`.

**Move:** `#psldr`/`#pwdlbl` out of the `.adv-only` wrapper (213-215) so powder always shows.

**Controls rewire (PRD 9):** gamepad LB/RB (2179-2180) from broadside-fire → `adjPwd(-1)`/
`adjPwd(+1)`. Verify RT (2168) + right-stick gun-select (2161-2164) still cover both broadsides
(else controller loses starboard fire). Consider a `dpadCooldown`-style repeat on the bumpers.

**Name-collision guard:** `P.powder` (consumable pool, 150) is *distinct* from `P.aim.pwd`
(charge 1-5). The `-`/`=` handlers touch `P.aim.pwd`; do not conflate.

---

### PILLAR C — Sinking Destroys the Prize (Stage S3a)

**Goal (PRD 4.3):** cannon-sunk ship yields nothing; gold only from boarding a floating ship.

**Change:**
- `Ship.doSink` (514-520): **stop setting `boardable=true`** (515). Untangle the overloaded flag —
  today `.boardable` means both "sunk" and "may board." Introduce a separate **floating-boardable
  gate** (crippled masts / low crew + proximity).
- `chkNear` (688-692): rewrite the ship condition (loop-2 at 691) to use the new floating gate.
  **Also fix ordering** — the island check at 690 returns first, so a disabled enemy near a
  fort/village/port is currently unboardable. Check boardable ships before or alongside islands.
- Draw label (549) and "Press E to board" log (517): repoint to the new gate.
- `doSink` rep override (2483-2497): preserve the override chain; adjust so sinking-with-crew is
  **not** rewarded (feeds PRD 6.2).

**Integrates with:** the legendary direct-gold-on-sink path (2492-2494) is the deliberate
exception — keep it.

---

### PILLAR D — Boarding Outcome Menu + Backup Ship (Stage S3b)

**Goal (PRD 4.4/4.5):** floating board → always take gold → choose Ransom / Recruit / Spare /
Kill+Scuttle; scuttle banks a backup vessel.

**Change:**
- `buildBoard(ship)` (1412-1426): replace the single Board!/Withdraw with the four-outcome menu.
  Each option: distinct gold, `addRep(±)`, crew effect (PRD 4.4). Boarding difficulty scales with
  **surviving `ship.crew`** — now a live number because grape drains it. **Apply `goldMult()`** to
  boarding gold (1421) — the empty stub at 2507-2509 shows it was always intended and never wired.
- Recruit option: gate on `REP.tier` — hated captains cannot recruit.
- Kill+Scuttle: `addRep(negative)` — the **first negative `addRep` call in the codebase**.

**Add (backup ship):**
- `P.backup` field (P at 627-642). Persist it (Pillar F).
- Backup banking on scuttle: map enemy `ship.type` (`'brig'`) → `SHIP_TIERS` key (`'brigantine'`)
  — the two key spaces differ. Overwrite rule: §3.2 #1.
- Respawn-into-backup: intercept `chkSink` (737-761) **before** the 2.2s `setTimeout` that shows
  `#gover` (759). If `P.backup` exists, `applyTier` into it, reset hull/position, consume the bank,
  skip the modal.
- HUD backup indicator (PRD 4.5).

**Fix while here:** `freshStart` (720-736) never resets `P.tier` / never calls `applyTier` — a
latent desync a backup-respawn would compound. Fix in this pass.

---

### PILLAR E — Reputation Build-Out + Neutral Faction (Stage S4)

**Goal (PRD 6-7):** signed bidirectional rep; merchant + patrol faction keyed off rep.

**Reputation core:**
- `REP` (2322-2325): extend `TIERS`/`THRESH` to signed (Hated/Feared/Neutral/Respected/Hero) with
  **negative thresholds**. (v2.0 is `TIERS:['Unknown','Sailor','Corsair','Captain','Admiral','Legend']`,
  `THRESH:[0,150,400,900,2000,5000]`, score never decremented anywhere.)
- `addRep(n)` (2326-2332): rework the high→low tier scan to handle negatives.
- `updRepBar` (2333-2339): current pct math goes negative/NaN below band — render a **center-zero
  bidirectional bar**.
- `repFleeChance` (2340): the fixed 6-element array indexed by tier returns `undefined`→NaN if tier
  count/order changes — extend in lockstep and clamp the index.
- Add a `repMult()` helper (copy `goldMult/dmgMult/repairMult` pattern at 2352-2354) for rep-scaled
  prices; consume it in `buildPort`/`buildVillage` buy/sell, village recruit gating (1440-1446),
  income (878), ally deploy (944-957).

**New negative call sites (PRD 6.2):** Kill+Scuttle (Pillar D), raid neutral village (`buildVillage`
1451-1456, currently zero rep), attack neutral merchant (new), sink-with-crew-aboard (`doSink`
override 2483-2497 — make the +15/30/60 reward conditional on disable-vs-destroy).

**Fix the real flee bug:** the rep-flee override (2514-2520) sets `state='flee'` but returns
`t:null`, so `update` (480-482) immediately reclassifies to `'patrol'`. High rep doesn't actually
make pirates sail away. To honor PRD 6.3 "keep and extend," make high-rep flee use the real flee
state — carefully, since changing `t:null` handling affects all idle ships.

**Neutral faction (PRD 7):**
- `Ship` ctor (413-425): add `'merchant'`/`'patrol'` handling; `S` table (417) covers only
  sloop/brig/frigate — add new types or a **cargo field** (merchants carry lootable cargo).
- `getTarget` **base** (426-439) — critical: the else-branch treats *every non-pirate* as a
  pirate-hunter, so a naive merchant attacks pirates instead of fleeing. Add explicit merchant
  (flee) and patrol (rep-reactive) branches. Also patch the rep-flee override (2514-2520).
- `Ball.checkHits` faction filters (568-612): player balls hit only `pirate` (576), pirate balls
  hit only `ally` (600). Widen so merchants take player fire (rep hit) and patrols fight the right
  side — carefully, these hard checks are the *only* thing preventing friendly fire, duplicated in
  ~5 places. Add a new `own` code for the new faction's projectiles.
- `chkNear` (691) + board label (549) + `buildBoard`: widen so merchants are boardable via the
  same outcome menu.
- Rendering: `Ship.draw` faction colors (531-546, override 2548), minimap (1720/1779-1782), bigmap
  (1707-1709) — add merchant/patrol colors/flags or they're invisible.
- Spawns: `updateWorldAI` spawn pump (903-943) is pirate-only. Add rep-driven spawns — friendly
  patrols at high rep, **bounty hunters at low rep**, independent merchant spawns. Throttle
  carefully: `SPAWN_INTERVAL` is a single global decaying counter shared with pirate waves. Use
  separate counters per faction.

---

### PILLAR F — Controller Rumble (Stage S5)

**Goal (PRD 8):** haptics via `gamepad.vibrationActuator.playEffect('dual-rumble', …)`, fail silently.

**Add:**
- `rumble(pattern)` helper near `GP`/`pollGamepad` (2135-2197). **`GP` does not store the gamepad
  object** — the helper must re-query `navigator.getGamepads()` per call (snapshots are stale) or
  stash `gp` on `GP` each poll. Wrap in try/catch (matches the fail-silent requirement and the
  existing `getGamepads` try/catch at 2147).
- Call sites (PRD 8, intensities scaled): fire (`fireBroadside` 961 / `fireSingle` 985 — also fix
  that `fireSingle` produces no smoke today), take-hit (`phit` 694), sink (`chkSink` 737), boarding
  (`buildBoard`), storm (`updateWeather` inStorm 2536), island collision (`updPlayer` push
  1827-1830), legendary (`updateLegendary`).

**Integrates with:** all sites except fire/collision/storm live in other subsystems — the helper
must be defined before any caller runs.

---

### PILLAR G — Save Schema v3 + Migration (Stage S6)

**Goal (PRD 10):** version bump + migrate/reject v2 saves.

**Change:**
- `getSaveData` (1893-1924): bump `version:2` → `3` (1895). Add `player.backup`. Persist
  `CARGO_CAP` (2369, currently resets to 5 on load).
- `applySaveData` (1926-1973): **replace the permissive `data.version<2` guard** (1927) with
  explicit branching. Version 3 loads natively; version 2 either migrates or is rejected via the
  already-wired `setSaveStatus` red-message channel.
- **Migration for v2→v3** (if chosen — see §3.2 #8): map/zero old numeric `leaks` into the slow-status
  model; remap the non-negative `rep` scalar onto the signed scale (a v2 "Captain" of 900 must not
  silently become v3 "Hero"); default `backup=null`.
- Fix pre-existing quirks: duplicated `if(data.cargo)if(data.cargo)` (1943); `if(data.rep)` skipping
  a legitimately-saved 0 (1941).

**Critical wiring:** the startup **Resume IIFE** (2056-2082) calls `applySaveData(data)`
unconditionally on "Resume," and all three load paths funnel through `applySaveData`. Put
migration/rejection **inside `applySaveData`** so a stale v2 autosave under the shared
`'navalcmd_save'` key can't half-apply.

---

## 3. Risk Register & Open-Question Defaults

### 3.1 What each change endangers + mitigation

| Change | Endangers (working v2.0 system) | Mitigation |
|---|---|---|
| Delete `hz()`/`bh()`/`br()` | ~10 callers: `checkHits` 577, `fireBroadside` 979, `fireSingle` 996, `drawAim` 1089/1101/1122/1126, world cone 1647 | Whole elevation sweep in **one atomic commit**; `br`→`powderRange`, `drawAim`→stub; grep each symbol after |
| Change `Ball` ctor signature | 7 call sites (player 975/994, enemy/fort 464/512/851/858/869) | Update **all seven together** |
| Remove `z<-10` ball death | Balls never despawn | Add explicit max-range/lifetime cutoff |
| Remove Leaks HUD row | `updHUD` writes `$('lbar')/$('lval')` every frame → null-deref | Edit HTML (191) and `updHUD` (1140) in the **same commit** |
| Re-enable player leak drain | Player leaks are non-lethal today (1834-1836); + storm accrual (+0.8/s, 2538) can chain-sink | **Slow coefficient** (§3.2 #10); cap combined storm+leak drain |
| Grape drains enemy crew | Boarding formula `adv=P.crew-ship.crew` (1415) becomes dynamic → boarding trivially easy | **Skeleton-crew floor** (§3.2 #5) |
| Invert `.boardable` | `chkNear` 691, draw label 549, board log 517, boarding menu | Separate "sunk" from "boardable-floating"; update all four sites |
| Signed rep scale | `repFleeChance` array→NaN; `updRepBar` pct→NaN; old saves re-tier | Clamp array index; center-zero bar math; deliberate migration mapping |
| Widen ball faction filters | Only thing preventing friendly fire (~5 duplicated checks) | Explicit per-faction can-hit matrix; test factions don't shoot each other |
| `doSink`/`captureIsle` monkey-patches (2483-2505) | Editing base without override double-counts/drops rep | Preserve the override chain; test rep awards after each edit |
| Save version bump alone | v3 reading a stale v2 blob under wrong semantics | Replace the `<2` guard with **exact-version branching** |

### 3.2 PRD Open Questions — recommended defaults (need your sign-off)

1. **Backup overwrite rule (PRD 12):** *Higher tier silently overwrites; lower tier prompts to
   confirm.* Silent-refuse loses a deliberate downgrade; silent-overwrite-down destroys value. Needs
   a shared global `tierOrder` array (only a local one exists in `buildPort` 1316 — promote it).
2. **Rep recovery rate (PRD 12):** *Asymmetric — losses accrue ~2-3× faster than gains.* "A single
   good deed should not undo a massacre." Make it a tunable constant at the top of the rep block.
3. **Bounty-hunter scaling (PRD 12):** *Cap concurrent hunters (≤3); scale quality, not quantity,
   past Hated.* Reuse the `wantCount` throttle on a **separate counter** from pirate waves.
4. **Merchant cargo value (PRD 12):** *Comparable to a same-tier pirate board, minus the rep hit.*
   Worth doing, not strictly dominant — the rep cost + bounty escalation is the balancing tax.
5. **Grape "I-win" floor (PRD 12):** *Yes — enforce a skeleton crew (`max(2, floor(maxCrew*0.15))`)
   that always resists.* Grape lowers risk but never eliminates the boarding fight.
6. **Rep-gated tier/upgrade (PRD 12):** *Defer to v3.1.* Don't add scope risk now.
7. **Fort/village ammo roles:** *Structures keep flat ammo scaling* (forts ball16/chain11/grape7,
   villages ball9/else6 at 582/589). Role separation is a *ship* mechanic.
8. **Preserve v2 rep on migration:** *Reject v2 saves with a clear message rather than guess the
   signed-scale mapping.* The rejection UX is already wired (1927). A wrong auto-map (Captain→Hero)
   is worse than a clean restart. (Alternative: proportional map to the positive half, backup=null.)
9. **Powder axis vs. consumable pool:** *Keep distinct.* `P.aim.pwd` (1-5 charge) = the aim axis;
   `P.powder` = the consumable pool spent per shot. Matches PRD 5.2 ("a long shot costs more powder").
10. **Leak drain rate:** start ~**0.10–0.15 hull/sec** at full leak (down from enemy 0.06 being
    applied harshly + storm's +0.8/s spikes). A fresh leak should take *minutes*, not seconds, to be
    fatal — tunable constant, playtest.

---

## 4. Testing & Validation (single-file, no-build)

- **Syntax gate (every commit):** extract the `<script>` body to a temp `.js` and run
  `node --check`. Zero syntax errors is the merge gate for each stage.
- **Dangling-reference sweep (after S2):** grep every deleted symbol — `hz(`, `bh(`, `br(`, `.elev`,
  `esldr`, `elvlbl`, `SIMPLE_AIM`, `toggleSimpleAim`, `autoAimCalc`, `fireSimpleSide`, `#aimcvs`,
  `zonebadge`, `adjElev` — confirm zero live callers remain.
- **Manual browser smoke test per stage** (open the file directly, no server): S1 all three bars +
  leak droplet, no `updHUD` errors; S2 ball-only-hull / chain-only-masts / grape-only-crew, powder
  changes distance, no elevation UI, enemy fire still works; S3/S4 sink→no prize, disable+board→menu,
  scuttle→backup HUD, self-sink→respawn in backup, attack merchant→rep drops, negative rep→bounty
  hunter spawns.
- **Save round-trip (S6):** v3 save → reload via quick-save, file export/import, Resume prompt (all
  three paths). Confirm backup, signed rep, health survive. Load a v2 save → clean rejection message,
  not silent corrupt.
- **Controller/rumble:** verify fail-silent in the artifact iframe (no throw); actual vibration
  standalone if hardware available.

---

*Companion doc: the graphics asset / visual-improvement list lives in `naval_commander_v3.0_graphics.md`.*
