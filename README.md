# Ridgeline • Phase 7 • Hunter update

Hunters start with 150 HP. Footsteps follow pace and terrain. On death the hunter collapses, then respawns at camp after three seconds. Adult Epic harvests pay 100 coins and Legendary harvests pay 500 coins. Existing saves and Firestore rules remain compatible.

# Ridgeline • Phase 6 • Living skies and performance

Extract everything, including js/surface-worker.js, into your existing GitHub Pages publishing folder. Keep index.html at its root. Refresh all devices and start a fresh multiplayer room using this release. The previous save format and Firestore rules are unchanged.

## Performance controls

Auto is the default. It uses sustained frame times to adjust internal resolution, then changes detail if needed. Allow a few seconds of play after entering the reserve. Manual presets stay fixed. The graphics mode, frame limit and ambient volume are stored in this browser.

- Potato reduces resolution, vegetation distance and shadows. It defaults to 30 FPS.
- Low and Medium are lighter fixed presets.
- High uses the Phase 5 resolution ceiling, shadow size and vegetation distances.
- Ultra allows higher pixel density on compatible screens and higher-resolution shadows.
- M opens the field guide. Choose a frame limit of 30, 45, 60, 90 or 120, or Default to use the browser refresh rate outside Potato. The lobby is capped at 30.
- F3 toggles frame rate, frame time, resolution, active wildlife, rendered animals, draw calls, triangle count, texture and geometry counts, plus JavaScript heap usage where supported. The toggle is also in M.

The game builds procedural textures on a worker when available. Roughness uses two channels instead of four with the same sampled values. Smaller scenery batches let cameras discard offscreen patches, and a terrain check skips distant animals hidden by hills. Idle animals beyond 100 and 250 metres think at reduced frequencies, based on the nearest player. Combat, nearby wildlife and legendary behaviour keep their usual updates. Beyond the existing 355 m population boundary the game keeps its original despawn and repopulation rules. Local reuse pools cover animal rigs, casings, tracers and arrows. Room updates omit unused AI fields and send compact references for untouched vehicles.

## Sky and sound

Watch for small flocks with flapping wings. A successful shot makes the bird vanish and pays one coin immediately. No harvest is required. The same bird returns after 50 seconds. A full day and night takes about 21 minutes of simulation time. Only the lighting cycle runs faster. Wind plays throughout, with birds by day and crickets at night. Adjust Wind and wildlife in M, down to zero to mute ambience independently of weapon and vehicle sounds.

## Previous updates

# Ridgeline • Phase 5 • Wildlife and shorelines

Upload the extracted contents into your existing Pages folder. Refresh all clients and host a new room with this version. Keep your existing Firestore rules. The profile format is unchanged.

## Wildlife

- Harvest a wild youngster with F for one coin. Young animals do not award adult trophies, XP, points or mission credit. Trapping is still available. Captured animals and owned pets are protected.
- Crouch with C or go prone with Z. Undetected hunters on foot can approach to about 20 m or 15 m respectively. Sprinting, firing, provoking a herd and an ongoing chase change how animals react.
- Nearby defensive herbivores of the same species respond together within 48 m. They can also fight back against predators. Predators can attack rival species but spare their own pack. Legendary animals stay out of these fights.
- Animals steer around obstacles and push apart when crowded. Habitat boundaries, steep terrain, water and camp safety still limit pursuit.

## Performance

M shows the frame rate and internal rendering resolution. Grass and scenery are indexed by region. Terrain tiles use the original positions, normals, colours and texture coordinates. The game skips terrain outside the camera view, unused instance uploads and redundant idle movement checks. Existing graphics presets and draw distances remain available.

# Ridgeline • Phase 4 • River patrol

Extract the full ZIP into your GitHub Pages publishing folder. The index.html file, CSS files, .nojekyll, js and assets belong at the same level. Refresh all devices and open a fresh room. Phase 3 Firestore rules still work. Use one signed-in session per profile.

## Getting around

Use E to enter or leave. The jeep, buggy and bike can drive along the shallows. Deeper water stops them without impact damage. Back up or turn along the shore. Use a boat to cross. Three-seat skiffs wait along the river. Use forward and steer, or turn at low speed and back away from the shore. A fresh ride appears after 10 seconds at a launch point or camp when its supply runs out. Abandoned vehicles can return or be recycled.

F now harvests even inside camp. Those trophies bank immediately. M still opens the menu.

## Patrols

Open P or tap Stable / Map, then Patrol map. Red circles show moving patrol territories. A hit on wildlife in a red zone has a 47% chance to alert patrols, checked once per target per hunter. Rangers pursue in vehicles, dismount, shoot and can capture a wounded hunter. Fighting them increases the response up to five stars. Get back to camp or keep out of their sight and range for 38 seconds. The friendly trail hunter in Supplies is still available.

## Pets

1. Open B → Supplies. A 500-coin folding trap has two uses. Bait costs 150 per use. Feed costs 50 per ration.
2. Look for a Young label by an adult. Normal, rare and epic young qualify. Stand within 28 m on dry ground outside camp, on foot. Open P and choose Set trap.
3. Open P beside the cage, choose Add bait, then back away at least 9 m and wait for the youngster to enter. Your active cage appears in green on the map.
4. Come within 5 m, open P and choose Send to stable. Collect before leaving the room. A deployed trap and its bait are spent even if abandoned.
5. Visit the stalls 12 m south of camp centre. Five pets fit. Use P to feed, keep adults at home, send them hunting again or confirm a release. Adults follow on foot and help with marked wildlife and threats. Captured young and pets are protected from player shots.

Pets arrive with 30 minutes of food. Growth takes 20 minutes. Each feed adds 30 minutes. When food runs out, health drains for 10 minutes. After starvation, revival takes 15 minutes and includes five minutes of recovery food. Timers run offline. Pet ownership and supplies use the existing guest or signed-in save. A guest save stays in the current browser. Wait for cloud sync before switching devices.

## Earlier releases

# Ridgeline • Phase 3 • Legendary hunts

Extract the ZIP and upload its contents to your existing GitHub Pages root. Keep index.html, .nojekyll, the CSS files, js and assets together. No Firestore rules changes are needed from Phase 2. Refresh all devices and start a new multiplayer room after updating.

## Hunt board

Approach the wooden board in camp. Press L or tap Legendary hunts. Choose one of 11 posters and select Track territory. Follow the direction, distance and radar marker into suitable habitat. Search the area for wildlife. The marker indicates habitat and does not spawn or pinpoint an animal. Review discoveries, danger, rewards and banked trophies with L. Return to the board to choose another hunt.

## Supplies

Open the market with B and select Supplies. Select an item twice to confirm.

- Field bandage costs 20 coins and restores 20 HP with H.
- Medicine costs 45 coins and restores 50 HP with N.
- Tap the health shortcuts on touchscreens. Healing stops at 150 HP. Full health leaves supplies untouched.
- Hire one trail hunter for 200 coins. The ranger follows you on foot, helps against dangerous animals and wildlife you hit, and rejoins you after driving. Your death ends the contract. You still need to harvest and bank tags.

Stock, the active hire and hunt discoveries use the existing profile. Wait for cloud sync before changing devices. Guest progress stays in that browser. As in the earlier market, client-managed inventory is for casual play and cannot enforce a cheat-proof economy.

## Driving

Use E near a vehicle. The Safari Jeep, dirt bike and dune buggy now have animated driver hands, steering, dashboard indicators and movement under braking and acceleration.

# Ridgeline • First hunt and weapon animation update

Upload all extracted files and folders together. Keep index.html in the published root, alongside first-hunt.css. Include both js/first-hunt.js and js/archery.js. Refresh every multiplayer device and start a new room with everyone on this release. No new Firestore rules are needed.

## First hunt

The right-side tracker points to a nearby deer. Down or tranquilize a deer yourself for 20 coins, harvest your own deer for 20, and carry its tag back to camp for 30 plus the 30 completion bonus. Normal harvest rewards, contract XP and trophy points still apply. Use F within 4.8 m to harvest and T while standing still to return. Mobile players can use Harvest and Camp.

If you lose the tag or leave before banking, hunt another deer. Previously earned steps do not pay twice. Existing players also get this new mission once per save. The profile stores progress as book.firstHunt. Guest saves are local. A signed-in profile syncs through the same Firestore transaction as the market. Check the journal summary in the lobby for total bonus coins earned.

## Archery

Choose Compound bow from the primary weapon list. Hold the left mouse button or touch Fire to draw. Release to shoot. A tap draws and releases automatically. Use R or Load when empty. Opening the menu cancels a draw. The crossbow uses a separate cocking and bolt-loading animation. Recover missed arrows and bolts using the harvest action.

# Ridgeline • First hunt introduction

Deploy this folder's contents to the GitHub Pages root. Include briefing.css and js/briefing.js. Existing Firestore rules and profiles are unchanged.

Three live wildlife scenes introduce movement, harvesting, banking trophies, and legendary hunting. Use Next and Back, the arrow keys, or a horizontal swipe. Skip intro or press Escape to close. Replay introduction is available in the lobby before joining a room.

Completion is local to the browser, device and site. A new device, a different site, private browsing or cleared storage can show the introduction again. Localhost and GitHub Pages have separate flags. If browser storage is blocked, skipping still works for the current visit.

# Ridgeline • Market edition

Deploy the extracted contents together at the same GitHub Pages path as your existing index.html. Include market.css, the complete js folder and assets. Keep all players on the same release. Your existing Firebase configuration and published Hunters rules work with this update.

- Sign in with the same Google account and wait for Cloud synced before hunting. Guest saves stay in the same browser and origin. Avoid concurrent sessions and tabs for a single account.
- B opens the weapon market. Select the price twice to confirm a purchase. Equipping a model sets its weapon class as primary, immediately on foot at camp or on your next return. An equipped model applies only to its weapon class. Remove restores the standard finish and power. Original weapons remain available.
- J opens the journal. Search any of the 117 species or filter by rank. Numbers show base rewards. Each fresh animal harvest immediately pays coins, even if you later die. Dropped tags and recovered arrows never award extra coins. Bank trophies for points and XP. Older trophies and XP stay intact. Coins start with new harvests.
- M opens the field menu, Tab shows standings, F harvests or recovers loot anywhere. On touch devices tap the coin balance for the market and use the Journal tab.
- The book.market field saves balance, owned model IDs and active selection. The new game ignores this entry when counting trophies. Older builds cannot display the new inventory correctly. Client-generated stats and inventory are for casual play only. This build has no real-money purchases.



Extract this complete build into your published folder. Keep js/hunters.js with the other scripts. Update and refresh every device including the host before creating a room. Reload duration is controlled by the host.

Other hunters now have articulated movement, visible weapons, firing and reloading, prone and crouched poses, jump poses and seated driver and passenger animations. The new character is visible to other players. Your own view stays first person. The equipment is original procedural geometry.

The display smooths remote movement and guest reloads without changing Trystero or the room protocol. Long interruptions in the connection can still cause corrections. The game retains the previous critical-hit, damage, streak, carried-score and radar HUD features.

### Armory and wildlife territories

This ZIP includes the complete game. Deploy the contents together. Refresh all devices so everyone uses the same build. The host controls spawns, wildlife movement and health.

### Leaving a hunt

Open the field guide with M or the menu icon, or open the scoreboard with Tab or Scores. Select **Exit to main menu** and confirm with the same button. A guest drops carried tags, and their banked points stay on the host's board as an offline entry. Joining again creates a new hunter entry. A host who exits closes the room and its scoreboard. Solo exit ends the current run.

### Field guide

The original eight loadouts have new first-person details and gloves. The bolt rifle has a 4× and 8× reticle. Change power with the mouse wheel or mobile zoom control. Reload with R or the touch control. The lens reflection is decorative. The aiming view uses the live world camera.

Wildlife has bounded home ranges. Look west in grassland for lions, zebras and African elephants, in pine forest for deer and wolves, and beside the marsh for crocodiles and hippos. The rocky highlands hold ibex and mountain sheep. Polar bears only appear in the high snow belt at 145 m elevation or higher. These are game habitats, with some species sharing multiple zones. The complete table is in js/habitats.js.

Health multipliers relative to Phase 2 are 1.5× for hares, 1.85× for heavy or high-health ordinary wildlife, 2.55× for other ordinary wildlife, 1.35× for epic animals and 1.2× for legendary bosses. Health rounds up. Weapon damage against other players is unchanged.

### Wildlife models

This complete build includes the Phase 1 environment. Keep js/wildlife.js beside js/fauna.js. No additional animal packs are required.

All 117 entries use original skinned meshes generated locally from shared body plans. Close relatives can share a silhouette. Body proportions, coats and features vary by family and species. Animation is calculated from the existing AI state on each device. This keeps bones out of multiplayer packets. Idle motion and step timing can differ between screens.

The simulation still uses its original simplified hit volumes, so antlers, tails and other extremities are cosmetic. On slower devices a new species may briefly cost extra frame time when its mesh is first generated. Lower graphics settings reduce animal shadow range.

### GitHub Pages
1. Back up the deployed version. Extract the ZIP.
2. In the folder GitHub Pages publishes, put **index.html**, **assets/** and **js/** together. Keep their exact names and capitalization. Include the credits and license. Do not upload just the ZIP.
3. Commit the changes. When the deployment finishes, refresh the page on each device. All hunters should play the same build.

### Test before replacing your live version
You can also put this build in a subfolder such as **preview/** and open its URL on GitHub Pages. For local testing on Windows, open a terminal inside this folder and run `py -m http.server 8000`. Open http://localhost:8000/ in Chrome. On Mac or Linux use `python3 -m http.server 8000`. Opening the HTML directly from a file manager can block model downloads.

### Playing
Select a weapon and graphics setting. Use **Enter reserve** for solo. For multiplayer choose **Host room** or enter a four-character code and select **Join room** first. Then use **Enter reserve**. Press M for controls and quality settings. On Android use the menu icon. Low uses the lighter water surface. Medium and High enable local reflections beside rivers and marshes.

### Included
The forest uses a scanned fir branch on instanced tree geometry and a tiled pine-bark material. Near-field boulders and moss-covered rocks use reduced meshes. The fire ring, ferns and stumps use imported models. Terrain blends forest ground, dirt, rock, river sand and snow. The original world simulation, 117 procedural wildlife entries, vehicles and room logic remain in place.

### Hosting notes
Model and material files are local to this folder. Multiplayer still loads Trystero MQTT from esm.sh. The existing Metered relay credentials remain in js/network.js. Anyone who can read your public site can copy them. Check relay usage and rotate the credentials if needed. The ZIP contains the deployment files only.
