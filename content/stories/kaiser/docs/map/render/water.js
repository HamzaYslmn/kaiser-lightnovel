part(function(){
// ---------- overlays: water ----------
// Rivers and lakes reach the shader as distances. Small drawn things (springs, hearts, smoke) are decals: calls recorded
// in world units (helpers.js) that marks.js replays over the ground. Every rnd() here keeps its place in the sequence.
const DECALS=[], decal=(x,y,r)=>{const ops=[], c=recorder(ops); DECALS.push({box:around(x,y,r),ops}); c.lineCap='round'; c.lineJoin='round'; return c;};
// rivers: trace the network from each source down to the sea, a junction, or where the water runs out
const RIV=[], WADI=[], JOINS=[];   // JOINS: the rivers that end in another
{
  const isR=c=>c===LOUT||CL[c]&&!LAKEC[c]&&WAT[c]>=(FEED[c]?FT:RT), up=new Uint8Array(CN), seen=new Uint8Array(CN);
  for(let c=0;c<CN;c++) if(isR(c)&&DN[c]>=0) up[DN[c]]=1;
  const pond=c=>{const [a,b]=cellMid(c); return PONDS.some(([x,y,r])=>{const [px,py]=fw([x,y]); return Math.hypot(a-px,b-py)<r+.5;});};   // a river that ends in a pond leaves no wadi
  const cp=c=>{const i=c%CW, j=(c/CW)|0; return [(i+.5)*CS+.35*(vn(i*.9+3,j*.9)-.5),(j+.5)*CS+.35*(vn(i*.9,j*.9+3)-.5)];};
  for(let c0=0;c0<CN;c0++) if(isR(c0)&&!up[c0]){
    const p=[]; let k=c0, w=0;
    while(k>=0){
      w=CL[k]&&!LAKEC[k]||k===LOUT?(isR(k)?rw(WAT[k]):.02):w; p.push([...cp(k),w,CL[k]?RM[k]:0]);   // x, y, width, metres of the water level
      if(!isR(k)||seen[k]) break; seen[k]=1; k=DN[k];
    }
    if(k>=0&&CL[k]&&!isR(k)&&!LAKEC[k]&&!pond(k)){const q=[cp(k)]; for(let j=DN[k],n=0;n<7&&j>=0&&CL[j];n++,j=DN[j]) q.push(cp(j)); if(q.length>2) WADI.push(q);}
    const q=smoothOpen(p,2);   // ends kept, so tributaries still meet their river
    if(q.length>4){RIV.push(q); if(k>=0&&CL[k]&&!LAKEC[k]&&isR(k)) JOINS.push(q);}
  }
}

// Argoed's waters, by hand: the trace found only the last few km of one of them. Off the north hills past Kaergoed, past the great tree, and in the east
RIV.splice(RIV.findIndex(q=>Math.hypot(q[0][0]-17.61,q[0][1]-40.35)<.3),1);
for(const q of [[[17.95,33.9,.055,720],[18.35,34.5,.06,600],[18.75,35.1,.065,505],[18.95,35.7,.07,440],[19.35,36.3,.075,335],[19.1,36.85,.08,275],[18.5,37.15,.085,245],[18.1,37.6,.09,215],[18.3,38.1,.095,176],[18.0,38.6,.1,128],[18.05,39.05,.105,100],[17.6,39.35,.11,84],[17.35,39.75,.115,68],[17.7,40.05,.12,47],[17.58,40.4,.125,16],[17.78,40.7,.13,2],[17.76,41.05,.13,0]],
  [[15.72,36.4,.052,330],[15.42,36.8,.054,295],[15.38,37.25,.056,215],[15.2,37.65,.06,150],[14.88,38.13,.064,98],[14.55,38.42,.068,60],[14.28,38.66,.072,40],[14.15,39.04,.076,28],[13.96,39.27,.08,14],[13.65,39.42,.084,2],[13.35,39.52,.084,0]],
  [[21.1,36.15,.052,289],[21.12,36.5,.052,278],[21.3,36.9,.052,250],[21.65,37.35,.054,220],[21.95,37.85,.056,190],[21.9,38.3,.06,160],[22.35,38.6,.064,132],[22.4,39.1,.068,108],[22.8,39.5,.072,70],[22.75,40.0,.076,55],[23.05,40.4,.08,30],[22.95,40.8,.084,8],[23.1,41.3,.084,0]]]) RIV.push(smoothOpen(q,2));

// Meliket's, by hand: the trace ran it straight as a ruler. The springs of the limestone fill it, so it is broad for its length
RIV.splice(RIV.findIndex(q=>Math.hypot(q[0][0]-49.85,q[0][1]-51.8)<.3),1,smoothOpen([[50.55,51.3,.16,215],[50.3,51.42,.163,201],[50.1,51.66,.166,182],[49.85,51.72,.17,171],[49.62,51.58,.174,166],[49.38,51.6,.177,160],[49.24,51.82,.18,143],[49,51.86,.183,138],
  [48.82,51.66,.186,128],[48.58,51.55,.19,115],[48.4,51.7,.193,105],[48.26,51.92,.196,95],[48.02,51.93,.2,81],[47.86,51.72,.203,67],[47.64,51.58,.206,57],[47.42,51.68,.209,37],[47.3,51.86,.212,24],[47.1,51.88,.215,10],[46.94,51.76,.215,5],[46.72,51.82,.215,1],[46.43,52.07,.215,0],[46.31,52.22,.215,0]],2));

// Daudir's, by hand too: down over Rhaeadr into the marsh, slowly through it with brooks from every side, and out by the bed the trace found
{ const cut=(x,y)=>RIV.splice(RIV.findIndex(q=>Math.hypot(q[0][0]-x,q[0][1]-y)<.3),1)[0], traced=cut(25.19,34.24); cut(24.84,36.75);
  RIV.push([...smoothOpen([[24.1,31.1,.055,1200],[23.75,31.6,.06,910],[23.6,32,.065,650],[23.65,32.35,.07,570],[23.85,32.8,.08,430],[24.3,33.3,.09,375],[24.55,33.9,.1,320],[24.1,34.45,.11,311],[24.5,35,.12,307],[25.2,35.25,.13,302],
    [25.3,35.8,.14,286],[24.65,36.15,.15,262],[24.7,36.7,.16,230],[25.3,37,.17,205],[25.35,37.45,.18,176]],2),...traced.filter(p=>p[1]>38)]);
  for(const q of [[[27.3,33.6,.05,390],[27.05,34.2,.055,353],[26.6,34.7,.06,316],[25.9,34.85,.065,306],[25.2,35.25,.07,302]],[[22.2,34.1,.05,350],[22.5,34.5,.055,329],[23,35.1,.06,317],[23.6,35.35,.065,300],[24,35.95,.07,277],[24.65,36.15,.075,262]],
    [[22,32.8,.05,477],[22.45,33.1,.052,395],[22.85,33.45,.055,345],[23.3,33.9,.06,322],[23.7,34.25,.065,314],[24.1,34.45,.07,311]],[[26.4,32.7,.05,425],[26.2,33.2,.052,343],[25.95,33.6,.055,334],[25.6,34.05,.06,318],[25.1,34.5,.065,309],[24.5,35,.07,307]],
    [[27.7,35,.05,420],[27.25,35.3,.052,318],[26.8,35.75,.055,296],[26.2,36.05,.06,280],[25.6,36.3,.065,255],[25.1,36.55,.07,240],[24.7,36.7,.075,230]]]) {const s=smoothOpen(q,2); RIV.push(s); JOINS.push(s);} }

// fertile belts along the rivers, laid on the ground inside the domes (terrain.js)
const BELT=new Float32Array(N);
{const x=mk().getContext('2d',{willReadFrequently:true}); x.setTransform(S,0,0,S,0,0); x.lineCap='round'; x.lineJoin='round';
  x.strokeStyle='rgba(0,0,0,.35)'; x.lineWidth=.9; for(const q of RIV){x.beginPath(); line(x,q); x.stroke();}
  const d=x.getImageData(0,0,W,H).data; for(let i=0;i<N;i++) BELT[i]=d[i*4+3]/255; BELT.set(blur(blur(BELT,.35),.35));}
// Zla Voda, by hand: it leaves Zitno Ozero and runs to Ambar's well. It joins RIV after the belts, for no green follows it
RIV.push(smoothOpen([[56.56,45.42,.064,286],[56.6,45.72,.064,280],[56.36,45.9,.062,272],[56.3,46.1,.06,264],[56.46,46.28,.058,256],[56.26,46.46,.056,247],[56.0,46.54,.054,239],[56.08,46.74,.053,232],[56.0,46.92,.052,228]],2));
// A river that joins another runs to the middle of its bed. Smoothing took the two apart, or one across the other, and close up that shows
for(const q of JOINS){ const [ex,ey]=q.at(-1); let best=[1], cut=null;
  for(const r of RIV) if(r.at(-1)[0]!==ex||r.at(-1)[1]!==ey) for(let j=1;j<r.length;j++){ const [ax,ay,aw]=r[j-1], [bx,by,bw]=r[j], dx=bx-ax, dy=by-ay; if(Math.abs(ax-ex)>1.5||Math.abs(ay-ey)>1.5) continue;
    const t=cl(((ex-ax)*dx+(ey-ay)*dy)/(dx*dx+dy*dy||1)), d=Math.hypot(ax+t*dx-ex,ay+t*dy-ey); if(d<best[0]) best=[d,ax+t*dx,ay+t*dy];
    for(let i=Math.max(1,q.length-9);i<q.length;i++){ const [px,py]=q[i-1], ux=q[i][0]-px, uy=q[i][1]-py, z=ux*dy-uy*dx, s=((ax-px)*dy-(ay-py)*dx)/z, v=((ax-px)*uy-(ay-py)*ux)/z; if(s>=0&&s<=1&&v>=0&&v<=1&&(!cut||i+s<cut[0])) cut=[i+s,px+s*ux,py+s*uy]; } }
  const [n,x,y]=cut||[q.length,best[1],best[2]]; if(x===undefined) continue; const [,,wide,m]=q.at(-1); q.length=Math.floor(n); q.push([x,y,wide,m]); }
// How wide each river really is, its points' fifth value. It goes by the third, the measure of the rain its valley gathers (relief.js): 20 m for a hill
// stream, 60 for a small river, 200 and more for a great one, 500 for the Ozerka. Below its source a river takes some km to fill; one that leaves
// a lake is full at once. Roads and hamlets go by the third value
{ const THIN=[[74.7,47.9,.65],[89.2,86.2,.15],[99.3,95.1,.15],[106.3,98.3,.25]];   // by source: fifteen steps by the cave (Ch7) and 50 m under the bridge (Ch8), the two wadis in June, the thread that ends in Birkat Ramla
  for(const q of RIV){ const far=[0]; for(let j=1;j<q.length;j++) far.push(far[j-1]+Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1]));
    const end=far.at(-1)-1, thin=THIN.find(([x,y])=>Math.hypot(q[0][0]-x,q[0][1]-y)<.3)?.[2]??1, most=JOINS.includes(q)?q[far.findLastIndex(d=>d<end)]?.[2]??9:9;   // its last points already count the river it joins
    q.forEach((p,j)=>{p[3]??=0; p[4]=Math.max(.0002,Math.min(thin*.12*Math.max(0,(far[j]>end?Math.min(p[2],most):p[2])-.04)**1.5,q[0][2]>.2?9:.0002+.006*far[j]));}); } }
// the same courses with rounder bends, for the eye close by
const COURSE=RIV.map(q=>smoothOpen(q,1));
// Wadis, then rivers. FLOW, a texel: the way to the middle of the nearest one (x, y), how long that is, and its half width,
// below 0 for a dry wadi. The way crosses 0 evenly from bank to bank, so even a river thinner than a texel draws unbroken.
const FLOW=new Float32Array(N*4);
{ for(let i=0;i<N;i++) FLOW[i*4+2]=9;
  const lay=([x0,y0],[x1,y1],half)=>{ const vx=x1-x0, vy=y1-y0, l=vx*vx+vy*vy||1, R=Math.abs(half)+.45;
    for(let py=Math.max(0,(Math.min(y0,y1)-R)*S|0);py<Math.min(H,(Math.max(y0,y1)+R)*S);py++) for(let px=Math.max(0,(Math.min(x0,x1)-R)*S|0);px<Math.min(W,(Math.max(x0,x1)+R)*S);px++){
      const x=(px+.5)/S-x0, y=(py+.5)/S-y0, t=cl((x*vx+y*vy)/l), dx=vx*t-x, dy=vy*t-y, d=Math.sqrt(dx*dx+dy*dy), o=(py*W+px)*4;
      if(d-Math.abs(half)<FLOW[o+2]-Math.abs(FLOW[o+3])){FLOW[o]=dx; FLOW[o+1]=dy; FLOW[o+2]=d; FLOW[o+3]=half;} } };
  for(const q of WADI) for(let j=1;j<q.length;j++) lay(q[j-1],q[j],-.004);
  for(const q of RIV) for(let j=1;j<q.length;j++){const w=(q[j-1][2]+q[j][2])/2; if(w>=.05) lay(q[j-1],q[j],(q[j-1][4]+q[j][4])/4);} }   // a dying river's last cells (.02 wide) drew as dark hairlines

// Lakes. GEO's third value is how far a point lies inside the shore; MERES keeps the outlines for the hover card.
const MERES=[], wet=(poly,isle)=>{ const [x0,y0,x1,y1]=bounds(poly,.6);
  for(let py=y0*S|0;py<y1*S;py++) for(let px=x0*S|0;px<x1*S;px++){ const x=(px+.5)/S, y=(py+.5)/S, o=(py*W+px)*4+2;
    let d=segD(poly,x,y)*(pip(poly,x,y)?1:-1); if(isle&&d>0) d=Math.min(d,segD(isle,x,y)*(pip(isle,x,y)?-1:1)); if(d>GEO[o]) GEO[o]=d; } };
const lake=(poly,isle)=>{MERES.push(poly); wet(poly,isle);};
// an uneven pool in place of an ellipse; its bends come from noise, so it takes nothing from rnd()
const pool=(x,y,a,b,r)=>chaikin(Array.from({length:11},(_,i)=>{const t=i/11*6.283, q=.7+.6*vn(x*3+Math.cos(t)*1.3,y*3+Math.sin(t)*1.3), u=Math.cos(t)*a*q, v=Math.sin(t)*b*q; return [x+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r)];}),2);
const LAKE_D=1.5, lakeR=roughen(chaikin(P(LAKE),2),.12,.15), isleR=roughen(chaikin(P(LAKE_ISLE),2),.12,.08);   // same rnd() order as before
lake(lakeR,isleR);
for(let n=0;n<40;n++) rnd();   // the lake's shore ice drew these; in June it has long melted, and nothing after it may shift
for(const [x,y,r] of PONDS) lake(roughen(circle(...fw([x,y]),r,10),.15,.1));
for(let n=0,tries=0;n<10&&tries<500;tries++){   // cold tundra lakes
  const [x,y]=fw([55+35*rnd(),20+20*rnd()]), i=pix(x,y); if(grp[i]!==GB||!land[i]||M[i]>.05||dSea[i]<1||LIFE[i]<.5) continue;
  const q=pool(x,y,.25+.35*rnd(),.18+.2*rnd(),rnd()*3); n++; if(bed(x,y)>.5) lake(q);   // the one on Velika Step's dry upland has dried out
}
for(let n=0,tries=0;n<26&&tries<400;tries++){   // closed water pockets in the delta
  const sx=137+9*rnd(), sy=71+8*rnd(), [x,y]=fw([sx,sy]), i=pix(x,y); if(!land[i]||LIFE[i]<.5||Math.hypot(sx-141,sy-75)>4.5) continue;
  wet(pool(x,y,.14+.2*rnd(),.12+.14*rnd(),rnd()*3)); n++;
}

roughen(circle(90,104,.6,10),.15,.1);   // Jarnberg's crater water is underground, so no lake; ponytail: the shape is still drawn from rnd() so nothing after it shifts
// Zitno Ozero, Zitovo's mere. circle() draws from rnd(); this lake has its own seed, so nothing after it shifts
{const R=rng(5645); lake(chaikin(Array.from({length:9},(_,i)=>{const a=i/9*6.283, q=.45*(.75+.4*R()); return [56.6+Math.cos(a)*q,45.2+Math.sin(a)*q];}),2));}
// Llyn Hir, the long shallow lake where Daudir's marsh is flat
lake(chaikin([[23.35,34.3],[23.62,34.2],[23.8,34.36],[24.1,34.22],[24.3,34.4],[24.62,34.36],[24.75,34.6],[25.1,34.48],[25.3,34.72],[25.62,34.62],[25.95,34.84],[25.78,35.02],[25.86,35.24],[25.5,35.2],[25.3,35.36],[25.02,35.12],[24.7,35.2],[24.5,34.94],[24.2,35.02],[24.02,34.76],[23.74,34.82],[23.6,34.56]],2));
for(const [x,y,a,b] of [[24.1,35.5,.2,.1],[25.95,35.62,.17,.09],[23.35,35.15,.14,.1],[25,34.02,.17,.08],[24.95,36.2,.13,.08],[22.35,35.35,.16,.09],[26.25,34.62,.11,.07],[23.75,36.75,.16,.09]]) lake(pool(x,y,a,b,.3*x));   // and the still pools round it
for(const [x,y] of [[68,11],[74,8.5],[152,13.5],[76,94.5]]){   // glacier tongues toward the nearest coast
  let best=[9,0]; for(let a=0;a<6.28;a+=.2) for(let d=.4;d<best[0];d+=.4) if(!land[pix(x+Math.cos(a)*d,y+Math.sin(a)*d)]){best=[d,a]; break;}
  const [L,a]=[Math.min(3,best[0]),best[1]], ux=Math.cos(a), uy=Math.sin(a), side=(t,w)=>[x+ux*L*t-uy*w,y+uy*L*t+ux*w];
  // it bends as it comes down and narrows to a round snout; bands bow downhill, for ice runs fastest in the middle, and rubble lies along the flow
  const w=t=>.36*(1-.5*t)*(.8+.4*vn(x+t*4,y+3))*Math.sqrt(cl((1-t)*9))*Math.sqrt(cl(t*5+.15)), mid=t=>.3*Math.sin(t*4.2+x)*t*(1.15-t), on=(t,u)=>side(t,mid(t)+u*w(t)), N=28;
  const wc=decal(x,y,3.5), run=(u,t0=0,t1=1)=>{wc.beginPath(); for(let k=0;k<=N;k++) wc[k?'lineTo':'moveTo'](...on(t0+(t1-t0)*k/N,u));};
  for(const [u,ink] of [[1.12,'rgba(196,220,230,.35)'],[1,'rgba(186,214,227,.55)'],[.7,'rgba(206,228,237,.5)']]){run(u); for(let k=N;k>=0;k--) wc.lineTo(...on(k/N,-u)); wc.fillStyle=ink; wc.fill();}
  wc.strokeStyle='rgba(74,116,142,.42)'; wc.lineWidth=.007;
  const R=rng(x*97+y|0); for(let k=0;k<70;k++){const t=.04+.92*R(), a0=-.95+1.6*R(), a1=Math.min(.92,a0+.15+.4*R()); wc.beginPath(); for(let j=0;j<=4;j++){const u=a0+(a1-a0)*j/4; wc[j?'lineTo':'moveTo'](...on(Math.min(1,t+.045*(1-u*u)),u));} wc.stroke();}
  wc.strokeStyle='rgba(70,72,76,.22)'; wc.lineWidth=.02; for(const u of [-.3,.42]){run(u,.08,.9); wc.stroke();}
}
for(const [x,y] of [[31.5,28],[125.5,102.5],[151,26]]){   // hot springs: pale pools under a breath of steam
  const wc=decal(x,y,1.2); wc.disc(x,y,.9,'rgba(240,244,242,.45)','rgba(240,244,242,0)');
  wc.fillStyle='#7fc8c0'; for(let k=0;k<5;k++){wc.beginPath(); wc.arc(x+(rnd()-.5)*.8,y+(rnd()-.5)*.6,.06+.06*rnd(),0,7); wc.fill();}
}
ground.set('GEO',GEO); ground.set('FLOW',FLOW);
});
