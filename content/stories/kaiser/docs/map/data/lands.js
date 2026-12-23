part(function(){
// ---------- data lands ----------
// The big names on land, and the two kinds of ground that have a place of their own: volcanoes and violet mires.
// The words are in places/lands.md and sights.md; only the nameless volcanoes have theirs here.
const CONTINENTS=[
  {name:'Severa', x:91, y:31.5},
  {name:'Meridia', x:98, y:89.5},
  {name:'Tuvakka', x:176, y:42},
];
// names without a note, in italics: [name, x, y]
const REGIONS=[
  ['Kara Kotlina',72,24],['Gorlo',114,39],['Primora',64,56],['Velika Step',82,37.5],['Snezna Gora',40,23],        // the North Continent
  ['Kamena Suma',86,54],['Campo Vetro',109,61.5],['Trava',75,40.5],['Haddu lands',139,46],
  ['Jarnveg',70,95],['Ramla',104,83.5],['Varrun lands',126,78.5],['Fossa Ignis',135,104.5],                       // the South Continent
  ['Stenskog',104,100],['Hamad',103,80],['Fungetum',122,80],
  ['Tuvak isles',168,27],['Nebulosa',182,100],['Insula Mortua',30,98],                                           // islands
  ['Mare Algosum',128,20],['Mare Vortica',156,110],                                                              // living sea
];
// shape: ring, caldera or shield, where it is no cone
const VOLCANOES=[
  {x:153, y:15.5, state:'dormant', size:2.4, note:'Ice-capped peak at the head of the Eastern Arc.'},
  {x:167.5, y:36.5, state:'active', size:1.6, note:"Trailing-islet cone; its ash feeds the islet's volcanic garden."},
  {x:172.5, y:52, state:'dormant', size:1.1, note:'Far islet cone of the Eastern Arc.'},
  {x:175.5, y:59, state:'extinct', size:.7, note:'Last rock of the arc, in Dead Land.'},
  {x:157, y:72.7, state:'dormant', size:1.2, note:'Cone of the tropical islets; the arc turns south here.'},
  {x:181, y:92.5, state:'active', size:2.6, shape:'ring', note:'Ring-shaped caldera of the fog islands; the dark mist is its plume.'},
  {x:186.3, y:91.3, state:'extinct', size:.8, note:'Outlier of the fog islands.'},
  {x:116.5, y:67.5, state:'dormant', size:1, note:'Cone islet in the central sea; its smoke is seen from the Bridge Road.'},
  {x:76.5, y:96, state:'dormant', size:2.2, note:'Ice-capped cone, the highest point of the west wall.'},
  {x:77.5, y:85.5, state:'extinct', size:1.4, note:"Old cone on the west wall's north end."},
  {x:129, y:106, state:'active', size:2, note:'Fissure volcano of the south-east rift, in Dead Land; its lava runs east to the sea.'},
  {x:125, y:101.5, state:'dormant', size:1.5, note:'Cone inside the range dome; its ash soil makes the volcanic garden.'},
  {x:69, y:27, state:'extinct', size:3, shape:'caldera', note:"Taken for a burnt-out volcano. The dead basin's black glass ran out from here."},
  {x:33, y:102, state:'extinct', size:2.6, shape:'shield', note:'Shield volcano of the Dead Island.'},
];
// violet mires: rx, ry the half axes of the pool
const MIRES=[
  {name:'Tidal mire', x:97, y:76, rx:3, ry:3},
  {name:'Delta mire', x:139, y:76, rx:2.4, ry:1.8},
  {name:'Buffer fen', x:30.5, y:44.5, rx:1.8, ry:1.8},
  {name:'Frost bog', x:93, y:19, rx:2.4, ry:2.4},
];
});
