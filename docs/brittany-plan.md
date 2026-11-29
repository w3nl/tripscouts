# Plan: Brittany (trip 15)

**Status: built** (PR #74). What turned out differently while building:
- **The tide twice:** on day 2 (Mont-Saint-Michel) and on day 7, where you walk to Fort National at Saint-Malo at low tide (the owner's idea), instead of the ferry.
- **No bell on the tide day:** day 2 has no gate, because the tide is the challenge there. The bell gate moved to the pink granite coast (day 5).
- **Boardwalks:** the places to wait for the tide are wooden boardwalks (planks), not sandbanks, and the texts say so.
- **New decorations:** `menhirs` (a row of standing stones), `dolmen`, `pinkrock`, `breizhhouse`, `lobsterpots`, `creperie`, `ciderpress` and `appletree`; the lighthouse is the existing one.
- **The compact map** came first, in its own commit. After Brittany, the owner added five new grey dots: Slovenia, Czechia, the Black Forest, Switzerland and Denmark (ideas in `docs/ideas.md`).

This is a plan for the fifteenth trip. It follows the checklist "Een regio toevoegen" in [blueprint.md](blueprint.md) §16 and the notes in [AGENTS.md](../AGENTS.md). When the region is built, this file gets a short status at the top (what turned out differently), as for Tuscany.

## The story

The families spend the **October half-term** in a stone cottage, the fictional **Gîte Ti Krampouezh** ("the crêpe house" in Breton), near the fictional fishing village of **Plouminou**, on the north coast of Brittany.

After the plan, the owner chose the highlights: the pink rocks, the Pointe du Raz, the menhirs, **Saint-Malo** (day 7, instead of a harbour like Concarneau) and Mont-Saint-Michel. Autumn stays.

**Why autumn:** there is no autumn trip yet. The tides around the autumn equinox are the biggest of the year (*les grandes marées*): the sea runs out for kilometres and comes back fast. Autumn also brings storms around the lighthouses, the apple harvest for cider, chestnuts, and showers followed by sun.

- **Region:** id `brittany`, name *Brittany* / *Bretagne*, icon ⚓, map pin at about lon −3.2, lat 48.1 (the last grey dot: after this, `SOON` is empty).
- **Every level is `autumn: true`**, built like Tuscany's `spring`:
  - the world is `summer` (no snow) with `cool` (jackets on), so older cached files see a cool summer;
  - the title screen says "autumn days to scout" / "herfstdagen om te verkennen";
  - falling autumn leaves in the `bos` theme instead of butterflies;
  - `weather` showers now and then (Scotland's, only to look at).
- **Checkpoint flag:** the black-and-white Gwenn-ha-Du of Brittany (`FLAGS.brittany`).
- **Seeds:** 16101–16808 (15xxx is Tuscany). Version **v107**.
- **Verdict:** ★★★★★ *"Wet feet, salty hair, crêpes for breakfast, lunch and dinner. Kenavo!"*
- **Finale:** the fest-noz in the village hall, everyone dancing in a long chain, and a last crêpe with salted-butter caramel.

## The eight days

| Day | Level | Where | 3 things | Gate | Lock | New or special |
|---|---|---|---|---|---|---|
| 1 | Arrival in Plouminou | The fishing village: granite houses with blue shutters, hydrangeas, a lighthouse on the rocks, boats on the mud at low tide | cottage keys 🔑 | follow 🦭 a lost seal pup back to the sea | symbols | swimming is too cold: water without `swim`; gulls (`meeuw`) |
| 2 | Mont-Saint-Michel and the Tide | The abbey on its rock island in a huge bay of sand | scallop shells 🐚 | ring the bell 🔔: **the tide** | clock | **new: the tide** (see below); quicksand jokes |
| 3 | Crêpes in Locronan | An old granite town with a market; a crêperie with a hot plate | crêpes 🥞 | bring salted butter 🧈 to the crêpe maker | word **BREIZH** (Brittany in Breton) | market stalls, pigeons |
| 4 | The Standing Stones of Carnac | Long rows of thousands of menhirs in the heath, a dolmen, sheep | little menhir souvenirs 🗿 | 3 levers 🔧 | count | **new decorations:** `menhir` and `dolmen` |
| 5 | The Pink Granite Coast | Giant pink rocks shaped like animals (a tortoise, a rabbit, a witch's hat), a lighthouse of pink stone | pink pebbles 🪨 | no gate | colours | high hills (rocks to row 9), crabs |
| 6 | The Lighthouse in the Storm | A tall lighthouse on the Pointe du Raz, huge waves, wind | lighthouse keeper's notes 📜 | light 3 lamps 🏮 | arrows | `wind` (the storm), ladders up the lighthouse (`ladders`), spray |
| 7 | Saint-Malo, the Corsair City | The walled town in the sea: granite ramparts to walk on, the tidal sea pool on the beach, the island of the Grand Bé, the ferry from Dinard | tins of sardines 🐟 | bring a striped shirt 👕 (a *marinière*) | melody | high ramparts (hills to row 9), a ferry crossing, corsair jokes |
| 8 | Fest-Noz and Going Home | An apple orchard with the cider press, the village hall at night with lanterns and bagpipes | cider apples 🍎 | no gate | word **KENAVO** (goodbye in Breton) | the fest-noz with *biniou* and *bombarde* |

**The mix** (`tests/regio.spec.js`): 7 kinds of lock (symbols, clock, word ×2, count, colours, arrows, melody) and 5 kinds of gate (follow, timer, bring ×2, levers, none, lights). Nothing is used more than twice, and there are two "bring something" gates.

**Clues** (worked out when building):
- Day 1, symbols, with learning questions.
- Day 2, clock: "The tide comes back at a quarter past four", 16:15, adding minutes.
- Day 4, count:
  - It counts only kinds that **every version can draw** (the Saturnia lesson): sheep, benches and old ones like that, never the new menhirs, unless an older `world.js` can draw them.
  - The menhirs stay scenery, in rows "too many to count" (that is the joke: there are about 3,000).
- Day 5, colours: the colours along the coast (pink rock, blue sea, green grass, white lighthouse).
- Day 6, arrows: the wind directions on the signposts.
- Day 7, melody: a sea shanty on the bells of the ramparts.

## New things to build

- **The tide** (day 2, a level option `tide`), the big new idea:
  - The bay between the shore and Mont-Saint-Michel is wide, flat sand, crossed on foot.
  - Ringing the bell (the timer gate) starts the tide: the water rises slowly over the low parts of the sand. You must reach the high ground of the island before it is deep.
  - Water above your knees slows you down; over your head, it's "Splash!", a heart less and back to the flag.
  - It goes out again after a while, so you can always try again.
  - Drawn as a rising sheet of water (`drawWater()` at a height that changes), with a line of foam where it meets the sand.
  - **Safe with older files:** an older `game.js` knows no `tide`, so the level must still be playable without it (the sand is just sand). A test in `tests/pwa.spec.js` plays the day with the files of v106.
- **Decorations**, each with a branch in `drawDeco()` and an entry in `DECO_FOOT`:
  - `menhir` (a standing stone with lichen)
  - `dolmen` (two stones with a flat one on top)
  - `lighthouse` (exists for the Netherlands: check whether it fits, or a new `phare` in white and red)
  - `breizhhouse` (a granite house with blue shutters and hydrangeas)
  - `creperie` (a stall with a hot plate)
  - `ciderpress`
  - `lobsterpots`
  - `appletree`
  - Reuse: `boatdeco`, `bench`, `sheep`, `stall`.
- **Scenes** (8, each in `SCENES` with a seed, layers that never float, a sky and the autumn list):
  - `plouminou`: a granite village, a lighthouse, boats on the mud
  - `montstmichel`: the abbey on its rock, the wide bay
  - `locronan`: granite houses and a church tower
  - `carnac`: rows of menhirs in the heath
  - `granit`: pink rocks
  - `pointeduraz`: cliffs, a lighthouse at sea, big waves
  - `saintmalo`: the walled town with its tall granite houses and the cathedral spire, rising out of the sea
  - `festnoz`: an orchard by day, the village at night
  
  As agreed: one of each landmark per layer, nothing as pale as the sun at the sun's height (`tests/beeld.spec.js`), and the new scenes as `backdrop` on top of a scene older versions know (`scene: "duinen"` or `"highlands"`).
- **An autumn sky:** a lower, softer sun, more clouds, and now and then a shower.
- **Sounds:**
  - ambience: waves, gulls, wind on the storm day, rain with the showers, bagpipes in the distance at the fest-noz;
  - a sound for the lost seal pup 🦭 (`ANIMAL_SFX`).
- **Enemies:** `meeuw` on the coast, `krab` on the rocks, `duif` in the towns, `geit` on the heath near Carnac.

## The map: compact on small screens (first)

Brittany sits between Scotland, the Ardennes, the Ardèche and the Netherlands. On a phone there is no room for its label (measured before; see `docs/ideas.md`). So, before Brittany goes on the map:
- **On small screens** (phone, upright and sideways, and 960×540 where needed) the map shows only the round pins with their icons, no names.
- **The name and the blurb** of the pin with focus (or under the finger) appear in the text panel beside the map, as they already do now.
- **On large screens** nothing changes.

This also fixes the overlaps that were already there (Ardennes/Netherlands, Tirol/Veneto, Norway/Scotland/Iceland, Tuscany/Catalonia). `tests/regio.spec.js` gets a test that no two pins overlap at 412×839, 740×360 and 960×540. Because `SOON` is now empty, the line "Coming later: …" disappears.

## Jokes (a first collection)

- "In Brittany it only rains on the bad guys. And on tourists. And on everyone else."
- "There are more than 3,000 standing stones in Carnac. Nobody knows why. Max thinks it was a very slow game of dominoes."
- "A crêpe is sweet, a galette is savoury. A crêpe with a galette inside is a mistake. Tom made one."
- "The tide here goes out so far you can't see the sea. Then it comes back faster than a horse. Don't race it."
- "The lighthouse keeper climbed 300 steps every evening. Rob takes the lift at home for one floor."
- In Saint-Malo: "The corsairs of Saint-Malo were pirates with a permission slip from the king. Sophie wants one for staying up late."
- "Paul and Laura drink tea. In Brittany they offer cider. And then more cider. Tea, please."
- At the fest-noz: "Everyone holds hands in a long chain and dances. Nobody knows where the chain ends. Probably at the crêpes."

## Everything that changes (checklist)

- **Region files:** `js/region-brittany.js` (new), `REGIONS` (and out of `SOON`, which becomes empty), `index.html` (after `region-tuscany`), and `CORE` in `sw.js`.
- **`world.js`:** `FLAGS`, `SCENES`, the season lists, `getSceneLayers()`, `drawSceneSky()`, `drawDeco()` and the falling leaves.
- **Other code:** `DECO_FOOT` (`levelgen.js`), the tide (`game.js`, `levelgen.js`, `world.js`), `ambKind()`, `ANIMAL_SFX`, and the compact map (`screens.js`, `css/game.css`).
- **Tests:**
  - `dagen.spec.js`: `'brittany'`;
  - `regio.spec.js`: 15 pins, no grey dots, 120 unique codes, a Brittany test (autumn, every decoration drawn, the exact count, the tide rises and falls), and no overlapping pins on small screens;
  - `beeld.spec.js`: the sun;
  - `pwa.spec.js`: older files;
  - `titel.spec.js` and `voortgang.spec.js`: "fifteen".
- **"Fourteen trips" becomes "fifteen trips"** everywhere players and stores see it. The store images are made again.
- **Docs:** `AGENTS.md` (the solutions table, `autumn`, the tide, the compact map), the README, `docs/ideas.md` and the issue form.
- **Version:** `CACHE` and `GAME_VERSION` to **v107**.
- **PR:** screenshots on `claude/pr-screenshots` (folder `brittany/`) and release notes in en-GB and nl-NL.
