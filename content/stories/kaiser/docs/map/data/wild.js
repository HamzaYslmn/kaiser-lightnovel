part(function(){
// ---------- data wild ----------
// What no realm holds: ruins the wild took back, the camps of those who come for a season, ways down and islands in the air.
// The words are in places/sights.md; only the nameless sky fragments have theirs here.
const WILD=[
  {name:'Felhall', x:46, y:22.5, kind:'ruin'},
  {name:'Volnava', x:80, y:49.5, kind:'ruin'},
  {name:'Stari Most', x:79.2, y:40.25, kind:'ruin'},   // this and the next three: the kingdom along the Volna, under the blight
  {name:'Field of Volna', x:80.75, y:39.45, kind:'ruin'},
  {name:'Izvor', x:78.3, y:38.55, kind:'ruin'},
  {name:'Humke', x:81.75, y:37.75, kind:'ruin'},
  {name:'Stari Grad', x:36, y:33.5, kind:'ruin'},
  {name:'Krayno', x:109, y:41, kind:'ruin'},
  {name:"Hunters' camp", x:75.22, y:46.72, kind:'camp'},   // Ch8: over a small bridge, among trees; the author placed it
  {name:'Volnani camp', x:70.8, y:40.2, kind:'camp'},
  {name:'Salt camp', x:105, y:86.2, kind:'camp'},
  {name:"Prospectors' camp", x:100, y:93, kind:'camp'},
];
// ways into the underground
const DEEP=[
  {name:'Antrum Nigrum', x:36, y:103},
  {name:'Dupgap', x:91, y:110.5},
  {name:'Staklena Yama', x:69.9, y:28},
];
// sky islands; zoom: the detail they appear at
const SKY=[
  {name:'Neba Stena', x:80.5, y:30, size:'main', zoom:1},
  {name:'Sky fragment', x:64.5, y:13, size:'small', zoom:4, note:"A drifting rock over Ledena Gora."},
  {name:'Sky fragment', x:45, y:24.5, size:'small', zoom:4, note:"A drifting rock over Snezna Gora."},
  {name:'Sky fragment', x:130.5, y:53.5, size:'small', zoom:4, note:"A drifting rock over Nubila."},
  {name:'Sky fragment', x:77, y:92, size:'small', zoom:4, note:"A drifting rock over Jarnveg."},
  {name:'Sky fragment', x:151, y:17.5, size:'small', zoom:4, note:"A drifting rock over the Tuvak peak."},
];
// what the side panel says of every one of them; what they are is told in world/world-map.md
const SKY_FACTS={Animals:"White starlings", Plants:"Moss, ivy", Rock:"Aerogen", Danger:"Falling rock. It has killed twice in recorded history."};
});
