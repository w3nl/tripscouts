# Ideas for future regions

The grey dots on the map ("coming later"). When a region gets built, move its ideas into the code and AGENTS.md, and remove it from `SOON` in `js/regions.js`.

Every region follows the same recipe as the others (see AGENTS.md, "Regions" and "Region gameplay"):
- **eight days**, one level a day, with its own progress;
- a **fictional village or camping** where the families stay, at real places they visit;
- **its own gameplay**, not just another background: scenery (`scene`), ground (`theme`), creatures, decorations, and at least one thing that plays differently;
- every text in **English and Dutch**.

Småland (Sweden) is built now: see `js/region-smaland.js` and AGENTS.md.
Scotland is built now: see `js/region-scotland.js` and AGENTS.md.
The Ardèche is built now: see `js/region-ardeche.js` and AGENTS.md.
The Veneto is built now: see `js/region-veneto.js` and AGENTS.md.
Catalonia is built now: see `js/region-catalonia.js` and AGENTS.md.
Iceland is built now (a summer cruise via the Faroe Islands): see `js/region-iceland.js` and AGENTS.md.
Greece is built now (Melitaki, Athens, Olympia, Delphi, Meteora, Santorini, the Ionian islands and Crete): see `js/region-greece.js` and AGENTS.md.
Tuscany is built now (Le Lucciole, Pisa, Florence, Lucca, Siena, the Val d'Orcia, Saturnia and the Maremma coast): see `js/region-tuscany.js` and AGENTS.md.

## Transport for each trip

Some already exist; the others are ideas rather than plans or promises.

- **Ardennes:** a rail bike on the old railway: the bike stays on the rails while you jump over low ribbons and duck under branches. Built on day 2.
- **Lapland:** a reindeer sledge through the snow, jumping over ice blocks.
- **Tirol:** skiing and a toboggan run. Built on days 2 and 5.
- **Norway:** a kicksled on the way to the shop. Built on day 2.
- **Netherlands:** skating in Giethoorn and a white bike on the Hoge Veluwe. Built on days 5 and 6.
- **Dalmatia:** a sea kayak along the coast, with waves and rocks.
- **Småland:** a log raft on the lake, pushed with a pole, with floating logs to avoid.
- **Scotland:** a sailing boat on a loch, with gusts that change its speed.
- **Ardèche:** a canoe on the river, with rocks, waterfalls and rapids. Built on day 2.
- **Veneto:** a gondola through the canals, past mooring poles and low bridges.
- **Iceland:** the cruise ship (day 2 is on its deck) and ice floes to jump across in the glacier lagoon. Built on days 2 and 7. Still an idea: a ride on an Icelandic horse that tölts, or a super jeep through a glacier river.
- **Greece:** the monks' basket up the rocks of Meteora. Built on day 5. Still an idea: a donkey ride up the steps of Santorini, or a little boat into the blue caves.
- **Tuscany:** a hired bike on the walls of Lucca and a Vespa through the Val d'Orcia. Built on days 4 and 6. Still an idea: a Fiat 500 up the hairpins to a hill town, or a hot-air balloon over the hills.

## The other dots

Short notes to start from; add ideas here when they come up.

- **Iceland in winter** (a second trip, maybe): the northern lights, ice caves and hot springs to swim in while it snows.
- **Brittany:** lighthouses on rocks, the tide (a path across the mudflats that floods when the tide comes in: a timer, but with water), Mont-Saint-Michel, crêpes and galettes, the standing stones of Carnac, the pink granite coast, a fishing harbour with boats, Breton stripes. Summer. On a phone the map is already full around northern France: the label would cover the Ardennes and the Ardèche (measured at 412×839, 740×360 and 960×540; only 1280×800 has room). So before building it, make the map compact on small screens: only the round pins with their icons, and the name in the text panel beside the map when a pin has focus (as it already is). Since Tuscany (left of its pin, `labelDy: .9`), its label also touches Catalonia's at 412×839, 740×360 and 960×540; there is no spot without overlap there (measured; only 1280×800 is clear).
