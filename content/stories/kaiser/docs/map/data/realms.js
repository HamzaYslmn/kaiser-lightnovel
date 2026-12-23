part(function(){
// ---------- data realms ----------
// Who holds what; the words are in places/lands.md. A place names its realm by the key here; so does a dome
// (domes.js): most of the world is wild, and a realm holds only the few domes round its seat.
// label: the realm's name across the land, [text, x, y].
const REALMS={
  ozerna:{name:'Commune of Ozerna', people:'human', colour:'#c8503e', label:['Ozerna',50,27]},
  nord:{name:'Northungard', people:'human', colour:'#e0a838', label:['Northungard',78,17.5]},
  ithrien:{name:'Argoed', people:'elf', colour:'#5fbf78', label:['Argoed',11,41]},
  jarn:{name:'Jarnberg Hold', people:'dwarf', colour:'#b07a45', label:['Jarnberg Hold',85,109.5]},
  most:{name:'Free City of Pontemar', people:'human', colour:'#62b0d0'},
  dahran:{name:'Dahran', people:'desert', colour:'#a878c8', label:['Dahran',112,81]},
  haddu:{name:'Haddu clans', people:'beast'},
  kemmar:{name:'Kemmar clans', people:'beast'},
  varrun:{name:'Varrun clans', people:'beast'},
  tuvak:{name:'Tuvak islanders', people:'beast'},
  synthora:{name:'Synthora', people:'synthora', colour:'#7fd6c8'},
};
});
