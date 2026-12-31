# Headless test scripts

Run from anywhere with Playwright on the path, passing the repo folder:

    NODE_PATH=$(npm root -g) node drafts/tests/sweep.js .

- sweep.js: Daily Boss retry, pause > menu > Premium > Continue, gift claimed twice.
- s1.js: a bot beats the Daily Boss; checks the reward and boss count happen once.
- kills.js: a bot clears stage 3 and stage 10; kill and boss counts must match.
- record-clip.js: records a tall gameplay clip (repo, outdir, stage, frames), used for TikTok.
- finishers.js: plays the eleven boss finishers and checks the order they are dealt in.
- techniques.js: Dojo special moves: buying, ranks, Ki cost, effect, saving, finishing a boss.

Kept here because the cloud machine resets and scratch files are lost.
- `season-legal.js <repo> <outdir>`: Season Pass consent and cancel, terms copies match, flashing lights warning fits
- pc-controls.js: mouse attack and parry, phone buttons hidden on computers, the key row, touch bringing the buttons back.
- enemy-turns.js: archers facing the player when they shoot, arrows and tengu dives spaced out.
- ctg-full.js `<repo> <part>`: CTG weekly challenge, the long check with a pretend Firebase. Parts: bosses0 bosses1 week join howto board input lang plain (plain needs OLD=<copy without the challenge>).
- issen.js `<repo> <outdir>`: the painted 一閃 in the first finisher: timing, place, backup type, drawing cost.
- new-day.js `<repo> [outdir]`: a tab left open overnight, the gift, streak, Daily Boss, daily challenges and NEW badge, clock changes.
- comic-pages.js `<repo> [outdir]`: every comic page and the comics list, pictures, links, layout, counter, sitemap and redirects.
- survival.js `<repo> [outdir]`: Survival mode: waves, limits on screen, bosses, turning the phone, coins once per wave, own save untouched, words in three languages, menus fit, drawing cost, and the game without survival.js.
