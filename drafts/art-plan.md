# Sprite detail plan (Dec 16, 2026)

Goal: characters in the game should look as close as possible to the key art and the ChatGPT parts sheets.

## Why detail gets lost today

1. **Drawn small.** Atlases are painted large, but bosses draw at 0.155 scale, the player at 0.19 and enemies at 0.17. On a phone, a boss is only about 120 to 160 px tall.
2. **Shrunk in one step.** The browser shrinks a big part to about 1/6 size in a single pass. That blurs fine lines and makes edges shimmer when parts rotate. No smoothing quality is set anywhere.
3. **Few parts.** Each body is about 10 pieces (head, torso, arms, legs, weapon). Real armor detail such as shoulder plates, hands, belt and cloth can't move on its own, so it reads as flat.
4. **Few poses.** Most moves are the same rig bent a little. The key art feels alive because of big poses, smears and cloth.

## Phase 1: quick wins, this week (free, test link first)

- **Sharper scaling.** Set high-quality smoothing, and ship pre-shrunk copies of each atlas at about 2x the size they are drawn at, made with a good filter (Lanczos). Smaller files too, so the game loads faster.
- **Boss camera.** Zoom in a little during boss fights so the boss is about 30% bigger on screen. This also makes the Oni v2 art show.
- **Adopt Oni v2** for the stage 10 boss once you approve it.

## Phase 2: repaint pipeline, next 2 to 3 weeks

The ChatGPT parts-sheet process now works end to end: sheet, auto cut (drafts/art/pack-parts.py), pack into the atlas, test.
- Order: player first (on screen every second), then the 3 most common enemies, then bosses 2 to 10.
- One character per session. Each gets a reference image of its current parts plus the key art style.
- Rule: same art style, same light direction (top left), same outline weight for every character.

## Phase 3: more moving parts and poses, January

- Split parts: shoulder plates, hands, belt/tassets, hair or helmet crest, cape.
- Secondary motion: cape, tassels and hair sway behind movement (cheap code, big payoff).
- New poses: boss roar intro, two-handed wind-up, phase 2 rage, death fall; player smear frames on the 3-hit combo.

## Phase 4: long term, after you're out

- **Blender** (when your computer is fixed): model the main characters in 3D, render them to sprite sheets at any angle and pose. Best for consistency and for action figures later.
- **Human artist**: final character designs for the IP (anime, figures). AI art is fine for the game now, but the designs you own and license should come from an artist you hire under a work-for-hire contract.

## Rules

- Everything goes to the test link first, nothing live without your OK.
- No Higgsfield or Netlify credits without asking.
