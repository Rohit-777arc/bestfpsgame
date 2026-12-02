# Reward Tree, Shooter Sound and Graphics, and the Paused Work

## 1. New rare currency: "Gold Skulls"

How you earn them (slightly rare):

- 1 skull for clearing the final wave of a Gunfight dungeon (Normal 1, Hard 2)
- Every 5th room survived in Underground gives 1 skull
- Brutes have a 3% chance to drop one
- Bot Duel on speed 5 without dying gives 1 skull, once a day
- Rare 1% prize in the Lucky Draw

Skulls show next to coins in the top bar, with their own glowing icon.

## 2. Reward tree (like Slime RNG)

- A new **Reward Tree** page: a branching map of nodes joined by lines. Locked nodes are dim, nodes you can buy glow, and owned nodes are lit.
- 3 branches start from the centre:
  - **Firepower**: +5% damage, faster reloads, bigger mags, then a final node that unlocks a free gun
  - **Survival**: +10 HP, armour %, faster health regen, then a final node for a second life per run
  - **Fortune**: +10% coins per wave, more loot drops, better skull drop chance, then a final node for 2x XP
- Each node costs skulls (1, 2, 3, then 5 for the final node). You can only buy a node once the one before it is owned.
- Buying plays an animation: the line fills in, the node pops, and you see sparkles.
- Your bonuses apply in every shooting mode.

## 3. Shooter sound and music

- Footstep sounds that change with the ground: sand, grass, snow, metal and stone. Faster when sprinting, with a landing thud after jumps.
- Grass on Desert edges and Jungle Tower: clumps of moving grass blades that make softer footsteps.
- Gunshot sounds for each type of gun, plus reload clicks and hit sounds.
- Music: a calm menu track, and a fast-paced combat track that fades in when a wave starts and fades out between waves. Music and sound volume sliders in the pause menu.
- I'll use free-to-use recorded sounds. Anything I can't find will be synthesized in the browser.

## 4. Better realism and graphics

- Softer shadows, better sunlight and haze per map, and a gentle bloom on lava, neon and muzzle flashes
- Textured ground and walls instead of flat colours, plus rocks and debris
- Better muzzle flash, bullet holes on walls, hit puffs and screen shake
- Better enemy models with walking animations
- A simple graphics setting (Low / High) so phones stay smooth

## 5. Pick up the paused work

- New look for every page, including the Armory tabs
- Crafting animation: a wooden axe chops a log, chips fly, then your item appears
- Enchanting animation: an anvil drops onto the item, then a shake, sparks and glowing runes
- Motorcycle mode: checkpoint time trials on a bike
- Better car race: new car look, better track, smoother driving

## Build order

1. Skull currency, reward tree page and bonuses in gameplay (with tests for costs, unlock order and drop rates)
2. Footsteps, grass, gun sounds and the two music tracks
3. Graphics upgrade, with a Low/High setting
4. New page looks plus the crafting and enchanting animations
5. Motorcycle mode
6. Car race remodel

## Technical notes

- Tree, costs, bonuses and drop rates live in plain game-rule modules with tests, following the project's existing rule.
- Skulls save for guests in the browser. Saving them on accounts depends on fixing the broken saved-data tool. Until that's fixed, account players' skulls stay in the browser too.
- Sound uses the browser's Web Audio. It starts after your first click, which browsers require.

## What I can't check here

I can't hear sound or music here, and I can't check frame rate on a real graphics card. You'll need to test those on your device. ok now make the code reward thingy case sensitive and include a new code called 'whatrarevandas' which adds a new tab in the main heading area called country weapons. but now just keep it empty and say coming soon. also make the gui of the reward system goated