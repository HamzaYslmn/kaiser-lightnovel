# Grounds

Every kind of ground on [the map](../map/index.html): what it is like, what lives there and what it takes to
cross it. The cards on the map are made from this page by [build.mjs](../build.mjs).

- **Heading:** the name, then the key the map's code knows it by. A new key also needs its colours in
  `map/render/regions.js`.
- **Way:** its kind of going, one of the eight below. **Going:** what is underfoot, and what a traveller does
  about it. **Look:** for the writer only; the map paints it.
- What sets one dome apart from another on the same ground is in [Domes](../places/domes.md); where each ground
  lies is in `map/data/domes.js`.

## Kinds of going

What the ground lets through away from the roads. The Going layer (key G) tints the map by kind. A ground gets a
kind of its own only where a traveller would plan differently for it.

### Firm and open `open`

- Tint: 214 222 176
- Means: Mounts can trot, and a cart can leave the road.

### Rough `rough`

- Tint: 226 140 52
- Means: Slow on foot. Mounts are led, and carts need a road.

### Overgrown `close`

- Tint: 28 112 62
- Means: Single file on the trails of beasts. Nobody rides, no carts.

### Soft and wet `wet`

- Tint: 48 122 214
- Means: Every step is tested first. Mounts bog down and carts sink.

### Deep sand or ash `sand`

- Tint: 248 208 84
- Means: Half pace on foot. Camels cross it, wheels do not.

### Sharp `sharp`

- Tint: 208 70 150
- Means: It cuts boots through and lames anything on hooves.

### Snow and ice `snow`

- Tint: 226 242 252
- Means: Crossed at dawn, while the crust holds. No fodder, no carts.

### Impassable `high`

- Tint: 122 26 30
- Means: The passes are the only way over.

## Living ground

Hearts are darker and stranger than rims.

### Tundra `ice_tundra`

- Look: grey-green lichen, frost
- About: No trees, and few people but hunters.
- Way: wet
- Going: Moss and meltwater, thawed a hand deep over frozen ground. Boots fill, and a cart has to wait for the
  frost.
- Life: lichen, moss, dwarf willow; reindeer, white foxes, furyhorns, snowy owls, seals on the shore

### Alpine valleys `alpine`

- Look: green troughs, grey scree
- About: High valleys: pasture in the troughs, ore on the rim.
- Way: open
- Going: Short turf over stones, with loose scree under the walls. Mules keep to the turf.
- Life: short grass, gentian, dwarf pine; giant mountain goats, marmots, eagles; on the northern peaks griffins and
  frost-talons

### Boreal conifer forest `taiga`

- Look: dark conifer
- About: Timber, fur and long winters.
- Way: close
- Going: Needles and moss over roots, and a fallen trunk every few steps. A mule has to be led round each one.
- Life: spruce, pine, larch, birch, bilberries; martens, lynx, blood-wolves; in the north also snow stags, musk
  deer and cave bears

### Heath and moor `heath`

- Look: rust-brown and purple heather, black cuts in the peat
- About: Low heather and peat on poor, cold ground.
- Way: rough
- Going: Knee-deep heather over peat. Brown ground bears a man; bright green moss does not.
- Life: heather, bilberry, bog cotton; grouse, curlews, hares, foxes, peat adders

### Peat bog `peat_bog`

- Look: black mud and brown moss, pools as dark as ink
- About: Moss that has died and sunk for ages in wet ground. Cut and dried, it burns.
- Way: wet
- Going: It shakes underfoot. Walk where the cotton grass grows; under the bright moss there is no bottom.
- Life: mirror weed; bog moss, cotton grass, sundew, heather, bog oak in the mud; curlews, snipe, dragonflies, peat adders

### Deep temperate forest `temperate_forest`

- Look: closed deep green
- About: Old, wet and closed overhead.
- Way: close
- Going: Roots, wet leaves and fallen trunks. A led mule fits between the trees, a cart does not.
- Life: oak, beech, hazel, ferns; deer, boar, badgers, blood-wolves, small walking mushrooms; slimes in the dark
  hollows

### Old forest `old_forest`

- Look: near-black, packed crowns
- About: Closed canopy; the oldest trees on the map.
- Way: close
- Going: Undergrowth to the chest, with rotten trunks hidden in it. Only the game trails go through.
- Life: old oaks, chestnuts and yews, ivy, foxglove; deer, bears, lynx, blood-wolves, small walking mushrooms;
  slimes in the undergrowth; in the elven woods an ancient tortoise asleep under a mound

### Open woodland `woodland`

- Look: groves with grass between them
- About: Groves in the hollows and along the streams, grass between them.
- Way: open
- Going: Firm grass with room between the groves. A cart goes round them.
- Life: oak, ash, lime, wild apples; deer, boar, foxes, beavers, fofo birds, small walking mushrooms

### Fields `farmland`

- Look: green and straw strips in patches round human towns and villages
- About: Strip fields and meadows, no farther out than a cart goes in a day.
- Way: open
- Going: Ploughed strips with cart tracks between them. Keep to the tracks: every strip belongs to somebody.
- Life: hedges, poppies and nettles along the strips; hares, partridges, storks, field mice

### Dry grass steppe `steppe`

- Look: pale khaki grass
- About: Herds, riders, thin soil.
- Way: open
- Going: Dry, hard turf. Riders and carts go where they like, as far as their water lasts.
- Life: feather grass, wormwood, thistles; gazelles, foxes, bustards, small walking mushrooms after rain; in the
  north wild horses, saiga and branchhorns

### Dry upland `dry_steppe`

- Look: pale clay, grey wormwood, cracked flats
- About: Too little rain falls here for grass to close over the ground.
- Way: open
- Going: Hard clay, cut by dry ravines. The flats are smooth as a floor. Carry water for the whole way.
- Life: wormwood, feather grass in the hollows; saiga, foxes, ground squirrels, bustards, adders

### Marsh `marsh`

- Look: still blue water with a breath of green, reeds
- About: Reed beds and open pools of fresh water, not mana-tainted.
- Way: wet
- Going: Peat that gives way between the reeds, and channels deeper than they look. Go with a pole and leave the
  mule.
- Life: reeds, bulrush, willow; herons, cranes, angler ducks, eels, pike, frogs, clouds of midges

### Two-shift marsh `shift_marsh`

- Look: light green mat with pink flowers, dark channels, pale trails where leaves have shut. The map shows June and
  day: [Daudir](world-map.md#daudir-the-two-shifts)
- About: By day a flowering green meadow lies open on the water. At dusk it shuts into a field of sticks, and hollow black stems as
  high as a house come up out of the mud.
- Way: wet
- Going: The leaves bear a mouse, not a man. Go by the channels with a pole, and be on a dry ridge before the meadow
  starts to crackle.
- Life: by day sulkweed, bubbleweed, wedgeweed, sulkweed mice, curtain birds, bead fish; by night blackpipes, whistleweed, snakeweed,
  smoke thistles, sky persimmons, shoot rats, pipe spiders, pipe frogs, wedgebills, stick adders, eared otters, wind fish; at all
  hours watch owls; forget-me on the tussocks, dam weed in the brooks; common reed, bulrush, yellow flag, sedge, water lilies, ducks,
  frogs, pike

### Dry ridge `dry_ridge`

- Look: pale gravel and thin grass in long, low bands
- About: Old gravel above the water. Nothing can lie buried in it, so the night leaves it alone, and everything that walks
  in the marsh sleeps here.
- Way: open
- Going: Firm gravel, trodden bare by deer. Camp on the crest and keep well away from the edge until sunrise.
- Life: alder, birch, white willow, bog myrtle; deer and ducks after dusk

### Wet-dry savanna `savanna`

- Look: gold grass, dark trees
- About: Green for half the year, straw for the other half.
- Way: open
- Going: Hard earth under waist-high grass. Carts pass until the rains turn it to mud.
- Life: tall grass, flat-topped thorn trees; antelope herds, ostriches, redmanes, weeping hyenas

### Monsoon forest `monsoon_forest`

- Look: deep green, ochre clearings
- About: Rain comes in one season and does not stop.
- Way: close
- Going: Bamboo and climbing cane on slick clay. Without a blade, the only ways are the ones buffalo have trodden.
- Life: teak, bamboo, climbing cane, wild pepper; monkeys, wild buffalo, hornbills, river crocodiles

### Rainforest `jungle`

- Look: near-black green
- About: The wettest hearts; nobody has mapped the middle.
- Way: close
- Going: Mud, roots and creepers. An hour of cutting makes a few hundred steps, and no mount works here.
- Life: figs, palms, ebony, creepers; snakes, parrots, fruit bats, walking mushrooms

### Cloud forest `cloud_forest`

- Look: moss green under fog bands
- About: Moss on every branch; the fog stands in it all year.
- Way: close
- Going: Wet moss over roots and loose rock, and nothing to be seen past twenty steps. Hooves slip on it.
- Life: moss, tree ferns, orchids, bitter-barked trees; monkeys, hummingbirds, tree frogs, slimes on the wet trunks

### Cloud highland `cloud_highland`

- Look: montane grass in haze
- About: Beastmen terraces, herds above the cloud line.
- Way: rough
- Going: Wet turf in steps, one above another. Donkeys climb them, carts do not.
- Life: mountain grass, tree heather; wild cattle, vicunas, giant mountain goats; areaclows on the crags

### Mangrove and tidal forest `mangrove`

- Look: dark teal tidal forest
- About: Tidal forest that lives without rain.
- Way: wet
- Going: Knee-deep mud between stilt roots, and the tide covers it twice a day. A canoe gets farther than a man.
- Life: stilt-rooted trees; mud crabs, giant shore crabs, finback mice, crocodiles, herons, drakehounds; blood vine on the mud

### Living desert `hot_desert`

- Look: red ochre, cactus, an oasis ring round the well
- About: Rainless under a clear sky; water only where the well pushes it up.
- Way: open
- Going: Hard ground under a thin skin of sand and gravel. It bears a cart; the distance to water sets the pace.
- Life: cactus, thorn trees, date palms by the water; gazelles, sand foxes, lizards, sand vipers, jackal folk;
  drakehounds near the water

### Thorn coast `thorn_scrub`

- Look: dusty olive scrub
- About: Dry coast that drinks fog; goats, salt, fishing towns.
- Way: open
- Going: Dry, stony ground with room for a cart between the bushes. The thorns go through a thin sole.
- Life: thorn bushes, thyme, prickly pear; wild goats, tortoises, vultures, scorpions

### Badlands `badlands`

- Look: red clay in pale and dark beds
- About: Red clay cut into gullies and crags.
- Way: rough
- Going: Gullies deeper than a man, with edges that crumble. There is no straight way across: follow the crests.
- Life: saltbush, tufts of wiry grass; lizards, vultures, wild goats; wyverns on the crags

### Stone forest `karst_spires`

- Look: grey blades, green slots
- About: Grey limestone blades as tall as towers; green only in the slots, caves under all of it.
- Way: sharp
- Going: Edges that cut hands and boots, and slots that end in a wall or a cave. No animal can be brought in.
- Life: ferns, figs and vines in the slots; giant spiders, basilisks and echo bats in the caves; swifts, falcons

### Stony desert `reg`

- Look: brown stone pavement
- About: Wind took the sand and left the stones; no water.
- Way: open
- Going: Flat stones packed tight. Carts roll on it, but it wears bare hooves down.
- Life: incense trees and thorn in the dry gullies; gazelles, lizards, sand vipers, jackals

### Salt pan `salt_pan`

- Look: white plates with raised rims
- About: White crust in six-sided plates, pink brine between them.
- Way: wet
- Going: Plates of salt that bear a man and break under a cart. There is brine and grey mud below.
- Life: red saltwort on the edge; flamingos, avocets, brine flies

### Volcanic garden `ash_garden`

- Look: groves and drifts of flowers on black soil
- About: Black soil that grows anything, under a mountain that may take it back.
- Way: open
- Going: Loose black soil between the fig trees, easy to walk. After rain it clogs wheels.
- Life: ferns, wild figs, vines, flowers all year; songbirds, butterflies, beetles

### Hot springs `geyser_field`

- Look: pale terraces, teal pools
- About: Steam, pale sinter terraces and pools hot enough to cook in.
- Way: rough
- Going: A thin crust over scalding mud. Test it with a pole before each step, and leave the animals outside.
- Life: moss and orange crust round the pools; giant frogs in the warm water, wading birds, hearth lizards on the
  vents

### Fire ground `lava_field`

- Look: black crust, glowing cracks
- About: The crust is thin and the rock under it still runs.
- Way: sharp
- Going: Black crust with edges like broken pots, hot enough to scorch a sole. In places it breaks through.
- Life: grey lichen on the oldest crust; nothing nests here; rarely a phoenix

### Violet mire (mana-tainted marsh) `violet_mire`

- Look: dark muted violet, black-teal pools
- About: Marsh where mana-heavy water gathers. What grows in it is poisonous, and what hunts in it is worse.
- Way: wet
- Going: Black pools and mud without a bottom. Every scratch from the reeds is poisoned. Go round.
- Life: violet reeds and creepers, every one of them poisonous; nobody has counted the beasts and come back

### Giant grass `tall_steppe`

- Look: yellow-green whorls of tall stems
- About: Mana-bent steppe, with ant mounds the size of barns.
- Way: close
- Going: Stems as thick as a wrist, higher than a rider's head. You see two steps ahead; the only paths are the
  ones herds have trodden.
- Life: giant grass, vetch climbing its stems; giant ants, blood-wolves and spark beetles, small walking mushrooms
  in the damp under the stems; wild horses and stonebacks on the rim

### Blight ground `blight_barrens`

- Look: grey-violet, fungus rings
- About: Mana-bent: nothing grows where the dead have dripped; fungus stands in rings.
- Way: open
- Going: Bare, firm ground, easy underfoot. Horses and mules will not set foot on it.
- Life: revenants, biting flies, mushrama and hortlak fungus, crows

### Mushroom forest `fungal_forest`

- Look: wine-red caps
- About: Mana-bent jungle: caps wide as roofs instead of crowns, and the air is spore.
- Way: close
- Going: Ankle-deep rot between the stems, and spore that chokes. Go in single file with wet cloth over the mouth.
- Life: giant caps, shelf fungus, pale moss; walking mushrooms in swarms, slimes, giant ants

### Rime hollow `rime_hollow`

- Look: blue-white frost
- About: Mana-bent: a pocket that froze in one night and never thawed.
- Way: snow
- Going: Bare ice with frozen ridges across it. Without iron on the soles a man crawls.
- Life: nothing winters here; frozen carcasses draw crows

### Hive wood `hive_wood`

- Look: dark woods on brown soil with specks of comb. Honey is bright only on the two grounds of honey:
  [Meliket](world-map.md#meliket-the-honey-wood)
- About: Mana-bent woodland on plain soil. The limes are as high as towers, and comb as big as a house hangs from
  their branches. Wingless bees as big as dogs build it, thin ones fan the honey dry, and bees swollen with honey hang
  from its roof.
- Way: open
- Going: Firm ground between the trees, with puddles of honey under the comb. Go wide round any tree that hums, and
  never bring an axe.
- Life: great limes, jug trees, comb vine, wild cherry, bramble, fern, bride flowers; giant bees; combbreakers, longtongues,
  false hives, springleg cats, barkstrippers, lasso-tailed lizards, hive-thief lynxes, wax-quilt squirrels, waxbreaker owls,
  axewings; false flowers, bee executioners, toll lice, steersman grubs, sugar mosquitoes; hive sweepers and wax mould on the ground

### Lime wood `lime_wood`

- Look: dry pale turf, chalk showing through, single limes, red clover
- About: Dry hills of limestone with a lime tree here and there. Rain sinks straight into the rock, and no honey lies
  this high.
- Way: open
- Going: Short turf over rock, good for a cart. Carry water, for there is not one stream.
- Life: lime trees, hawthorn, red clover, thyme, wild rose; lime-antlered deer, pollen mice, larder birds, amber-furred bears;
  giant bees when the limes flower

### Flower plain `flower_plain`

- Look: light green meadow with drifts of pink and yellow
- About: Open meadow where the bees of the hive wood gather nectar. It is in flower from one end to the other.
- Way: open
- Going: Hard earth and flowers to the knee. Easy to cross, and there is nothing to hide behind.
- Life: white clover, daisies, cornflowers, sage, daze flowers, and upside-down flowers in the rains; giant bees all day long,
  and in the dry months swarms of insects from other domes

### Honey flat `honey_flat`

- Look: amber, paler where it has set, with trees on dark islands of soil
- About: A plain of honey. The top has crystallised and what lies under it still flows; it is knee-deep in most places.
  Whatever sticks in it is covered by new honey and never rots. In a very dry year the old dead show through, clear as in amber.
- Way: wet
- Going: It bears a man in the cool of the morning and lets him through in the afternoon. The hollows are deeper than a
  man is tall. Cross at dawn, from one island of trees to the next.
- Life: honeydrawers, gum cherries, sieveroots and sugar thorns on the islands, raft leaves and waiting poppies on the honey;
  greenwings, trunked honey sheep, bead ticks, thunder hounds, honey snakes, honey otters, honey-ploughs, rock-candy beetles,
  must lice, honey-melting flies; skinbacks, stingbreakers, honey-dam beavers and honey-shelled turtles round the islands;
  small insects stuck fast wherever the honey has come through

### Honey steps `honey_terraces`

- Look: dark amber pools behind pale rims, one below another
- About: Pools of deep, runny honey that step down a long slope. What spills over a rim sets hard and makes it higher.
- Way: wet
- Going: Rims a foot wide between pools that a man would drown in. Walk on a rope, and only while the morning is cool.
- Life: the Hive Mother in the pit of the Sugar hill, and mother fleas on her skin; giant bees; in the dry months clouds of hoverflies, beetles and butterflies, come from other domes to mate

### Syrup shore `syrup_shore`

- Look: brown mud with amber puddles, a thin line along the water
- About: Sour-smelling mud between the honey flat and the sea, with thin honey standing in the holes.
- Way: wet
- Going: Mud to the shin and rotting trunks. On nights without wind a gas that smells of rotten eggs settles in the
  hollows and kills within a few breaths, so sleep high or not at all.
- Life: brazier flowers, salt flowers, honey cane, glasswort, reed; lampthroats, vinegar gulls, scoopbills, tray lice,
  chimney-noses; clouds of flies

### Glass desert `glass_desert`

- Look: yellow-green fused sand
- About: Mana-bent: a surge fused the sand to yellow-green glass.
- Way: sharp
- Going: Sheets of glass that crack and slide underfoot. They cut through a sole in a day, and no animal crosses.
- Life: lizards on the rim; nothing inside

### Crystal barrens `crystal_barrens`

- Look: slate with blue crystal
- About: Mana-bent: blue crystal breaks through bare slate, and plants thin out round it.
- Way: sharp
- Going: Slate standing on edge, with splinters of crystal in the cracks. Prospectors wrap their boots in hide.
- Life: thin grass and lichen; giant mountain goats, lizards; prospectors

### Crooked forest `crooked_forest`

- Look: swollen, fused crowns in sick green, yellow and raw brown. The cause is radiation, not mana, as in the
  two grounds after it: [Ambar](world-map.md#ambar-the-cursed-heart)
- About: Drowned, tangled wood round the heart of Ambar. No trunk grows straight; many bend to the ground and up
  again. The trees swell and run into each other in lumps the size of a hill, dead in the middle. People say the
  curse cannot get out through it.
- Way: close
- Going: Black water to the knee between trunks that have grown together. There is no path, and whoever climbs over
  one trunk stands before the next.
- Life: bent pines and willows, reeds in the black water, berries twice the size they should be; two-headed frogs,
  blind deer. Whoever eats the fruit dies of it

### Dead red forest `red_forest`

- Look: rust-red dead trees, still standing
- About: The trees died standing. Their needles went the colour of rust, and nothing makes them rot.
- Way: rough
- Going: Dry, brittle wood lies between the standing trees and snaps underfoot. Mules refuse to go in.
- Life: no birds and no flies; black fungus on the shaded side, black beetles, hairless wolves

### Cursed ground `glow_barrens`

- Look: black rock, pale crust
- About: Black rock under a pale crust. The skin burns here, and there is no fire.
- Way: open
- Going: Bare, cracked rock, flat and easy to walk. Whoever stays an hour is sick by nightfall.
- Life: black crust that grows towards the light; nothing else stays

### Reef sea `reef_sea`

- Look: turquoise
- About: Warm living water; fishing on the rim, nothing sails over the centre.
- Life: sea grass; reef fish, sardines, octopus, turtles, rays, sponges, pearl oysters

### Kelp sea `kelp_sea`

- Look: dark teal weed
- About: Cold, rich, and full of things that pull nets down.
- Life: giant kelp, red weed; herring, cod, kelp fish, crabs, seals, whales

### Inner gulf `honey_sea`

- Look: cloudy jade water, tea brown along the south and east shore
- About: The head of Meliket's gulf, shut off from the sea by the Wax bar. Honey runs into it, and along the
  south and east shore the water is sweet, under a skin as tough as leather.
- Life: vinegar worms in the sour skin; ceiling fish, drunken carp and hole wardens under the skin; umbrella crabs on the
  sunken logs; hookarm crabs and red-fringe worms round the honey pools; log-borers in the trunks of the Wax bar; a
  logmouth in the passage of the Wax bar; in the dry months shoals of fish from the open sea

## Dead Land

Grey to black everywhere, which tells it from the living desert.

### Scorch dust `scorch`

- Look: the default; grey dust, black stretches, cracks
- Way: open
- Going: Grey dust over firm ground, with razor gravel in it. It bears a cart; look at soles and hooves every
  evening.

### Cracked clay `clay`

- Look: pale silt dried into plates in the hollows, where rivers ran once
- Way: open
- Going: Old silt dried into plates, flat and hard. The easiest ground in Dead Land, so tracks bend toward it.

### Bone desert `bone`

- Look: the equatorial band; the palest, ash-grey ground under the worst sun
- Way: open
- Going: Pale, hard and flat, without shade from sunrise to sunset. Caravans cross it at night.

### Dead salt pan `salt`

- Look: one white, cracked flat inside the sand sea
- Way: open
- Going: Dry white plates that bear a loaded camel. The glare blinds; tie cloth over the eyes.

### Frost waste `frost`

- Look: the far north and south; grey shattered gravel, old snow
- Way: rough
- Going: Shattered gravel frozen hard, with old snow in the hollows. It breaks wheels.

### Black glass `glass`

- Look: basalt and obsidian in plates, a few of which catch the light; the North Continent's basin
- Way: sharp
- Going: Rock that once ran like water, smooth on top and broken into edges. It goes through a boot in a day and lames a mule sooner.

### Sand sea `sand`

- Look: long lines of black and grey dunes; the South Continent's interior
- Way: sand
- Going: Long black and grey dunes, loose to the shin. Only camels cross, and they carry all the water.

### Ash waste `ash`

- Look: drifts of grey ash over rifts, round active volcanoes
- Way: sand
- Going: Knee-deep ash over cracks that nobody can see. Go roped together, with a pole.

### Black cinder `cinder`

- Look: the Dead Island; the blackest land on the map
- Way: rough
- Going: Broken black rock and cinder that slides underfoot. There is no level place to stop.

## Relief

What height makes of any ground, and what is left where a wood opens or sand lies deep.

### High ranges `high`

- Way: high
- Going: Cliffs, ice and loose rock.

### Old snow `snow`

- Way: snow
- Going: Old snow, hard at dawn and rotten by noon. It hides the cracks.

### Bare rock `rock`

- Way: rough
- Going: Bare rock and scree. A mule can be led over it.

### Dunes `dunes`

- Way: sand
- Going: Loose dunes. Walk along the troughs; every crest costs an hour.

### Clearing `glade`

- Way: open
- Going: A clearing: grass and low bushes, firm enough to ride. The trees close again all round.

## Hearts

What the mana did to the ground at the well itself. Which dome has which is in `map/data/domes.js`.

### Held `held`

- Means: The Mana Well is held. The city stands on it.

### Drowned `drowned`

- Means: The Mana Well is under the water. The surface never lies still.

### Pit `pit`

- Means: The ground has fallen in over the Mana Well. Things climb out at night.

### Crown `crown`

- Means: Bare rock stands round the Mana Well like teeth. The air hums.

### Knot `knot`

- Means: The growth closes over the Mana Well. No path goes in.

### Eye `eye`

- Means: The sand is glass for a day's walk round the Mana Well.

### Cauldron `cauldron`

- Means: The Mana Well boils. The steam is seen from the rim.

### Frost `frost`

- Means: The air freezes over the Mana Well on a clear day.

### Sugar `sugar`

- Means: A hill of sugar has grown over the Mana Well, waxed all over, so that no rain melts it.
