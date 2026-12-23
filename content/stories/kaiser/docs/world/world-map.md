# World Map

The rules behind [the map](../map/index.html): why the land, the people and the roads are where they are.

**Each place has one home.** What it is like, what it lives on and what it trades stand in [places/](../places/settlements.md)
and nowhere else; where it lies and how big it is stand in `map/data/*.js`. The map shows both. This page names places
but gives no coordinate, count or list of them. The kinds of ground are in [Grounds](grounds.md), the words in
the [Glossary](glossary.md#words-the-map-explains).

## Overview

- **Ocean world:** open sea runs off every edge, so uncharted land can lie beyond the map.
- **Landmasses:** larger **North Continent** (Severa) and **South Continent** (Meridia) joined by a narrow
  land bridge; **Eastern Arc** (Tuvakka) of volcanic islands curving north-east to the south-east fog
  islands; a large black **Dead Island** alone in the south-west.
- **Every harbour can fish,** because the oceans live. They are richest in the sea domes and their currents,
  thin far from them.
- **Domes and Dead Land:** on land, green life keeps to the domes and a thin fringe outside them
  ([§19](../magic/world.md#19-creatures)).
- **Settlements:** danger rises toward a well and with dome size, so cities sit on rims or in dome-overlap
  lenses. Only three capitals sit at a heart, on [held Wells](../magic/world.md#19-creatures).
- **Mostly wild:** most domes belong to no one; realms are pockets of order linked by a few roads.

## Climate

Dead Land is windless, so **each dome makes its own weather; latitude only sets the temperature.** The
equator runs just south of the land bridge, through Ain Jisir. Map season is **June**. Snow still lies on the
north coast then, but not in Northungard's valley, which it covers only in winter and spring.

From the equator outward, north and south alike: equatorial, monsoon, temperate, boreal, and tundra in the far
north (`latBiome` in `map/render/regions.js`).

- **Normal dome:** well is warmer than surroundings, so air rises and rains over the heart (wettest and
  densest there, driest at the rim).
- **Equatorial dome:** surrounding Dead Land is hotter than the well, so air sinks and it almost never rains.
  Land domes are **living deserts** with an oasis ring near the heart; coasts still hold mangrove and reef
  (tidal life needs no rain), and sea-ringed islets without hot Dead Land stay rainforest. The land bridge is
  the wet exception: mist off two seas every night, and springs all year ([Pontemar](crops.md#pontemar)).
- **Monsoon belts:** the cell flips seasonally, dry in high-sun months and wet in low-sun ones (monsoon forest,
  jungle, savanna).
- **Mountains:** a range inside a dome leaves its far side dry.
- **Northungard's valley:** the one warm ground in the far north; its held well heats a patch to woods and
  fields amid tundra and conifers, feeding only part of the city.
- **Mixed ground:** relief, coast and regional zones split a dome (alpine or taiga on ranges, mangrove on
  coasts; regional zones can span several domes).
- **Mana-bent ground:** near a heart mana alters land abruptly (small mana-born patches cut in with no fade).
  In some domes the mana-bent form holds the whole interior and the latitude's own ground survives only on the
  rim (`inward` in `map/data/domes.js`).

## Living land

**No two domes look alike.** Domes on the same ground differ by its colour, how wooded they are and the shape of
the land. The forms are drawn larger than life and change no height, river or road.

**Microclimates**, where a well's magic overrules the latitude:

- **Ain Tamra:** it rains only where the well's damp meets the range.
- **Lucus Maris:** the mist is the well's warm breath in cold gulf air.
- **Uvala:** the sea comes in through the limestone and moves the pools.
- **Northungard's** warm valley floor and **Polya's** rime hollow.

Cauda's snow is not one of them: June is winter in the far south.

**Hearts** are drawn one by one, at true size, and show the trace, never what is below.

### Ambar, the cursed heart

The ring is ordinary farmland; inward everything goes wrong. People call it a curse. It is radiation: the rock at
the well is radioactive, and nobody in this world knows the word.

- **From the ring inward:** wheat and grass; the [crooked forest](grounds.md#crooked-forest-crooked_forest),
  *Krivoles*; the [dead red forest](grounds.md#dead-red-forest-red_forest); the
  [cursed ground](grounds.md#cursed-ground-glow_barrens); the well, a torn black pit under steam, with a cold
  light below one edge.
- **From above** it is a stain, not a set of rings: the hot air over the well lifts the dust, and the hills in the
  north turn it southwest, away from Zitovo. The wood grows as a tumour does, and small ones have jumped into the
  sound grass.
- **Why people can live on the ring:** the wet, packed forest stops the rays and holds back the dust. If it
  burned or dried out, Zitovo would sicken.
- **Water:** Zitno Ozero lies upstream of it all, and the *Zla Voda* runs from there to the well, so nothing
  comes back up it. Inside the forest the stream takes up poison from the ground and the dust.
- **What it does:** burned skin, vomiting, lost hair, death in days or weeks. Beasts and plants that survive it are
  born twisted. Nobody goes in, and most people will not go near.

### Volna, the fallen kingdom

The violet ground in Velika Step, from the well north up the river Volna.

- **Outline:** a human kingdom stood here. A curse came over it, its people became
  [revenants](../bestiary/undead.md#revenant-hortlak) and mushrooms took the land.
- **What it is:** not a curse: [two fungi](../bestiary/undead.md#revenant-hortlak) raise the dead here, and
  nowhere else. Whoever dies here gets up too.
- **What was tried:** people brought [spark beetles](../bestiary/crawlers.md#spark-beetle-kıvılcım-böceği) from Bir Jisir
  to burn the dead. It did not work, and the beetles stayed on the steppe.
- **What is left:** the ruins Izvor, Stari Most, the Field and Humke inside the blight, the seat Volnava south of it, and
  the [Volnani](peoples.md#humans), who descend from the kingdom's people.

### Daudir, the two shifts

A great [marsh](grounds.md#two-shift-marsh-shift_marsh) under the elven hills where two living worlds share one ground, one
by day and one by night.

- **What turns it:** there is mana at every hour, but the well gives little by day and much by night.
- **What came of it:** the night has the stronger life. At dusk herds of [shoot rats](../bestiary/beasts.md#shoot-rat-filiz-faresi)
  come down from the tussocks and gnaw every tender leaf that is out. So the day meadow is all
  [sulkweed](../bestiary/growths.md#sulkweed-küstüm-otu), which can shut itself in a hard husk. The night plants rise out of the mud
  between the sticks, white or black, and go back at dawn.
- **Dusk:** the shadow of the western hills crosses the bowl faster than a horse runs. The meadow shuts along its edge, and the
  crackle travels with it. Whoever hears it should already be on a ridge.
- **Dawn:** the [blackpipes](../bestiary/growths.md#blackpipe-karaboru-ağacı) sink and sound, the sulkweed falls open on the water, and
  the brooks come down in a flood where [dam weed](../bestiary/growths.md#dam-weed-bent-otu) held them.
- **Water:** hills shut the bowl on the north, west and east. Snow brooks run into it from all three and gather in *Llyn Hir*, a
  long, shallow lake. It empties slowly south through the meadow.
- **Where it stops:** nothing can lie buried in gravel or rock, so the [dry ridges](grounds.md#dry-ridge-dry_ridge)
  and the hills are safe at night.
- **Winter:** the dry husks stay standing. The water in blackpipe and snakeweed freezes and keeps them down, and the marsh is crossed on
  the ice. After some mild days a rising pipe breaks it from below.
- **Mawnog**, its oldest end, is a [peat bog](../places/goods.md#timber-tar-charcoal).
- **What outsiders know:** little. Whoever slept beside a [forget-me](../bestiary/growths.md#forget-me-unutbeni) comes back
  and says the night was quiet.

**Ordinary plants and animals** live here as in any marsh: ducks, frogs, pike, and deer that come down from the hills in the morning and
leave at dusk. The rats find reed too tough, and do not swim out to the water lilies.

- **Channel banks:** common reed, bulrush, yellow flag.
- **Still pools:** white water lily.
- **Shallow edges:** sedge, rush, marsh marigold, water mint, watercress.
- **Ridges:** alder, birch, white willow, bog myrtle.
- **Toward Mawnog:** bog moss, cotton grass, cranberry, sundew, heather.

### Meliket, the honey wood

The dome of the Southwest Coast. The honey country that names it is its south side and the head of its gulf. Most of
that is soil; honey covers about seven parts in a hundred of the land. An old people, here before the
elves, named it, and the name has stayed.

**Honey runs downhill.** The ground south of the gulf falls north to the sea, so honey does not stay on the slopes. It
gathers on the flat at the head of the gulf, and what is too much runs into the sea. That is why it has not drowned the wood.

| Ground | Turkish | Share | Where |
|---|---|---|---|
| [Lime wood](grounds.md#lime-wood-lime_wood) | *Ihlamurluk* | a third | the hills in the south and south-west |
| [Hive wood](grounds.md#hive-wood-hive_wood) | *Kovan ormanı* | a quarter | round the well, and west of it |
| [Flower plain](grounds.md#flower-plain-flower_plain) | *Çiçek düzü* | a fifth | the east |
| [Pasture](grounds.md#wet-dry-savanna-savanna) and marsh | *Kuzey otlağı* | a tenth | north of the river |
| [Honey flat](grounds.md#honey-flat-honey_flat) | *Bal düzü* | 6% | the head of the gulf, narrowing to the west |
| [Syrup shore](grounds.md#syrup-shore-syrup_shore) | *Şerbet kıyısı* | 2% | a few km between the honey flat and the sea |
| [Honey steps](grounds.md#honey-steps-honey_terraces) | *Bal basamakları* | 1% | the slope from the well down to the honey flat |

- **Sugar hill** (*Şeker dağı*): about 100 m of sugar over the well, waxed all over, so rain does not melt it.
  The [Hive Mother](../bestiary/crawlers.md#hive-mother-ana) lies in the pit inside it, and the hill is the honey it left.
- **Where the honey comes from:** [giant bees](../bestiary/crawlers.md#giant-bee-dev-arı) bring it in as nectar. The flowers do
  not give enough; [greenwings](../bestiary/crawlers.md#greenwing-yeşilkanat) make the rest from sunlight.
- **Wax over honey:** builder bees wax the honey over, so rain runs off it. At noon in the dry months the wax opens here and there and
  honey comes through; small insects stick in it.
- **Water:** the rock under the wood is limestone. Rain sinks into it and comes out as springs in the sea bed near the Wax
  bar, so no stream washes the honey flat. The river from the east melts honey away, so none crosses to the north bank.
- **Hot, dry months:** nectar flows. The set honey is hard in the morning and soft after noon.
- **Cool, rainy months:** little nectar. The set honey is thick and stays hard all day.

**The gulf** comes in from the west and ends blind. Its last 50 km are the [inner gulf](grounds.md#inner-gulf-honey_sea) (*İç körfez*).

- **Sweet water** (*Şerbet kuşağı*): a belt a mile or two wide along the south and east shore, sweet and brown on top. Microbes weave a
  leathery skin on it, the **sour skin** (*sirke zarı*).
- **Honey pools:** thick honey is heavier than the sea and sinks. It lies in the hollows of the bed. A carcass would float on it, but one
  wedged under a sunken log is covered, and keeps.
- **Middle of the inner gulf:** cloudy salt water without sugar.
- **Wax bar** (*Mum seti*): a rock shoal where the gulf narrows to 20 km, piled with sunken trunks and wax. The one passage is
  under the north shore.
- **Outer gulf:** fed by river mud and by what rots farther in, so it has more fish than the sea round it.
- **Dry months:** soft honey creeps over the edge and sinks. The skin breaks up and fish come in.
- **Rainy months:** rain washes sugar out over the sea. The skin closes over the coves, the air in the water runs out, and
  drowned fish wash ashore.
- **No harbour:** a ship has to find the passage, then the skin. Gas lies in the hollows of the shore on windless nights.

**What lives on honey.** Set honey cannot be drunk, honey has no nitrogen and makes thirsty, and it kills the roots it reaches. Every
creature and plant here is an answer to one of these. All of them are in the [Bestiary](../bestiary/index.md#roster), under Meliket.

- **Three diets:** eaters of honey, of plants and of flesh. Honey has no protein, so its eaters find that elsewhere: insects
  stuck in the honey, grubs in the comb, pollen, mould.
- **The great swarm.** When the flowers open, insects of every kind fly in to mate. They come from Polya, whose ring crosses
  Meliket's, and from Ribno, 75 km to the east, over the patches of green that reach out from both rings. Flies that bred on the
  beach, in the torn sour skin, join them. They gather on the honey steps and the flower plain, and at noon, when the wax opens, the
  honey flat is black with those that stuck. The sheep bring their lambs there.
- **Dead bees feed the wood.** [Hive sweepers](../bestiary/crawlers.md#hive-sweeper-kovan-çöpçüsü) eat them,
  [wax mould](../bestiary/growths.md#wax-mould-mum-küfü) grows on the droppings, and the honey-eaters eat the mould. Birds
  that feed in the gulf bring its fish inland as droppings, and seeds with them.
- **The amber graveyard** (*Kehribar mezarlık*). A big animal that sticks in the soft honey dies there, and new honey runs over it
  and sets, layer on layer. In a very dry year the honey sinks in the hollows, and the walls it leaves dry as clear and hard as amber,
  with the dead standing in them unrotted. The [stingbreaker](../bestiary/beasts.md#stingbreaker-i̇ğnekıran) breaks the walls with
  its forehead. The [amber-furred bear](../bestiary/beasts.md#amber-furred-bear-kehribar-tüylü-ayı), the
  [rock-candy beetles](../bestiary/crawlers.md#rock-candy-beetle-akide-böceği) and the
  [honey-melting flies](../bestiary/crawlers.md#honey-melting-fly-balçözen-sinek) come to eat after it. The first rain covers it
  again.
- **Flowers pay in something else.** Where honey lies on the ground, nectar draws no bee. So the flowers give what is scarce: water
  ([jug tree](../bestiary/growths.md#jug-tree-testi-ağacı)), salt ([salt flower](../bestiary/growths.md#salt-flower-tuz-çiçeği)), warmth
  ([brazier flower](../bestiary/growths.md#brazier-flower-mangal-çiçeği)), or pollen in the rains
  ([upside-down flower](../bestiary/growths.md#upside-down-flower-başaşağı-çiçek)).
- **Plants that eat honey:** [bride flower](../bestiary/growths.md#bride-flower-gelin-çiçeği),
  [comb vine](../bestiary/growths.md#comb-vine-petek-sarmaşığı), [honey cane](../bestiary/growths.md#honey-cane-bal-kamışı) and
  [sugar thorn](../bestiary/growths.md#sugar-thorn-şekerdikeni). The last two build their bodies from its glucose.
- **The islands** stand where a [honeydrawer](../bestiary/growths.md#honeydrawer-balçeken) keeps the soil clean, or a
  [beaver](../bestiary/beasts.md#honey-dam-beaver-bal-bendi-kunduzu) its dam.
- **In the rains** food is short: the honey-eaters live on what they have stored, sleep, or gather where a brazier flower keeps
  the honey soft. The hives throw out the drones, and the hunters grow fat on them.
- **In the gulf** everything hangs on the sour skin. Worms, [ceiling fish](../bestiary/swimmers.md#ceiling-fish-tavan-balığı) and
  [carp](../bestiary/swimmers.md#drunken-carp-sarhoş-sazan) live on it, and the
  [hole warden](../bestiary/swimmers.md#hole-warden-delik-bekçisi) on them. What dies goes to the
  [tray lice](../bestiary/swimmers.md#tray-louse-tepsi-biti) on the beach and the
  [hookarm crab](../bestiary/swimmers.md#hookarm-crab-kancakol-yengeç) on the bed.
- **Ordinary plants** grow among them; each [ground](grounds.md#hive-wood-hive_wood) names its own.

## Dead Land

Its sand and gravel come from the [sand worms](../bestiary/crawlers.md#sand-worm-kum-solucanı). Latitude and rock
make its [kinds](grounds.md#dead-land).

## Realms

Elves, dwarves and humans have states; beastmen live in village-level clans ([Peoples](peoples.md)). Realms
hold only domes near their seat. Dwarves and elves keep a continent between them. The [Volnani](peoples.md#humans)
hold no dome. The map's legend shows the banners; the clans, the islanders and the Synthora fly none.

### Who named what

Humans, elves and dwarves drew the map, naming ground they live on or beside by what it is (meanings on
hover). Names are **short, simple and easy to read** in any language, in plain Latin letters.

| Ground | Tongue | For example |
|---|---|---|
| human north, the lands of old Volna | Slavic | Kamen Brod "stone ford", Ledena Gora "ice mountain" |
| the land bridge | Italian | Pontemar "bridge by the sea", Torre Alta "high tower", Porta Secca "dry gate" |
| Dahran's desert and the sea beside it | Arabic | Nahla "date palm", Bahr Sabah "morning sea" |
| elven | Welsh | Argoed "by the wood", Brinhir "long hill", Mor Maklud "sunset sea" |
| dwarven | Norse | Jarnberg "iron mountain", Geitdal "goat valley" |
| everything else: wild domes, clan ground, far seas | the **old tongue**, a dead language kept on maps, written in Latin | Silva Frigida "cold forest", Interamnia "between the rivers" |
| the north-east islands, Tuvakka | the beastmen's own | Tuvak, Juvvar |

Beastmen draw no maps, so outside their islands only settlements use trader-heard words: *ru* stream, *la*
grassland, *du* hill, *ok* beach, *ombu* forest, *mek* market.

### Where people live

- **Outer edge or outside:** fields and villages keep to a dome's last seventh or the green fringe outside.
  Walls let a town or fort stand slightly deeper; only a held Mana Well is safe at its heart.
- **Forts** stand only on ground that can be held: a pass, a spur, a toll tower. Dahran and the clans build none.
- **Small fields:** with [so few people](peoples.md#demographic-rules), nobody ploughs a whole dome; fields
  lie about 25 km round a city at most, about 15 round a village.
- **Near a wall:** unnamed hamlets are few, a handful of houses each, within about 30 km of a city, port or
  fort. The page sets them by these rules; villages are placed by hand.
- **Sustenance:** a town needs water, food land and fuel within a day, plus mana income (mine, hunting
  ground or trade). Prevoy (on Dead Land) eats what Ostragrad's carts bring up.
- **The wild:** nobody holds most land domes; dwarves claim the southern range and steppe rims without settling
  either. Hunters, salt cutters, prospectors and the Volnani keep seasonal camps there.

## Seas and volcanoes

- **Seas:** floes drift on the north sea even in June. Currents drag a sea dome's life into long downstream
  tongues; nothing sails over a heart.
- **Volcanoes** follow three structures: the Eastern Arc, the west wall of the South Continent and the south-east
  rift. A few stand alone, such as the shield of the Dead Island. The crater of the dead basin is only
  [taken for one](../story/legends.md#the-fallen-star).

## Trade roads

Roads take the easiest ground between stops.

- **Ring rule:** beasts thicken toward a well, so a way keeps to a dome's outer ring (0.8 of the radius or
  farther out) or goes round it, even when that is longer; only the domes under a city are exempt. A few
  forts and camps lie deeper because of what they watch or hunt, and so do their paths.
- **River width:** it goes by the rain a river's valley gathers, not by its length. A hill stream is some 20 m wide, a
  small river 60, the river of Meliket 180, and the great ones 400-500: the Volna, Duga Reka and the Ozerka, which carries the
  great lake's water. A river that crosses the desert has little left. The map draws a river at its true width, but
  never thinner than a line of one to three pixels.
- **Rivers:** a way goes round a river where it can, fords a brook or a wadi, and takes a small wooden
  bridge only where the way round is far longer or breaks the ring rule (`CROSSINGS` in
  `map/render/roads.js`). Beasts wreck anything bigger.
- **Tiers:** **trade roads** carry carts and caravans; **mule tracks** carry pack trains; **footpaths** carry a
  person or one mule and link a village to a market, port or road.
- **Why grain goes by river:** a convoy on the Glass Road would eat the grain's price. The river is open only
  while the ice is off, so Northungard stockpiles for winter.
- **Why timber goes by sea:** it cannot cross the pass.
- **No waystations:** a road crosses Dead Land in one go.
- **Resources** lie dense where they are worked in settled country, sparse in the wild (known only); placed by
  terrain (ore in old rock, salt on dry pans or hot shores). Humans, elves and dwarves hold one **crystal
  cave** each; nobody holds the other blue seams. **Resin is unmarked:** it
  grows beside every Mana Well, but only the three held-well cities can tap it.
- **Worked land:** the map draws each settlement's fields, gardens, orchards and fishing boats from the `crops`
  and `fish` of its entry. To change what grows somewhere, change the entry.
- **Travel danger:** costly, not hopeless. Great roads take weeks with days between water, so nobody goes
  alone or unguarded; leaving the road, above all toward a well, is what kills.
- **Trade and shortages:** [What each people needs](peoples.md#what-each-people-needs).

## Open

- Where Kaiser is: the `location` line at the head of each chapter; the map shows it on a layer that is off at first (K).
- Local place names are working names until a chapter uses one.

## Aloft and below

### Sky Islands (Gökyüzü Adaları) — aloft

> **Sky island / sky fragment:** By legend, a piece of a mountain that turned to aerogen. It floats where the thin
> air matches its weight.

- **How:** the surge of the [fallen star](../story/legends.md#the-fallen-star) foamed the mountain. The isles drift on the wind, each in a ring of cloud.
- **Life:** **light** things only. A full-grown tree, pooled water or soil makes the rock heavy, so it **falls**.
  The smaller isles are kept bare by the
  [white starling](../bestiary/fliers.md#white-starling-beyaz-sığırcık).

### Underground World (Yeraltı Dünyası) — below
- **What:** caverns, shafts and lightless rivers running for leagues. Mana rises from the planet's core, so
  the deep is denser in mana than any surface Well and denser further down.
- **Where:** everywhere beneath, entered via cave-mouths, old mine bottoms and collapse pits; only shallow
  depths are mapped. The known ways in are on the map.
- **Life:** blind, pale things — cave hoppers, glowworms and glow-lichen at the shallow edge; larger and
  stranger deeper down, up to beasts no surface hunter has survived to name.
- **Why it matters:** yields crystal no surface claim controls, and its danger surfaces through any breach
  (over-dug mine, opened cave, sinkhole). Extraction, never settlement.
