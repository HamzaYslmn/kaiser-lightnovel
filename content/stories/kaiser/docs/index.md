# Kaiser — Story Wiki

Author-facing source of truth for **Kaiser**. Working docs in English; published
chapters in Turkish. The logline is in [Premise](story/premise.md#logline).

**Each fact lives on one page; the others link to it.** When a page and a chapter disagree, the chapter
wins.

| Page | Owns |
|---|---|
| **story/** [Premise & Themes](story/premise.md) | the inversion of worth, the central question, tone |
| [Characters](story/characters.md) | Kaiser (method, flaw, hidden canon) and the cast |
| [Arc Map](story/arc-map.md) | what each chapter did, exit state, open threads |
| [Legends](story/legends.md) | what the peoples tell about their past: Pob Pren (outline), the fallen star (full tale) |
| **craft/** [Narrative Rules](craft/narrative-rules.md) | POV, reveals, tone, engineering scenes |
| [Voice Study](craft/voice-study.md) | craft techniques: perspective, dread, escalation |
| **magic/** [Overview](magic/index.md) | contents of §1–23 |
| [Fundamentals](magic/fundamentals.md) §1–6 | what mana is, reservoir, refill, the three laws |
| [Casting](magic/casting.md) §7–11 | methods, circuits, devices, combining mana |
| [Disciplines](magic/disciplines.md) §12–15 | what each kind of magic can do, and at what cost |
| [Storage crystals](magic/crystals.md) §18 | cells, axis, vessels, resin |
| [The world](magic/world.md) §16–20.5 | limits, daily life, creatures, Wells and domes, Ocak Kanlı, cursed techniques |
| [Reference](magic/reference.md) §21–23 | cheat sheet, formulas, open threads |
| [Machines](magic/machines.md) | devices and their spell files in `magics/` |
| **map/** [Map](map/index.html) | every place, drawn; its words come from the pages in places/ |
| **places/** [Settlements](places/settlements.md) | towns, villages and forts, and what each lives on |
| [Domes](places/domes.md) | what sets each dome apart |
| [Goods](places/goods.md) | what people take from the ground and the sea, and where |
| [Creatures and sights](places/sights.md) | where beasts keep to, sights, ruins, camps, caves |
| [Ways](places/ways.md) | roads, sea lanes, footpaths and who is on them |
| [Lands](places/lands.md) | realms, continents, seas, rivers, lakes |
| **world/** [World Map](world/world-map.md) | the rules behind the map: climate, domes, realms, where people live, travel |
| [Grounds](world/grounds.md) | every kind of ground: look, life, going |
| [Peoples](world/peoples.md) | elves, dwarves, humans, beastmen, Synthora; what each needs |
| [Crops](world/crops.md) | why a crop grows where it does, and the plants that refill mana |
| [Glossary](world/glossary.md) | fixed Turkish/English terms, and the words the map explains |
| **economy/** [Rules](economy/rules.md) | how to price anything, wages, taxes, the Valt, land |
| [Hunting](economy/hunting.md) | what a kill is worth, stone grades, hunting law |
| **bestiary/** [Index](bestiary/index.md) | creatures, filed by body |

## Adding something

Every word is in a `.md` page. `map/data/*.js` holds only what the map draws with: the name, the spot, the symbol,
the colours. Write it in one place, then run `node build.mjs` here: it makes the map's texts, and it stops with the
reason if something is there twice, points at nothing, or has words but no spot.

| New | Goes in |
|---|---|
| creature | its page in [bestiary/](bestiary/index.md#fields), with a `> **Name:**` line if the map names it; the build adds it to the roster |
| mana plant | [Crops](world/crops.md#mana-plants), with a `> **Name:**` line |
| word the map should explain | [Glossary](world/glossary.md#words-the-map-explains) |
| kind of ground | [Grounds](world/grounds.md); its colours are in `map/render/regions.js`, what stands on it in `render/biomes.js` |
| city, port, market, mine, oasis, enclave, village, fort | [Settlements](places/settlements.md); spot in `towns.js`, `villages.js` or `forts.js` |
| dome | [Domes](places/domes.md); spot, ground and colours in `domes.js` |
| road, sea lane, path, traveller | [Ways](places/ways.md); stops in `roads.js` |
| goods where they are taken: ore, quarry, crop, herb, crystal, pasture, fur, fishing ground, spring | [Goods](places/goods.md); spot in `resources.js` |
| where a creature or a sight is found; ruin, camp, cave, sky island, violet mire | [Creatures and sights](places/sights.md); spot in `nature.js`, `wild.js` or `lands.js` |
| realm, continent, sea, river, lake | [Lands](places/lands.md); spot in `realms.js`, `lands.js` or `waters.js`; a banner in `map/app/icons.js` |
| volcano | `lands.js` alone: volcanoes have no names |
| where Kaiser is | the `location` line at the head of the chapter: a place on the map, or `x, y \| what it is`, as the chapter ends |
| patch of ground inside a dome | `ZONES_B` in `map/render/regions.js` |
| coast, island, mountain range | `map/render/spec.js` |

`map/made.js` is written by the build, never by hand. `map/render/` works out the land and `map/app/` draws it.

## Chapters

[Ch1 — Anakara](../chapters/chapter1.mdx) ·
[Ch2 — Sis Diyarı](../chapters/chapter2.mdx) ·
[Ch3 — Uyanış](../chapters/chapter3.mdx) ·
[Ch4 — Kıvılcım](../chapters/chapter4.mdx) ·
[Ch5 — Mavi Fener](../chapters/chapter5.mdx) ·
[Ch6 — Sığınak](../chapters/chapter6.mdx) ·
[Ch7 — Av](../chapters/chapter7.mdx) ·
[Ch8 — Duman](../chapters/chapter8.mdx)
