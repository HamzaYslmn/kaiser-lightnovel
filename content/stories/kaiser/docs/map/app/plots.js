part(function(){
// ---------- plots ----------
// The ground and the water each settlement works, drawn as what it is: strips of grain, garden beds, orchards, paddies,
// boats. What grows comes from the crops, herds and fish of its entry in data/ and nowhere else; only the spot is worked out here,
// by the rules of world-map.md (Where people live). A goods mark for the same crop (data/resources.js) fixes the spot.
const PLOTS=[];   // {x, y, r, tip}: hover.js answers inside r
const PLOT_Z=3.5;   // the detail they come in at
{
  // [how it is drawn, its name, the crops it takes, its size where it is not a field's]: the first that fits. What grows under a
  // roof of rock is not drawn. The mana plants (world/crops.md) are a few beds or trees, never a field
  const CROPS=[['',null,/mushroom|dupsop/],['mana','Mana garden',/modrak/,.45],['tree','Lunetta trees',/lunetta/,.45],
    ['paddy','Rice paddies',/rice/],['cane','Sugar cane',/cane/],['palm','Palm grove',/^dates|coconut|banana|palms/],
    ['tree','Orchard',/(?<!pine)apple|pear|peach|plum|cherr|apricot|orange|bergamot|lemon|fig|medlar|murven|olive|almond|walnut|pomegranate|mango|papaya|coffee|cocoa|orchard/],
    ['vine','Vines and hops',/grape|hops|pepper/],['bed','Melon beds',/melon/],
    ['grain','Fields',/wheat|rye|barley|oats|millet|maize|sesame|hay|flax|hemp/],['bed','Garden beds',/./]];
  const GRAZERS=/sheep|goat|cow|cattle|reindeer|camel|buffalo|oxen|mule|donkey/i, INLAND=/river|mere|trout|salmon|carp/, SEEN=/^(fish|hoof|antler|herd)$/;
  const sort=text=>CROPS.find(([,,words])=>words.test(text)), items=text=>text.replace(/,? (in|on|under|for|at) [^;,]*/g,'').split(/, | and |; /);
  const R=rng(6151), TURN=2*Math.PI, pick=list=>list[Math.floor(R()*list.length)], placed=[], homes=[...TOWNS,...FORTS,...VILLAGES];
  // the points of the roads and rivers round the place being worked on: testing the whole world's took 0.6 s (measured)
  const dense=lines=>lines.flatMap(q=>q.slice(1).flatMap((b,i)=>{const a=q[i], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05); return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}));
  const ROADS=dense(PATHS.filter(p=>!/lane|river/.test(p.kind)).map(p=>p.pts)), STREAMS=RIV.flat(); let roads, streams;
  const close=(pts,x,y,r)=>pts.some(p=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-y)<r), round=(x,y)=>{roads=ROADS.filter(p=>close([p],x,y,2.5)); streams=STREAMS.filter(p=>close([p],x,y,2.5));};
  const afloat=(x,y)=>{const i=pix(x,y); return !land[i]&&dLand[i]>.15;}, wet=(x,y)=>MERES.some((q,k)=>inBox(LBOX[k],x,y)&&pip(q,x,y))||close(streams,x,y,.12);

  // ---- how each looks. True size where a screen can show it: 1 unit is 20 km, so a parcel is under 2 km
  // long. Trees, melons and boats are signs, larger than life, and fade out past detail 24. Worked land is many small parcels that stop at water, road and rock ----
  const LEAVES={olive:'#8a9a76',lemon:'#4c7a35',orange:'#457433',bergamot:'#4f7d3a',murven:'#4a5a3a',peach:'#64863f',fig:'#6d8745',almond:'#7d9160',lunetta:'#6f9684'},
    FRUIT={lunetta:'#dfe8f4',lemon:'#c9b94e',orange:'#cf8a35',bergamot:'#b7b85a',apple:'#c8583f',peach:'#d99a72',apricot:'#d6a052',cherr:'#a53b3f',plum:'#6a4f80',pomegranate:'#b8453f',mango:'#cf9a45',murven:'#7a4a8a',watermelon:'#3c5c30',melon:'#c6b86a'};
  const CROP={grain:[['#bfa95f','#b39c54'],['#879650','#939f58'],['#857a52','#7c744e']],bed:[['#6f9a45'],['#86a452'],['#557f3c'],['#7a6242']],mana:[['#6f9a72'],['#83a593'],['#8a93ae'],['#5f8f56']],cane:[['#7ba546'],['#93b954']],paddy:[['#86aea2'],['#7aa39a'],['#8ab066'],['#79a458']]};
  const CELL={grain:.056,bed:.034,mana:.03,vine:.07,cane:.06,paddy:.05,tree:.034,palm:.042};
  const field=(x,y,r,kind,crop)=>{ const paint=cover(x,y,1.3*r,PLOT_Z), turn=R()*TURN, c=Math.cos(turn), s=Math.sin(turn), w=CELL[kind], n=Math.ceil(1.2*r/w), p1=R()*TURN, p2=R()*TURN;
    const beds=kind==='bed'||kind==='mana', earth=paint({fill:beds?'#7d6b45':'#98a05c'}), fruit=Object.keys({...LEAVES,...FRUIT}).find(f=>crop.includes(f)), woody=kind==='tree'||kind==='palm', shade=woody&&paint({fill:'rgba(18,26,12,.4)',sign:true}), box=(fill,u,v,a,b,quarter=0)=>block(paint({fill}),u,v,a,b,turn+quarter);
    for(let i=-n;i<=n;i++) for(let j=-n;j<=n;j++){ const a=Math.atan2(j,i), rim=r*(.95+.13*Math.sin(2*a+p1)+.1*Math.sin(3*a+p2)); if(Math.hypot(i,j)*w>rim) continue;
      const jog=woody?.012*(R()-.5):0, u=x+(i*c-j*s)*w+jog, v=y+(i*s+j*c)*w+jog; if(!meadow(u,v)||M[pix(u,v)]>.22||close(roads,u,v,w/2+.012)) continue;
      if(woody||beds||kind==='vine') block(earth,u,v,1.04*w,1.04*w,turn);   // cleared of the wild trees
      if(kind==='grain'){ const inks=pick(CROP.grain), across=R()<.5?TURN/4:0, q=turn+across; for(let k=-1;k<2;k++) box(pick(inks),u-Math.sin(q)*.0178*k,v+Math.cos(q)*.0178*k,.053,.0165,across); }   // three strips to a furlong: ripe, green or fallow
      else if(kind==='vine') for(let k=-1;k<2;k++) box('#4f7a36',u-s*.021*k,v+c*.021*k,.064,.009);
      else if(woody){ const leaf=kind==='palm'?'#4f8040':LEAVES[fruit]||'#527d38'; dot(paint({fill:'rgba(30,38,18,.55)'}),u+.0015,v+.002,.0065); dot(paint({fill:leaf}),u,v,.006);   // the grove itself, then its signs
        dot(shade,u+.004,v+.006,.0115); dot(paint({fill:kind==='palm'?'#5c9145':FRUIT[fruit]&&R()<.1?FRUIT[fruit]:leaf,sign:true}),u,v,.011); }
      else { box(pick(CROP[kind])[0],u,v,w*.88,w*(beds?.7:.86)); if(FRUIT[fruit]&&R()<.4) dot(paint({fill:FRUIT[fruit],sign:true}),u,v,.007); } } };   // melons lie on their beds
  // boats a little way apart. No beasts: at a pixel each they would be 150 m long, so a pasture has its icon and its note alone
  const scatter=(x,y,from,to,count,fits,draw)=>{ const paint=cover(x,y,to+.1,6); for(let tries=5*count,left=count;tries&&left;tries--){ const a=R()*TURN, d=from+(to-from)*R(), u=x+d*Math.cos(a), v=y+d*Math.sin(a); if(fits(u,v)){draw(paint,u,v,R()<.5?1:-1); left--;} } };
  const boat=(paint,u,v,way)=>{ trace(paint({fill:'#2b1d14',sign:true}),[[u-.02,v],[u+.02,v],[u+.012,v+.009],[u-.012,v+.009]]); trace(paint({fill:'#f4ead0',sign:true}),[[u,v-.032],[u+.018*way,v-.005],[u,v-.005]]); };
  const near=(o,x,y,r)=>(o.x-x)**2+(o.y-y)**2<r*r;   // Math.hypot here cost a quarter of the section (72 ms, now 52)
  const meadow=(x,y)=>dry(x,y)&&LIFE[pix(x,y)]>.5&&!wet(x,y);
  const snowy=(x,y)=>{const i=pix(x,y), g=grp[i], v=plin(YK,y,1,0); return snowAt(g,unwarpX(x,band(v)),v,Hh[i],rockAt(g,Hh[i]))>.12;}, tilled=(x,y)=>meadow(x,y)&&!snowy(x,y);

  // ---- where: the best of some spots round the settlement. Never deeper in the dome than the settlement or the last seventh ----
  const site=(p,r,reach,fits,cost,tries=60)=>{ const [a,t]=owners(p.x,p.y), deep=a<0||DOMES[a].heart==='held'?0:Math.min(t-.05,.86); let best=null, least=1e9;
    for(let k=0;k<tries;k++){ const q=R()*TURN, d=.16+r+(reach-.16-r)*Math.sqrt(R()), x=p.x+d*Math.cos(q), y=p.y+d*Math.sin(q);
      if(placed.some(o=>near(o,x,y,o.r+r))||homes.some(o=>o!==p&&near(o,x,y,r+.15))) continue;
      const [b,u]=owners(x,y); if(b===a&&u<deep) continue; const c=d+cost(x,y); if(c<least&&fits(x,y)){least=c; best=[x,y];} }
    return best; };
  const plot=(x,y,r,name,p,what)=>{ placed.push({x,y,r}); PLOTS.push({x,y,r,tip:head(name,p.name)+what.join(', ').replace(/^./,l=>l.toUpperCase())}); };
  const missing=[];

  for(const p of homes){ const {name,kind='village',crops,herds,fish}=p, big=kind==='capital'?1:kind==='town'?.7:.4, reach=.5+.75*big, marks=(kinds,far)=>RESOURCES.filter(q=>kinds.test(q.kind)&&Math.hypot(q.x-p.x,q.y-p.y)<far);
    round(p.x,p.y);
    // fields and gardens
    const by=new Map(); for(const crop of crops?items(crops):[]){const c=sort(crop); if(c[0]) by.set(c,[...by.get(c)||[],crop]);}
    const fits=(r,look)=>{const firm=/paddy|cane|palm/.test(look)?tilled:(x,y)=>!/mangrove|marsh|mire/.test(biomeAt(x,y))&&tilled(x,y);   // only rice, cane and palms stand in a swamp
      return (x,y)=>M[pix(x,y)]<.22&&!close(roads,x,y,.8*r)&&!RESOURCES.some(q=>near(q,x,y,r+.08))&&[[0,0],[-r,-r],[r,-r],[r,r],[-r,r]].every(([a,b])=>firm(x+a,y+b));};   // the cheap tests first
    for(let k=0;k<5;k++) for(const [c,what] of by){ const [look,title,,size]=c, grain=look==='grain', count=size?1:Math.max(1,Math.round((grain?5:3)*big)); if(k>=count) continue;   // each kind gets its first plot before any gets a second
      const dear=(x,y)=>2*M[pix(x,y)]-(biomeAt(x,y)==='farmland'?.4:0)-(/paddy|cane/.test(look)&&close(streams,x,y,.5)?.5:0), mark=!k&&marks(/crop|fruit|pepper|mana/,1.3).find(q=>sort(q.name.toLowerCase())===c);
      let r=(grain?.21:.17)*(size||1)*(.7+.4*big), at=mark&&[[0,1],[1,.6],[-1,.6],[0,-1]].map(([a,b])=>[mark.x+a*(r+.12),mark.y+b*(r+.12)]).find(at=>fits(r,look)(...at))||site(p,r,reach,fits(r,look),dear);   // beside its goods mark, so the icon does not hide it
      if(!at&&!k){r*=.6; at=site(p,r,reach+.8,fits(r,look),dear);}   // no room for a full one: a small one, a little farther
      if(at){field(...at,r,look,what[Math.floor((k+R())/count*what.length)]); plot(...at,r,title,p,what);} else if(!k) missing.push(name+': '+what); }   // one crop to a plot, spread over the whole list
    // herds that graze; pigs and hens live in the yards
    const grazing=herds?items(herds).filter(h=>GRAZERS.test(h)):[];
    if(grazing.length&&!marks(/herd/,1.3).length){ const at=site(p,.2,reach+.35,meadow,()=>0);
      if(at) plot(...at,.24,'Pasture',p,grazing); else missing.push(name+': '+grazing); }
    // the sea they fish, close to home; river and lake fish have marks of their own
    const catches=fish?items(fish).filter(f=>!INLAND.test(f)).map(f=>f==='sea'?'sea fish':f):[];
    if(catches.length){ const known=marks(/fish/,3.2).find(q=>afloat(q.x,q.y)&&homes.every(o=>o===p||!o.fish||Math.hypot(o.x-q.x,o.y-q.y)>=Math.hypot(p.x-q.x,p.y-q.y)));
      const at=known?[known.x,known.y]:site({x:p.x,y:p.y},.3,2.6,(x,y)=>afloat(x,y)&&dLand[pix(x,y)]>.3,(x,y)=>-2*SEA[pix(x,y)],240);
      if(at){if(!known) scatter(...at,0,.32,4,afloat,boat); plot(...at,.4,'Fishing water',p,catches);} else missing.push(name+': '+catches); } }

  // the grounds that have a mark: the wild herds, the pastures and the fishing banks; the ground round the mark answers with its note
  for(const {name,x,y,kind} of [...NATURE,...RESOURCES]) if(SEEN.test(kind)){ const boats=kind==='fish'; if(boats&&!afloat(x,y)) continue;
    if(boats) scatter(x,y,.28,.85,5,afloat,boat); const m=MARKS.find(m=>m.x===x&&m.y===y&&m.tip.includes(name)); PLOTS.push({x,y,r:.9,tip:m.tip}); }
  if(missing.length) console.warn('no ground found for '+missing.join(' | '));
  PLOTS.sort((a,b)=>a.r-b.r);   // the smaller answers first
}
const plotAt=(x,y)=>SHOW.marks&&view.detail>=PLOT_Z&&PLOTS.find(p=>Math.hypot(p.x-x,p.y-y)<p.r);
});
