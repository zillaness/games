# games

Single-file browser games — each one is a self-contained HTML file with no
build step and no server. Download, double-click, play.

## TEAMTEST (this branch)

A recreation of the Swedish Armed Forces (Försvarsmakten) **Team Test**, the
2011 recruitment piece where four strangers sat the same cognitive battery and
found that none of the points they earned were their own. Every task you solve
credits the chair beside you; every one you drop debits them; everybody bleeds
while the clock runs; and when any single one of you hits zero, the test is over
for all four.

Six tasks across the four faculties the original named — memory, spatial
reasoning, concentration, multitasking — plus a **squad mode** that passes one
device around a real table, which is as close as a serverless file gets to the
original's live matchmaking. `teamtest_prd_v1.0.md` is the design document;
`build/` holds the module contract and the verification harness
(`./build/verify.sh`).

| | |
| --- | --- |
| ![Title — the rules of the ring](docs/screenshots/teamtest_title_v1.0.png) | ![MIRROR at round 9 — the paired discs converged on the axis, waiting for an opening](docs/screenshots/teamtest_mirror_v1.0.png) |
| ![Debrief — who fed whom, and what it cost](docs/screenshots/teamtest_debrief_v1.0.png) | ![Test terminated — one chair reached zero, so all four stopped](docs/screenshots/teamtest_terminated_v1.0.png) |

## Naval Commander

Age-of-sail combat and trading at **v3.0** (~166 KB): wind-aware sailing,
broadside gunnery with powder charges and shot types (ball / chain / grape),
ports, gold, and a save system. `naval_commander_prd_v1.0.md` is the PRD;
the graphics plan and raster asset docs sit beside it.

| | |
| --- | --- |
| ![Open sea — full sail with the aiming panel up](docs/screenshots/naval_commander_open_sea_v3.0.png) | ![Approaching Havensport, a neutral port — broadside ready, minimap bottom right](docs/screenshots/naval_commander_port_approach_v3.0.png) |

## P-51 Mustang: Dogfight

Wave-based aerial combat at **v4.7**, on branch
[`claude/p51-dogfight-html-port-sz4acp`](../../tree/claude/p51-dogfight-html-port-sz4acp)
— mouse aim with auto-throttle, chain-kill score combos, elite aces and
gunships that drop gold, heavy-bomber boss waves, and three difficulties.
Touch controls (joystick + fire) ship in the same file.

| | |
| --- | --- |
| ![Title screen — difficulty select and the control card](docs/screenshots/p51_dogfight_menu_v4.7.png) | ![Wave 1 at sunset — GUNS×2 powerup active](docs/screenshots/p51_dogfight_combat_v4.7.png) |

## Also in this repo, on their own branches

| Branch | Game |
| --- | --- |
| `claude/p51-dogfight-html-port-sz4acp` | P-51 Dogfight v4.7, plus Siege Archer v3.0, Snowball Blitz v2.0, Snowball Fight v2.0, and Warbands of History v2.0 |
| `claude/age-of-warbands` | Age of Warbands |
| `claude/siege-archer` | Siege Archer |
| `claude/gridiron-claude-code-build-ifpnh2` | Gridiron |
| `claude/silent-grid-prd-9xbhfy` | Silent Grid |
| `claude/2d-flock-prd-058wh6` | 2D flock |
| `claude/aircraft-carrier-game-prd-i92tja` | Aircraft carrier game |

Screenshots captured by driving the games headless in Chromium.
