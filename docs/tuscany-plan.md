# Plan: Tuscany (trip 14)

**Status: built** (PR #73). What turned out differently while building:
- **The Vespa** is not a new ride kind but `ride: { kind: "bike", look: "vespa" }`, so an older cached `game.js` or `world.js` sees a bike instead of stopping. The level generator gives it hay bales and rocks, no branches.
- **No engine sound** for the Vespa. The cicadas and the other ambience are there.
- **Lucca's bike** gets its own sign (`ride.sign: "lucca"`: bikes for hire, instead of the white bike of the Hoge Veluwe).
- **On a phone,** the Tuscany label touches Catalonia's on the map. No spot is free; see the compact-map note in `docs/ideas.md`.
- **Saturnia's rubber ducks** are 🐤 (there is no rubber-duck emoji).
- **Spring, not summer** (the owner's idea after the first build): green wheat with poppies, blossom, wisteria, vines without grapes, jackets on, birds instead of cicadas, "spring days" on the title. Lucca's Luminara (September) became the spring flower fair Verde Mura, the Palio (July) a practice race, and the sea on day 8 is too cold to swim.
- **One leaning tower:** only in the level, never in the background, with the tourists right beside it. Other landmarks are drawn once per background layer.

This is a plan for the fourteenth trip. It follows the checklist "Een regio toevoegen" in [blueprint.md](blueprint.md) §16 and the notes in [AGENTS.md](../AGENTS.md). When the region is built, this file can go: the solutions then live in `AGENTS.md`.

## The story

The two families rent rooms at **Podere Le Lucciole** ("the fireflies"), a fictional agriturismo near the fictional village of **Collebello**, in the hills of the Chianti. It is summer: the cicadas are loud and the evenings are warm. Every day is a trip from the farm, with Fiat 500s, Vespas, cypress lanes, olive groves, gelato and pizza. Tuscany is a grey dot on the map now and becomes region 14.

- **Region:** id `tuscany`, name *Tuscany* / *Toscane*, icon 🍕, map pin at about lon 11.1, lat 43.4 (between Florence and Siena). It sits under the Veneto label, so the label needs a `labelDy` or `labelLeft`. Measure it at 412×839, 740×360, 960×540 and 1280×800, as for Greece.
- **Every level is `summer: true`**, with the Italian tricolour as the checkpoint flag (`FLAGS.tuscany`, the same as the Veneto).
- **Seeds:** 15101–15808 (14xxx is Greece).
- **Verdict:** ★★★★★ *"Ate pizza four times, gelato eleven times, and leaned like the tower in every photo. Ten out of ten."*
- **Finale:** a warm evening on the farm: fireflies, a long table under the pergola, and the last pizza from the wood oven.

## The eight days

| Day | Level | Where | 3 things | Gate | Lock | New or special |
|---|---|---|---|---|---|---|
| 1 | Arrival at Le Lucciole | Chianti: the farm, vineyards, olive groves, a cypress lane | farmhouse keys 🔑 | follow 🐕 a lost truffle dog | symbols | gentle hills, wild boar (`zwijn`, the cinghiale), a Fiat 500 by the farm |
| 2 | The Leaning Tower of Pisa | Piazza dei Miracoli: the white tower that leans, the Duomo, the round Baptistery, the green lawn | photos of people "holding up" the tower 📸 | no gate | melody | **the leaning tower** as a big decoration; tourists posing to hold it up; the tower's seven bells play the tune |
| 3 | Florence and the Duomo | The red dome of Brunelleschi, Giotto's bell tower, the Palazzo Vecchio, the Ponte Vecchio over the Arno | paintbrushes 🖌️ (the Renaissance) | bring a gelato 🍦 (Florence claims to have invented it) | word **DUOMO** | pigeons; steep streets |
| 4 | By Bike on the Walls of Lucca | The tree-lined city walls, the Guinigi tower with oak trees on top, the oval Piazza dell'Anfiteatro | rings of buccellato 🍩 (Lucca's sweet bread) | light 3 candles 🕯️ (the Luminara festival) | clock | **a bike ride on top of the walls** (`ride: { kind: "bike" }`, as on the Hoge Veluwe, with branches of the plane trees to duck under) |
| 5 | Siena and the Palio | The shell-shaped Piazza del Campo, the slim Torre del Mangia, the striped cathedral | contrada flags 🚩 | ring the bell 🔔 7 s: **the Palio** (the horse race lasts 90 seconds; the party lasts a week) | colours (the colours of the contrade) | high hills (Siena is on three hills), pigeons |
| 6 | Val d'Orcia by Vespa | Golden wheat hills, the famous cypress lane, a lonely farmhouse on a hill, Pienza far away, round hay bales | wheels of pecorino 🧀 (from Pienza) | 3 levers 🔧 (the farm gate) | arrows (signposts at the crossroads) | **new ride: the Vespa** on a white gravel road (*strada bianca*): hay bales stop you, rocks cost a heart; Fiat 500 club cars on the way |
| 7 | The Hot Springs of Saturnia | White terraces of travertine with warm blue pools, the old mill, steam | rubber ducks 🐤 | no gate | count | **warm pools on terraces** (`swim`, steps of travertine); count Fiat 500s, Vespas and deckchairs |
| 8 | The Coast and a Last Pizza | The Maremma coast: umbrella pines, rows of striped beach umbrellas, Elba on the horizon, a fortress on a hill | slices of pizza 🍕 ("Mamma mia! 🍕") | bring fresh basil 🌿 to the pizzaiolo | word **CIAO** | swimming, seagulls, a wood-fired pizza oven |

**The mix** (`tests/regio.spec.js`): 7 kinds of lock (symbols, melody, word ×2, clock, colours, arrows, count) and 5 kinds of gate (follow, none ×2, bring ×2, lights, timer, levers). Nothing is used more than twice, and there are two "bring something" gates.

**Clues** (to work out when building, checked by hand):
- Day 1, symbols, with learning questions (`code.questions`): for example the number of colours in the Italian flag (3), the legs of a wild boar (4), the days in a week (7), and one more.
- Day 2, melody: questions at the bells (the tower has seven bells; how many years it took to build; what makes it lean: soft ground).
- Day 4, clock: the tower clock (Torre delle Ore) and adding minutes.
- Day 5, colours: the contrade flags (for example the Wave is white and blue, the Forest green and orange). Keep it to the palette `RYGBWP` and simple questions.
- Day 6, arrows: the directions at a crossroads in the hills.
- Day 7, count: exactly that many Fiat 500s, Vespas and deckchairs (only as counted decorations, never as random ones; nothing in the `saturnia` background looks like them).

## New things to build

- **Ride `vespa`** (day 6): a `RIDE_FEEL` (quicker than the bike, a little slower to brake), a `RIDE_SIGNS` entry, a drawing (a cream or mint Vespa, the rider seated with a helmet, both hands on the handlebar; `rideSeat()` places and clips the rider), the crash picture (`P.rideCrash`: the Vespa on its side), and the jump. A test in `tests/besturing.spec.js` like the other rides.
- **Decorations**, each with a branch in `drawDeco()` and an entry in `DECO_FOOT`:
  - `fiat500` (an old Fiat 500 in pastel colours, with a roof rack now and then; **no number plates**)
  - `pisatower` (the leaning tower, about 5 tiles high, leaning to the right)
  - `pisapose` (a tourist with both hands up, holding up the tower)
  - `pizzaoven` (a wood-fired dome oven with fire)
  - `haybale` (a round bale of straw)
  - `contradaflag` (a flag on a pole in contrada colours)
  - `farmhouse` (a stone casale with a little tower and a pergola)
  - `well` (a stone well)
  - `umbrellas` (a row of striped beach umbrellas)
  - Reuse: `vespa`, `cypress`, `olive`, `vines`, `sunflowers`, `gelatocart`, `deckchair`, `stall`.
- **Scenes** (8, each in `SCENES`, with a seed in `getSceneLayers()`, layers that never float, a sky, and the summer list):
  - `chianti`: rolling hills, vineyards in rows, cypresses, stone farms, San Gimignano's towers far away
  - `pisa`: the leaning tower, the Duomo and the Baptistery on a green lawn
  - `firenze`: the dome, the bell tower and the Palazzo Vecchio, the Ponte Vecchio, the hills of Fiesole
  - `lucca`: the walls with trees, the Guinigi tower with its oaks, red roofs
  - `siena`: the Torre del Mangia, the striped Duomo, brick houses on hills
  - `orcia`: golden waves of wheat, a cypress lane up a hill, Pienza on a hill
  - `saturnia`: the white terraces with blue pools, steam, the mill
  - `maremma`: the sea, Elba, umbrella pines, a fortress
- **The safe pattern for older cached files** (see "New looks on top of old ones" in `AGENTS.md`): every level keeps a theme and a scene that v105 knows, with the new look beside them.
  - `scene: "verona"` (cypress hills and terracotta) for the inland days, and `scene: "costa"` for the coast, with the real scene as `backdrop`.
  - Saturnia gets `theme: "kust"` with `tiles: "travertino"` (new: cream travertine with warm water).
  - The cities use `theme: "straat"`, the countryside `bos`.
  - A test in `tests/pwa.spec.js` plays a Tuscan day with the `world.js` of v105.
- **Sounds:** ambience (cicadas in the countryside, bells in the cities, waves on the coast, flowing warm water at Saturnia), and a sound for the Vespa. The truffle dog 🐕 already has its own yap.
- **Enemies:** `zwijn` (wild boar) in the countryside, `duif` in the cities, `wesp` at the gelato, `meeuw` on the coast.

## Jokes (a first collection)

- "The wifi password is on the bottle of olive oil. So is the price of the olive oil."
- At Pisa: "Please don't push the tower. It took 200 years to build and 800 years to lean."
- "The tower leans four degrees. Laura leans five, after the pizza."
- At the Duomo: "Brunelleschi built the dome without scaffolding from the ground. Rob can't even build a flat-pack wardrobe without three helpers."
- "In Italy, a cappuccino after eleven in the morning is a crime. Paul and Laura order tea. That's a bigger crime." (They drink tea, never coffee.)
- At the Palio: "The horse can win without its rider. Tom thinks that's the best rule ever."
- At the Vespa: "Helmet on, sunglasses on, and say *ciao* to every cypress."
- At Saturnia: "The water is 37 degrees all year. The kids want to live here now."
- At the pizza oven: "Pineapple on pizza? The pizzaiolo has to sit down for a moment."
- The Fiat 500: "It fits four people. Or two people and one wheel of pecorino."

## Everything that changes (checklist)

- `js/region-tuscany.js` (new), `REGIONS` (removed from `SOON`; only Brittany stays grey), `index.html` (after `region-greece`), and `CORE` in `sw.js`.
- `FLAGS`, `SCENES`, the summer list, `getSceneLayers()`, `drawSceneSky()`, `drawDeco()`, `DECO_FOOT`, and `BG_KINDS` (if a scenery animal is added).
- `ambKind()`, `RIDE_FEEL`, `RIDE_SIGNS`, the Vespa drawing, and `seaRideKind()`/`rideOnSea()` (unchanged: the Vespa is not a sea ride).
- Tests:
  - `dagen.spec.js`: `'tuscany'` in the loop.
  - `regio.spec.js`: 14 pins, 1 grey dot, 112 unique codes, and a Tuscany test (summer, all decorations drawn, the exact count on day 7, the Vespa ride).
  - `besturing.spec.js`: the Vespa.
  - `pwa.spec.js`: the older `world.js`.
  - `titel.spec.js` and `voortgang.spec.js`: "fourteen".
- **"Thirteen trips" becomes "fourteen trips"** everywhere players and stores see it: `index.html`, `privacy.html`, the manifest, `package.json`, `linux/package.json`, `snapcraft.yaml`, `linux/tripscouts.desktop`, `tools/build-chrome.js`, `tools/store.js`, the store texts, `docs/linux.md`, the README and the agent workflow.
- `AGENTS.md` (the solutions table, the Vespa, the new decorations and scenes, the travertine tiles), `docs/ideas.md` and the issue form.
- `CACHE` and `GAME_VERSION` to **v106**.
- PR screenshots on `claude/pr-screenshots` (folder `tuscany/`) and release notes in en-GB and nl-NL.
