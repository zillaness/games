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
- 17:25 DONE v1.3 defense (Sam: "Defense was weak"): Pick and Swat with a timing ring, stronger rush moves and tackles, Big Hit, automatic switching, defensive difficulty; harness/defense.py and touch_defense.py. On Veteran, controlling a defender takes the CPU from 5.1 to 3.7-4.6 yards a play (v1.2: no better than hands off for a safety)
- 17:50 DONE v1.4: renamed Superb Owl (Sam); adaptive difficulty (adaptive.py: clumsy, average and sharp test players all settle near 60% wins; roster +6 wins 73%, -6 wins 40%); head to head pass-and-play, offense only (h2h.py, v14.py)
- 17:56 DONE v1.4.1: games in progress survive a reload (Sam hit the menu when v1.4 arrived mid-game); resume.py
- 18:04 DONE v1.5: hold to sprint, flick to juke, flick forward to dive (Sam); buttons kept as an option; touch_run.py
- 19:46 DONE v1.6: play calling duel in 2 players (Sam), balanced call matchups, even coaches, Bullet and Lob switch; gate.sh replaces the shell one-liners, whose FAIL checks did not stop on failure
- 01:07 DONE v1.7 (Sam): aim snapping off by default, catching by lead (stride, stop, dive), receiver strength and stiff arms, smooth slow motion, vibration setting, animated replay booth; feel.py, lead.py, replay.py, leak.py
- 01:28 DONE v1.7.1: locker room drama fits the player's position (Sam); drama.py
- 01:35 DONE v1.7.2: ratings are Speed, Power, Skill everywhere (Sam chose Power over Strength)
- 02:13 DONE v1.8: mentoring, backups 26 and under learn from vets and stars (Sam); mentor.py
- 10:57 DONE v1.9: Superb Owl title rewards, players act on their own until the joystick is used, on-field gesture guide (Sam); title.py, auto.py
- 11:28 DONE v1.10: sort every player list, potential on every row, roster All tab (Sam); sort.py
- 17:24 DONE v1.11: PC controls, WASD + Space + mouse, left drag bullet, right drag lob (Sam); pc.py
- 17:35 DONE v1.11.1: PC, hold Space to sprint, left click jukes (Sam)
- 2026-12-28 DONE v1.12: defense by feel on touch (Sam): hold dashes, one contextual swipe (shed, tackle, swat, pick, bump, cut), tap switches, automatic switching off by default, visible switches, pass interference on bumps; swipe_defense.py. Difficulty matched to v1.11.1 with defense.py
- 2026-12-28 DONE v1.13: installs to the home screen (Sam): full screen, icon, offline play, cutout and home bar room, load a save code from the menu; install.py
- 2026-12-28 DONE v1.14: Just play (Sam): the coach calls plays and the clock, the user plays them, separately for offense and defense; fourth downs, two point tries and late kickoffs still ask (autoDown in f_play.js); autocall.py
- 2026-12-28 DONE v1.14.2: Simple play menu (Sam): plays by type (run, short, long, trick) with a suggested type; types come from ptype() in c_match.js, so new plays sort themselves (k:'long' on a play overrides); simple.py
- 2026-12-28 DONE v1.15 (Sam): pocket and pass rush, snap to snap variety (vary), checkdown back (backAI), tight end plays and Spread and Ace sets, deep plays with Hail Mary and Prevent, throw read that shares its math with the catch (readThrow, catchOdds), chase speed, wrapped-up catches with a timed juke (grab), sideline juke, pile on the sneak, lighter slow motion; plays.js measures, realism.py checks. Average test player wins 32 of 32 Rookie, 19 of 32 Veteran, 9 of 32 All-star
- 2026-12-28 DONE v1.16: new player poses, dive, line fighting, ball flight, crowd that zooms and cheers (Sam); drawing only, all in src/d_anim.js; looks.py
- 2026-12-28 DONE v1.16.1: swap bullet and lob with a quick tap of the steering thumb, also mid pull back (Sam); the button is gone to cut clutter (Sam); the last steering direction carries on through the tap (stick() in f_play.js); bullet.py rewritten
- 2026-12-28 DONE v1.17: Pro rules clocks (Sam): the game clock runs from a tackle in bounds to the snap, 25 second play clock, delay of game, the computer snaps on its own tempo; clockTick in f_play.js, constants PCLOCK, PACE and RUSH in c_match.js; clock.py
- 2026-12-28 DONE v1.18 (Sam): three save slots per saved mode and renaming your players, all in src/b_saves.js. Slot 1 keeps the old storage key; idle slots are gzipped; G.sl is the slot. Code that upgrades old saves goes in onLoad.push(fn). Draw last names with lastN(p), since a renamed player may have one name; slots.py
- 2026-12-28 DONE v1.19 (Sam): Hall of Fame in src/b_hof.js. G.hof is keyed by player and coach id, filled from p.gm at the top of finishWeek(). Entry is automatic at 100 points (hofScore); everyone near the bar is kept, so entry could become Sam's pick later. hof.py checks totals against a separate count over 22 seasons
- 2026-12-28 DONE v1.20: before the snap (Sam): motion (MOT), shifts after an audible (realign), illegal shifts, visible false starts, encroachment and free plays, all in src/c2_presnap.js with rates in PRE (c_match.js); presnap.py. presnap_balance.py: audibling every down gains nothing on average; motion_balance.py: motion is neutral
- 2026-12-28 DONE v1.21 (Sam): coach contracts, diva prices and the title cap bonus, in b_league.js (COACH, STAFF, DIVA, TITLE.cap) and coachCard in e_ui.js. c.sal is locked pay, c.yrs seasons left, c.deal the record on this deal, G.cexp the roles that are up; coachDeals() upgrades old saves. Divas never refuse and the franchise tag keeps its rules (Sam). contracts.py
- 2026-12-28 DONE v1.21.1: no head bob in the run, simpler men from before v1.16 with the new moves kept (Sam); looks.py checks the head stays level
- 2026-12-28 DONE v1.22: performance XP (Sam): stats, team share for linemen and defenders, win bonus, cap; backups paid by snap share (Sam); numbers in PERF, PS and RSHARE in src/b_perf.js, base pay lowered from 14 to 8 to keep the league level over 20 seasons (seasons.js); perf.py
- 2026-12-28 DONE v1.23 (Sam): receivers get open at breaks (SEP), contested throws are a gamble (CON), receivers sprint to the ball and man defenders have their backs to it (TRACK, blind), goal line defense and bootlegs (GOAL, loose) in c_match.js; plays.js sep, contest, lead and boot measure it, realism.py checks it. Average test player over 36 games each: Rookie 36, Veteran 26, All-star 18
- 2026-12-28 DONE v1.24 (Sam): shop trades by position, in src/e_shop.js. wants(p) searches offers of up to 3 pieces and keeps the cheapest of each kind; tradeEval() still decides, so prices did not change. SUB.tv==='team' is the old screen; shop.py
- 2026-12-28 DONE v1.25 (Sam): bye week in src/b_bye.js (numbers in BYE; code that simulates seasons calls takeBye(k) when byeOn()), Rest shown on the Medical screen, offseason surgery (offSurgery, canOp in b_league.js, opPanel in e_ui.js); bye.py
- 2026-12-28 DONE v1.26: spin move (Sam): back and curl on the throwing side, the side matters (spin, spinOn, SPIN in c_match.js); one tackler, equal players: tackled about 70% with no move, 26% after a juke across his face, 17% after a spin away from him, 85% after a spin into him; whole games won stay level; spin.py
- 2026-12-28 PREVIEW v1.32 (Sam): run-pass options (OPT plays, RPO tuning, rpo functions in c_match.js; drawKey in d_draw.js). L.rp: 1 held out, 2 pulled, 3 handed off. L.key is the unblocked linebacker, L.up whether he runs up. On a handoff L.play becomes a copy with run set. Built on v1.27.1, waiting for Sam's OK; rpo.py, and `practice.py out.html rpo` for the practice page
## Handoff
- Done: everything on the queue. Live: Superb Owl v1.26 (site and artifact), Drift Gymkhana v1.23 (beta only).
- Next: Sam's feel notes on v1.7; he wants to rename things. Known soft spot: no CPU challenges.
