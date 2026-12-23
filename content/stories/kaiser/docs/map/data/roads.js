part(function(){
// ---------- data roads ----------
// A stop is a place by its name (towns.js, forts.js, villages.js, wild.js, resources.js) or a bend [x, y].
// The last stop may be an earlier road's name: the way joins it at its nearest point.
// The words are in places/ways.md: a footpath by its two ends, a traveller by who and where.
// kind: road, a main trade road; track, a narrow way for carts and mules.
const ROUTES=[
  {name:'Gate Road', kind:'road', stops:['Ostragrad','Prevoy']},
  {name:'Bridge Road', kind:'road', stops:['Prevoy',[74.6,48.05],[96.5,54.5],'Torre Pozzo','Pontemar']},   // the bends: past the cave of Ch6-7; the range's low gap, 550 m under the shorter pass
  {name:'Grain Road', kind:'track', stops:['Zitovo',[66.5,41],'Bridge Road']},
  {name:'Fish Road', kind:'track', stops:['Zitovo','Tri Bunara','Ribnik']},
  {name:'North Road', kind:'road', stops:['Prevoy','Sosnik','Straza','Northungard']},
  {name:'Fur Track', kind:'track', stops:['Rumek',[84.5,27],'North Road']},
  {name:'Glass Road', kind:'track', stops:['Ostragrad','Kamen Brod','Krivoreka',[70.3,18.3],'Zaslon','Northungard']},
  {name:'Caravan Road', kind:'road', stops:['Pontemar',[106.3,73.3],'Ain Jisir',[110.5,83.5],'Tamrazet']},   // the bends: under Torre Alta, past the pitch at Zift
  {name:'Ore Road', kind:'road', stops:['Tamrazet','Nahla',[105.5,89.7],'Stenvakt','Jarnberg']},
  {name:'Malmberg Spur', kind:'track', stops:['Malmberg',[91.2,99],'Ore Road']},
  {name:'River Track', kind:'track', stops:['Tamrazet','Ombumek',[124.5,91.2],'Varrok']},
  {name:'Harbour Spur', kind:'track', stops:['Haddumek','Okkal']},
];
// Sea lanes run port to port.
const LANES=[
  {name:'Elven Coast', stops:['Port Inis','Penrin','Portwen','Portmor']},
  {name:'Swan Lane', stops:['Portmor','Glanfa','Ribnik','Pontemar harbour']},
  {name:'Timber Run', stops:['Splavna','Northungard harbour']},
  {name:'Cold Coast Passage', stops:['Northungard harbour','Okkal']},
  {name:'Gulf Passage', stops:['Okkal','Tuvok']},
  {name:'East Coast Run', stops:['Okkal','Varrok']},
];
// River runs go downstream only. The line is the river itself (render/roads.js), so it cannot leave the water.
const BOATS=[
  {name:'Grain Run', from:'Ostragrad', to:'Zaslon'},
];
// Who is out on the ways in June. on: the way; at: how far along it, 0 to 1; kind: the symbol (ICON.traveller in app/icons.js).
const TRAFFIC=[
  {on:'Gate Road', at:.5, kind:'wagon', who:'Grain convoy'},
  {on:'Bridge Road', at:.52, kind:'wagon', who:'Guarded caravan'},
  {on:'Fish Road', at:.36, kind:'mules', who:'Mule train'},
  {on:'North Road', at:.3, kind:'wagon', who:'Northern convoy'},
  {on:'Glass Road', at:.62, kind:'mules', who:'Mule train'},
  {on:'Fur Track', at:.5, kind:'mules', who:'Fur traders'},
  {on:'Caravan Road', at:.72, kind:'camels', who:'Shell camels'},
  {on:'Ore Road', at:.36, kind:'beetle', who:'Pack beetle'},
  {on:'Malmberg Spur', at:.5, kind:'mules', who:'Ore train'},
  {on:'River Track', at:.2, kind:'camels', who:'Charcoal caravan'},
  {on:'Elven Coast', at:.47, kind:'swan', who:'Elven ship'},
  {on:'Swan Lane', at:.34, kind:'swan', who:'Elven ship'},
  {on:'Swan Lane', at:.7, kind:'ship', who:'Grain ship'},
  {on:'Timber Run', at:.5, kind:'raft', who:'Log raft'},
  {on:'Cold Coast Passage', at:.42, kind:'ship', who:"Northungard's ship"},
  {on:'Gulf Passage', at:.55, kind:'ship', who:"Northungard's ship"},
  {on:'East Coast Run', at:.44, kind:'canoe', who:'Trading canoe'},
  {on:'Grain Run', at:.55, kind:'barge', who:'Grain boats'},
];
// Footpaths, apart from the trade roads above. A path that ends in a road's
// name joins that road at its nearest point.
const TRAILS=[
  // ---- human
  {stops:['Glogova','Fish Road']},
  {stops:['Rudnik','Ostragrad']},
  {stops:['Ostrog','Ostragrad']},
  {stops:["Hunters' camp",[75.38,46.8],[75.78,47.14],[75.9,47.9],'Bridge Road']},
  {stops:['Beli Nos','Northungard']},
  {stops:['Splavna','Sosnik']},
  // ---- Kemmar
  {stops:['Akkaru','Rumek']},
  // ---- elven
  {stops:['Derwen','Kaergoed']},
  {stops:['Derwen','Portwen']},
  {stops:['Kaergoed','Portmor']},
  {stops:['Brinhir','Penrin']},
  {stops:['Vilfa',[25,37.6],'Kaergoed']},
  {stops:['Brinkoed','Vilfa']},
  {stops:['Glanmor','Port Inis']},
  // ---- dwarven
  {stops:['Geitdal','Malmberg']},
  {stops:['Granli','Jarnberg']},
  {stops:['Kildal','Ore Road']},
  {stops:["Prospectors' camp",'Ore Road']},
  // ---- Dahran
  {stops:['Ras Samak','Ain Jisir']},
  {stops:['Salt camp','Caravan Road']},
  // ---- the clans of the east and the islands
  {stops:['Sabbala','Haddumek']},
  {stops:['Gurradu','Haddumek']},
  {stops:['Okkombu',[138.7,92.4],'Varrok']},
  {stops:['Naarombu','Tuvok']},
];
});
