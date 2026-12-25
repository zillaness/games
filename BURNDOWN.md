# Burndown: 2026-12-25, session 1 (reset time not given)
Queue (Sam: "Go", push and GitHub Pages approved): 1 repo and site; 2 code audit; 3 fixes with tests; 4 long simulation; 5 stats for simulated games; 6 save export and import; 7 balance report; 8 Drift drag strip Practice Tree and eliminations (beta only); 9 truck map PRDs.
Phase 0 usage experiment: skipped, no usage readings.
## Ledger
- 14:41 DONE repo branch, build script, harness, README
- 14:47 DONE long simulation harness (seasons.js): league stable over 25 seasons; found cash growing without limit, user drive sim weaker than league sim, no user injuries in simulated games
- 14:47 DONE v1.0.1 controls (Sam's playtest notes): right thumb throws, separate direction options, swipe juke, random team; harness/touch.py
- 14:47 DONE audits: 36 confirmed findings (18 engine, 18 front office)
- 14:56 DONE v1.1: 36 audit fixes with harness/fixes.py; facility running costs (cash no longer grows without limit); drive sim matched to the league sim (4-point edge wins 70% against 68%); stats and injuries in simulated games; league leaders; save codes
- 14:57 DONE v1.1.1: preseason roster cut runs after camp bodies (this fix missed v1.1 because the patch step failed and the release went ahead)
- 15:39 DONE balance harness (balance.js): schemes, unit bonuses and plays compared
- 15:39 DONE v1.2 tuning from Sam's playtest: human-like test player (human.js, human.py, game.py); receivers get open after routes (standing still about 50% to under 8%); pass help; difficulty changes coverage, catches, interceptions, rush and slow motion. Average-thumb completions Rookie 57% to 83%, Veteran 56% to 70%, All-star 50% to 48%. Whole games, even teams: Rookie 39 of 40 won, Veteran 27 of 40, All-star 10 of 40
## Handoff
- Done: everything on the queue. Live: Sunday Dynasty v1.2 (site and artifact), Drift Gymkhana v1.23 (beta only).
- Next: Sam's feel notes on v1.2. Known soft spots: CPU quarterback sacked on only 1 to 2% of dropbacks when nobody controls a rusher; no CPU challenges.
