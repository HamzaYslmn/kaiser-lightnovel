part(function(){
// ---------- data nature ----------
// Where a creature or a sight is found; the words are in places/sights.md. The marks crowd where the ground suits them and leave the
// rest of the world empty. A creature's ground shows its picture (app/creatures.js), found
// by what places/sights.md says lives there; kind: the symbol of any other place (GLYPH in app/icons.js), or hoof and antler for a herd that is drawn.
const NATURE=[
  // ---- the cold north
  {name:'Griffin crags', x:65.5, y:13, zoom:1.8},
  {name:'Frost-talon ledges', x:60.5, y:17.2, zoom:4},
  {name:'Ledena glacier', x:68.2, y:11, kind:'ice', zoom:4},
  {name:'Ledena falls', x:74.52, y:12.69, kind:'fall', zoom:4},
  {name:'Hamfell', x:47.3, y:22.9, kind:'husk', zoom:3},
  {name:'Old skin, Sneznik', x:49.4, y:20.9, kind:'husk', zoom:5},
  {name:'Goat slopes, Sneznik', x:49.5, y:21.8, kind:'antler', zoom:5},
  {name:'Wolf valley', x:37.4, y:21.6, zoom:4},
  {name:'Studena ice cave', x:40.6, y:28.4, kind:'ice', zoom:5},
  {name:'Studena falls', x:42.79, y:29.76, kind:'fall', zoom:4},
  {name:'Frog pools', x:59, y:25.4, zoom:4},
  {name:'Krivoles', x:57.1, y:47.55, kind:'thorn', zoom:3},
  {name:'White starlings', x:81.6, y:29.2, zoom:5},
  {name:'Wolf ground, Silva Frigida', x:96, y:27, zoom:4},
  {name:'Bear dens, Silva Frigida', x:90.4, y:29.2, zoom:4},
  {name:'Stag ground', x:97.5, y:21.5, kind:'antler', zoom:4},
  {name:'Furyhorn snow', x:94.6, y:16.3, zoom:5},

  // ---- the lake country and the elven west
  {name:'Wolf ground, Zaozera', x:36, y:40.5, zoom:1.8},
  {name:'Bear dens, Zaozera', x:35.8, y:36, zoom:4},
  {name:'Mist cats', x:42.6, y:36.7, zoom:5},
  {name:'Branchhorn runs', x:32.8, y:46.4, kind:'antler', zoom:5},
  {name:'Twin lump fen', x:29, y:42.9, zoom:5},
  {name:'Silver Wing crags', x:29.3, y:31.4, zoom:4},
  {name:'Pob Pren', x:15.4, y:39.6, kind:'tree', zoom:1.4, size:.5},
  {name:'Brinkragen', x:19.9, y:36, zoom:4},
  {name:'Rhaeadr', x:23.65, y:32.35, kind:'fall', zoom:5},
  {name:'Seabird cliffs', x:17.6, y:19.5, kind:'wing', zoom:5},

  // ---- the south plain, the south coast and the ranges
  {name:'Goblin caves', x:44.4, y:47.4, zoom:4},
  {name:'Rime hollow', x:45.7, y:44.3, kind:'ice', zoom:4},
  {name:'Hyena ground', x:48.4, y:50.6, zoom:5},
  {name:'Honey flat', x:45.75, y:53.3, kind:'honey', zoom:4},
  {name:'Honey steps', x:46.5, y:53.5, kind:'steps', zoom:4},
  {name:'Lime wood', x:46.5, y:56.1, kind:'lime', zoom:4},
  {name:'Flower plain', x:49.35, y:53.5, kind:'meadow', zoom:4},
  {name:'Wax bar', x:44.46, y:52.1, kind:'spire', zoom:4},
  {name:'Sweet water', x:45.62, y:52.52, kind:'kelp', zoom:4},
  {name:'Troll gorges', x:72.8, y:54.2, zoom:1.8},
  {name:'Blood vine', x:76, y:61.5, zoom:5},
  {name:'Bat caves', x:86.6, y:53.8, zoom:4},

  // ---- the steppe and the Neck
  {name:'Wolf ground, Velika Step', x:73.5, y:41.5, zoom:1.8},
  {name:'Ant nests, Velika Step', x:80, y:35.5, zoom:4},
  {name:'Spark meadow', x:76, y:45.5, zoom:5},
  {name:'The host of Volna', x:79.9, y:41, zoom:3},
  {name:'Mushrama rings', x:76.9, y:40.6, zoom:4},
  {name:'Stoneback range', x:86.5, y:46.5, kind:'hoof', zoom:1.8},
  {name:'Redmane ground', x:84.2, y:49.6, zoom:4},
  {name:'Saiga grass', x:91.2, y:38.8, kind:'antler', zoom:5},
  {name:'Wild horses', x:100.6, y:44, kind:'hoof', zoom:5},
  {name:'Duga falls', x:108.18, y:48.19, kind:'fall', zoom:1.8},

  // ---- the beast highlands
  {name:'Areaclow crags', x:127.6, y:50.2, zoom:4},
  {name:'Buzz tree stand', x:121.2, y:43.1, zoom:4},
  {name:'Thirst apple flats', x:123.7, y:40.7, zoom:5},
  {name:'Wild cattle', x:136.4, y:56, kind:'hoof', zoom:5},
  {name:'Wyvern roosts', x:144.4, y:57.1, zoom:4},
  {name:'Red arch', x:147.8, y:60.6, kind:'spire', zoom:4},

  // ---- the land bridge and the desert
  {name:'Wyvern crags, Porta Secca', x:109, y:54.5, zoom:1.8},
  {name:'The glass', x:108, y:59.2, kind:'glass', zoom:4},
  {name:'Drakehounds', x:92.7, y:64.1, zoom:4},
  {name:'Crab flats', x:98.3, y:68.5, zoom:5},
  {name:'Starfish shallows', x:115.4, y:66.5, zoom:5},
  {name:'Jackal hollows', x:91.4, y:80.6, zoom:5},
  {name:'Finback shore', x:103.3, y:74.85, zoom:5},
  {name:'Desert whale dunes', x:99.8, y:84.2, zoom:4},
  {name:'Spark scrub', x:113.6, y:75.6, zoom:4},
  {name:'Cactus stand', x:109.3, y:80.2, zoom:5},
  {name:'Worm furrows', x:110.5, y:82.1, zoom:1.8},

  // ---- the south: ranges, rivers, rift
  {name:'Goat crags, Jarnhall', x:80.2, y:87, kind:'antler', zoom:4},
  {name:'Glowworm gallery', x:89.3, y:103.3, zoom:5},
  {name:'Basilisk tombs', x:100.6, y:97.2, zoom:4},
  {name:'Gazelle grass', x:96.6, y:95.4, kind:'antler', zoom:5},
  {name:'Areaclow cliffs', x:104.8, y:99.6, zoom:4},
  {name:'Grouse moor', x:113.2, y:103.6, kind:'wing', zoom:5},
  {name:'Basilisk caves, Pinna', x:126.3, y:71.9, zoom:5},
  {name:'Coral nest', x:130.9, y:70.1, kind:'kelp', zoom:4},
  {name:'Blood vine thicket', x:136.6, y:74.4, zoom:4},
  {name:'Fungetum falls', x:122.3, y:77.2, kind:'fall', zoom:4},
  {name:'Walking caps', x:123.2, y:82.6, zoom:1.8},
  {name:'Ant farms', x:127, y:80.4, zoom:4},
  {name:'River hounds', x:126.4, y:86.3, zoom:5},
  {name:'Crocodile water', x:133.8, y:87.6, kind:'lizard', zoom:5},
  {name:'Phoenix heights', x:128.6, y:101.4, zoom:1.8},
  {name:'Hearth lizards', x:126.4, y:101.8, zoom:5},
  {name:'Cauda steam', x:128.4, y:110.1, kind:'steam', zoom:4},
  {name:'Seal beach', x:126.5, y:113.2, kind:'fluke', zoom:5},

  // ---- the Eastern Arc
  {name:'Walrus beach', x:155, y:10.5, kind:'fluke', zoom:4},
  {name:'Cloud-eaters', x:153.4, y:17.2, zoom:1.8},
  {name:'Tuvak steam ground', x:155.2, y:20, kind:'steam', zoom:5},
  {name:'Sarrok geysers', x:166.7, y:38.2, kind:'steam', zoom:1.8},
  {name:'Zuvvu fog trees', x:170.4, y:49.6, kind:'tree', zoom:4},
  {name:'Crystal crabs', x:155.7, y:73.4, zoom:5},

  // ---- the seas and the dead islands
  {name:'North whales', x:94, y:12.4, kind:'fluke', zoom:1.8},
  {name:'Great kelp', x:124.6, y:28.4, kind:'kelp', zoom:1.8},
  {name:'Octopus rocks', x:129.6, y:36.9, zoom:5},
  {name:'Turtle water', x:63.4, y:72.4, kind:'shell', zoom:5},
  {name:'The gyre', x:150.8, y:100.3, kind:'whirl', zoom:1.8},
  {name:'Fog wall', x:176, y:94, kind:'fog', zoom:1.8},
  {name:'Black arch', x:26.2, y:96.6, kind:'spire', zoom:1.8},
];
});
