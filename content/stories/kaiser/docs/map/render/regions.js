part(function(){
// ---------- region plan (data/domes.js): biomes per dome, zones, volcanoes, Dead Land variants ----------
// A dome's life takes the form its climate allows. Each living pixel belongs to the dome with the smallest t=dist/r;
// where two domes are nearly tied their biomes blend. Zones override domes.
for(const {x,y} of DOMES) console.assert(DOMES.filter(d=>Math.hypot(d.x-x,d.y-y)<d.r).length===1, 'a well sits inside another dome');
const PAL={ice_tundra:[[122,132,118],[98,112,100],[150,156,146]],alpine:[[96,116,92],[74,96,80],[128,134,116]],
  taiga:[[44,70,56],[34,56,48],[66,88,66]],temperate_forest:[[42,76,48],[30,60,40],[62,94,56]],farmland:[[112,132,72],[92,116,62],[136,140,84]],
  steppe:[[142,138,84],[124,122,74],[158,146,96]],savanna:[[150,136,72],[118,122,60],[92,108,52]],monsoon_forest:[[58,92,46],[40,72,38],[108,116,58]],
  jungle:[[36,66,34],[26,50,28],[56,88,40]],cloud_highland:[[96,118,70],[70,98,62],[126,126,82]],hot_desert:[[186,154,110],[164,130,90],[208,182,136]],
  thorn_scrub:[[156,134,90],[128,118,78],[108,110,70]],mangrove:[[52,82,62],[38,66,54],[92,112,84]],violet_mire:[[72,58,84],[54,44,68],[92,84,96],[44,60,58]],
  ash_garden:[[78,92,62],[58,74,52],[84,76,66]],reef_sea:[[86,150,138],[64,128,126],[150,176,150]],kelp_sea:[[52,104,92],[40,84,80],[74,122,96]],honey_sea:[[66,112,97],[120,77,33],[168,128,77]],
  old_forest:[[26,50,32],[16,36,24],[46,72,44]],woodland:[[112,124,74],[48,80,48],[132,136,86]],heath:[[120,100,78],[94,84,66],[148,126,94]],
  marsh:[[136,130,80],[100,106,62],[104,98,78]],badlands:[[170,108,72],[128,80,56],[198,148,106]],
  karst_spires:[[138,148,150],[66,92,62],[196,200,196]],reg:[[128,96,74],[96,74,60],[170,132,96]],cloud_forest:[[92,128,118],[60,96,92],[204,214,208]],
  geyser_field:[[184,176,158],[148,124,98],[64,154,156]],lava_field:[[64,30,26],[34,26,26],[232,104,36]],salt_pan:[[218,212,204],[192,182,178],[204,150,150]],
  tall_steppe:[[164,158,64],[108,132,60],[196,180,96]],blight_barrens:[[112,86,118],[80,62,90],[186,176,120]],fungal_forest:[[122,66,92],[76,44,66],[214,182,156]],
  rime_hollow:[[182,202,210],[136,166,184],[232,238,240]],hive_wood:[[116,114,68],[52,76,42],[214,156,60]],lime_wood:[[158,156,104],[72,104,54],[186,176,130]],flower_plain:[[142,156,80],[120,142,70],[232,206,104]],
  honey_flat:[[214,146,34],[240,190,92],[84,92,50]],honey_terraces:[[176,102,22],[122,66,16],[248,208,122]],syrup_shore:[[104,74,48],[74,54,38],[166,108,44]],glass_desert:[[190,190,104],[150,156,84],[236,236,200]],
  crystal_barrens:[[84,104,146],[62,76,112],[130,184,226]],crooked_forest:[[54,70,48],[36,50,40],[104,100,54]],red_forest:[[150,78,42],[110,56,38],[122,108,94]],
  glow_barrens:[[62,56,52],[34,31,33],[112,122,112]],peat_bog:[[74,58,42],[44,35,29],[20,22,25]],
  dry_steppe:[[178,160,124],[160,144,114],[208,196,164]],
  shift_marsh:[[124,148,92],[80,116,74],[30,66,66]],dry_ridge:[[216,200,160],[188,174,132],[128,134,88]]};
const SEAB=k=>!!k&&k.endsWith('_sea');
const latBiome=y=>y<16?'ice_tundra':y<30||y>104?'taiga':y<46||y>90?'temperate_forest':y<55||y>78?'monsoon_forest':'thorn_scrub';
const seaDefault=y=>y>55&&y<78?'reef_sea':'kelp_sea';
const biomeOf=(d,onLand)=>onLand?(SEAB(d.biome)?(d.second&&!SEAB(d.second)?d.second:latBiome(d.y)):d.biome):(SEAB(d.biome)?d.biome:SEAB(d.second)?d.second:seaDefault(d.y));
const lumOf=c=>.3*c[0]+.59*c[1]+.11*c[2];

// shapes in world units: soft weight 0..1 with a 0.8-unit edge bent by noise
function pip(p,x,y){let c=false; for(let i=0,j=p.length-1;i<p.length;j=i++){const xi=p[i][0], yi=p[i][1], yj=p[j][1]; if((yi>y)!==(yj>y)&&x<(p[j][0]-xi)*(y-yi)/(yj-yi)+xi) c=!c;} return c;}
function segD(p,x,y,closed=true){let m=1e18; for(let i=closed?0:1,j=closed?p.length-1:0;i<p.length;j=i++){const ax=p[j][0], ay=p[j][1], vx=p[i][0]-ax, vy=p[i][1]-ay, t=cl(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy||1)), dx=x-ax-vx*t, dy=y-ay-vy*t; if(dx*dx+dy*dy<m) m=dx*dx+dy*dy;} return Math.sqrt(m);}
const shape=s=>{const [x,y,a,b]=s.e||[]; s.bb=bounds(s.poly||s.line||[[x-a,y-b],[x+a,y+b]],1+(s.w||0)); return s;};
function shapeW(s,x,y,edge=.8){
  if(!inBox(s.bb,x,y)) return 0;
  const bend=.5*(fbm(x*.35+s.bb[0],y*.35,2)-.5);
  if(s.line) return sm(0,edge,s.w-segD(s.line,x,y,false)+bend*.3);
  if(s.poly){const d=segD(s.poly,x,y); return sm(0,edge,(pip(s.poly,x,y)?d:-d)+bend);}
  const [cx,cy,a,b]=s.e, u=(x-cx)/a, v=(y-cy)/b, e=Math.sqrt(u*u+v*v); return sm(0,edge,(1-e)*Math.min(a,b)+bend);
}
// the dry upland in the northeast of Velika Step; hills.js raises it
const UPLAND=[[82.9,34.9],[85,35.2],[87.2,36.8],[88.8,39],[89.4,41.6],[88.7,43.4],[86.9,43.6],[85.3,43],[84.1,41.6],[83.7,39.9],[83.3,38.2],[82.7,36.4]];
const DRIED=[87.27,40.64], bed=(x,y)=>Math.hypot(x-DRIED[0],(y-DRIED[1])*.85);   // the lake that dried out on it, and how far a point is from its middle
// [biome, ellipse [x,y,rx,ry], outline or {line, w: half its width}, edge width]; mana-born zones cut hard: one step and the ground is something else
const ZONES_B=[...MIRES.map(m=>shape({id:'violet_mire',e:[m.x,m.y,m.rx,m.ry]})),...[
  ['savanna',[[44,51],[45,50.45],[46,50.1],[47,50],[48,50.1],[49,50.45],[49.8,51],[51.4,50.7],[51.6,51.95],[46.5,51.95],[44,51.9]],.3],   // Meliket: the pasture north of the river (the marsh over it comes below),
  ['lime_wood',[[42.18,53.9],[43.55,53.7],[44,53.75],[44.35,53.93],[45,54.12],[45.32,54.38],[45.52,54.75],[45.75,55.03],[46.71,55.25],[47.5,55.05],[48.6,55.05],[49.78,55.3],[50.1,55.65],[51.8,56.5],[50.13,58.74],[47.18,59.51],[44.49,58.87],[42.69,56.95]],.3],   // the dry hills in the south,
  ['flower_plain',[[46.9,51.65],[49.31,51.6],[51.4,51.6],[52.6,53.1],[52.6,55.15],[51.8,56.7],[49.9,55.95],[49.6,55.65],[48.6,55.42],[47.95,55.35],[48.25,54.95],[48.45,54.65],[48.6,54.3],[48.57,53.95],[48.4,53.4],[48.15,52.88],[47.8,52.5],[47.2,52.5],[46.9,52.3]],.3],   // the meadow in the east; what is left between them is hive wood.
  ['honey_flat',[[46.6,51.8],[46.95,51.8],[47.1,52.15],[47.4,52.3],[47.48,52.6],[47.46,53.15],[47.32,53.4],[46.85,53.72],[46.41,53.84],[45.55,53.88],[45.22,53.78],[44.76,53.4],[44.7,53.1],[44.75,52.7],[45.71,52.8],[46.2,52.5]],.2],   // Honey runs downhill, so it lies only at the head of the gulf,
  ['honey_terraces',[[46.31,53.67],[46.59,53.56],[46.81,53.67],[47.1,53.79],[47.22,53.91],[47.22,54.1],[47.1,54.22],[46.91,54.22],[46.55,53.95]],.15],['syrup_shore',{line:[[46.76,51.88],[46.64,52.2],[46.5,52.4],[46.26,52.7],[46,52.88],[45.7,53],[45.4,53],[45,52.88],[44.75,52.72]],w:.2},.1],   // on the slope from the well down to it, and thinned along the water
  ['savanna',[[97,61],[101,60],[105,65],[108,69],[106,72],[102,69],[99,66]]],['woodland',[72,44,2.5,5]],['marsh',[84.2,45.4,3.2,1.9]],['badlands',[108,55,4.5,3.5]],
  ['marsh',[41,29.5,2.6,1.4]],['marsh',[88,27,3.4,2.2]],['marsh',[47,49.9,2.4,1.7]],['marsh',[59.2,26,1.9,1.2]],['marsh',[51,33,2.1,2]],
  ['hot_desert',[[107.5,76.2],[116.2,76.7],[118.1,78.7],[120.1,84.7],[121.4,89.9],[120.9,93.3],[116.9,94.7],[108.7,93.3],[102.7,94.4],[99.7,96.3],[94.5,96.5],[93.9,92.9],[90,87.7],[90.3,85.6],[93.7,83],[98,79.6],[102.7,77]],2],
  ['monsoon_forest',[129,45.5,3.5,3]],['monsoon_forest',[130,84,3,3]],['reg',[99.5,54.5,3.5,2.5],1.2],['glass_desert',[108.5,60.5,2,1.5],.3],
  ['karst_spires',[90.5,75.5,1.8,3.5],.9],['reg',[103,80,3,2],1],['crystal_barrens',[138,52.5,1.6,1.2],.3],
  ['karst_spires',[43,47.5,1.8,1.3],.6],['rime_hollow',[46.5,44,1.1,.9],.3],['crystal_barrens',[49.5,18.5,1.2,.9],.3],['salt_pan',[105.5,38,1.6,1],.5],
  ['tall_steppe',[80.2,35.8,1.5,.9],.7],['tall_steppe',[74.1,41.9,1.3,1.1],.7],   // Velika Step: the grass is a giant round the ants' nests and by the wolves' wood too,
  ['dry_steppe',UPLAND,1.1],['dry_steppe',[83.4,48.5,2,.9],.8],   // and in the northeast and on the southern hills hardly any rain falls
  ['blight_barrens',[[79.1,43.3],[78,43],[77.3,42.3],[77.6,41.6],[76.7,41.2],[75.9,40.7],[76.2,40.1],[77.2,40.2],[77.5,39.5],[76.8,38.9],[76.5,38],[77.1,37.6],[77.9,38.1],[78.4,37.8],[78.2,37],[78.7,36.3],[79.4,36.6],[79.5,37.5],[80.3,37.9],[81,37.2],[81.9,37],[82.4,37.7],[81.7,38.5],[81.8,39.3],[82.7,39.7],[83.1,40.4],[82.2,40.9],[81.2,40.6],[80.8,41.3],[81.2,42],[80.7,42.7],[80,42.8]],.3],   // the curse of Volna: from the well north up the river, over what was the kingdom,
  ['blight_barrens',[75.5,39.1,.5,.4],.3],['blight_barrens',[83.6,38.9,.6,.4],.3],['blight_barrens',[80.6,36.3,.45,.5],.3],   // and where it has jumped into the sound grass
  ['salt_pan',[60.5,60.8,1.2,.8],.4],['geyser_field',[60,25,1.2,.9],.45],['crystal_barrens',[93,35,1.4,1],.3],['crystal_barrens',[101.5,94,1.5,1],.3],
  ['geyser_field',[78,94.5,1.2,1],.5],['reg',[115,90,2,1.4],.7],['geyser_field',[126.5,102.5,1.3,1],.5],['lava_field',[129,104.3,1.5,.8],.4],
  ['geyser_field',[155.5,19.5,1.3,1],.5],['karst_spires',[156.5,71,.8,.6],.3],
  ['crooked_forest',[[56.9,45.7],[57.45,46.2],[57.65,46.9],[57.4,47.6],[57.1,48.3],[56.4,48.5],[55.8,48.85],[54.9,48.85],[54.2,48.45],[53.8,47.8],[53.85,47.1],[54.3,46.6],[54.5,46],[55.2,45.55],[56,45.6]],.35],   // Ambar, inward: the wet crooked wood that keeps the curse in,
  ['red_forest',[[56.4,46.3],[56.75,46.75],[56.6,47.3],[56.1,47.55],[55.7,47.9],[55.1,48],[54.5,48.25],[54.15,47.95],[54.6,47.6],[54.75,47.25],[54.4,46.95],[54.75,46.7],[55.3,46.75],[55.5,46.35],[56,46.15]],.45],   // the dead red one, blown southwest,
  ['glow_barrens',[[56.25,46.65],[56.4,47],[56.15,47.3],[55.75,47.4],[55.3,47.65],[54.95,47.6],[55.35,47.2],[55.6,46.85],[55.9,46.6]],.35],   // and the bare heart
  ['shift_marsh',[[21.2,34.5],[22.2,33.3],[23.3,32.8],[24.6,32.5],[25.9,32.6],[26.8,33.4],[27.3,34.6],[27.6,35.6],[27.9,36.7],[27.5,37.5],[26.4,38],[25,38.2],[23.8,38],[22.6,37.5],[21.6,36.6],[21,35.6]],.5],   // Daudir: the deep soil in the bowl under the hills,
  ['dry_ridge',{line:[[22.9,33.3],[22.75,34],[23,34.8],[22.7,35.6],[23.05,36.4],[23.2,37.6]],w:.2},.12],['dry_ridge',{line:[[26.7,33.6],[26.45,34.3],[26.75,35.1],[26.3,35.9],[26.45,36.6],[26.2,37.4]],w:.2},.12],   // the ridges out into it,
  ['dry_ridge',{line:[[28.4,36.45],[27.8,36.9],[27.05,37.25],[26.3,37.5],[25.45,37.7],[24.5,37.72],[22.5,37.75]],w:.24},.12],   // and the one under the watch's path
  ['peat_bog',[20.9,35.6,1,.75],.4],   // Mawnog, the elves' peat bog and the marsh's oldest end
  ['woodland',[75.05,46.9,.85,.75],.5],['woodland',[77.2,13.3,2,1.8],.6]].map(   // the last two: the trees round the hunters' camp of Ch8; the valley floor Northungard's well keeps warm
([id,at,edge])=>shape({id,edge,...at.line?at:{[at[0].length?'poly':'e']:at}}))];
const DEAD_GLASS=shape({poly:[[63,24],[68,18.5],[76,18.5],[84,22],[86,30],[82,33],[72,36],[64,37],[60,32]]}),
      DEAD_SAND=shape({e:[104,86,16,6]}), DEAD_ASH=shape({poly:[[120,96],[134,96],[136,108],[130,116],[126,119],[121,108]]}),
      SALT=shape({e:[106,87.5,2.6,1.5]}), ERG=shape({e:[98,84,7,3]});
});
