# Dev note draft: ready to become a page with the January update

Title: Why four of my bosses looked blocky, and how I rebuilt them
URL when it goes live: /devlog-boss-redesign
Description: Every boss in my browser game shared one skeleton, so they all looked like the same person in different armor. How I rebuilt four of them, and what went wrong on the way.

My game has ten bosses, and until this month they were secretly the same boss. Each one had its own painted armor and weapon, but underneath they shared one skeleton: same legs, same shoulders, same way of standing. The Jade Serpent had boots.

## One skeleton, ten costumes

The bosses are drawn as paper puppets. A picture sheet holds the head, chest, arms, legs and weapon, and the code turns each piece around a joint. Sharing one skeleton meant I only had to write the animation once. It also meant a snake, a bird demon and Death had to fit the body of a man in armor.

So now each boss can bring its own drawing code. The fight logic hands over what is happening (how far into the swing, whether it is hurt or staggered) and the boss decides what its body does with that. The serpent has a coiled tail and no legs. The tengu has bird legs and a wing of burning feathers. The titan is wider, bigger and carries a hammer. Death floats.

The new body is only the picture. The code that decides reach and timing never looks at it, so a boss cannot get harder because it got better looking. The same update does add signature moves, one for each boss, but those were built separately and every one can be parried or dodged.

## The glow was hiding the art

Every character used to stand in a soft colored glow: blue for you, red for the boss. I added it because dark armor disappears against a night sky. It also washed out the detail and made the screen look busy.

I replaced it with a thin pale outline. My first version drew every fighter twice, once for the outline and once for the figure. On my slow test setup, a frame went from about 167 to 250 milliseconds. The fix was to draw everyone once and cut the outline from the picture I already had. That put the speed back where it was.

## Falling down properly

Enemies used to tip over and fade. Now how they fall depends on how they were hit. Some are thrown back, some stagger, some drop to their knees. Swords and shields fly loose, and anyone cut down in the air falls to the ground.

That caused a bug I am a little fond of. The stage ended the moment the last enemy died, which froze them halfway through the fall. Now the stage waits for the last body to land.

There is painted blood too, and a switch in the settings to turn it off.

## What is next

Six more bosses are getting the same treatment, starting with the Ghost Emperor, who should never have had feet.

I make the art with AI image tools and edit it by hand, and I write the code with an AI coding assistant. The design, animation direction and story are mine.

Pictures for the page: presskit/jade-serpent.jpg, titan-samurai.jpg, death-itself.jpg, plus a before and after from drafts/clips/v6-boss-redesign.mp4.
