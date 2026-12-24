# Samurai Vengeance research sessions

Started Dec 9, 2026, at Maciah's request, modeled on the CivForward 30-day research plan.
Goal: make the game better a little at a time, using real sources and the game's own numbers.

The bigger plan these sessions feed is in drafts/roadmap.md (Phase 1: game feel). Coyote time and variable jump height from Celeste's player code come next after the Dec 14 game-feel work.

## Rules for every session

1. Take the next session in the table that has no row in the log.
2. Research first. Prefer primary sources: talks and postmortems by the people who made the game, GDC Vault, platform docs (Google H5 Games Ads, Poki, CrazyGames, MDN, web.dev), Game Accessibility Guidelines, and the game's own stats page and death curve.
3. Play the part of the game the session is about in a headless browser and note what is weak.
4. Make one to three small, safe improvements on main. Keep the existing style of the code: comment the reason, not the change.
5. Run the syntax check and the tests that touch that area (story, boss retry, soak, tutorial, hints, plus a new test if the change needs one). Never leave main broken.
6. Commit and push to main. **Never push to release.** The live site changes only on a release day that Maciah approves with his current credit number.
7. Add a row to the log and tell Maciah in a few plain lines what was found, what changed, and anything that needs his decision or his eyes in the test copy.
8. Nothing that costs Netlify credits: no new functions, no scheduled builds, no deploy previews.
9. Plain words, no em dashes in anything a player will read.

## Sessions

| # | Topic | Questions to answer |
|---|---|---|
| 1 | First 60 seconds | Where do new players drop off? Compare tutorial and hint stats with what top browser action games do in their first minute. |
| 2 | Bug and exploit sweep | Play every menu path the way Adam did: Daily Boss, Premium, pause, menu, back. Look for stuck states, soft locks and free rewards. |
| 3 | Game feel | Hitstop, screen shake, input buffering, coyote time, attack and parry timing windows. What do respected action games use? |
| 4 | Phone controls | Button size and spacing, thumb reach, accidental taps, landscape versus portrait. |
| 5 | Performance on low-end phones | The stage 1 and 2 hitch, image loading, frame time on a throttled CPU. |
| 6 | Difficulty curve | Use the death curve. Which stages are walls? How do good games pace difficulty and recover after a spike? |
| 7 | Boss fights | Telegraphs, phases, fairness, the finishing move prompt. Is each boss readable on a phone? |
| 8 | Enemy behavior | Variety, how enemies change levels, archers and tengu. What makes a small set of enemies stay interesting? |
| 9 | Coming back tomorrow | Daily Boss, streak gift, weekly champion. Which return reasons work in browser games without being pushy? |
| 10 | Accessibility | Game Accessibility Guidelines basics: key remapping, colorblind safety, reduced motion, readable text, pause anywhere. |
| 11 | Store and ads honesty | Premium and Starter wording, Stripe page, ad placement against Google H5 Games Ads policy. |
| 12 | Leaderboard and saves | Firestore rules, what the client can write, how believable scores are checked before crowning. |
| 13 | Sound | Hit sounds, parry feedback, music loops, volume defaults, mute memory. |
| 14 | Wrap-up | What changed, what moved in the numbers, and the next 14 topics. |

## Log

| # | Date | What was found | What changed | Commit |
|---|---|---|---|---|
| 1 | Dec 10, 2026 | First 60 seconds. A good player clears stage 1 in about 3 s, the tutorial in about 10 s, first kill at 4.2 s. Live stats (Dec 7 to 9): 10 began stage 1, 2 counted as cleared. The "cleared" count only fired when the player pressed Continue, so anyone who won and then left on the complete or story screen was never counted. The referral credit had the same gap. | New s_won event fires at the real clear; stats page shows "Won stage 1" and "Went on to stage 2"; stage table uses the higher of the two. Referral credit now fires at the real stage 1 win. | see git log |
| 2 | Dec 12, 2026 | Bug and exploit sweep. Daily Boss retry, pause, menu, Premium and Continue all clean; the gift cannot be claimed twice. Found: every sword hit that landed counted as a kill, and each kill was counted twice more, so kill achievements (up to 800 coins), daily challenges and the Total Kills board ran far ahead. A boss counted twice, the Daily Boss three times, so Dragon Hunter (10 bosses, 500 coins) came at about 4. | Kills and bosses now count once, at the kill. Daily Boss reward can only pay once a day. Test scripts saved in drafts/tests so they survive machine resets. Existing players keep their old totals. | see git log |
| 3 | Dec 15, 2026 | Game feel. Checked this week's work against standard values: input buffer is 7 frames (about 0.12 s), in line with the 0.08 to 0.15 s used by Celeste and similar games; hit freeze on every hit, heavier on cut 3; tap or hold jump height. Coyote time not needed: walking off a ledge keeps both jumps of the double jump, which is more forgiving. Screen shake ignored the device reduced-motion setting. | Players whose device asks for reduced motion now start with screen shake off (a saved Settings choice still wins). Hit and parry reactions, run, dash and sword footwork landed the same week. | see git log |
| 4 | Dec 17, 2026 | Phone controls. Measured on iPhone SE, iPhone 14, Pixel (landscape), iPhone 14 portrait and iPad: buttons 46 to 124 px, all at or above Apple's 44 pt minimum except Down (38 px, made small on purpose as the least-used input). Two real problems: the d-pad ignored a sliding thumb (rolling from Left onto Right kept Left held, so the samurai ran the wrong way until the thumb lifted), and the parry button, the core move of the game, showed a 14 px emoji that renders differently on every phone while the tutorial says 'tap the shield'. | The d-pad now follows a sliding thumb: whatever button each finger is over is held, a slide is not counted as a tap so it cannot fire the double-tap lunge, light buzz on each new button. Parry now uses a drawn shield icon in the same style as the other buttons. New test drafts/tests/dpad-slide.js (PASS); s1, parry, sweep and phone-fit clean. | see git log |
| 5 | Dec 19, 2026 | Low-end phones. Probed frame times on a throttled CPU (drafts/tests/perf.js). Game code is cheap (under 3% of the profile); nearly all the time is filling pixels on the three full-screen canvases, so cost tracks screen resolution: at 2x a slow device ran about 20 fps, at 1x about 60. The old safety net only dropped stage lighting, which did not fix it. Also: the stats ping sent a request (a Netlify function call, which costs credits) after every 1.2 s of quiet, so a fast player sent about one per stage. 4.4 MB of unused clear_*.png files sit in the repo root; nothing loads them. | Phones still slow after the lighting drop now step resolution down 2x to 1.5x to 1x, one step at a time, never back up mid-session (probe: 50 ms to 17 ms frames). Stats batch now waits 6 s of quiet (or 10 events), still flushed on hide. New perf probe. | see git log |
| 6 | Dec 22, 2026 | Difficulty curve, from the game's own formulas (the live death curve sits behind the owner key, so real deaths were not checked). Enemy health rises 5 a stage forever on Warrior, but sword damage stops at 5 upgrades. Cuts to clear a stage with full upgrades: 48 at stage 99, 96 at 199, 240 at 499, 468 at 999; bosses 25, 44, 98, 190. Fair to stage 100, then a slog rather than a challenge. Second gap: tips and the easier offer existed only for bosses, so a player stuck on any ordinary stage got no help. Sources: Celeste's Assist Mode (help is offered, never forced); EA's WWW 2017 paper on adjusting difficulty (up to 9% more engagement). | Ordinary stages now show a tip matched to what landed the last hit from the second loss in a row, and the easier-difficulty offer from the third. The player's own difficulty returns after the clear. New test stage-help.js. Maciah approved the follow-up the same day: past stage 100 health climbs at a tenth of the rate (stage 1000 grunt 970, boss 5,650, Daily Boss too), with more tengu, shields and elites, and Phase II bosses chaining two signature moves. Test bot, full upgrades, five fights each: stage 1000 boss 1 of 5 wins before, 5 of 5 after. Guides updated. | see git log |
| 7 | Dec 24, 2026 | Boss fights. Measured every stage boss with a bot that keeps attacking. The named warnings were lost: all combat words share one slot, so a move's name was wiped by its own tip on the same frame (0 of 23 new moves ever showed a name) and the tip was wiped by FINISHER! after about 9 frames. The "!" before a plain swing came 10 frames (0.17 s) before the cut; a WPI study of game players puts simple reaction near 0.33 s and says a second choice adds about half again. Upright phones also drew an old plain boss bar behind the game title. From the code, signature moves give roughly 0.6 s (standing right beside him, Serpent Coil) to over 1 s before damage, so their timing was left alone. | Boss warnings have their own spot over the boss with dark edges: name plus tip, about 75 frames, never wiped. The "!" and its sound now come 20 frames (0.33 s) before the cut; the swing itself is unchanged. Old bar removed, boss name now sits on the painted bar. New test boss-warning.js. Also fixed the same day: the guard ring freezing during the finisher. | see git log |
