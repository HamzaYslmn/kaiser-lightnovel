part(function(){
// ---------- places ----------
// Everything the map marks, worked out once from data/ and the rendered ground.
// MARKS: {x, y, z: the detail it appears at, svg, pictured: the map draws the thing itself, so no icon, tip: hover html, more: what the side panel adds to it, realm, r: extra reach, layer: the switch it obeys (marks.js),
// name: {text, style, dx, z, what: its kind, for search.js}}.
// GROUND: what settlements cover: {x, y, r, z, paints: [{path, fill | stroke, width}]}.
const MARKS=[], GROUND=[];
const OWNER_KIND={dwarf:'dwarves',human:'humans',desert:'humans',elf:'elves',beast:'beastmen, no state',synthora:'Synthora'};
const WAY_KIND={road:'trade road',track:'mule track',path:'footpath',lane:'sea lane',river:'river run'};
const ownerOf=realm=>realm?`${REALMS[realm].name} · ${OWNER_KIND[REALMS[realm].people]}`:'Unheld';
const head=(name,kind)=>`<b>${name}</b> <i>· ${kind}</i><br>`;   // the first line of a note
const ownLine=text=>`<br><span class="own">${text}</span>`;
// what a place lives on, by class: the labels of an entry in places/settlements.md, and their names in the side panel
const GOODS={'On the land':{crops:'Crops',herds:'Herds',wild:'Gathered'},'Under the ground':{ore:'Ore',mana:'Crystal, resin',stone:'Stone, earth',water:'Water'},
  'Hunting and fishing':{game:'Game',fish:'Fish'},'Trade':{makes:'Makes',sells:'Sells',buys:'Buys'}};
const facts=list=>list.map(([key,text])=>`<div class="g"><span class="k">${key}</span><span>${text}</span></div>`).join('');   // rows of the side panel
const goods=place=>Object.entries(GOODS).map(([group,kinds])=>{const rows=facts(Object.keys(kinds).filter(k=>place[k]).map(k=>[kinds[k],place[k]])); return rows&&`<h4>${group}</h4>${rows}`;}).join('');
console.assert([...TOWNS,...FORTS,...VILLAGES].every(p=>p.known&&goods(p)),'a place lacks its known line or its goods');
const more=(note,place)=>`<p>${note}</p>${goods(place)}`;   // what the side panel adds to the hover note of a settlement
const km=u=>Math.round(u*20).toLocaleString('en')+' km';   // map units as a distance
const walk=(pts,f)=>pts.forEach(([x,y],j)=>f(x,y,j?Math.hypot(x-pts[j-1][0],y-pts[j-1][1]):0));   // f(x, y, the way since the last point)
const nearLine=(lines,x,y,r)=>lines.find(q=>q.some(p=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-y)<r&&Math.hypot(p[0]-x,p[1]-y)<r));
const dry=(x,y)=>{const i=pix(x,y); return land[i]&&grp[i]!==GS;};
// a patch of ground to paint, within r of x, y, from the detail z on; the shapes of one colour share a path
const cover=(x,y,r,z)=>{const paints=[]; GROUND.push({x,y,r,z,paints});   // a paint with sign is larger than life and fades out past detail 24
  return style=>{let p=paints.find(q=>q.fill===style.fill&&q.stroke===style.stroke); if(!p) paints.push(p={path:new Path2D(),...style}); return p.path;};};
const dot=(path,x,y,r)=>{path.moveTo(x+r,y); path.arc(x,y,r,0,7);};
const block=(path,x,y,w,h,turn=0)=>{const c=Math.cos(turn), s=Math.sin(turn); [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],j)=>{const u=a*w/2, v=b*h/2; path[j?'lineTo':'moveTo'](x+u*c-v*s,y+u*s+v*c);}); path.closePath();};
// rivers take their names from the RIVERS points: the traced river nearest each point
const RIVER_NAME=new Map();
for(const {name,x,y,note} of RIVERS){ let best=null, reach=1.5;
  for(const q of RIV) for(const p of q){const d=Math.hypot(p[0]-x,p[1]-y); if(d<reach){reach=d; best=q;}}
  if(best&&!RIVER_NAME.has(best)) RIVER_NAME.set(best,[name,note]); }
{
  const add=(x,y,z,svg,tip,name=null,r=0,more='',realm='',layer=name?.style==='find'?'finds':'marks')=>MARKS.push({x,y,z,svg,tip,name,r,more,realm,layer});
  const label=(text,dx,style,z,what)=>({text,dx,style,z,what});
  const TURN=2*Math.PI, FIELD='rgba(186,172,98,.45)', PALMS='rgba(70,120,60,.55)', WALL='rgba(214,198,160,.6)';

  // a house, or a block of them in a town: a ridged roof in the colour of its people, the side away from the sun in shade. slant() keeps that side to the southeast
  const ROOF={human:['#bd6a4d','#8c4636'],dwarf:['#8d9860','#667046'],elf:['#6aa263','#48784b'],desert:['#e2be86','#b48f5b'],beast:['#a37d54','#775839'],synthora:['#8fd3ca','#5b9c96']}, slant=q=>(q/2-.375)*TURN;
  const roof=(paint,people,x,y,w,h,turn)=>{ const [lit,dim]=ROOF[people]; block(paint({fill:lit}),x,y,w,h,turn); block(paint({fill:dim}),x-Math.sin(turn)*h/4,y+Math.cos(turn)*h/4,w,h/2,turn); };

  // what a settlement covers on the ground, the whole of it and not one building: a city within its wall is 12 km across, a town 6, a
  // village's houses and cleared land 2, a fort's yard stands in the 2 km that live off it. Beastmen pitch hide huts and raise no wall.
  // What it farms, herds and fishes is in plots.js
  const footR=rng(4242), SIZE={capital:.3,town:.15,port:.1,gather:.1,mine:.08,oasis:.1,enclave:.1,crystal:.08,fort:.05,village:.04};
  const footprint=(x,y,kind,people)=>{ const r=SIZE[kind]||.08, R=footR, fort=kind==='fort', open=people==='beast'||fort||kind==='village', paint=cover(x,y,1.5*r,3.5), spot=(a,d)=>[x+Math.cos(a)*d,y+Math.sin(a)*d];
    // the river through it: no house or square lies on the water, and in a walled town it is drawn again over the paving
    const beds=COURSE.filter(q=>segD(q,x,y,false)<1.2*r), wet=(u,v,gap)=>beds.some(q=>segD(q,u,v,false)<gap);
    const house=(u,v,...as)=>{ if(!wet(u,v,.008)) roof(paint,people,u,v,...as); };
    const ring=(n,from,to)=>[...Array(n)].map((_,k)=>spot(k/n*TURN+.785,r*(from+(to-from)*R()))), wall=fort?ring(4,.4,.4):ring(9,.8,1.15);
    if(open) trace(paint({fill:'rgba(178,164,104,.34)'}),chaikin(ring(9,.95,1.45),3));
    if(people!=='beast'&&kind!=='village'){ trace(paint({fill:WALL}),wall); for(const q of beds){ const p=smoothOpen(q,3).filter(p=>pip(wall,p[0],p[1])); if(p.length) line(paint({stroke:'#2f7490',width:p[0][4]}),p); } trace(paint({stroke:'#2e241c',width:r*(fort?.03:.06)}),wall); }
    const ways=[...RIV,...PATHS.map(p=>p.pts)].filter(q=>segD(q,x,y,false)<1.2*r), free=(p,gap)=>dry(...p)&&ways.every(q=>segD(q,...p,false)>gap);   // no house stands in a river or on a road
    if(open){ for(let k=fort?9:16;k;k--){ const p=spot(R()*TURN,r*(fort?.55+.4*R():.85*Math.sqrt(R()))), turn=slant(R()); if(free(p,.006)) house(...p,.011,.007,turn); } return; }
    // a town: the keep on its square, round it quarters whose streets each run their own way, with avenues between them
    const keep=[[x,y],...[...Array(24)].map((_,k)=>spot(k/12*TURN,(k<12?.21:.55)*r))].find(p=>free(p,.16*r)&&!wet(...p,.3*r))||[x,y],
      square=wet(x,y,.3*r)?keep:[x,y];
    const mid=slant(R()), quarters=[...Array(Math.round(3+10*r))].map((_,k,all)=>({at:spot((k+R())/all.length*TURN,r*(.3+.4*R())),turn:slant(R())})), far=([u,v],q)=>Math.hypot(u-q.at[0],v-q.at[1]);
    for(const q of quarters){ const c=Math.cos(q.turn), s=Math.sin(q.turn); for(let u=-2*r;u<2*r;u+=.021) for(let v=-2*r;v<2*r;v+=.0155){ const p=[q.at[0]+u*c-v*s,q.at[1]+u*s+v*c], own=far(p,q);
      if(Math.hypot(p[0]-square[0],p[1]-square[1])<.32*r||!pip(wall,...p)||segD(wall,...p)<.013||quarters.some(o=>o!==q&&far(p,o)**2-own**2<.024*far(o.at,q))||!free(p,.013)||R()<.1) continue;
      house(...p,.0165*(.75+.3*R()),.0105*(.8+.25*R()),q.turn); } }
    block(paint({fill:'rgba(240,230,200,.6)'}),...square,.48*r,.48*r,mid); for(const look of [{fill:'#c3b088'},{stroke:'#4a3a2a',width:.02*r}]) block(paint(look),...keep,.27*r,.27*r,mid); };

  // ---- named places ----
  for(const t of TOWNS){ const {name,means,x,y,kind,realm,known,note,zoom=1.8}=t, people=REALMS[realm].people, capital=kind==='capital', gloss=[capital&&'capital',means&&`"${means}"`].filter(Boolean).join(', ');
    footprint(x,y,kind,people);
    add(x,y,capital?0:1,icon(people,kind,realm),`<b>${name}</b>${gloss&&` <i>· ${gloss}</i>`}<br>${known}${ownLine(ownerOf(realm))}`,capital?label(name,1.1,'cap',0,kind):label(name,.9,'town',zoom,kind),0,more(note,t),realm); }
  for(const {x,y,state,size,note} of VOLCANOES) add(x,y,1,volcIcon(state,size),`<b>Volcano</b> <i>(${state})</i><br>${note}`,null,.2*size);
  const RES_KIND={cave:'crystal cave',blue:'blue crystal',echo:'echo crystal',iron:'iron',copper:'copper',gold:'silver and gold',brass:'brass earth',tin:'tin',
    stone:'quarry',clay:'clay',sand:'sand',earth:'earths and colours',coal:'coal',obsidian:'obsidian',sulphur:'sulphur',salt:'salt',hot:'hot spring',spring:'spring',
    crop:'crop',fruit:'orchard',pepper:'pepper',dye:'dye plant',herb:'healing herbs',mana:'mana plant',nut:'nuts',gum:'gum, tar and pitch',mushroom:'mushrooms',honey:'honey and wax',timber:'timber',charcoal:'charcoal',peat:'peat',
    herd:'pasture',fur:'trapping and hunting',bird:'birds',fish:'fishing ground',shore:'gathered from the sea',kelp:'kelp',seal:'seals',whale:'whaling ground'};
  for(const {name,x,y,kind,zoom,note} of RESOURCES) add(x,y,zoom,ICON.res(kind),head(name,RES_KIND[kind])+note,label(name,.6,'find',zoom+.6,RES_KIND[kind]));
  for(const {name,x,y,kind,what,zoom,note,size} of NATURE){ add(x,y,zoom,sightIcon({kind,what}),head(name,what)+note,label(name,.6,'find',zoom+.6,what),size); if(size){const m=MARKS.at(-1); m.pictured=true; Object.assign(m.name,{x:x+size,dx:.1});} }   // size: half the width of what ground.js draws there
  for(const {name,x,y,note} of DEEP) add(x,y,2.4,ICON.deep(),head(name,'way into the underground')+note,label(name,.75,'wild',3,'way below'));
  for(const {name,x,y,size,zoom,note} of SKY){const main=size==='main'; add(x,y,zoom,ICON.sky(main),head(name,'sky islands')+note,main?label(name,1.9,'wild',1.6,'sky islands'):null,main?.8:0,facts(Object.entries(SKY_FACTS)));}
  for(const {name,x,y,note} of MIRES) add(x+.5,y+.1,1,ICON.mire(),head(name,'violet mire')+note,null,.6);
  for(const {name,x,y,kind,note} of WILD){const camp=kind==='camp';
    add(x,y,camp?1.8:1.4,ICON[kind](),head(name,camp?'seasonal camp':'ruin')+`${note}${ownLine(camp?'Comes and goes':'Wild')}`,label(name,.75,'wild',2.6,kind));}
  for(const p of FORTS){const {name,means,x,y,realm,known,note,kind='fort'}=p, people=REALMS[realm].people; footprint(x,y,'fort',people);
    add(x,y,1.8,icon(people,kind,realm),head(name,`${kind==='watch'?'watchtower':kind}, "${means}"`)+`${known}${ownLine(ownerOf(realm))}`,label(name,.75,'vil',3,kind==='watch'?'watchtower':'fort'),0,more(note,p),realm);}
  for(const p of VILLAGES){const {name,means,x,y,realm,known,note}=p, people=REALMS[realm].people; footprint(x,y,'village',people);
    add(x,y,2.6,icon(people,'village'),head(name,`village, "${means}"`)+`${known}${ownLine(ownerOf(realm))}`,label(name,.5,'vil',3.4,'village'),0,more(note||`On the rim of ${DOMES[owners(x,y)[0]].name}.`,p),realm);}

  // ---- hamlets ----
  // Unnamed, a few houses. Nobody lives without a wall to run to, so they stand only round a city, port or
  // fort, a few each and the closer the likelier, on the ground the named villages were placed by: the outer edge of a dome or
  // outside it (a held one past its heart), no steep slope, water or fields. Half come in at detail 4.5, the rest at 7.
  const settled=[...TOWNS,...VILLAGES,...WILD,...FORTS].map(t=>[t.x,t.y]), hamlets=[], free=(list,x,y,r)=>list.every(p=>Math.hypot(p[0]-x,p[1]-y)>=r);
  { const R=rng(9173), big=/capital|town/, BAD=/mire|marsh|blight|lava|geyser|karst|crystal|glass|salt|badlands|rime|fungal|hive/;
    const shelters=[...TOWNS.filter(t=>t.realm!=='synthora'&&t.kind!=='mine').map(({name,x,y,kind,realm})=>({name,x,y,realm,count:big.test(kind)?6:3,reach:big.test(kind)?1.6:1})),
      ...FORTS.map(({name,x,y,realm})=>({name,x,y,realm,count:1,reach:.8}))];
    const meres=MERES.map(q=>({q,box:bounds(q,.4)}));
    const landLife=(people,id,farm)=>people==='elf'?['Elven hamlet','Halls under the trees, with nuts, mushrooms and fish drying under the eaves.']:people==='beast'?['Clan huts','A few families, their gardens and their animals.']
      :people==='desert'?['Well hamlet','Mud houses, date palms and goats round one good well.']:id==='farmland'||/woodland|savanna/.test(id)&&farm?['Farming hamlet','A few houses and the strips its people can work.']
      :/forest|taiga|woodland/.test(id)?['Woodcutters\' hamlet','Log houses, stacked timber, rye between the stumps.']:['Herders\' hamlet','Stone folds, hay and a few houses.'];
    for(const s of shelters) for(let tries=80,left=s.count;tries&&left;tries--){
      const q=R()*6.283, far=.35+(s.reach-.35)*R(), x=s.x+far*Math.cos(q), y=s.y+far*Math.sin(q), luck=R(), i=pix(x,y), beach=dSea[i]<.5;
      if(!dry(x,y)||cov[i]<1||LIFE[i]<(beach?.45:.6)||M[i]>(beach?.17:.1)) continue;
      const [a,t]=owners(x,y); if(t<(DOMES[a].heart==='held'?.4:.86)||!free(hamlets,x,y,.3)||!free(settled,x,y,.3)) continue;
      const lakes=meres.filter(m=>inBox(m.box,x,y)).map(m=>m.q), id=biomeAt(x,y); if(lakes.some(q=>pip(q,x,y))||BAD.test(id)) continue;
      const sea=beach&&[0,1,2,3,4,5,6,7].some(k=>{const j=pix(x+.8*Math.cos(k*.785),y+.8*Math.sin(k*.785)); return !land[j]&&SEA[j]>.05;});
      const shore=lakes.some(q=>segD(q,x,y)<.3), bank=nearLine(RIV,x,y,.7);
      if(bank&&Math.min(...bank.map(q=>Math.hypot(q[0]-x,q[1]-y)-q[2]/2))<.08||!(sea||shore||bank||/farmland|desert/.test(id))) continue;
      hamlets.push([x,y]); left--; const people=REALMS[s.realm].people, z=luck<.5?8:11;
      const [name,note]=sea||shore?[people==='beast'?'Fishing huts':'Fishing hamlet',`Boats on the ${shore?'lake':'beach'}, nets on poles, a smokehouse.`]:landLife(people,id,R()<.6);
      const houses=3+(R()*5|0), paint=cover(x,y,.2,z); const scatter=(r,draw)=>{const q=R()*TURN; draw(x+Math.cos(q)*r,y+Math.sin(q)*r,q/TURN);};
      if(people!=='elf'&&!(sea&&id!=='farmland')) for(let k=0;k<4;k++) {const d=.05+.06*R(), w=.035+.03*R(); scatter(d,(u,v)=>paint({fill:people==='desert'?PALMS:FIELD}).rect(u,v,w,w*.6));}
      for(let k=0;k<houses;k++) scatter(.01+.03*R(),(u,v,q)=>roof(paint,people,u,v,.01,.0065,slant(q)));
      add(x,y,z,hut(people),head(name,'unnamed, a few houses')+`${note}<br><span class="k">Shelter</span> ${s.name}, ${Math.max(5,Math.round(far*4)*5)} km`); } }

  // ---- who is out on the ways: each stands on its road, lane or river and faces along it ----
  for(const {on,at,kind,who,note} of TRAFFIC){ const {pts}=PATHS.find(p=>p.name===on), j=Math.round(at*(pts.length-1)), [x,y]=pts[j], svg=ICON.traveller?.(kind)||'';
    add(x,y,1.5,pts[Math.min(j+3,pts.length-1)][0]<x?`<g transform="scale(-1 1)">${svg}</g>`:svg,head(who,on)+note,null,0,'','','ways'); }

  // ---- where Kaiser is, by chapter (made.js): a layer of its own, off until asked for. The tip of the pin stands on the place ----
  for(const {from,to,name,x,y,guess} of KAISER){ const ch=from<to?`${from}-${to}`:from, now=to===KAISER.at(-1).to;
    add(x,y,0,ICON.pin(ch,now),head('Kaiser',`chapter ${ch}${now?', now':''}`)+name+ownLine(guess?'Placed by what the chapter says':'As marked on the map'),null,.01,'','','kaiser'); }   // the reach puts his note before the place's own

  MARKS.sort((a,b)=>b.z-a.z);   // minor marks first, so towns and capitals draw over them
}
});
