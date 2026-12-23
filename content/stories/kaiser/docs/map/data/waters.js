part(function(){
// ---------- data waters ----------
// Where the names lie; the words are in places/lands.md.
const SEAS=[
  {name:'Mor Maklud', x:18.5, y:70},
  {name:'Toplo More', x:70, y:70},
  {name:'Bahr Sabah', x:116, y:64},
  {name:'Studeno More', x:66, y:5.5},
  {name:'Oceanus Orientis', x:176, y:64},
  {name:'Svartsund', x:62, y:108},
  {name:'Bay Argoed', x:28, y:50},
];
// Rivers are traced at render time, so a name sits on a point of its river. The traced river nearest each point takes the name;
// the rest stay unnamed streams.
const RIVERS=[
  {name:'Duga Reka', x:93.6, y:42.7},
  {name:'Volna', x:83.9, y:46.2},
  {name:'Zla Voda', x:56.3, y:46.1},
  {name:'Stepna', x:76.8, y:46.3},
  {name:'Ozerka', x:54.62, y:32.4},
  {name:'Melinka', x:56, y:26.9},
  {name:'Studenka', x:47.4, y:28.33},
  {name:'Zaozerka', x:37.71, y:34.32},
  {name:'Prevoyka', x:58.9, y:33.5},
  {name:'Polanka', x:47.09, y:38.94},
  {name:'Zelenka', x:63.8, y:22.7},
  {name:'Ledena', x:70.8, y:16.7},
  {name:'Amnis Viridis', x:126.6, y:88.7},
  {name:'Amnis Fuscus', x:133, y:87},
  {name:'Wadi Hamad', x:93.5, y:88.5},
  {name:'Wadi Tamra', x:92.8, y:95.2},
  {name:'Jarna', x:84.5, y:89},
  {name:'Sorelva', x:91.7, y:96.6},
  {name:'Naar', x:148.2, y:22.7},
  {name:'Avon Hir', x:18.3, y:38.1},
  {name:'Nant Pren', x:14.88, y:38.13},
  {name:'Nant Tawel', x:22.35, y:38.6},
];
// x, y lies inside the shore: the lake drawn there takes the name. zoom: how close the search goes
const LAKES=[
  {name:'Veliko Ozero', x:44.7, y:33.2, zoom:4},
  {name:'Kara Oko', x:68, y:22.1},
  {name:'Tiho Ozero', x:74.5, y:15.8},
  {name:'Birkat Ramla', x:106, y:90.5},
  {name:'Zitno Ozero', x:56.6, y:45.2},
  {name:'Llyn Hir', x:24.65, y:34.78},
];
});
