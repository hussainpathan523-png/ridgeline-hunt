# Ridgeline • Hunter profiles

1. In the ridgeline-hunting Firebase project, open Firestore Database. If needed create the (default) Standard database in production mode. Choose a location near your players.
2. In Firestore > Rules, publish firestore.rules for an empty project. For an existing database merge the hunters block with existing rules and remove any broader public grants covering hunters. The file in GitHub Pages does not publish rules.
3. Deploy the extracted contents with index.html at your GitHub Pages site root. Keep js and assets together. Test over HTTPS. Allow sign-in popups.
4. Sign in before hunting. Bank a trophy at camp, exit to the lobby, check for Cloud synced, then use the same account in a second browser and check Journal. Use one active tab per profile. Guest progress is separate and stays in this browser. If offline, return with the same browser and account to retry pending changes. Clearing site data will remove local saves.
5. Room scores and carried loot reset between hunts. Banked trophies, points, earned contract rewards, rank, deaths, name and weapon selection persist. XP and contract badges derive from banked trophies. No active world or vehicle state is saved.

Profiles are private per UID under these rules. Scores come from the client and are unsuitable for verified competitive prizes. Each cloud change stores a retry receipt. Monitor Firestore usage as the player base grows. This is the Google-enabled web build. Adapt authentication before submitting to CrazyGames.
