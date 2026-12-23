part(function(){
// ---------- data villages ----------
// Placed by hand, never by chance (the unnamed hamlets round them follow the same rules in app/places.js). The words and the rule
// for a site are in places/settlements.md; the outer edge of a dome is .86 r and out. The fields are those of towns.js.
const VILLAGES=[
  // ---- Ozerna
  {name:'Kamen Brod', x:59.05, y:35.1, realm:'ozerna'},
  {name:'Krivoreka', x:59.25, y:30.85, realm:'ozerna'},
  {name:'Tri Bunara', x:56.5, y:49.44, realm:'ozerna'},
  {name:'Glogova', x:56.94, y:52.88, realm:'ozerna'},

  // ---- Northungard
  {name:'Beli Nos', x:79.7, y:10.27, realm:'nord'},
  {name:'Sosnik', x:84.8, y:21.5, realm:'nord'},

  // ---- Jarnberg Hold
  {name:'Kildal', x:90.1, y:101.9, realm:'jarn'},
  {name:'Geitdal', x:85.29, y:88.68, realm:'jarn'},
  {name:'Granli', x:86.99, y:105.12, realm:'jarn'},

  // ---- Argoed
  {name:'Derwen', x:15.85, y:35.12, realm:'ithrien'},
  {name:'Brinhir', x:20.12, y:24.52, realm:'ithrien'},
  {name:'Brinkoed', x:28.76, y:29.67, realm:'ithrien'},
  {name:'Glanmor', x:6.11, y:20.23, realm:'ithrien'},

  // ---- Dahran
  {name:'Nahla', x:107.44, y:91.13, realm:'dahran'},
  {name:'Ras Samak', x:115.63, y:71.19, realm:'dahran'},

  // ---- the clans
  {name:'Akkaru', x:99.3, y:29.3, realm:'kemmar'},
  {name:'Sabbala', x:120.48, y:47.5, realm:'haddu'},
  {name:'Gurradu', x:125.3, y:55.13, realm:'haddu'},
  {name:'Okkombu', x:136.65, y:93.67, realm:'varrun'},
  {name:'Naarombu', x:148.15, y:22.95, realm:'tuvak'},
];
});
