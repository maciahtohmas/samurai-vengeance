# CTG leaderboard with a weekly challenge: plan

Dec 23, 2026. Nothing is live, and no date has been promised to CTG.
Source: Maciah, after the CTG Discord meeting: "They want to do a leaderboard with a weekly challenge type thing."

## Pick: one boss a week, same gear for everyone, fastest win tops the board

- Each week every CTG player fights the same boss with the same fixed health, damage and parry level. Saved upgrades, purchases and progress do not count.
- Score is the time to win. Unlimited tries, best time kept.
- The ten bosses rotate, so there are ten weeks before one repeats.
- Later weeks can change the goal: fewest hits taken, highest combo, or stages 1 to 10 as fast as possible.

Why not reuse the current weekly board: it ranks the highest stage a player was on that week, and players continue from their saved stage. Someone on stage 300 beats every new CTG member without trying.

## How members join

1. Scott posts one link in the CTG Discord, for example samuraivengeance.com/?crew=ctg.
2. The game asks "Join the CTG board?" and the player taps yes.
3. They sign in with a free account (needed to save a score).

Anyone with the link can join. The game does not check service or VFW membership and does not ask about it. Only the display name shows.

## Beside the existing weekly leaderboard

- The leaderboard gets a CTG tab, shown to players who joined.
- The existing board, champion, crown and sword style stay as they are. Challenge runs do not count toward them.
- Same week as the current board: resets Monday 00:00 UTC, which is Sunday 7 PM Eastern. Scott can name the winner at Wednesday's 8 PM meeting.
- Winner gets a CTG mark by their name on the CTG board. No prizes: the contest rules are still an unreviewed draft.

## What it takes to build

- Game: join link and prompt, challenge run (based on the Daily Boss run) with fixed gear and a timer, result screen, CTG tab.
- Scores: week-stamped fields on the player's existing leaderboard record, written only by CTG players, so the board needs no new server function.
- Tests: fixed gear really ignores upgrades, own progress and coins are untouched, week rollover, slowest and fastest times, phone and desktop.
- Cost: no new function. Goes live inside a normal release (about 15 Netlify credits, shared with everything else in it).

## Check first

- Firestore rules: not in the repo, so I cannot confirm the new fields are allowed. Needs a screenshot of the rules page.
- Cheating: scores come from the player's browser and can be faked. Add a minimum believable time and look at the top score before Scott announces it.
- Ask Scott before using the CTG name or logo in the game.

## Decided

- Dec 23: same gear for everyone (Maciah).

## Status (Dec 28): merged into main for the January 4 update, not live

- Scott said yes to the CTG name by text on Dec 28. Maciah says the difficulty is about right: keep the boss at 8,000 health.
- Every fighter gets upgrade level 3 in all five skills, Warrior difficulty, no special moves, no Premium perks.
- The clock counts fight time only. Pausing, hit pauses and the finisher are free. No revive, no second wind, unlimited tries.
- The player's own save, coins, stats, achievements and daily challenges are untouched.
- Fixed Dec 28: the link did nothing for players who were already signed in; a refused or lost post was silent (now it says so, with Try again); a dead connection showed Loading forever; offline could say the board was empty; fake times could crowd out real ones; equal times now share a place; Japanese and Korean text (draft, no native check).
- Times under 5 seconds are not shown. A bot that cannot be hurt wins in about 10 to 12 seconds, so look hard at anything faster before announcing a winner.
- Tests: drafts/tests/ctg-challenge.js and drafts/tests/ctg-full.js.
- Live database rules read Dec 28 (screen recording), no rule change needed. leaderboard/{uid}: anyone reads, only the owner writes, and the record must end up with name 1 to 24 characters (an emoji counts as 2), stage 1 to 1000, combo 0 to 100000, kills 0 to 10000000. Extra fields such as ctg2026w53_ms are allowed. So a first record carries stage, combo and kills, and names are cut to 24 everywhere. The pretend database in both CTG tests enforces the same limits.
- How to play screen (Dec 28): opens the first time someone presses Fight on a device (`sv5_ctg_how`), and from its own button on the challenge screen. Touch, keyboard and mouse, or controller, whichever is in use. English, Japanese, Korean (draft).
- STILL NEEDED before going live: Maciah's own yes and credit number.
