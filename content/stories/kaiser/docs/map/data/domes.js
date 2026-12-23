part(function(){
// ---------- data domes ----------
// The Mana Wells, placed by hand: x, y, and r, the radius of the life each one feeds. Past the circle life spills out as thinning
// patches that end by 1.5 r. Danger grows toward the well and with the dome's size (DANGER in app/hover.js gives the bands).
// Most domes are medium (r 3-6.5) or large (r 6.5-12); small ones fill gaps. Overlap lenses, far from both hearts, are the best
// land and hold the cities. Two r=12 domes overlap over the land bridge; four domes sit at sea.
// Rule: no well lies inside another dome's circle; domes may only overlap.
// The basin between the snowy north range and the ridge south of it is left without wells: Dead Land the North Road and the Glass Road skirt.
//
// The words are in places/domes.md, under the same name.
// biome, second: the ground, and what it mixes with (keys of world/grounds.md)
// inward: mana bends the land toward the heart, so the first biome holds the inside and the second only the rim
// core: where the one gives way to the other, in radii from the well; [.5, .9] if it does not say
// oasis: a desert with a green ring round the well
// heart: what the mana did to the ground at the well (Hearts in world/grounds.md; render/hearts.js paints each)
// realm: who holds the dome (realms.js); without one it is wild
// What sets a dome apart from its neighbours (render/biomes.js and forms.js draw it):
// tint: the colour its ground turns toward, and how far, 0..1; tint2: the same for its second biome; cover: how much of its biome's trees it has, 1 as the biome says
// form: the shape of its ground {kind (FORMS), turn: degrees, ink: the colour laid bare, and how much still grows there, k: how tall,
//   high: on steep ground too}. It is painted on and moves no river, road or height
// rain: the side the rain falls on, in radians from east by way of south; the second biome lies there
// way: its kind of going, only where that is not what its biome says already (world/grounds.md); laid: the kind of going on what the
// form lays bare
const DOMES=[
  // ---- the land bridge
  {name:'Porta Secca', x:106, y:58, r:12, biome:'hot_desert', second:'thorn_scrub', oasis:true, heart:'eye',
    tint:[202,184,144,.6], form:{kind:'rib', ink:[216,196,156]}},
  {name:'Porta Palude', x:97, y:76, r:12, biome:'hot_desert', second:'mangrove', heart:'drowned',
    tint:[182,112,68,.6], form:{kind:'dune'},
    way:'sand'},

  // ---- the North Continent
  {name:'Ozerno', x:51, y:33, r:8.5, biome:'woodland', second:'taiga', heart:'drowned', realm:'ozerna'},
  {name:'Velika Step', x:79, y:42, r:9, biome:'tall_steppe', second:'steppe', inward:true, core:[.2,.46], heart:'pit',
    tint2:[186,163,102,.68]},
  {name:'Nubila', x:134, y:50, r:9, biome:'cloud_forest', second:'cloud_highland', inward:true, heart:'knot'},
  {name:'Koed Maur', x:17, y:38, r:5, biome:'old_forest', second:'temperate_forest', heart:'held', realm:'ithrien'},
  {name:'Silva Frigida', x:92, y:24, r:8, biome:'taiga', second:'ice_tundra', heart:'knot'},
  {name:'Vallis Alba', x:29.5, y:20.8, r:2.5, biome:'alpine', heart:'frost',
    tint:[182,188,186,.7], form:{kind:'whaleback', turn:80, k:1.4},
    way:'rough'},
  {name:'Ledena Gora', x:62, y:15, r:6, biome:'alpine', second:'ice_tundra', heart:'frost',
    way:'rough'},
  {name:'Polya', x:44, y:46, r:5.5, biome:'woodland', second:'savanna', heart:'pit',
    tint:[158,144,76,.45], form:{kind:'hollow', ink:[96,72,46,.3]},
    laid:'rough'},
  {name:'Gorya', x:72, y:53, r:5, biome:'monsoon_forest', second:'cloud_forest', heart:'knot'},
  {name:'Zaozera', x:38, y:38, r:4.5, biome:'old_forest', second:'taiga', heart:'knot'},
  {name:'Sneznik', x:48, y:20, r:5, biome:'taiga', second:'alpine', heart:'crown',
    tint:[112,124,62,.6]},
  {name:'Meja', x:30, y:44, r:4, biome:'woodland', second:'violet_mire', heart:'drowned',
    tint:[104,110,70,.55], cover:.5, form:{kind:'meander', turn:100, ink:[46,44,50]},
    laid:'wet'},
  {name:'Prevlaka', x:103, y:41, r:5.5, biome:'steppe', heart:'pit',
    tint:[148,142,112,.65], form:{kind:'hollow', ink:[220,212,200]},
    laid:'wet'},
  {name:'Plana Flava', x:123, y:42, r:4.5, biome:'savanna', heart:'pit', realm:'haddu',
    form:{kind:'granite', ink:[192,152,130]}},
  {name:'Northungard', x:78, y:13, r:2.5, biome:'ice_tundra', second:'taiga', heart:'held', realm:'nord'},
  {name:'Ribno', x:58, y:58, r:4.5, biome:'thorn_scrub', heart:'pit', realm:'ozerna',
    tint:[158,160,130,.6], cover:1.4, form:{kind:'bench', ink:[226,220,204]},
    laid:'rough'},
  {name:'Greben', x:86, y:56, r:5, biome:'thorn_scrub', second:'karst_spires', heart:'pit',
    tint:[128,122,82,.4], form:{kind:'scarp', turn:-14, k:2, high:true, ink:[138,146,142]},
    laid:'sharp'},
  {name:'Terra Rubra', x:146, y:58, r:4, biome:'badlands', second:'reg', heart:'eye'},
  {name:'Pinwid', x:18, y:22, r:3.5, biome:'taiga', heart:'knot', realm:'ithrien',
    form:{kind:'granite', ink:[186,160,150]},
    laid:'open'},
  {name:'Meliket', x:47, y:54, r:3.5, biome:'hive_wood', second:'honey_sea', heart:'sugar'},
  {name:'Spinetum', x:124, y:58, r:3.5, biome:'thorn_scrub', heart:'pit', realm:'haddu',
    tint:[112,100,60,.55], cover:2, form:{kind:'stripe', turn:-20, ink:[176,84,52]},
    way:'rough', laid:'open'},
  {name:'Daudir', x:25.5, y:33, r:5, biome:'steppe', second:'alpine', heart:'knot', realm:'ithrien',
    tint:[118,126,88,.7]},
  {name:'Vuk Dol', x:36, y:20, r:3.5, biome:'heath', heart:'drowned',
    tint:[112,106,66,.55], form:{kind:'stripe', turn:20, ink:[40,56,58]},
    laid:'wet'},
  {name:'Zelenik', x:58, y:24, r:3.5, biome:'heath', second:'ice_tundra', heart:'cauldron',
    tint:[104,122,60,.7], form:{kind:'lava', ink:[96,132,52,1]}},
  {name:'Krayna', x:92, y:36, r:4, biome:'steppe', heart:'crown',
    tint:[150,152,112,.5], form:{kind:'scarp', turn:25, ink:[226,224,212]},
    laid:'rough'},
  {name:'Lucus Maris', x:102, y:30, r:3, biome:'woodland', heart:'knot', realm:'kemmar',
    tint:[146,154,84,.6], cover:1.2, form:{kind:'veil', ink:[196,208,202,.85]}},
  {name:'Studena', x:40, y:30, r:2.5, biome:'alpine', heart:'frost',
    tint:[136,146,150,.75],
    way:'rough'},
  {name:'Ambar', x:56, y:47, r:2.5, biome:'woodland', heart:'cauldron', realm:'ozerna',
    tint:[104,118,56,.6], cover:.3},
  {name:'Uvala', x:76, y:60, r:2.5, biome:'mangrove', heart:'drowned',
    form:{kind:'hollow', ink:[44,132,140]}},
  {name:'Inis Las', x:5, y:18, r:2.5, biome:'temperate_forest', heart:'knot', realm:'ithrien',
    tint:[78,130,58,.65], cover:.45, form:{kind:'bench', ink:[126,166,76]},
    way:'rough'},

  // ---- the South Continent
  {name:'Interamnia', x:124, y:82, r:9, biome:'fungal_forest', second:'jungle', inward:true, heart:'knot'},
  {name:'Sorfel', x:100, y:98, r:8, biome:'steppe', second:'karst_spires', heart:'pit',
    tint:[138,142,112,.5], form:{kind:'hollow', ink:[96,102,76,.4]},
    laid:'rough'},
  {name:'Jarnhall', x:79, y:90, r:5.5, biome:'alpine', heart:'crown', realm:'jarn',
    tint:[118,66,52,.65],
    way:'rough'},
  {name:'Ain Tamra', x:112, y:92, r:5, biome:'steppe', second:'savanna', rain:1.57, heart:'eye', realm:'dahran',
    tint:[182,160,108,.6], form:{kind:'channel', turn:-70, ink:[212,196,156]}},
  {name:'Mons Cinera', x:128, y:100, r:5, biome:'ash_garden', heart:'cauldron'},
  {name:'Palus Viola', x:136, y:74, r:4.5, biome:'mangrove', second:'violet_mire', heart:'knot',
    form:{kind:'channel', turn:-40, high:true, ink:[78,58,92]},
    laid:'wet'},
  {name:'Bir Jisir', x:112, y:74, r:4.5, biome:'hot_desert', second:'reg', oasis:true, heart:'eye', realm:'dahran',
    tint:[164,142,114,.55], form:{kind:'bench', ink:[226,216,196]},
    laid:'open'},
  {name:'Jarnberg', x:90, y:104, r:2.5, biome:'alpine', heart:'held', realm:'jarn',
    way:'rough'},
  {name:'Pinna', x:126, y:70, r:3.5, biome:'karst_spires', second:'thorn_scrub', heart:'drowned'},
  {name:'Silva Pluvia', x:137, y:90, r:3.5, biome:'monsoon_forest', heart:'knot', realm:'varrun',
    form:{kind:'meander', turn:80, ink:[158,146,84]},
    laid:'wet'},
  {name:'Lingdal', x:114, y:102, r:3.5, biome:'heath', heart:'pit',
    tint:[140,104,100,.6], form:{kind:'whaleback', turn:-35},
    way:'open'},
  {name:'Cauda', x:128, y:110, r:3, biome:'taiga', second:'ash_garden', heart:'cauldron',
    form:{kind:'veil', k:1.6, high:true, ink:[204,213,222,.7]},
    way:'snow'},

  // ---- the Eastern Arc
  {name:'Tuvak', x:154, y:18, r:6, biome:'taiga', second:'alpine', heart:'cauldron'},
  {name:'Juvvar', x:150, y:27, r:4, biome:'temperate_forest', heart:'knot', realm:'tuvak',
    form:{kind:'lava', high:true, ink:[26,25,26]},
    laid:'sharp'},
  {name:'Pekkat', x:156, y:10, r:3, biome:'ice_tundra', heart:'frost',
    form:{kind:'bench', ink:[176,176,164]},
    laid:'rough'},
  {name:'Sarrok', x:166, y:38, r:3, biome:'ash_garden', second:'geyser_field', heart:'cauldron',
    way:'rough'},
  {name:'Zuvvu', x:170, y:50, r:2.5, biome:'cloud_forest', heart:'knot'},
  {name:'Canora', x:155, y:72, r:2.5, biome:'jungle', heart:'drowned', realm:'synthora'},

  // ---- the seas
  {name:'Proliv', x:60, y:76, r:8, biome:'reef_sea', heart:'drowned'},
  {name:'Algosa', x:128, y:26, r:11, biome:'kelp_sea', heart:'drowned'},
  {name:'Vertex', x:150, y:100, r:10, biome:'kelp_sea', heart:'drowned'},
  {name:'Gelida', x:96, y:10, r:6, biome:'kelp_sea', heart:'drowned'},
];
});
