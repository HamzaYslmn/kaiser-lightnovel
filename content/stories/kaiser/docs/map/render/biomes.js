part(function(){
// ---------- biomes ----------
// What colour the ground has at a point, which biome that is, and what is underfoot there.

// A colour here is eleven numbers: red, green, blue, then how wooded, ploughed and sandy the ground is, 0..1, and the five of
// COVER. The shader (app/ground.js) draws the trees, cleared land, dunes, grass, cracks, reeds and stone themselves from the last eight.
const mixAll=(a,b,t,o)=>{for(let k=0;k<11;k++) o[k]=a[k]+(b[k]-a[k])*t; return o;};
// what stands on each biome, 0..1: its kind of tree (0 needles, .35 broad leaves, .7 jungle, 1 mushroom caps; neighbours on the
// scale blend into each other), grass (1.25: higher than a rider), a skin cracked into plates, standing water with reeds, and bare
// stone: the biome's own rock, which keeps its colour on a range where other biomes give way to the rock of the mountains
const COVER={ice_tundra:[0,.3,.55,.25],alpine:[0,.5,0,0,.2],taiga:[0,.25,0,.1],temperate_forest:[.35,.3,0,0],farmland:[.35,.6,0,0],steppe:[.35,1,0,0],
  savanna:[.35,1,0,0],monsoon_forest:[.45,.4,0,0],jungle:[.7,.1,0,.1],cloud_highland:[.35,.9,0,0],hot_desert:[.35,0,0,0],thorn_scrub:[.35,.35,0,0],
  mangrove:[.7,.1,0,.8],violet_mire:[.35,.2,0,1],ash_garden:[.35,.4,.2,0],old_forest:[.35,.1,0,0],woodland:[.35,.7,0,0],heath:[0,.7,0,.2],
  marsh:[.35,.6,0,1],badlands:[.35,0,.15,0,.7],karst_spires:[.35,.2,0,0,.9],reg:[.35,0,0,0,.45],cloud_forest:[.7,.3,0,0],geyser_field:[0,0,.35,.2,.6],
  lava_field:[0,0,1,0,.8],salt_pan:[0,0,1,0],tall_steppe:[.35,1.25,0,0],blight_barrens:[.35,.3,.2,0],fungal_forest:[1,.2,0,.1],rime_hollow:[0,0,.7,0],
  hive_wood:[.35,.7,0,0],lime_wood:[.35,.6,0,0],flower_plain:[.35,.8,0,0],honey_flat:[.35,0,.3,0],honey_terraces:[.35,0,0,0],syrup_shore:[.35,.1,0,.45],glass_desert:[.35,0,.8,0],crystal_barrens:[0,0,.5,0,.8],crooked_forest:[.35,.2,0,.55],red_forest:[0,.1,.2,.2],glow_barrens:[0,0,1,.15],peat_bog:[.35,.4,0,.35],
  shift_marsh:[.35,.35,0,.8],dry_steppe:[.35,.45,0,0],dry_ridge:[.35,.1,0,0,.2]};
// how wooded open country is at a point, 0..1: trees keep to hollows, slopes and river banks, and thin out into single crowns
const groves=(x,y,i,h)=>sm(.44,.64,.9*fbm(x*.8+3,y*.8,4)+1.6*cl(Hb[i]-h)+.5*BELT[i]+.5*Math.min(.2,M[i]));
// Where people plough, 0..1: the whole world holds five or six million, so fields are patches round the human towns and villages
// and not a whole dome, and they keep to the outer edge of a wild dome or outside it, since the deeper in, the worse what hunts there
const FARMS=[...TOWNS.filter(t=>/ozerna|nord|most/.test(t.realm)).map(t=>[t.x,t.y,/capital|town/.test(t.kind)?1.3:.55]),...VILLAGES.filter(v=>/ozerna|nord/.test(v.realm)).map(v=>[v.x,v.y,.65])];
const FM=cells(FARMS,([x,y,r])=>around(x,y,1.4*r));
function tilled(x,y,i){const c=cellAt(FM,x,y); if(!c.length||LIFE[i]<.3) return 0;
  let w=0; for(const [a,b,r] of c) w=Math.max(w,sm(0,.2,r*(.6+.8*fbm(x*1.3+7,y*1.3,3))-Math.hypot(x-a,y-b))); if(!w) return 0;
  const [a,t]=owners(x,y); return w*sm(.3,.6,LIFE[i])*sm(.16,.08,M[i])*(a<0||DOMES[a].heart==='held'?1:sm(.82,.88,t));}
// most biomes are a mix of two colours and spots of a third:
// [the mix's noise scale and octaves (0: the common one), the spots' strength, from, to, their noise, scale, shift, octaves]
const LOOK={ice_tundra:[.5,3,.8,.7,.76,vw,2.5,0],taiga:[2.2,2,.7,.66,.72,fbm,.6,9,3],monsoon_forest:[0,0,.8,.6,.66,fbm,.7,4,3],jungle:[.6,4,.4,.65,.75,fbm,1.3,0,2],
  mangrove:[0,0,.6,.9,.95,ridged,1.4,0,2],ash_garden:[0,0,.6,.55,.7,fbm,.9,5,3],old_forest:[1.6,3,.55,.62,.7,vw,5,0],heath:[1.1,3,.5,.6,.7,vw,6,0],
  thorn_scrub:[0,0,.8,.62,.7,vw,8,0],lava_field:[1.2,3,.9,.9,.96,ridged,1.8,0,2],fungal_forest:[.6,4,.75,.66,.72,vw,5.5,0],rime_hollow:[.9,3,1,.86,.94,ridged,4,0,2],
  glass_desert:[.5,3,.6,.8,.86,vw,9,0]};
const WOODED=new Set(Object.keys(PAL).filter(k=>/forest|taiga|jungle|mangrove/.test(k)));
// one biome's colour at a point; d is the owning dome, t its dist/r
function bioCol(id,x,y,i,h,d,t,o){
  const p=PAL[id]||PAL.temperate_forest, n=fbm(x*.45+3,y*.45,3); o[3]=WOODED.has(id)?1:0; o[4]=0; o[5]=0;
  const L=LOOK[id], C=COVER[id]||COVER.temperate_forest; o[6]=C[0]; o[7]=C[1]; o[8]=C[2]; o[9]=C[3]; o[10]=C[4]||0; mx(p[0],p[1],L&&L[0]?fbm(x*L[0],y*L[0],L[1]):n,o);
  if(L){const w=sm(L[3],L[4],L[5](x*L[6]+L[7],y*L[6],L[8])); mx(o,p[2],L[2]*w,o); if(id==='monsoon_forest'||id==='taiga') o[3]-=.8*w;}   // their spots are clearings
  switch(id){   // and what the others have of their own
    case 'alpine': mx(o,p[2],sm(.42,.62,h)*(1-cl((Hb[i]-h)*12)),o); break;
    case 'ash_garden':{const g=groves(x,y,i,h); mx(o,[46,40,38],.75*sm(.50,.62,fbm(x*1.3+3,y*1.3,3))*(1-g),o); o[3]=.08+.75*g;   // black soil, fig groves, and flowers in drifts
      mx(o,vn(x*1.1+9,y*1.1)>.5?[196,104,112]:[224,190,84],.6*sm(.70,.80,vw(x*7,y*7))*sm(.48,.62,fbm(x*.8+40,y*.8,3))*(1-g),o); break;}
    case 'heath': mx(o,[112,66,92],.6*sm(.50,.60,vw(x*1.9+4,y*1.9)),o); mx(o,[86,104,54],.55*sm(.60,.70,vw(x*2.6+30,y*2.6)),o);   // heather in cushions, bilberry between, and black cuts in the peat
      mx(o,[40,34,30],.75*sm(.86,.94,ridged(x*1.2+7,y*1.2,3)),o); break;
    case 'farmland': o[4]=sm(.4,.46,fbm(x*1.6+20,y*1.6,4))*sm(.16,.08,M[i]); o[3]=groves(x,y,i,h)*(1-.85*o[4]); break;   // ploughland on the flat, meadow between
    case 'steppe':{const a=Math.atan2(y-d.y,x-d.x); mx(p[0],p[2],sm(.4,.7,fbm(a*9+d.x,t*3,3)),o); mx(o,p[1],.7*sm(.8,.86,vw(x*7,y*7)),o); break;}
    case 'savanna': mx(p[0],p[1],sm(.35,.75,n),o); o[3]=.10+.35*groves(x,y,i,h); mx(o,p[2],.6*o[3],o); break;   // gold grass, single dark trees
    case 'cloud_highland': mx(p[0],p[1],cl((Hb[i]-h)*14+.5),o); mx(o,p[2],.4*sm(.66,.74,fbm(x*.3+2,y*.3,3)),o); break;
    case 'hot_desert':{const erg=Math.max(shapeW(ERG,x,y,2),.9*shapeW(DEAD_SAND,x,y,3)), deep=o[5]=Math.max(erg,.55*sm(.50,.64,fbm(x*.16+9,y*.16,3)));   // the sand sea's dunes, low ones in places, and stony plain with scrub between
      mx(o,p[2],.12+.35*deep,o); mx(o,PAL.reg[0],.28*(1-deep),o); o[3]=(1-deep)*(.02+.16*groves(x,y,i,h)); o[7]=.25*(1-deep);
      if(d.oasis){const ring=sm(.1,.16,t)*sm(.34,.27,t)*sm(.38,.55,fbm(x*.9,y*.9,2));
        if(ring>0){mx(o,[50,84,48],ring,o); mx(o,[72,112,116],ring*sm(.78,.84,vw(x*6,y*6)),o); o[3]=.7*ring; o[5]*=1-ring; o[7]=.8*ring;}}   // palms
      break;}
    case 'thorn_scrub': mx(o,[176,170,140],.35*sm(1,.2,dSea[i]),o); o[3]=.12+.3*groves(x,y,i,h); break;   // single bushes
    case 'violet_mire': mx(p[0],p[1],fbm(x*.6,y*.6,3),o); mx(o,p[3],sm(.68,.74,vw(x*4,y*4)),o); mx(o,p[2],.12,o); break;
    case 'woodland': mx(p[0],p[2],fbm(x*.5,y*.5,2),o); o[3]=.12+.88*groves(x,y,i,h); mx(o,p[1],.55*o[3],o); break;   // groves in grass, and single trees
    case 'marsh':{const v=.55*ridged(x*.75+4,y*1.05,3)+.45*vw(x*2.4,y*2.4);   // winding green channels and pools, greenish at the edge and blue where they deepen, reeds between
      mx(p[0],p[1],fbm(x*1.2,y*1.2,3),o); mx(o,[66,84,48],.5*sm(.7,.8,vw(x*9,y*9)),o); const w=sm(.58,.66,v); o[9]=w>.5?1.25:0;   // wet or dry and nothing between, so the shader lays one water, on the pools and not on the islands
      if(w>0){mx([96,112,88],[100,112,74],.7*sm(.5,.66,fbm(x*1.7+8,y*1.7,3)),bM); mx(bM,[84,110,106],sm(.62,.74,v),bM); mx(o,bM,w,o);} break;}
    case 'badlands':{const bed=h*42+.8*fbm(x*.7+5,y*.7,2), s=bed-Math.floor(bed); mx(o,[222,178,130],.6*sm(.42,.54,s)*sm(.74,.64,s),o); mx(o,[96,46,40],.55*sm(.78,.86,s)*sm(1,.94,s),o);   // red clay in pale and dark beds, cut by gullies
      mx(o,[70,42,34],.8*sm(.80,.90,ridged(x*.9+2,y*.9,3)),o); break;}
    case 'karst_spires': mx(p[0],p[1],sm(.45,.6,ridged(x*3,y*3,2)),o); mx(o,p[2],.7*sm(.7,.76,vw(x*9,y*9)),o); mx(o,[52,56,54],.6*sm(.9,.96,ridged(x*2.2+5,y*2.2,2)),o); break;
    case 'reg': mx(p[0],p[1],fbm(x*.25,y*.25,2),o); mx(o,p[1],.8*sm(.74,.8,vw(x*11,y*11)),o); mx(o,p[2],.3*sm(.6,.7,fbm(x*.15,y*.9,2)),o); break;
    case 'cloud_forest': mx(p[0],p[1],fbm(x*1.4,y*1.4,3),o); mx(o,p[2],.5*sm(.5,.7,fbm(x*.25+Hh[i]*40,y*.9,3)),o); break;   // mist bands along the slope
    case 'geyser_field':{mx(p[0],p[1],.5+.5*Math.sin(Hh[i]*90+4*n),o); const v=vn(x*4,y*4); mx(o,[204,122,58],sm(.05,0,Math.abs(v-.72)),o); mx(o,p[2],sm(.72,.76,v),o); break;}   // sinter terraces, rust-rimmed pools
    case 'salt_pan': mx(p[0],p[1],fbm(x*.3,y*.3,2),o); mx(o,p[1],sm(.06,0,Math.abs(vn(x*5,y*5)-.5)),o); mx(o,p[2],.8*sm(.68,.74,fbm(x*.7+2,y*.7,2)),o); break;
    case 'tall_steppe':{const a=Math.atan2(y-d.y,x-d.x); mx(p[0],p[1],sm(.4,.7,fbm(a*5+t*6+d.x,t*4,3)),o); mx(o,p[2],.5*sm(.7,.8,vw(x*5,y*5)),o); mx(o,[140,84,56],sm(.93,.96,vw(x*2.3+7,y*2.3)),o); break;}   // wind whorl, ant mounds
    case 'blight_barrens': mx(p[0],p[1],fbm(x*.7,y*.7,3),o); mx(o,p[2],.7*sm(.05,0,Math.abs(vn(x*2.6,y*2.6)-.6)),o); break;   // fungus rings
    case 'hive_wood':{const g=o[3]=.4+.6*groves(x,y,i,h); mx(o,p[1],.6*g,o); mx(o,p[2],.9*sm(.84,.88,vw(x*6,y*6)),o); break;}   // comb in the trees
    case 'lime_wood': o[3]=.06+.5*groves(x,y,i,h); mx(o,p[2],.8*sm(.5,.62,vw(x*3,y*3)),o); mx(o,[172,92,88],.45*sm(.6,.7,vw(x*7+5,y*7))*sm(.45,.6,fbm(x*.9+12,y*.9,3)),o); break;   // single limes, chalk through the turf, red clover
    case 'flower_plain': o[3]=.05; mx(o,vn(x*1.3+9,y*1.3)>.5?[206,130,158]:p[2],.65*sm(.58,.7,vw(x*7,y*7))*sm(.36,.52,fbm(x*.9+40,y*.9,3)),o); break;   // flowers in drifts
    case 'honey_flat':{const isle=sm(.76,.8,vw(x*3.2+4,y*3.2)); mx(p[0],p[1],sm(.4,.62,fbm(x*2.2,y*2.2,3)),o); mx(o,p[2],isle,o); o[3]=.8*isle; o[8]*=1-isle; break;}   // pale where it has set, trees on islands of soil
    case 'honey_terraces': mx(p[0],p[1],vn(x*5,y*5),o); mx(o,p[2],.9*sm(.72,.9,Math.abs(Math.sin(9*(x-.9*y)+3*vn(x*2,y*2)))),o); break;   // dark pools behind pale rims
    case 'syrup_shore': mx(o,p[2],.8*sm(.62,.74,vw(x*5,y*5)),o); break;   // puddles of thin honey in the mud
    case 'glass_desert': mx(o,p[1],sm(.92,.97,ridged(x*1.5,y*1.5,2)),o); break;
    case 'crystal_barrens': mx(o,p[2],.85*sm(.8,.86,vw(x*8,y*8))*sm(.5,.6,fbm(x*.8,y*.8,2)),o); break;
    case 'crooked_forest': mx(p[0],p[1],fbm(x*1.8,y*1.8,3),o); mx(o,p[2],.8*sm(.66,.76,vw(x*4.5,y*4.5)),o); break;   // sick yellow crowns among the dark ones
    case 'red_forest': mx(p[0],p[1],fbm(x*2,y*2,3),o); mx(o,p[2],.6*sm(.6,.7,fbm(x*2.6+5,y*2.6,2)),o); o[3]=.85-.5*sm(.52,.66,fbm(x*1.5+11,y*1.5,3)); break;   // grey where the bark is gone, and thin where the trees fell
    case 'glow_barrens': mx(p[0],p[1],fbm(x*2,y*2,3),o); mx(o,p[2],.5*sm(.6,.72,fbm(x*2.4+3,y*2.4,3)),o); break;   // a pale crust on black ground
    case 'peat_bog': mx(p[0],p[1],fbm(x*1.6,y*1.6,3),o); mx(o,[86,92,46],.45*sm(.56,.68,fbm(x*2.2+9,y*2.2,3)),o); mx(o,p[2],.9*sm(.66,.74,vw(x*3.4+2,y*3.4)),o); break;   // black mud, moss, and pools as dark as ink
    case 'shift_marsh':{const v=ridged(x*.7+9,y*.95,3); mx(o,[222,140,170],.75*sm(.6,.72,vw(x*6,y*6))*sm(.42,.56,fbm(x*.9+20,y*.9,3)),o);   // the mat of sulkweed, in flower in June,
      mx(o,p[2],.95*sm(.8,.86,v),o); mx(o,[196,190,128],.7*sm(.95,.98,ridged(x*1.1+31,y*1.1,2))*sm(.8,.74,v),o); break;}   // open channels in it, and trails where the leaves have shut behind something
    case 'dry_steppe':{const q=bed(x,y)+.16*(fbm(x*2,y*2,3)-.5), dry=sm(.55,.42,q), pan=Math.max(sm(.55,.62,fbm(x*.8+14,y*.8,3))*sm(.10,.03,M[i])*sm(.6,1,q),dry); mx(p[0],p[1],sm(.35,.65,fbm(x*1.1,y*1.1+5,3)),o); mx(o,[128,126,104],.45*sm(.6,.74,vw(x*7,y*7)),o);   // bare clay, grey wormwood in tufts,
      mx(o,p[2],.8*pan,o); mx(o,[132,114,86],.6*sm(.14,.02,Math.abs(q-.62)),o); mx(o,[226,216,192],.8*dry,o); o[8]=.85*pan; o[7]*=1-pan; break;}   // pale flats where the mud cracked, and the dried lake's bed inside its old shore
    case 'dry_ridge': mx(o,p[2],.5*sm(.55,.7,vw(x*5,y*5)),o); o[3]=.35*sm(.72,.8,vw(x*4+7,y*4)); break;   // gravel and thin grass, with single trees
  }
  return o;
}
const bM=[0,0,0], OW=[0,0,0,0], bB=Array(11).fill(0),bS=[...bB], bZ=[...bB];
const DC=cells(DOMES.map((_,k)=>k),k=>{const {x,y,r}=DOMES[k]; return around(x,y,1.5*r);}), ZC=cells(ZONES_B,z=>z.bb);
function owners(x,y){let a=-1,ta=9,b=-1,tb=9;
  for(const k of cellAt(DC,x,y)){const d=DOMES[k], dx=x-d.x, dy=y-d.y, R=1.5*d.r; if(dx>R||dx<-R||dy>R||dy<-R) continue;
    const t=Math.sqrt(dx*dx+dy*dy)/d.r; if(t<ta){b=a;tb=ta;a=k;ta=t;} else if(t<tb){b=k;tb=t;}}
  OW[0]=a;OW[1]=ta;OW[2]=b;OW[3]=tb; return OW;}
// how much of a dome's secondary biome shows here: the rim of an inward dome, the side the rain falls on, relief, coast, or patches
const SECOND=new Map(DOMES.map(d=>{const s=d.second; return [d,SEAB(d.biome)||!s||SEAB(s)||s==='violet_mire'?'':d.inward?'rim':d.rain!=null?'lee':   // mires come only from their zones
  /alpine|taiga|cloud_highland|karst_spires|cloud_forest/.test(s)?'high':/mangrove|thorn_scrub/.test(s)?'coast':'patch'];}));
function secW(d,t,x,y,i){const where=SECOND.get(d); return !where?0:where==='rim'?sm(...d.core||[.5,.9],t+.3*(fbm(x*.3+d.x,y*.3+d.y,3)-.5)):where==='high'?sm(.08,.16,M[i])
    :where==='coast'?sm(1.3,.8,dSea[i]):where==='lee'?sm(-.12,.2,((x-d.x)*Math.cos(d.rain)+(y-d.y)*Math.sin(d.rain))/d.r+.5*(fbm(x*.4,y*.4,3)-.5)):sm(.58,.64,fbm(x*.25+d.x,y*.25+d.y,3));}
// a dome's land colour: its biome, turned toward the dome's own tint and as wooded as it says, and its secondary where secW calls for it (the heart is painted in hearts.js)
const dye=(o,c)=>{const l=.6+.4*lumOf(o)/lumOf(c); for(let j=0;j<3;j++) o[j]+=(c[j]*l-o[j])*c[3];};   // the biome's own light and dark stay
function domeLand(k,t,x,y,i,h,o){
  const d=DOMES[k], w=secW(d,t,x,y,i), c=d.tint;
  bioCol(biomeOf(d,true),x,y,i,h,d,t,o);
  if(c) dye(o,c);
  if(d.cover!=null) o[3]=cl(o[3]*d.cover);
  if(w>0){bioCol(d.second,x,y,i,h,d,t,bS); if(d.tint2) dye(bS,d.tint2); mixAll(o,bS,w,o);}
  return o;
}
// the biome a point shows: the last zone over it, else the secondary where it wins, else the primary
function biomeAt(x,y,i=pix(x,y)){if(tilled(x,y,i)>.5) return 'farmland'; const [a,t]=owners(x,y), d=DOMES[a]; if(a<0) return latBiome(y);
  const zn=LIFE[i]>.3&&cellAt(ZC,x,y).findLast(z=>shapeW(z,x,y,z.edge)>.5); return zn?zn.id:secW(d,t,x,y,i)>.5?d.second:biomeOf(d,true);}
function landBiome(x,y,i,h,o){
  const [a,ta,b,tb]=owners(x,y); if(a<0) return bioCol(latBiome(y),x,y,i,h,{x,y,r:1},1,o);
  domeLand(a,ta,x,y,i,h,o);
  const q=INK[i]; if(q>0){const c=DOMES[a].form.ink, bare=1-q*(1-(c[3]||0)); mx(o,c,.92*q,o); o[3]*=bare; o[7]*=bare; o[9]*=bare;}   // what the landform lays bare (forms.js); a fourth value in ink says how much still grows on it
  if(b>=0&&tb-ta<.15){const w=.5*(1-sm(0,.15,tb-ta+.08*(fbm(x*.3,y*.3,2)-.5))); if(w>0) mixAll(o,domeLand(b,tb,x,y,i,h,bB),w,o);}
  if(LIFE[i]>.3) for(const z of cellAt(ZC,x,y)){const w=shapeW(z,x,y,z.edge); if(w>0){const wet=o[9]; mixAll(o,bioCol(z.id,x,y,i,h,DOMES[a],ta,bZ),w,o); if(z.id==='marsh') o[9]=w>.5?bZ[9]:wet;}}
  const f=tilled(x,y,i); if(f>0) mixAll(o,bioCol('farmland',x,y,i,h,DOMES[a],ta,bZ),f,o);
  return o;
}
// What is underfoot, told from what was just painted there, so the hover card and the Going layer say what the picture shows. The
// workers leave it for every texel in UNDER (terrain.js): the entry of GROUNDS (made.js), and in the high byte its kind of going.
// rock, snow, wood, sand: how much of each was painted, c: the colour's other numbers, waste: the kind of Dead Land
const GROUND_KEYS=[null,...Object.keys(GROUNDS)], GOING_KEYS=Object.keys(GOING);
function underfoot(x,y,i,rock,snow,wood,sand,c,waste){
  const steep=M[i]>.12; let key, way;
  if(M[i]>.3) key='high'; else if(snow>.5) key='snow';
  else if(LIFE[i]<=.3) key=rock>.5?'rock':waste;
  else { const id=biomeAt(x,y,i), d=DOMES[owners(x,y)[0]], own=id===biomeOf(d,true); key=id;
    if(rock>.5&&c[10]<.5) key='rock'; else if(own&&d.laid&&INK[i]>.4) way=d.laid; else if(own&&d.way) way=d.way;
    else if(sand>.5) key='dunes'; else if(WOODED.has(id)&&wood<.35) key='glade'; }
  way??=GROUNDS[key].way; if(steep&&way==='open') way='rough';
  return GROUND_KEYS.indexOf(key)|GOING_KEYS.indexOf(way)<<8; }
});
