part(function(){
// ---------- hearts ----------
// What lies at each Mana Well, one picture a well. Nobody has seen a wild heart and come back, so a picture shows how the land
// behaves round it (trails that only go in, a ring of dead trees, ground pushed up from below) and never what is down there.
// Each is painted round 0,0 with a radius of 1, traces out to 1.5, from q, its own random numbers, so every render agrees.
// The sun is in the northwest. HEARTS gives the true width in km of that radius-1 body: the map draws it to scale.
{ const TURN=6.283, rgba=(rgb,a)=>`rgba(${rgb},${a})`; let ctx;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)), polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
const moved=(poly,d,e=d)=>poly.map(([x,y])=>[x+d,y+e]);
const fill=(ink,...polys)=>{ctx.beginPath(); for(const p of polys) trace(ctx,p); ctx.fillStyle=ink; ctx.fill();};
const dots=(ink,list)=>{ctx.beginPath(); for(const [x,y,r] of list){ctx.moveTo(x+r,y); ctx.arc(x,y,r,0,7);} ctx.fillStyle=ink; ctx.fill();};
const rim=(ink,w,...polys)=>{ctx.beginPath(); for(const p of polys) trace(ctx,p); ctx.strokeStyle=ink; ctx.lineWidth=w; ctx.stroke();};
const at=(x,y,s,f)=>{ctx.save(); ctx.translate(x,y); ctx.scale(s,s); f(); ctx.restore();};
// n inks from the first [r,g,b,alpha] to the last
const shades=(n,...stops)=>many(n,i=>{const u=i/(n-1)*(stops.length-1), k=Math.min(stops.length-2,u|0); return `rgba(${stops[k].map((v,j)=>+(v+(stops[k+1][j]-v)*(u-k)).toFixed(3))})`;});
// uneven outlines, wide bends and small teeth; at another size the same bends make the next ledge in
const outline=(q,f=1.3,octaves=4)=>{const u=q()*900, v=q()*900; return (r,wide=.35,n=110)=>many(n,i=>{const [c,s]=polar(i/n*TURN,1), k=r*(1+wide*(2*fbm(u+f*c,v+f*s+.8*r,octaves)-1)); return [c*k,s*k];});};
const stain=(rgb,a,edge,r0,r1,wide=.45)=>{for(let j=0;j<16;j++) fill(rgba(rgb,a*.5),edge(r1+(r0-r1)*j/15,wide));};   // thins out from r0 to r1
// where the ground runs out: a rent, longer one way than the other, with no rim, no light and no floor. A round hole with a gleam
// in it reads as an eye, so nothing here is round, and nothing shines in the middle
const dark=(edge,r)=>{const q=rng(Math.abs(edge(1)[0][0])*1e5|0), a=q()*TURN, [c,s]=polar(a,1), rent=(k,w)=>edge(k,w).map(([x,y])=>{const u=(x*c+y*s)*1.3, v=(y*c-x*s)*.72; return [u*c-v*s,u*s+v*c];});
  stain('4,3,9',.5,rent,r*.4,r*1.1,.85); fill('rgba(4,3,9,.6)',...many(6,i=>strip(wander(q,a+(i%2)*3.14+(q()-.5)*1.9,r*.3,r*(1+.9*q()),.5),taper(r*.16))));};
// a strip along a line of points, half as wide as w(0..1) says
const strip=(pts,w)=>{const l=[], r=[], n=pts.length-1; pts.forEach(([x,y],i)=>{const [a,b]=pts[Math.max(0,i-1)], [c,d]=pts[Math.min(n,i+1)], h=w(i/n)/(Math.hypot(c-a,d-b)||1);
  l.push([x+(d-b)*h,y-(c-a)*h]); r.unshift([x-(d-b)*h,y+(c-a)*h]);}); return [...l,...r];};
const taper=w=>t=>w*(1-t), spindle=w=>t=>w*Math.sin(Math.PI*Math.min(.97,t+.03));
const wander=(q,a,r0,r1,bend=.13)=>many(12,i=>polar(a+=(q()-.5)*bend,r0+(r1-r0)*i/11)), swirl=(a,r0,r1,turn,n=26)=>many(n,i=>polar(a+turn*i/(n-1),r0+(r1-r0)*i/(n-1)));
const cracks=(q,n,r0,r1,w,ink)=>fill(ink,...many(n,i=>strip(wander(q,(i+q())/n*TURN,r0,r0+(r1-r0)*(.4+.6*q())),taper(w))));
// faces of stone, ice or water: each takes one of the inks, dark to lit, by the way it slopes down; rough blurs that a little
const faces=(inks,q,rough=0)=>{const lots=inks.map(()=>[]), add=(poly,u,v)=>{let area=0; poly.forEach(([a,b],i)=>{const [c,d]=poly[(i+1)%poly.length]; area+=a*d-b*c;});
    const lit=.5-.36*(u+v)/(Math.hypot(u,v)||1)+(rough&&rough*(q()-.5)); lots[Math.min(inks.length-1,Math.max(0,Math.floor(lit*inks.length)))].push(area<0?poly.reverse():poly);};   // all wound one way, or two that overlap would cut a hole
  return {add, slope(top,foot){top.forEach((a,i)=>{const j=(i+1)%top.length, b=top[j], c=foot[j], d=foot[i]; add([a,b,c,d],c[0]+d[0]-a[0]-b[0],c[1]+d[1]-a[1]-b[1]);});},
    ridge(pts,w){for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1], [c,d]=pts[i], l=Math.hypot(c-a,d-b)||1, u=(d-b)/l, v=(a-c)/l, h=w((i-1)/(pts.length-1)), k=w(i/(pts.length-1)); for(const e of [1,-1]) add([[a,b],[c,d],[c+e*u*k,d+e*v*k],[a+e*u*h,b+e*v*h]],e*u,e*v);}},   // a crest that falls away on both sides
    paint(){inks.forEach((ink,i)=>lots[i].length&&fill(ink,...lots[i]));}};};
const slopes=(inks,q,rough,f)=>{const s=faces(inks,q,rough); f(s); s.paint();};
// n plates that fill a circle of radius r, each the ground nearest to its own point, tilted its own way.
// loss(how far out it lies) says what part of a plate is gone: a little leaves gaps, all of it a hole
const plates=(q,n,r,inks,loss,tilt)=>{const s=2.2*r/Math.sqrt(n), mid=many(n,i=>polar(i*2.4+.5*q(),r*Math.sqrt((i+q())/n))), all=[...mid,...many(22,i=>polar(i/22*TURN,r*(1.1+.12*q())))];   // the last ones only fence the edge in
  slopes(inks,q,.2,f=>{for(const [x,y] of mid){const gone=loss(Math.hypot(x,y)); let p=[[x-s,y-s],[x+s,y-s],[x+s,y+s],[x-s,y+s]]; if(gone>=1) continue;
    for(const [a,b] of all){const u=a-x, v=b-y, m=(u*u+v*v)/2; if(!m||m>4*s*s) continue; const over=([c,d])=>(c-x)*u+(d-y)*v-m;   // cut off what is nearer to the next one
      p=p.flatMap((c,i)=>{const d=p[(i+1)%p.length], g=over(c), h=over(d), t=g/(g-h), cut=[c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t]; return g<=0?(h>0?[c,cut]:[c]):h<=0?[cut]:[];});}
    f.add(p.map(([u,v])=>[x+(u-x)*(1-gone),y+(v-y)*(1-gone)]),...(tilt?tilt(x,y):polar(q()*TURN,1)));}});};
// ledges that step down, r by r, into the dark
const bowl=(q,edge,rs,inks,floor,deep=.5,wall=.8)=>{for(const r of rs) fill(floor,edge(r)); slopes(inks,q,.3,f=>{for(const r of rs) f.slope(edge(r),edge(r*wall));}); dark(edge,deep);};
// peaks seen from above: [x,y,half width], each with its shadow; tip moves the top, for one that leans
const peaks=(q,list,inks,{n=6,long=1.1,tip=()=>[0,0],wide=1}={})=>{const feet=list.map(([x,y,s])=>{const a=q()*TURN; return many(n,i=>{const [u,v]=polar(a+i/n*TURN,s*(.7+.5*q())); return [x+u*wide,y+v];});});
  fill('rgba(5,5,12,.45)',...list.map(([x,y,s])=>[[x-s*.6,y+s*.6],[x+s*.6,y-s*.6],[x+s*long*1.3,y+s*long*1.3]]));
  slopes(inks,q,.1,f=>list.forEach(([x,y,s],i)=>{const [u,v]=tip(x,y,s); f.slope(feet[i].map(()=>[x+u,y+v]),feet[i]);}));};
const spread=(q,n,r0,r1,s,a0=0,a1=TURN)=>many(n,()=>[...polar(a0+(a1-a0)*q(),Math.sqrt(r0*r0+(r1*r1-r0*r0)*q())),s*(.65+.6*q())]).sort((a,b)=>a[1]-b[1]);
const ring=(q,n,r,s,j=.08)=>many(n,i=>[...polar((i+.5*q())/n*TURN,r*(1+j*(2*q()-1))),s*(.8+.4*q())]).sort((a,b)=>a[1]-b[1]);
// crowns of trees, from the shadow to the lit top; as large as the ground's own trees
const crowns=(q,list,leaf)=>{for(let j=0;j<list.length;j+=10){const c=list.slice(j,j+10); dots('rgba(4,8,8,.5)',c.map(([x,y,r])=>[x+r*.4,y+r*.4,r])); leaf.forEach((ink,k)=>dots(ink,c.flatMap(([x,y,r])=>many(k?4:1,()=>{const [u,v]=polar(q()*TURN,k?r*.38*q():0), m=r*k*.17; return [x+u-m,y+v-m,r*[1,.55,.36,.16][k]];}))));}};
const spruces=(q,list,inks)=>{const star=([x,y,r],k,d)=>{const a=q()*3; return many(14,i=>{const [u,v]=polar(a+i/14*TURN,r*k*(i%2?.55:1)); return [x+u+d*r,y+v+d*r];});};
  for(let j=0;j<list.length;j+=10){const c=list.slice(j,j+10); fill('rgba(4,8,10,.5)',...c.map(t=>star(t,1,.45))); inks.forEach((ink,k)=>fill(ink,...c.map(t=>star(t,1-.3*k,-.08*k))));}};
// a root, a stem or a trunk, round and lit from the northwest
const limbs=(list,bark,lit)=>{for(const [pts,w] of list){const h=w(.4); fill('rgba(4,5,8,.5)',moved(strip(pts,w),h*.7)); fill(bark,strip(pts,w)); fill(lit,strip(moved(pts,-h*.3),t=>w(t)*.35));}};
const puffs=(q,n,place,s,rgb,a)=>{for(let j=0;j<n;j++){const [x,y]=place(j/(n-1||1)), r=s*(.6+.8*q()); disc(ctx,x,y,r,rgba(rgb,a),rgba(rgb,0));}};
const steam=(q,n,high,s,a=.5)=>puffs(q,n,h=>[(q()-.5)*(.3+.3*h),-high*h],s,'240,240,238',a);
const pool=(edge,r0,r1,inks,wide=.3)=>inks.forEach((ink,j)=>fill(ink,edge(r0+(r1-r0)*j/(inks.length-1),wide)));

const STONE=shades(7,[8,6,14,.8],[24,18,20,.35],[255,234,196,.12],[255,236,200,.45]), LIME=shades(6,[58,54,50,1],[124,116,102,1],[186,176,154,1],[222,214,194,1]), SLATE=shades(6,[26,28,36,1],[64,68,80,1],[112,118,130,1],[160,166,172,1]);
const ICE=shades(7,[62,104,148,1],[136,178,206,1],[214,232,241,1],[255,255,255,1]), GLASS=shades(7,[50,70,42,.95],[96,118,66,.92],[146,162,90,.92],[214,220,150,.95]), RED=shades(6,[70,26,18,1],[132,60,38,1],[190,102,64,1],[226,152,104,1]);
const SAND=shades(6,[104,74,44,.9],[160,122,78,.7],[214,180,128,.6],[250,226,178,.95]), SALT=shades(6,[150,128,128,1],[204,190,186,1],[240,234,228,1],[255,254,250,1]), ASH=shades(6,[18,16,18,1],[46,42,42,1],[82,76,72,1],[122,114,106,1]);
const MOSS=shades(6,[18,40,30,1],[44,78,50,1],[92,126,72,1],[150,176,104,1]), IRON=shades(6,[36,18,16,1],[92,42,30,1],[156,82,52,1],[214,146,100,1]);
const OAK=['#0a1a12','#173320','#2b5231','#5a8650'], JUNGLE=['#081a0d','#144420','#2f7030','#7cb350'], DEAD=['#1d1c1c','#4a4644','#79726c','#b0a89c'], CAP=['#2a121e','#6b2740','#a34f5e','#e6c4a4'], MANGROVE=['#0c1d1c','#1c3a36','#3a5e54','#7c9c84'];
const HEATHER=['#24141f','#553049','#87516f','#bd8aa2'], ACACIA=['#1c1a08','#4b4a1a','#7c7a30','#b9b05a'], PALM=['#10200c','#2c5524','#4f8a3a','#9cc065'], CORAL=[['#4a1c2c','#a8445a','#e88a86','#ffd2c0'],['#4a3210','#b0782c','#eebc5c','#fff0b4'],['#123c44','#2f8a90','#78ccc4','#d8fff2']];
const TAIGA=['#0e1f1c','#1e3a33','#3a5f50','#a9c4c0'], PINE=['#0c1d18','#1d3b2c','#3c6446','#7d9f6c'], TEAL=shades(7,[104,176,164,.5],[44,126,134,.9],[10,58,82,1],[3,16,34,1]);

const HEARTS={
  // ---- the land bridge
  // sand fused in one flash; one long furrow goes in over the glass, and none comes out
  'Porta Secca':[26,q=>{ const edge=outline(q); stain('206,210,150',.1,edge,.9,1.35); fill('rgba(160,176,108,.7)',...many(30,i=>strip(swirl((i+q())/30*TURN,.8,1.05+.5*q()**2,.06,5),taper(.06))));
    plates(q,170,1.05,GLASS,r=>q()<(r-.75)*2?1:.06); cracks(q,15,.3,1.2,.02,'rgba(10,18,14,.8)'); const drag=swirl(.5,1.55,.2,.7); fill('rgba(236,240,190,.7)',strip(moved(drag,-.035),taper(.09))); fill('rgba(20,30,22,.9)',strip(drag,t=>.075)); dark(edge,.42); }],
  // the tide creeks run the wrong way: every one drains inland, to the hole
  'Porta Palude':[16,q=>{ const edge=outline(q), all=[], creek=(pts,w,n)=>{all.push(strip(pts,t=>w*(1-.75*t))); if(n) for(const i of [4,7,9]){const [x,y]=pts[i], a=Math.atan2(y,x)+(q()-.5)*1.5, l=.22+.28*q(); let u=x, v=y, b=a; creek(many(12,k=>{b+=(q()-.5)*.35; if(k){u+=Math.cos(b)*l/11; v+=Math.sin(b)*l/11;} return [u,v];}),w*.5,n-1);}};
    stain('70,56,72',.12,edge,.9,1.45); for(let i=0;i<9;i++) creek(wander(q,(i+.6*q())/9*TURN,.3,1.25,.3),.085,2); fill('rgba(150,126,170,.5)',...all.map(p=>moved(p,-.018))); fill('#1c1228',...all); fill('#1c1228',edge(.5)); dark(edge,.5); }],

  // ---- the North Continent
  // the Ozerka runs in, turns over a black hole and runs out again, no smaller; the drowned trees round it have never rotted
  'Ozerno':[12,q=>{ const edge=outline(q,1.1); pool(edge,1.25,.5,shades(16,[70,140,140,.1],[46,116,126,.4],[20,70,88,.5],[3,18,32,.7]),.4); fill('rgba(170,220,214,.3)',...many(15,i=>strip(swirl((i+q())/15*TURN,1+.2*q(),.45,1.3+.6*q(),18),spindle(.02)))); dark(edge,.62); crowns(q,ring(q,15,1.12,.07,.14),DEAD); }],
  // blighted ground in rings of fungus, and the paths of what walks out at night
  'Velika Step':[16,q=>{ const edge=outline(q); stain('92,74,104',.2,edge,.9,1.4); fill('rgba(66,54,72,.75)',...many(6,i=>strip(wander(q,(i+q())/6*TURN,.7,1.55,.25),t=>.035))); bowl(q,edge,[.86,.66,.48],STONE,'rgba(70,54,82,.9)',.42);
    for(const [r,s] of [[1.16,.15],[1.02,.1],[1.3,.09],[1.1,.13],[1.28,.12],[.98,.08]]){const [x,y]=polar(q()*TURN,r); dots('#e2d6ae',many(Math.round(s*110),i=>{const [u,v]=polar(i/Math.round(s*110)*TURN,s); return [x+u,y+v,.021];}));} }],
  // the cloud of the whole highland turns slowly and goes down a shaft
  'Nubila':[13,q=>{ const edge=outline(q); slopes(MOSS,q,.25,f=>{f.slope(edge(.95),edge(1.3)); f.slope(edge(.95),edge(.5));}); dark(edge,.5); for(let i=0;i<4;i++) puffs(q,26,t=>swirl(i*1.571,1.4,.3,2.6)[Math.round(t*25)],.13+.02*i,'236,242,240',.42); disc(ctx,0,0,.3,'rgba(4,8,14,.95)','rgba(4,8,14,0)'); }],
  // the elves hold this one: Kaergoed stands on it, inside a ring of trees grown shut
  'Koed Maur':[14,q=>{ const edge=outline(q); stain('10,26,18',.16,edge,1,1.4); crowns(q,ring(q,30,1.16,.13,.05),JUNGLE); crowns(q,ring(q,24,.9,.16,.05),OAK); }],
  // the spruces grow in a whorl, and at its middle nothing holds snow
  'Silva Frigida':[14,q=>{ const edge=outline(q); stain('206,220,222',.16,edge,.75,1.35); spruces(q,many(5,i=>many(13,j=>{const [x,y]=swirl(i*1.257,.5,1.4,1.7,13)[j]; return [x+.05*q(),y+.05*q(),.09+.05*j/13];})).flat().sort((a,b)=>a[1]-b[1]),TAIGA); dark(edge,.44); }],
  // a lake frozen clear to the bottom. Long dark shapes lie in the ice, all pointing the same way: in
  'Vallis Alba':[9,q=>{ const edge=outline(q,1.5); stain('232,240,244',.2,edge,1.05,1.4); fill('#dfeaf0',edge(1.12)); pool(edge,1.02,.45,['#8fb4c6','#5f8ea8','#386a88','#1b4462','#0b2238'],.8); fill('rgba(3,10,22,.6)',...many(9,i=>{const a=(i+.5*q())/9*TURN, r=.42+.12*q(); return strip(wander(q,a,r,r+.3+.12*q(),.08),spindle(.045));})); cracks(q,13,.3,1.05,.016,'rgba(240,250,255,.75)'); dark(edge,.4); }],
  // the mountain has split from top to foot, and the snow does not lie near the split
  'Ledena Gora':[16,q=>{ const split=many(16,i=>{const t=i/15; return [-.62+1.04*t+.1*Math.sin(t*9)+.12*(q()-.5),-1.1+2.3*t];}), cut=k=>strip(split,t=>k*Math.sin(Math.PI*Math.min(.97,t+.03))*(.75+.5*((t*15|0)%3)/2)); stain('70,72,84',.09,cut,.3,.62); cracks(q,9,.25,1.35,.03,'rgba(30,40,62,.7)'); fill('#4a4c5a',cut(.34)); slopes(shades(6,[34,36,48,1],[88,98,120,1],[170,186,204,1],[226,236,244,1]),q,.3,f=>{f.slope(cut(.34),cut(.24)); f.slope(cut(.24),cut(.14));}); fill('#04060f',cut(.14)); }],
  // six ways down, with fire showing in two; whoever lights it has not built any of this
  'Polya':[12,q=>{ stain('60,56,40',.12,outline(q),.9,1.4); [[-.1,.05,.62],[.72,-.38,.38],[-.72,-.55,.34],[.5,.72,.33],[-.75,.62,.26],[.05,-.98,.22]].forEach(([x,y,s],i)=>at(x,y,s,()=>{const e=outline(q); bowl(q,e,[1.05,.78],STONE,'rgba(40,32,30,.85)',.72,.4); if(i===1||i===4) disc(ctx,0,.1,.5,'rgba(255,150,60,.85)','rgba(220,80,20,0)');})); peaks(q,spread(q,12,.9,1.4,.1),LIME); }],
  // three gorges meet; smoke stands in all of them
  'Gorya':[14,q=>{ const edge=outline(q), g=[.4,2.4,4.6].map(a=>wander(q,a,0,1.5,.22)), cut=t=>.2*(1-.6*t); crowns(q,spread(q,80,.25,1.35,.12),JUNGLE); fill('rgba(150,120,84,.95)',...g.map(p=>strip(moved(p,-.03),t=>cut(t)+.04))); fill('#0b0c10',...g.map(p=>strip(p,cut))); fill('rgba(70,120,116,.8)',...g.map(p=>strip(moved(p,.03),t=>.03)));
    dark(edge,.46); for(const p of g) puffs(q,7,t=>[p[2+Math.round(t*7)][0],p[2+Math.round(t*7)][1]-.1],.17,'190,186,180',.3); }],
  // the wolves have worn a ring round it and do not cross; inside, the wood is dead
  'Zaozera':[13,q=>{ const edge=outline(q,1,2); crowns(q,spread(q,64,1.12,1.5,.13),OAK); stain('36,28,24',.2,edge,.8,1.08,.1); rim('rgba(150,124,92,.95)',.09,edge(.95,.6)); rim('rgba(186,160,122,.8)',.03,edge(.97,.6)); crowns(q,spread(q,34,.42,.78,.1),DEAD); dark(edge,.48); }],
  // black teeth of rock round a hole, and grey webs drawn across it from tooth to tooth
  'Sneznik':[12,q=>{ const edge=outline(q), T=ring(q,11,.98,.24,.1); stain('228,236,242',.16,edge,.9,1.45); stain('4,3,9',.5,edge,.42,.85,.3); peaks(q,T,SLATE,{long:1.5,tip:(x,y,s)=>[-x*.18,-y*.18]});
    const a=T.map(([x,y])=>Math.atan2(y,x)).sort((x,y)=>x-y); ctx.strokeStyle='rgba(232,236,240,.75)'; ctx.lineWidth=.014; ctx.beginPath(); for(const b of a) line(ctx,[polar(b,.85),polar(b,.1)]); for(const r of [.18,.32,.47,.63]) trace(ctx,a.map(b=>polar(b,r*(.9+.2*q())))); ctx.stroke(); }],
  // still water under violet pads; the clear patch in the middle never grows over
  'Meja':[12,q=>{ const edge=outline(q); stain('60,48,74',.16,edge,.95,1.4); fill('#191427',edge(1.08)); const L=spread(q,95,.5,1.15,.095); dots('rgba(4,3,10,.6)',L.map(([x,y,r])=>[x+.02,y+.03,r])); L.forEach(([x,y,r],i)=>{ctx.fillStyle=['#5d4a72','#7a5f86','#4b5a58'][i%3]; ctx.beginPath(); const a=q()*TURN; ctx.moveTo(x,y); ctx.arc(x,y,r,a,a+5.7); ctx.fill();}); dark(edge,.55); }],
  // salt ledges, pink brine, and a throat that the brine never fills
  'Prevlaka':[12,q=>{ const edge=outline(q,1.6); stain('232,224,216',.2,edge,.95,1.4); bowl(q,edge,[1.05,.86,.68],SALT,'#e9e0da',.01,.86); fill('#cf8f92',edge(.6,.8)); fill('#a85f72',edge(.5,.95)); dark(edge,.5); }],
  // every trail on the savanna leads to this water, and none leads away
  'Plana Flava':[11,q=>{ const edge=outline(q); fill('rgba(222,196,136,.85)',...many(13,i=>strip(wander(q,(i+.7*q())/13*TURN,1.55,.5,.16),t=>.018+.05*t))); stain('110,84,50',.2,edge,.7,1); plates(q,80,.8,shades(5,[92,66,40,1],[136,102,62,1],[178,142,92,1]),()=>.1); fill('#2c2a22',edge(.42)); dark(edge,.42); crowns(q,ring(q,8,1.24,.15,.12),ACACIA); }],
  // the city holds this one: it stands in the only green ground in the snow, and the ground steams
  'Northungard':[14,q=>{ const edge=outline(q); stain('104,132,74',.28,edge,1,1.45); crowns(q,spread(q,22,.85,1.25,.07),PINE); puffs(q,14,()=>polar(q()*TURN,.85+.4*q()),.22,'240,244,242',.3); }],
  // the coast has split; the sea goes in, and at low tide it is heard breathing out
  'Ribno':[13,q=>{ const cleft=many(15,i=>{const t=i/14; return [-1.2+2.4*t+.1*(q()-.5),.75-1.4*t+.34*(q()-.5)];}), arms=[4,7,10].map(i=>{const [x,y]=cleft[i], a=(i&1?-1:1)*1.5+.6*(q()-.5); return wander(q,a,0,.45+.3*q(),.4).map(([u,v])=>[x+u,y+v]);}), w=k=>spindle(k), all=(ink,k)=>fill(ink,strip(cleft,w(k)),...arms.map(p=>strip(p,taper(k*.6)))); stain('96,78,54',.1,k=>strip(cleft,spindle(k)),.25,.7); all('rgba(176,148,108,.9)',.27); slopes(STONE,q,.4,f=>{f.ridge(cleft,t=>.24*Math.sin(Math.PI*t));}); all('#1d4a54',.15); all('#0a1f2a',.1); all('#05060d',.055); crowns(q,spread(q,9,1.15,1.45,.09),ACACIA); }],
  // blades of stone that lean in over the pit like a jaw not quite shut
  'Greben':[12,q=>{ const edge=outline(q); stain('60,66,62',.14,edge,.9,1.4); fill('#15131a',edge(.95)); dark(edge,.8); const lean=(x,y,s)=>[-x*.42,-y*.42]; for(const [n,r,s] of [[15,1.18,.2],[12,.86,.17]]) peaks(q,ring(q,n,r,s),LIME,{n:5,long:.8,tip:lean}); }],
  // red gullies, all pointed at a floor of red glass that has fallen in
  'Terra Rubra':[16,q=>{ const edge=outline(q); stain('138,74,48',.2,edge,.95,1.35); slopes(RED,q,.12,f=>{for(let i=0;i<30;i++) f.ridge(wander(q,(i+.4*q())/30*TURN,.42,1.15+.35*q(),.05),t=>.02+.1*Math.sin(Math.PI*Math.min(.97,t+.08))*(.6+.6*t));}); plates(q,46,.58,shades(5,[120,52,20,1],[196,108,44,1],[246,196,120,1]),()=>.05); dark(edge,.55); }],
  // the pines lie flat, every trunk pointing away
  'Pinwid':[12,q=>{ const edge=outline(q); stain('58,50,40',.2,edge,.95,1.35); limbs(many(58,()=>{const a=q()*TURN, r=.42+.62*q(), l=.3+.2*q(); return [[polar(a,r),polar(a+.05*(q()-.5),r+l)],taper(.032)];}),'#4b3a2a','#b39a74'); spruces(q,spread(q,26,1.32,1.55,.13),PINE); dark(edge,.42); }],
  // a hill of sugar under a skin of wax, open at the top
  'Meliket':[8,q=>{ const edge=outline(q); stain('58,36,12',.16,edge,.95,1.35); slopes(shades(6,[150,104,58,1],[206,166,108,1],[238,214,164,1],[255,246,220,1]),q,.25,f=>{for(const r of [1,.8,.62,.46]) f.slope(edge(r*.72),edge(r));});
    cracks(q,11,.35,1.05,.025,'rgba(168,100,28,.75)'); dark(edge,.3); }],
  // canes as thick as a house, coiled the way a bird turns in its nest
  'Spinetum':[11,q=>{ const edge=outline(q); stain('54,44,32',.16,edge,.95,1.35); fill('#1b1410',edge(.8)); dark(edge,.6); const L=many(26,()=>{const a=q()*TURN, r=.62+.55*q(); return swirl(a,r,r+.25*(q()-.4),1+1.2*q(),18);});
    limbs(L.map(p=>[p,spindle(.034)]),'#5b452f','#b99a6c'); fill('#d8c49a',...L.flatMap(p=>[3,6,9,12,15].map(i=>{const [x,y]=p[i], a=Math.atan2(y,x)+(q()<.5?0:Math.PI)+.5, [u,v]=polar(a,.13), [m,n]=polar(a+1.571,.018); return [[x+m,y+n],[x+u,y+v],[x-m,y-n]];}))); }],
  // black water. The hollow stems that elsewhere go back into the mud at dawn stand here all day, and went down on one side
  'Daudir':[12,q=>{ const edge=outline(q,1.2); pool(edge,1.35,.6,shades(12,[74,112,70,.1],[34,70,62,.4],[10,24,28,.7]),.5); dark(edge,.7);
    limbs(spread(q,70,.3,1.35,.5).filter(([x,y])=>y>.55*x+.2).map(([x,y,l])=>{const a=2.2+1.1*q(), [u,v]=polar(a,l); return [[[x,y],[x+u*.5,y+v*.5+.03],[x+u,y+v]],t=>.034-.014*t];}),'#17131a','#6d6470'); }],
  // a cove where the rings on the water never spread and never fade, as if something had been dropped here once
  'Vuk Dol':[12,q=>{ const edge=outline(q,.8,2); stain('8,30,40',.2,edge,.8,1.35); for(const r of [1.2,1,.82,.66,.52]) for(let a=q()*TURN, end=a+5.9;a<end;){const l=.5+1.1*q(), p=swirl(a,r,r*.985,l).map(([x,y])=>[x+.42*(1.2-r),y+.26*(1.2-r)]); fill('rgba(4,16,26,.75)',strip(p,spindle(.05))); fill('rgba(222,240,236,.6)',strip(p.map(([x,y])=>[x*1.02-.02,y*1.02-.02]),spindle(.022))); a+=l+.12;} at(.3,.19,1,()=>dark(edge,.36)); }],
  // warm green pools. One of them is cold
  'Zelenik':[12,q=>{ stain('88,124,64',.2,outline(q),1,1.45); [[-.5,-.4,.5],[.55,-.5,.36],[.62,.45,.46],[-.55,.62,.32],[.02,.08,.34]].forEach(([x,y,s],i)=>at(x,y,s,()=>{const e=outline(q); if(i===4){fill('#3c4638',e(1.15)); dark(e,1.05); return;} pool(e,1.25,.3,['#6c8f3e','#8f8a3e','#a8b06a','#6fae94','#357f80','#154a56'],.75);})); puffs(q,6,()=>[-.6+1.2*q(),-.6-.3*q()],.28,'240,244,240',.35); }],
  // the ground was pushed up from below and broke; the slabs lie as they fell, and nothing lies where they came from
  'Krayna':[13,q=>{ const edge=outline(q); stain('62,64,72',.18,edge,.95,1.4); stain('14,13,20',.3,edge,.7,1.15); plates(q,90,1.3,SLATE,r=>r<.5?1:Math.min(1,.08+.75*Math.max(0,1.05-r)+.35*q()),(x,y)=>[x+.5*(q()-.5),y+.5*(q()-.5)]); cracks(q,11,.6,1.5,.04,'rgba(10,9,16,.85)'); dark(edge,.8); }],
  // a ring of trees with one gap, toward the sea; the glade inside is bare
  'Lucus Maris':[10,q=>{ const edge=outline(q,.8,2); stain('30,40,24',.14,edge,1,1.4); fill('#6f6248',edge(.78,.6)); at(-.18,.2,1,()=>dark(edge,.42)); crowns(q,many(11,i=>[...polar(.75+i*.49,1.02),.27+.04*q()]).sort((a,b)=>a[1]-b[1]),OAK); }],
  // the spring froze as it ran, layer on layer; a dark shape lies in the ice
  'Studena':[9,q=>{ const e=outline(q,1.9), edge=(r,w)=>e(r,w).map(([x,y])=>{const k=r*.32; return [x+k,y+k];}); stain('222,236,244',.14,edge,.9,1.3); [1.15,.95,.76,.58,.4].forEach((r,j)=>{fill(shades(5,[196,222,236,1],[120,174,206,1])[j],edge(r)); slopes(ICE,q,.1,f=>f.slope(edge(r*.93),edge(r)));}); fill('rgba(8,24,48,.6)',strip([[.75,.2],[.5,.42],[.34,.62],[.1,.66]],spindle(.12))); dark(outline(q),.3); }],
  // the ground is torn open and the river goes in. A cold light comes from under one side and shows nothing
  'Ambar':[10,q=>{ const edge=outline(q,1.2); stain('10,11,18',.22,edge,.6,1.45); cracks(q,17,.35,1.5,.05,'rgba(6,6,12,.8)'); cracks(q,8,.5,1.3,.014,'rgba(110,206,232,.6)'); at(.2,-.12,1,()=>stain('74,176,212',.07,edge,.35,.85,.8)); dark(edge,.78); puffs(q,16,t=>[-.9+1.9*t,.35-.8*t+.4*q()],.3,'186,204,212',.15); }],
  // the roots have closed over the cove like the bars of a cage
  'Uvala':[9,q=>{ const edge=outline(q,.9,2); pool(edge,1,.4,TEAL,.12); dark(edge,.5); limbs(many(13,i=>{const a=.4+i*.236, y=Math.cos(a), x=Math.sin(a)*1.05; return [[[-x,y+.1*q()],[-x*.4,y+.12],[x*.4,y+.1],[x,y-.1*q()]],()=>.034];}),'#4a4450','#a99eae'); crowns(q,ring(q,25,1.18,.17,.06),MANGROVE); }],
  // one tree, and it covers the hill; the bough on the dark side has no leaves
  'Inis Las':[9,q=>{ const edge=outline(q); dots('rgba(4,10,6,.5)',[[.16,.16,1.12]]); limbs(many(7,i=>[wander(q,.2+i*.22,.2,1.2,.2),taper(.07)]),'#54452f','#a8926a'); crowns(q,[...ring(q,15,.92,.27),...ring(q,9,.55,.27),...ring(q,4,.22,.22)].filter(([x,y])=>x+y<.62),['#0d2413','#23532a','#4a8a3e','#a5cf6c']); at(.34,.34,1,()=>dark(edge,.32)); }],

  // ---- the South Continent
  // caps wide as villages; the oldest one has opened down the middle
  'Interamnia':[10,q=>{ const edge=outline(q); stain('54,24,38',.18,edge,1,1.4); const cap=(x,y,s)=>{disc(ctx,x+s*.3,y+s*.35,s*1.2,'rgba(8,4,10,.75)','rgba(8,4,10,0)'); dots(CAP[0],[[x,y,s]]); dots(CAP[1],[[x-s*.05,y-s*.05,s*.93]]); disc(ctx,x-s*.3,y-s*.3,s*.95,'rgba(226,142,140,.95)','rgba(150,60,84,0)'); dots('rgba(240,216,186,.9)',many(9,()=>{const [u,v]=polar(q()*TURN,s*.8*Math.sqrt(q())); return [x+u,y+v,s*(.04+.06*q())];}));};
    for(const [x,y,s] of [...ring(q,13,1.18,.2,.12),...ring(q,8,.86,.27,.08)]) cap(x,y,s); cap(0,0,.62); dark(edge,.5); }],
  // a square pit, court below court, with doors in every side; the lowest door is open
  'Sorfel':[13,q=>{ const turn=.22, sq=r=>many(44,i=>{const a=i/44*TURN, k=r/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))), [x,y]=polar(a+turn,k*(1-.05*(i%5===2))); return [x*.86,y*.86];}); stain('96,86,60',.16,sq,1.05,1.35); bowl(q,sq,[1.08,.82,.58],STONE,'rgba(112,98,76,.96)',.01,.9); fill('#0c0a10',sq(.34));
    const doors=[]; for(const [r,n] of [[.95,4],[.7,3]]) for(let e=0;e<4;e++) for(let i=0;i<n;i++){const a=turn+e*1.571, [c,s]=polar(a,.86), u=r, v=(i-(n-1)/2)*1.6*r/n; doors.push([[u-.03,v-.05],[u+.035,v-.05],[u+.035,v+.05],[u-.03,v+.05]].map(([m,k])=>[c*m-s*k,s*m+c*k]));} fill('#0a080e',...doors); }],
  // ribs of iron rock stand along the slit; the dwarves call it a hall and do not go in
  'Jarnhall':[14,q=>{ const edge=outline(q); stain('120,62,40',.18,edge,.9,1.4); const spine=many(9,i=>[-1.05+.262*i,.32*Math.sin(i*.5)-.1]); fill('#0a070b',strip(spine,spindle(.2))); for(const e of [1,-1]) for(let i=1;i<8;i++){const [x,y]=spine[i], l=.5+.38*Math.sin(i/8*Math.PI)+.1*q(), p=many(10,k=>{const t=k/9; return [x+.18*Math.sin(t*2.4)-.05,y+e*(.13+l*t)];}); fill('rgba(8,5,8,.5)',moved(strip(p,taper(.085)),.06)); slopes(IRON,q,.05,f=>f.ridge(p,t=>.085*(1-.75*t)));} }],
  // date palms all lean away from the water
  'Ain Tamra':[11,q=>{ const edge=outline(q); stain('206,206,142',.2,edge,.9,1.35); plates(q,60,.95,GLASS,r=>q()<.45||r<.4?1:.12); pool(edge,.55,.34,['#8fae62','#3f8a80','#155060','#071c2a'],.8); dark(edge,.42);
    const T=ring(q,15,.72,.17,.12); limbs(T.map(([x,y])=>[[[x,y],[x*1.3,y*1.3],[x*1.55,y*1.55]],()=>.018]),'#5d4a30','#c9ae7c'); for(const [x,y,s] of T) for(const [ink,k,d] of [['rgba(10,16,6,.45)',1,.05],[PALM[1],1,0],[PALM[3],.6,-.012]]) fill(ink,...many(8,i=>strip(swirl(i*.785,.01,s*k,.5,6).map(([u,v])=>[x*1.55+u+d,y*1.55+v+d]),spindle(.026)))); }],
  // an ash cone, open to one side; the smoke lies in it and does not rise
  'Mons Cinera':[13,q=>{ const edge=outline(q), foot=edge(1.35,.25); slopes(ASH,q,.35,f=>{f.slope(edge(.95,.4),foot); f.slope(edge(.62,.7),edge(.95,.4));}); slopes(ASH,q,.1,f=>{for(let i=0;i<22;i++) f.ridge(wander(q,(i+q())/22*TURN,.7,1.4,.06),t=>.02+.05*t);}); fill('#0f0c0e',edge(.64,.7)); fill('rgba(255,104,36,.7)',...many(4,i=>strip(wander(q,2.3+.35*i,.38,.62+.2*q(),.4),taper(.022)))); dark(edge,.72); puffs(q,22,t=>[-.55+1.5*t,-.3+.9*t+.4*(q()-.5)],.26,'74,68,68',.3); }],
  // one vine, wound in on itself; the ground under it is what it has eaten
  'Palus Viola':[13,q=>{ const edge=outline(q); stain('56,40,66',.2,edge,1,1.45); fill('#1d1429',edge(.98)); dark(edge,.5); for(const [a,t] of [[0,7.5],[2.1,6.6],[4.2,7]]){const p=swirl(a,1.42,.24,t,90).map(([x,y])=>[x+.03*Math.sin(9*y),y+.03*Math.sin(8*x)]); limbs([[p,u=>.062*(1-.6*u)]],'#6e1f34','#d0607a'); fill('#e8a0a4',...many(24,i=>{const [x,y]=p[3+i*3], b=Math.atan2(y,x)+(i&1?.4:3.5), [u,v]=polar(b,.13), [m,n]=polar(b+1.571,.02); return [[x+m,y+n],[x+u,y+v],[x-m,y-n]];}));} }],
  // the dunes turn round a funnel of glass, and the sand never stops running down it
  'Bir Jisir':[13,q=>{ const edge=outline(q,.8,2); stain('226,192,140',.16,edge,1,1.45); slopes(SAND,q,.08,f=>{for(let i=0;i<7;i++) f.ridge(swirl(i*.898+.3*q(),1.3+.3*q(),.42,1.9,34),t=>.14*Math.sin(Math.PI*(t*.94+.03))**1.3);}); plates(q,60,.62,GLASS,r=>q()<(r-.4)*1.5?1:.08); dark(edge,.4); }],
  // the dwarves hold this one: they have cut the crater down in courts, and the city stands on the last
  'Jarnberg':[14,q=>{ const oct=r=>many(8,i=>polar(.39+i*.785,r)), edge=outline(q); stain('90,70,54',.18,edge,1.1,1.42); bowl(q,oct,[1.22,1.04,.88],STONE,'rgba(122,100,78,.96)',.01,.9); dots('rgba(255,150,60,.9)',[1.13,.96].flatMap(r=>many(8,i=>[...polar(i*.785,r),.03]))); }],
  // a blue hole among white blades; the sea is cold here and nowhere else on this coast
  'Pinna':[10,q=>{ const edge=outline(q); pool(edge,1.2,.5,TEAL,.2); dark(edge,.55); const T=[...ring(q,12,.98,.2,.15),...ring(q,5,.64,.13,.1)]; dots('rgba(226,246,240,.5)',T.map(([x,y,s])=>[x,y,s*1.2])); peaks(q,T,LIME,{n:5,long:1.5}); }],
  // great leaves folded shut, as a flower does at night; it is always shut
  'Silva Pluvia':[11,q=>{ const edge=outline(q); crowns(q,ring(q,24,1.32,.14,.08),JUNGLE); const leaf=(a,r,l,w,i)=>{const p=many(12,k=>polar(a+.28*Math.sin(k/11*2),r+l*(1-k/11))), s=t=>w*Math.sin(Math.PI*Math.min(.97,.08+t*.92))**.7; fill('rgba(3,12,6,.55)',moved(strip(p,s),.045)); fill(['#1c5a2a','#2a7434','#3a8a3c'][i%3],strip(p,s)); fill('rgba(170,214,112,.55)',strip(moved(p,-.02),t=>s(t)*.4)); fill('rgba(8,30,12,.8)',strip(p,()=>.008));};
    for(const [n,r,l,w] of [[11,.5,.85,.2],[9,.26,.72,.19],[6,.04,.52,.18]]) for(let i=0;i<n;i++) leaf((i+n*.13)/n*TURN,r,l,w,i); dark(edge,.2); }],
  // the valley side slides in, a step a year
  'Lingdal':[11,q=>{ const e=outline(q,1,3), edge=(r,w)=>e(r,w).map(([x,y])=>[x+.42*(1-r),y+.3*(1-r)]); crowns(q,spread(q,60,.95,1.45,.1),HEATHER); [1.12,.94,.77,.61].forEach((r,j)=>{fill(['#80506c','#6a4259','#553546','#3e2934'][j],edge(r)); slopes(STONE,q,.2,f=>f.slope(edge(r),edge(r*.86)));}); at(.24,.17,1,()=>dark(outline(q),.38)); }],
  // black sand and one column of steam, straight up
  'Cauda':[10,q=>{ const edge=outline(q); stain('26,24,26',.24,edge,.95,1.4); dots('#8b8c88',spread(q,16,.6,1.15,.06)); dots('#3e4244',spread(q,12,.6,1.1,.04)); cracks(q,12,.3,1.3,.03,'rgba(8,8,10,.8)'); dark(edge,.6); steam(q,30,1.5,.24,.55); }],

  // ---- the Eastern Arc
  // the ice cap has a hole melted through it, and it was melted from below
  'Tuvak':[14,q=>{ const edge=outline(q); stain('224,236,244',.2,edge,1.1,1.45); plates(q,46,1.3,ICE,r=>r<.5?1:.045); fill('#22384c',edge(.78,.8)); slopes(ICE,q,.15,f=>f.slope(edge(.82,.8),edge(.64,.8))); dark(edge,.72); steam(q,10,.9,.22,.45); }],
  // black lava ran out in fingers, and the wood never took them back
  'Juvvar':[11,q=>{ const edge=outline(q); crowns(q,spread(q,60,.75,1.45,.13),OAK); const F=[-.5,.35,1.1,2.1,3.6].map(a=>wander(q,a,.1,1.2+.25*q(),.14)), w=t=>.2-.09*t+.05*Math.sin(t*9); fill('rgba(6,6,8,.55)',...F.map(p=>moved(strip(p,w),.05))); slopes(ASH,q,.35,f=>{for(const p of F) f.ridge(p,w);}); fill('#141216',edge(.52)); slopes(ASH,q,.4,f=>f.slope(edge(.36),edge(.55))); dark(edge,.38); }],
  // the ground has frozen into plates, edge on edge, round a pit of needles
  'Pekkat':[10,q=>{ const edge=outline(q); fill('#33475a',edge(1.28)); plates(q,40,1.25,shades(5,[128,152,156,1],[186,204,206,1],[238,246,248,1]),r=>r<.45?1:.09); dark(edge,.55); peaks(q,ring(q,13,.52,.12,.1),ICE,{n:4,tip:(x,y)=>[-x*.35,-y*.35]}); }],
  // the crust breaks, sinks and heals; no two days show the same cracks
  'Sarrok':[11,q=>{ const edge=outline(q); stain('16,10,10',.2,edge,.95,1.4); fill('#1d1311',edge(1.08,.25)); disc(ctx,0,0,1,'rgba(255,222,120,1)','rgba(222,70,20,.95)'); plates(q,44,1.04,ASH,r=>r<.22?1:.06+.3*(1-r)**2); cracks(q,9,.95,1.5,.035,'rgba(255,110,34,.9)'); for(const [x,y] of ring(q,4,1.25,.1)) puffs(q,5,h=>[x,y-.55*h],.13,'244,244,240',.5); }],
  // the fog stands here all year; now and then it thins, and there is no ground under it
  'Zuvvu':[9,q=>{ const edge=outline(q); crowns(q,ring(q,20,1.15,.18,.12),['#0c211d','#235046','#4a8272','#a8cdb8']); dark(edge,.95); puffs(q,60,()=>polar(q()*TURN,.95*Math.sqrt(q())),.34,'214,228,224',.3); disc(ctx,.1,.05,.32,'rgba(6,10,18,.75)','rgba(6,10,18,0)'); }],
  // the water stands in a pattern, as sand does on a struck drum
  'Canora':[9,q=>{ const edge=outline(q,.8,2), up=[], down=[], d=q()*90; pool(edge,1.25,.75,['#e6dcb0','#a8dcc4','#5cbcb4','#2f8f9a'],.6); for(let x=-1.05;x<1.05;x+=.045) for(let y=-1.05;y<1.05;y+=.045){const r=Math.hypot(x,y); if(r>.55+.8*fbm(x*1.6+7,y*1.6+d,3)) continue; const z=many(3,i=>Math.cos(15*(x*Math.cos(i*1.0472)+y*Math.sin(i*1.0472)))).reduce((a,b)=>a+b); if(z>.9) up.push([x-.008,y-.008,.012+.012*z]); else if(z<-1) down.push([x,y,.03]);}
    dots('rgba(6,56,74,.6)',down); dots('rgba(240,255,248,.85)',up); dark(edge,.3); }],

  // ---- the seas
  // coral grows up to a line round the hole and stops
  'Proliv':[16,q=>{ const edge=outline(q,.8,2); pool(edge,1.35,1,['rgba(150,214,190,.35)','rgba(120,200,184,.5)','rgba(64,150,156,.7)'],.2); CORAL.forEach(c=>crowns(q,spread(q,24,.82,1.3,.095),c)); pool(edge,.8,.45,shades(8,[60,150,160,1],[14,66,96,1],[2,14,34,1]),.75); dark(edge,.62); }],
  // weed as long as a harbour, and all of it streams inward
  'Algosa':[22,q=>{ const edge=outline(q); stain('4,24,30',.2,edge,.7,1.4); const L=many(34,i=>swirl((i+.6*q())/34*TURN,1.2+.35*q(),.3+.15*q(),1.1+.5*q(),22)); limbs(L.map(p=>[p,t=>.03]),'#3b3a16','#8f8a3a'); fill('#6f7428',...L.flatMap(p=>[3,6,9,12,15,18].map(i=>{const [x,y]=p[i], a=Math.atan2(p[i+1][1]-y,p[i+1][0]-x)+(i&1?.7:-.7), [u,v]=polar(a,.17); return strip([[x,y],[x+u*.5,y+v*.5],[x+u,y+v]],spindle(.028));}))); dark(edge,.5); }],
  // the whole sea turns round this point
  'Vertex':[34,q=>{ const edge=outline(q,.7,2); for(let j=0;j<16;j++) fill(rgba('2,16,34',.1),edge(1.35-.075*j,.06)); for(const [n,w,a] of [[5,.075,.5],[9,.03,.4],[16,.014,.45]]) fill(`rgba(222,246,246,${a})`,...many(n,i=>strip(many(60,k=>{const t=k/59; return polar(i/n*TURN+w*20+4.2*t**.7*1.4,1.5*(1-t)**1.25+.16);}),u=>w*Math.sin(Math.PI*Math.min(.98,u+.02))**.8*(1-.6*u)))); dark(edge,.34); }],
  // open water that never freezes, with the floes kept off it in a ring
  'Gelida':[18,q=>{ const edge=outline(q); stain('6,30,46',.24,edge,.9,1.4); plates(q,70,1.45,ICE,r=>r<.62||q()<(r-1)*1.3?1:.08+.16*Math.max(0,r-.9)); fill('#04141f',edge(.6,.7)); dark(edge,.6); }],
};
for(const {name} of DOMES) console.assert(HEARTS[name],'no picture for the heart of '+name);

// A heart is some thousand faces, too many to replay on every paint. It is painted once into a picture at the scale in view,
// and again when that has doubled; the decal lays the picture down. drawOps spreads the arguments only when the heart is in
// sight, so the picture is made no sooner. A new scale makes every heart in sight due at once: after 6 ms of painting the
// rest wait for the next frame, and until then the old picture is stretched. SIDE: half the picture's width, in heart radii.
// most: no picture of this is wider, in pixels.
const SIDE=2, pictures=new Map(), none={img:new OffscreenCanvas(1,1)}; let held=0, spent=0;
const picture=(h,paint,most)=>{ const k=Math.min(most/2/h,Math.max(32,2**Math.ceil(Math.log2(view.k)))), p=pictures.get(paint)??none; if(p.k===k) return p.img;
  if(spent>6){view.redraw(); return p.img;}
  const w=Math.ceil(2*h*k), start=performance.now(); if((held+=w*w-p.img.width**2)>2.2e7){pictures.clear(); held=w*w;}   // 90 MB at the most
  if(!spent) requestAnimationFrame(()=>{spent=0;});
  const img=new OffscreenCanvas(w,w); pictures.set(paint,{k,img}); ctx=img.getContext('2d'); ctx.setTransform(k,0,0,k,w/2,w/2); ctx.lineJoin=ctx.lineCap='round'; paint();
  spent+=performance.now()-start+.01; return img; };
const lay=(x,y,h,paint,most=1/0)=>{ decal(x,y,h); DECALS.at(-1).ops=[['drawImage',{*[Symbol.iterator](){yield* [picture(h,paint,most),x-h,y-h,2*h,2*h];}}]]; };
// The steps of Meliket (honey_terraces in regions.js), drawn to scale: basins of honey behind pale rims, stepping down from the
// Sugar hill to the honey flat. The lowest row is painted first, so each basin's wall stands over the one below it.
{ const X=46.72, Y=53.83, hill=DOMES.find(d=>d.name==='Meliket'), ground=ZONES_B.find(z=>z.id==='honey_terraces'), TOP=.15, STEP=.04;
const down=(a,r)=>[hill.x+Math.cos(a)*r,hill.y+Math.sin(a)*r], stroke=(ink,w,pts)=>{ctx.beginPath(); line(ctx,pts); ctx.strokeStyle=ink; ctx.lineWidth=w; ctx.stroke();};
const foot=a=>{let r=TOP; while(r<.85&&shapeW(ground,...down(a,r+.01),ground.edge)>.3) r+=.01; return r;};   // how far down the ground goes this way
const level=(a,j)=>TOP+STEP*j+.05*(vn(3*Math.cos(a)+9+.35*j,3*Math.sin(a)+9)-.5);   // the slope is uneven, so a row wanders
lay(X,Y,.6,()=>{ const q=rng(4711); ctx.translate(-X,-Y); for(let j=19;j>0;j--) for(let a=2.7+.2*q();a<5.3;){ const r=level(a,j), wide=(.05+.16*q()*q()+.03*q())/r, b=a+wide, m=a+wide/2, phase=q()*6, belly=STEP*(.35+.35*q()), lobes=1+Math.round(wide*r/.034); a=b;
  if(foot(m)<r+.02*q()) continue;
  const n=32, rim=Array.from({length:n+1},(_,i)=>{const t=i/n; return down(m+(t-.5)*wide,level(m+(t-.5)*wide,j)+belly*(Math.sin(Math.PI*t)**.55-.4)+.009*(Math.abs(Math.sin(Math.PI*lobes*t+.4*Math.sin(5*t+phase)))**.6-.6)*Math.sin(Math.PI*t)**.4);});
  const up=[down(b,r-1.8*STEP),down(m-wide/2,r-1.8*STEP)], mid=down(m,r-1.1*STEP), pull=f=>rim.map(([x,y])=>[x+(mid[0]-x)*f,y+(mid[1]-y)*f]);
  const lit=.5-.5*Math.sin(m+.785), wall=rim.map(([x,y],i)=>{const h=.012+.003*Math.sin(i*.9+phase); return [x+(x-hill.x)/r*h,y+(y-hill.y)/r*h+.003];});   // the sun is in the northwest
  fill('rgba(40,20,4,.32)',[...wall.map(([x,y])=>[x+.007,y+.01]),...up]); fill(`rgb(${[176+58*lit,122+66*lit,56+54*lit].map(Math.round)})`,[...wall,...up]);
  fill('#d98f2c',[...rim,...up]); const deep=[[150,80,16],[168,92,20],[134,66,14],[182,106,26]][q()*4|0];
  for(const [f,o] of [[.12,.45],[.24,.5],[.4,.5]]) fill(`rgba(${deep},${o})`,[...pull(f),...up]);   // the honey is deeper away from the rim
  stroke('rgba(255,226,160,.5)',.005,pull(.3).slice(7,16));   // the sky in it
  stroke('#fbe3ae',.0045,rim); } },3300); }
for(const d of DOMES){ const [km,draw]=HEARTS[d.name], R=km/40; lay(d.x,d.y,SIDE*R,()=>{ ctx.scale(R,R); draw(rng(Math.round(d.x*131+d.y*17))); }); }
}
});
