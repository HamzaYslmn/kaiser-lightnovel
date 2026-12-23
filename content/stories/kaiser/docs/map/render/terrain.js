part(function(){
// ---------- rock and snow ----------
const ROCK=[121,105,85], GREYROCK=[142,150,148], SANDROCK=[172,128,88], GGROCK=[122,130,114], BROWNROCK=[138,110,82], ASH=[108,96,83];
const tA=[0,0,0], tB=[0,0,0], tD=Array(11).fill(0), tE=[0,0,0];
function rockCol(g,x,y,o){
  if(g===GB) return mx(GREYROCK,ROCK,sm(30,38,y),o);
  if(g===GC){mx(GGROCK,SANDROCK,sm(75.5,79,x),tA); mx(BROWNROCK,ASH,sm(114,122,x),tB); return mx(tA,tB,sm(96,100,y)*sm(84,90,x),o);}
  const [a,b,c]=g===GF?[126,106,82]:g===GG?[60,56,48]:g===GH||g===GS?[122,112,100]:ROCK; o[0]=a; o[1]=b; o[2]=c; return o;
}
function snowLine(g,x,y){
  if(g===GB) return .6+.011*(y-6)+.002*(x-40);
  if(g===GC) return .8+.5*sm(94,100,x)-.7*sm(5.5,2,Math.hypot(x-128,y-111));   // Cauda: June is winter in the far south, and only there is it damp enough to snow low
  if(g===GE) return .72+.6*sm(20,24,y);
  if(g===GH) return .55+.8*sm(23,27,y);
  return 9;
}
// x,y is the spot in spec space, X,Y in the world, i its pixel, h its height; each function writes its colour into o
// The bare ground without its snow. A dome's life or the scorch covers it, and only how light it is shows through.
const rockAt=(g,h)=>g===GG?sm(.4,.6,h):g===GF?sm(.45,.62,h):sm(.52,.72,h);
function bareCol(g,x,y,rock,o){
  const [R,G,B]=g===GG?[41,41,37]:g===GF?[47,75,38]:g===GC?[150,120,84]:[104,112,82]; o[0]=R; o[1]=G; o[2]=B;
  if(g===GC) mx(o,[52,82,42],sm(120,125,x)*sm(97,92,y),o);   // the wet east
  return rock>0?mx(o,rockCol(g,x,y,tE),rock,o):o;
}
// how much snow lies: over the snow line, in streaks down the gullies, and on the fields of the north coast, melted round Northungard's warm well
function snowAt(g,x,y,h,rock){
  const line=snowLine(g,x,y), high=h>line-.08?sm(line-.03,line+.05,h+.05*(vn(x*1.3,y*1.3)-.5)+.12*(ridged(x*1.4+9,y*1.4,3)-.45)):0;
  if(g!==GB||rock>=1) return high;
  const u=3.4*(fbm(x*.8+31,y*.8,4)-.5), v=3.4*(fbm(x*.8,y*.8+57,4)-.5);   // it melts back in tongues and patches
  return Math.max(high,.85*(1-rock)*sm(.3,.7,zone(x+u,y+v,73,10,13,7))*sm(2.3,3.1,Math.hypot(x+u-77.3,y+v-13.3)));
}
// Dead Land, by latitude and rock; bare is the ground under it. PLATES is left holding how far its skin has cracked into plates, and which of WASTES (made.js) it is.
const PLATES=[0,''];
function deadCol(i,g,x,y,X,Y,bare,o){
  const lum=lumOf(bare), bone=sm(48,54,Y)*sm(82,76,Y), frost=Math.max(sm(26,21,Y),sm(103,108,Y))*(g===GS?.35:1),   // black cinder holds no pale gravel
    glass=shapeW(DEAD_GLASS,X,Y,1.5), salt=shapeW(SALT,X,Y,.5), sand=shapeW(DEAD_SAND,X,Y,3)*(1-salt), low=Hb[i]-Hh[i];
  const lay=(light,dark,scale,w)=>mx(o,mx(light,dark,fbm(X*scale,Y*scale,3),tA),w,o);
  o[0]=lum*.5+48; o[1]=lum*.5+45; o[2]=lum*.5+43;   // scorch dust: burnt grey, so no living ground looks like it
  if(bone>0) lay([146,141,133],[116,111,105],.3,bone*.8);   // the palest ash
  if(frost>0) lay([104,109,113],[78,84,90],.5,frost*.8);
  mx(o,[33,31,32],cl(sm(.45,.53,fbm(x*.07+17,y*.07,6))*.72*(1-.8*bone-.6*frost-.95*sand)+(g===GS?.35:0)),o);
  mx(o,[48,45,44],.42*sm(.50,.58,fbm(X*.33+60,Y*.33,5))*(1-sand),o);   // dust blown thin in places, before the air stood still
  if(glass>0){   // the old caldera's lava: tongues that ran out from it, each newer one darker, with a paler chilled edge
    const vx=X-69, vy=Y-27, d=Math.hypot(vx,vy), a=Math.atan2(vy,vx), age=vn(Math.cos(a)*4+d*.10+20,Math.sin(a)*4+d*.10)*3+1.1*fbm(X*.5,Y*.5,4), s=age-Math.floor(age);
    mx([31,29,33],[45,42,45],vn(Math.floor(age)*7.3,3.1),tA); mx(tA,[72,68,70],.5*sm(.16,.02,s),tA); mx(o,tA,.95*glass,o);}
  // rain is long gone, but the ground still shows where it ran: the hollows hold pale silt, dried to clay on the flats, and the crests are bare rock
  const silt=sm(.002,.03,low)*(1-sand), pan=silt*sm(.10,.03,M[i])*sm(.46,.60,fbm(X*.28+40,Y*.28,3))*(1-glass);
  mx(o,[134,127,117],silt*(.22+.38*pan)*(g===GS?.2:1)*(1-.85*glass),o); mx(o,[44,42,42],.45*sm(.004,.035,-low)*(1-sand),o);
  if(salt>0){mx(o,[208,206,198],salt*.9,o); mx(o,[150,146,138],salt*sm(.86,.93,ridged(X*1.7,Y*1.7,2)),o);}   // a cracked pan
  if(NEAR[i]>0){mx(bare,[138,128,106],.6,tA); mx(o,tA,.75*sm(.1,.95,NEAR[i]),o);}   // a withered belt: the dome's life fades out before the scorch
  PLATES[0]=Math.max(pan,salt,.75*glass,g===GS?0:.5*frost)*(1-sand);
  PLATES[1]=salt>.5?'salt':sand>.5?'sand':glass>.5?'glass':g===GG||shapeW(DEAD_ASH,X,Y,1.5)>.5?'ash':g===GS?'cinder':pan>.4?'clay':frost>.5?'frost':bone>.5?'bone':'scorch'; return o;
}
// ---------- bake a strip ----------
// Colours and materials for rows r0..r1 of the arrays (the rest is the strip's rim, there for the slopes). Out: what the
// shader (app/ground.js) reads, four values a texel.
// LIVE: the colour under a dome's life, and how wooded it is. DEAD: the colour without it, and how much life there is.
// MAT: ploughland, sand, bare rock, snow. SEAS: living water, how much of it is reef, drowned mire, cloud. NRM: slope east and south, cast shadow, open sky.
// KIND: what stands on the ground (COVER, biomes.js): the kind of tree, grass (over .8: higher than a rider), cracked plates, wet; at sea its first value is how open the water is.
// UNDER stays on the page: one value a texel, what is underfoot (biomes.js).
const BELTC=[70,104,52], KZ=5, GYRE=DOMES.find(d=>d.name==='Vertex');
function bakeRows(r0,r1){
  const n=(r1-r0)*W*4, LIVE=new Uint8ClampedArray(n), DEAD=new Uint8ClampedArray(n), MAT=new Uint8ClampedArray(n), SEAS=new Uint8ClampedArray(n), KIND=new Uint8ClampedArray(n), NRM=new Float32Array(n), UNDER=new Uint16Array(n/4), bare=[0,0,0], live=[0,0,0], dead=[0,0,0];
  landforms();
  for(let py=r0;py<r1;py++){const Y=OY+(py+.5)/S, y=plin(YK,Y,1,0), b=band(y);
    for(let qx=0;qx<W;qx++){const i=py*W+qx, o=((py-r0)*W+qx)*4, X=(qx+.5)/S, x=unwarpX(X,b), dl=dLand[i];
      const k=S/2*KZ; NRM[o]=(Hh[qx<W-1?i+1:i]-Hh[qx>0?i-1:i])*k; NRM[o+1]=(Hh[py<H-1?i+W:i]-Hh[py>0?i-W:i])*k;
      NRM[o+2]=SHADE[i]; NRM[o+3]=cl(1.02-4.2*Math.max(0,Hb[i]-Hh[i])+.9*Math.max(0,Hh[i]-Hb[i]));   // hollows see less sky than ridges
      let cloud=sm(2.5,9,dl); SEAS[o]=SEA[i]*255; SEAS[o+1]=REEF[i];
      const gx=X-GYRE.x, gy=Y-GYRE.y, gr=Math.hypot(gx,gy), wound=dl>0&&gr<11?sm(11,8,gr):0;   // round the whirlpool the weed is wound into arms
      if(wound) SEAS[o]=255*(SEA[i]*(1-wound)+wound*sm(.35,.8,.5+.5*Math.sin(3*Math.atan2(gy,gx)-1.5*gr+3*fbm(X*.3,Y*.3,3)))*(.35+.65*fbm(X*.9,Y*.9,3)));
      if(dl>0&&dl<1.2) SEAS[o+2]=255*shapeW(ZONES_B[0],X,Y)*sm(1.2,.3,dl);
      if(dl<.6){   // land, and a rim of the shallows so that a blurred read at the shore finds ground
        const g=grp[i], h=Hh[i], life=lifeAt(X,Y)[0], rock=rockAt(g,h), snow=snowAt(g,x,y,h,rock); LIFE[i]=life; NEAR[i]=LN[1];
        bareCol(g,x,y,rock,bare); live[0]=bare[0]; live[1]=bare[1]; live[2]=bare[2]; let wood=0, sand=0;
        deadCol(i,g,x,y,X,Y,bare,dead); volcGround(X,Y,tE); const cracked=Math.max(PLATES[0],LAVA[0])*(1-life);
        const waste=LAVA[0]>.5?'lava_field':PLATES[1]; let own=0;   // own: how much of the rock here is the biome's
        if(life>0){landBiome(X,Y,i,h,tD); own=tD[10]; const dry=(1-rock*(1-own))*(1-snow)*.94; mx(live,tD,dry,live); wood=tD[3]*dry; sand=tD[5]*dry; MAT[o]=tD[4]*dry*255;   // bare rock stays
          KIND[o]=tD[6]*255; KIND[o+1]=tD[7]*.8*dry*255; KIND[o+3]=tD[9]>1?(dry>.35?255:0):tD[9]*.8*dry*255;}   // a pool of the marsh is there or not
        KIND[o+2]=(cracked+(life>0?tD[8]*life*(1-rock*(1-own)):0))*255;
        if(land[i]) UNDER[o/4]=underfoot(X,Y,i,rock,snow,wood,sand,tD,waste);
        if(!land[i]) KIND[o]=bil(OPEN,200,132,X-.5,Y-.5)*255;
        const bl=BELT[i]*sm(0,.4,NEAR[i]);   // the rivers' fertile belts (water.js)
        for(const c of [live,dead]){volcGround(X,Y,c); features(X,Y,i,c); mx(c,BELTC,bl,c);}
        LIVE[o]=live[0]; LIVE[o+1]=live[1]; LIVE[o+2]=live[2]; LIVE[o+3]=wood*255; DEAD[o]=dead[0]; DEAD[o+1]=dead[1]; DEAD[o+2]=dead[2]; DEAD[o+3]=life*255;
        MAT[o+1]=Math.max(sand,Math.max(shapeW(DEAD_SAND,X,Y,3)*(1-shapeW(SALT,X,Y,.5)),.75*shapeW(DEAD_ASH,X,Y,1.5)*(1-rock))*(1-life))*255;   // deep ash lies in drifts as sand does
        MAT[o+2]=Math.max(rock,g===GS?.45*(1-life)+own*life:own*life)*255; MAT[o+3]=snow*255;   // cinder is strewn with broken rock
        if(land[i]) cloud=life*(.3+.7*wood)*(1-sand);   // thick over wet ground; Dead Land is windless
      }
      SEAS[o+3]=cloud*255; }}
  return {LIVE,DEAD,MAT,SEAS,KIND,NRM,UNDER};
}
// ---------- light and shade ----------
// Shadows cast southeast: each pixel takes the height its northwest neighbour's shadow still has, a little lower. How far
// the ground lies under that is how deep in shadow it is.
const SHADE=new Float32Array(N);
{ const fall=.026, top=Hh.slice();
  for(let i=W+1;i<N;i++) if(i%W){const s=top[i-W-1]-fall; if(s>top[i]) top[i]=s; SHADE[i]=sm(0,.07,top[i]-Hh[i]);}
  SHADE.set(blur(SHADE,.13)); }
// how much of the ground within 4 units is open water, 0..1 a map unit: the surf is wide where it is much
const OPEN=new Float32Array(200*132);
for(let y=0;y<132;y++) for(let x=0;x<200;x++){let s=0, n=0; for(let v=-4;v<=4;v+=2) for(let u=-4;u<=4;u+=2){n++; if(!land[pix(x+u+.5,y+v+.5)]) s++;} OPEN[y*200+x]=sm(.45,.85,s/n);}
// ---------- dried river beds ----------
// Before the scorch the Dead Land had rivers. Their beds still follow the valleys the drainage cut (relief.js) down to the sea,
// and go on where a living river dies out. They share FLOW with the rivers, half width below 0, and never cover one.
{ const mid=c=>{const [x,y]=cellMid(c); return [x+1.1*(vn(x*.8+3,y*.8)-.5),y+1.1*(vn(x*.8,y*.8+3)-.5)];};   // the drainage runs on a grid: bent, or its beds go straight and turn sharp
  const at=c=>pix(...cellMid(c)), falls=c=>{for(let k=0,d=c;k<3;k++){d=DN[d]; if(d<0||!CL[d]) return true; if(k===2) return Hh[at(c)]-Hh[at(d)]>.004;}};   // on a flat the drainage only follows the order it was filled in
  const dry=c=>CL[c]&&!LAKEC[c]&&LIFE[at(c)]<.4&&falls(c), bed=c=>CB[c]>.27&&dry(c), fed=new Uint8Array(CN), seen=new Uint8Array(CN);
  for(let c=0;c<CN;c++) if(bed(c)&&DN[c]>=0) fed[DN[c]]=1;
  for(let c0=0;c0<CN;c0++) if(bed(c0)&&!fed[c0]){ const p=[]; let w=.015;   // it only widens on its way down
    for(let c=c0;c>=0;c=DN[c]){w=Math.max(w,.02+.28*(CB[c]-.27)); p.push([...mid(c),w]); if(!dry(c)||seen[c]) break; seen[c]=1;}
    if(p.length<6) continue; const q=smoothOpen(p,2);
    for(let j=1;j<q.length;j++){const [x0,y0,half]=q[j-1], vx=q[j][0]-x0, vy=q[j][1]-y0, l=vx*vx+vy*vy||1, R=half+.3;
      for(let py=Math.max(0,(Math.min(y0,y0+vy)-R)*S|0);py<Math.min(H,(Math.max(y0,y0+vy)+R)*S);py++) for(let px=Math.max(0,(Math.min(x0,x0+vx)-R)*S|0);px<Math.min(W,(Math.max(x0,x0+vx)+R)*S);px++){
        const x=(px+.5)/S-x0, y=(py+.5)/S-y0, t=cl((x*vx+y*vy)/l), dx=vx*t-x, dy=vy*t-y, d=Math.sqrt(dx*dx+dy*dy), o=(py*W+px)*4;
        if(FLOW[o+3]>0&&FLOW[o+2]<FLOW[o+3]+.2) continue;
        if(d<FLOW[o+2]){FLOW[o]=dx; FLOW[o+1]=dy; FLOW[o+2]=d; FLOW[o+3]=-half/16;} }} } }
for(let i=0;i<N;i++) GEO[i*4]=Hh[i];   // the shader lays the ledges of the rock along the height
ground.set('GEO',GEO); ground.set('FLOW',FLOW);
// ---------- drift ice ----------
// Gelida's cold well keeps floes on the water in June. They keep off the coast and the sea lanes; one path, so one fill draws them all.
{ const {x:x0,y:y0,r}=DOMES.find(d=>d.name==='Gelida'), R=rng(7120), c=decal(x0,y0,1.5*r), lanes=PATHS.filter(p=>p.kind==='lane').flatMap(p=>p.pts).filter(([x,y])=>Math.hypot(x-x0,y-y0)<2*r);
  c.beginPath();
  for(let n=0;n<130;n++){ const a=R()*6.283, d=r*(.35+R()), x=x0+Math.cos(a)*d, y=y0+Math.sin(a)*d, s=(.07+.3*R()**2)*(1.25-.6*d/r), turn=R()*6.283, i=pix(x,y), pts=[];
    for(let k=0;k<6;k++){const b=turn+k*1.047, q=s*(.65+.5*R()); pts.push([x+Math.cos(b)*q,y+.8*Math.sin(b)*q]);}
    if(y>.5&&!land[i]&&dLand[i]>.6&&!lanes.some(([u,v])=>Math.hypot(u-x,v-y)<.7)) trace(c,pts); }
  c.strokeStyle='rgba(8,34,50,.45)'; c.lineWidth=.07; c.stroke(); c.fillStyle='rgba(214,228,234,.9)'; c.fill(); }
// ---------- colours ----------
// where no landform may lie (forms.js), 0..255: along the ways on land, and round each settlement
const KEEP=new Uint8Array(N);
{ const clear=(x,y,r)=>{for(let py=Math.max(0,(y-r)*S|0);py<Math.min(H,(y+r)*S);py++) for(let px=Math.max(0,(x-r)*S|0);px<Math.min(W,(x+r)*S);px++){const v=255*sm(r,.5*r,Math.hypot((px+.5)/S-x,(py+.5)/S-y)), i=py*W+px; if(v>KEEP[i]) KEEP[i]=v;}};
  for(const p of PATHS) if(!/lane|river/.test(p.kind)) for(const [x,y] of p.pts) clear(x,y,.4); for(const {x,y} of [...TOWNS,...FORTS,...VILLAGES]) clear(x,y,.7); }
// The world is cut into strips of rows that a few workers colour with the code above; each goes to the shader as it lands.
const baking={left:0}, UNDER=new Uint16Array(N);   // 0 until its strip is in
{ const FIELDS={land,grp,dLand,dSea,Hh,Hb,M,BELT,SEA,REEF,SHADE,KEEP}, ROWS=48;
  const CODE=['data towns','data villages','data domes','made','data lands','helpers','spec data','world warp','coast','region plan','biomes','features','landforms','life at a point','rock and snow','bake a strip'];
  const source=`const S=${S}, W=${W}; let H, N, OY, LIFE, NEAR, OPEN, ${Object.keys(FIELDS)};\n`+CODE.map(section).join('\n')+`
    onmessage=({data:j})=>{ ({${Object.keys(FIELDS)}}=j.fields); H=j.rows; N=W*H; OY=j.y0/S; OPEN=j.OPEN; LIFE=new Float32Array(N); NEAR=new Float32Array(N);
      const out=bakeRows(j.r0,j.r1); postMessage({at:j.y0+j.r0,out},Object.values(out).map(a=>a.buffer)); };`;
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'})), strips=[]; for(let y=0;y<H;y+=ROWS) strips.push(y); baking.left=strips.length;
  // the strips nearest the middle of the screen first; a lone core still gets one worker, so the page stays free
  strips.sort((a,b)=>Math.abs(b+ROWS/2-view.y*S)-Math.abs(a+ROWS/2-view.y*S));
  const feed=w=>{ const y=strips.pop(); if(y===undefined) return w.terminate(); const y0=Math.max(0,y-1), y1=Math.min(H,y+ROWS+1);
    w.postMessage({y0,OPEN,rows:y1-y0,r0:y-y0,r1:Math.min(H,y+ROWS)-y0,fields:Object.fromEntries(Object.entries(FIELDS).map(([k,A])=>[k,A.slice(y0*W,y1*W)]))}); };
  for(let k=Math.min(8,Math.max(1,(navigator.hardwareConcurrency||4)-1));k;k--){ const w=new Worker(url); feed(w);
    w.onerror=e=>console.warn('colour worker:',e.message,e.lineno);
    w.onmessage=({data:{at,out}})=>{ for(const [name,a] of Object.entries(out)) if(name==='UNDER') UNDER.set(a,at*W); else ground.set(name,a.BYTES_PER_ELEMENT===1?new Uint8Array(a.buffer):a,at); feed(w);
      if(!--baking.left){URL.revokeObjectURL(url); ground.done(view);} view.redraw(); }; } }
});
