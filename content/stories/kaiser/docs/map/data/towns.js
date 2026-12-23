part(function(){
// ---------- data towns ----------
// Cities, ports, markets, mines: where each one stands. What is said of it is in places/settlements.md, under the same name.
// A capital flies its realm's colour. zoom: the detail its name appears at, where the usual one crowds a neighbour.
const TOWNS=[
  // ---- Ozerna
  {name:'Ostragrad', x:57.5, y:36.5, kind:'capital', realm:'ozerna'},
  {name:'Zitovo', x:57.5, y:45.3, kind:'town', realm:'ozerna'},

  // ---- Northungard
  {name:'Northungard', x:78, y:13, kind:'capital', realm:'nord'},
  {name:'Northungard harbour', x:80.6, y:13.8, kind:'port', realm:'nord'},
  {name:'Splavna', x:85, y:19.2, kind:'port', realm:'nord'},

  // ---- Kemmar
  {name:'Rumek', x:99.15, y:30.6, kind:'gather', realm:'kemmar'},

  // ---- Argoed
  {name:'Kaergoed', x:17, y:38, kind:'capital', realm:'ithrien'},
  {name:'Portwen', x:12.1, y:35.3, kind:'port', realm:'ithrien'},
  {name:'Portmor', x:18.5, y:42.9, kind:'port', realm:'ithrien'},
  {name:'Penrin', x:16.2, y:19.2, kind:'port', realm:'ithrien'},
  {name:'Port Inis', x:6.9, y:16.7, kind:'port', realm:'ithrien'},
  {name:'Glanfa', x:26.1, y:42.2, kind:'enclave', realm:'ithrien'},

  // ---- Ozerna's sea port
  {name:'Ribnik', x:58.2, y:62.6, kind:'port', realm:'ozerna'},

  // ---- Pontemar
  {name:'Pontemar', x:100, y:66.5, kind:'capital', realm:'most'},
  {name:'Pontemar harbour', x:97.6, y:67.3, kind:'port', realm:'most', zoom:4},

  // ---- Dahran
  {name:'Ain Jisir', x:107.5, y:75.5, kind:'oasis', realm:'dahran'},
  {name:'Tamrazet', x:111, y:87.6, kind:'capital', realm:'dahran'},

  // ---- Jarnberg Hold
  {name:'Jarnberg', x:90, y:104, kind:'capital', realm:'jarn'},
  {name:'Malmberg', x:84, y:93, kind:'mine', realm:'jarn'},

  // ---- the clans of the east and the islands
  {name:'Ombumek', x:122.55, y:89.7, kind:'gather', realm:'varrun'},
  {name:'Varrok', x:139, y:86.3, kind:'port', realm:'varrun'},
  {name:'Haddumek', x:126, y:45, kind:'gather', realm:'haddu'},
  {name:'Okkal', x:128.3, y:39.2, kind:'port', realm:'haddu'},
  {name:'Tuvok', x:147.7, y:31.3, kind:'port', realm:'tuvak'},

  // ---- Synthora
  {name:'Synthora', x:152.8, y:74.1, kind:'crystal', realm:'synthora'},
];
});
