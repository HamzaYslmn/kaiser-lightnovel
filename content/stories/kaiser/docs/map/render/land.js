part(function(){
// ---------- coast ----------
const GB=2, GC=3, GE=4, GF=5, GG=6, GH=7, GS=8;
const izone=(x,y)=>zone(x,y,28,38,10,9)+.8*zone(x,y,158,32,14,16);   // fjord coast, eastern archipelago
const AMP=[0,.8,1.1,1,.75,.4,.45,.4,.9];
// sd (signed distance to the spec coast) bent by multi-scale noise; land where it ends up above 0.
// Small islands get less noise so they survive; the isthmus gets almost none so it stays whole.
function coastV(sd,g,x,y){
  const amp=AMP[g]*(1-.85*zone(x,y,103,66,3.5,4))*(g===GB?1-.7*zone(x,y,30,40,7,5):1); // calm noise keeps the narrow fjords open
  const off=sd<0?.35+.65*sm(-1.6,-.2,sd):1;               // fewer stray rocks out on the shelf
  let v=sd+off*amp*((2*fbm(x*.32,y*.32,5)-1)+.1*(2*ridged(x*1.3,y*1.3,2)-1.2))+amp*1.1*(2*fbm(x*.09+40,y*.09,3)-1); // + broad bays and capes
  if(sd<0){                                             // rocks and islets on the shelf, thicker on broken coasts
    const isl=(fbm(x*.85+31,y*.85-7,3)-.74)*3.2*sm(-2.8,-.4,sd)*izone(x,y);
    if(isl>0&&isl>v) v=isl;
  }
  return v;
}
// ---------- canvas & land masks ----------
const S=8, W=200*S, H=132*S, N=W*H;
const mk=()=>{const c=document.createElement('canvas'); c.width=W; c.height=H; return c;};
const pix=(x,y)=>Math.min(H-1,Math.max(0,y*S|0))*W+Math.min(W-1,Math.max(0,x*S|0));   // the pixel under a map point
const eachPixel=f=>{for(let y=0;y<H;y++) for(let x=0;x<W;x++) f(y*W+x,(x+.5)/S,(y+.5)/S);};   // f(pixel, world x, world y)

const Br=roughen(P(B)), Cr=roughen(P(C)), Dr=roughen(P(D),.08,.2);
const SHAPES=[[GB,[Br]],[GC,[Cr]],[GB,[Dr]],[GE,E.map(p=>roughen(chaikin(P(p),1),.3,.6))],[GF,F.map(p=>roughen(chaikin(P(p),1),.3,.3))],
  [GG,G.map(p=>roughen(P(p),.35,.45))],
  [GH,HI.map(p=>roughen(chaikin(P(p),1),.28,.4)).concat(ISLETS.map(([x,y,r])=>roughen(circle(...fw([x,y]),r),.2,.1)))],
  [GS,[roughen(P(SW),.25,.8)]]];
const idc=mk(), ic=idc.getContext('2d',{willReadFrequently:true});
ic.setTransform(S,0,0,S,0,0);
for(const [g,polys] of SHAPES){ic.fillStyle=`rgb(${g*30},0,0)`; ic.beginPath(); for(const p of polys) trace(ic,p); ic.fill();}
for(let n=0;n<590;n++) rnd();   // ponytail: the draws of a shape that is gone, so the lakes and hills after it stay put
const idd=ic.getImageData(0,0,W,H).data;
const grp=new Uint8Array(N), land=new Uint8Array(N), cov=new Float32Array(N);
for(let i=0;i<N;i++){const a=idd[i*4+3]; land[i]=a>=128?1:0; if(a>=128) grp[i]=Math.min(8,Math.max(1,Math.round(idd[i*4]/30)));}
const SX=new Float32Array(N), SY=new Float32Array(N);   // spec coordinates of every pixel
for(let py=0;py<H;py++){const y=plin(YK,(py+.5)/S,1,0), b=band(y);
  for(let px=0;px<W;px++){const i=py*W+px; SX[i]=unwarpX((px+.5)/S,b); SY[i]=y;}}

// two-pass chamfer distance (units) to the nearest pixel with land===want; lab, if given, carries that pixel's group
function dist(want,lab){
  const d=new Float32Array(N), R2=Math.SQRT2;
  for(let i=0;i<N;i++) d[i]=land[i]===want?0:1e9;
  const nb=(i,j,c,v)=>{const u=d[j]+c; if(u<v){if(lab) lab[i]=lab[j]; return u;} return v;};
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){const i=y*W+x; let v=d[i]; if(!v) continue;
    if(x>0) v=nb(i,i-1,1,v);
    if(y>0){v=nb(i,i-W,1,v); if(x>0) v=nb(i,i-W-1,R2,v); if(x<W-1) v=nb(i,i-W+1,R2,v);}
    d[i]=v;}
  for(let y=H-1;y>=0;y--) for(let x=W-1;x>=0;x--){const i=y*W+x; let v=d[i]; if(!v) continue;
    if(x<W-1) v=nb(i,i+1,1,v);
    if(y<H-1){v=nb(i,i+W,1,v); if(x<W-1) v=nb(i,i+W+1,R2,v); if(x>0) v=nb(i,i+W-1,R2,v);}
    d[i]=v;}
  for(let i=0;i<N;i++) d[i]/=S;
  return d;
}

// Natural coasts: the spec polygons give a signed distance to the coast and coastV bends it, so straight runs between spec
// vertices turn into coves, capes and offshore rocks. The noise moves the coast at most ~2.5 units, so outside -2.8..2.6
// the answer is known without it. COAST keeps the bent distance: the shader draws the shoreline from it at any zoom.
const COAST=dist(0);
{
  const d0=dist(1,grp), land0=land.slice();   // grp now holds the nearest landmass for every pixel
  for(let i=0;i<N;i++){
    const sd=COAST[i]-d0[i];
    if(sd>2.6||sd<-2.8){cov[i]=land[i]=sd>0?1:0; COAST[i]=sd>0?2.6:-2.8; continue;}
    const v=COAST[i]=coastV(sd,grp[i],SX[i],SY[i]); cov[i]=cl(.5+v*S); land[i]=v>0?1:0;
  }
  // drop the specks the noise throws off; spec islands and the islet zones keep theirs
  const lab=new Uint8Array(N), st=[], min=2*S*S;
  for(let i=0;i<N;i++){
    if(!land[i]||lab[i]) continue;
    const comp=[]; let keep=false; lab[i]=1; st.push(i);
    while(st.length){const j=st.pop(), x=j%W; comp.push(j); if(land0[j]) keep=true;
      for(const k of [x>0?j-1:-1,x<W-1?j+1:-1,j-W,j+W]) if(k>=0&&k<N&&land[k]&&!lab[k]){lab[k]=1; st.push(k);}}
    if(keep||comp.length>=min||izone(SX[i],SY[i])>.3) continue;
    for(const j of comp) for(const k of [j,j-1,j+1,j-W,j+W,j-W-1,j-W+1,j+W-1,j+W+1]) if(k>=0&&k<N){land[k]=0; cov[k]=0; COAST[k]=Math.min(COAST[k],-.3);}
  }
}
const dLand=dist(1), dSea=dist(0);

// ---------- first sketch ----------
// sea and bare land as soon as the coasts exist, so the page shows the world while the rest is computed.
// GEO, a texel: height (set by terrain.js), distance to the coast (above 0 on land), distance to a lake's shore (above 0 in it), depth of the open sea
const GEO=new Float32Array(N*4);
{ const flat=new Uint8Array(N*4), even=new Float32Array(N*4);
  for(let i=0,o=0;i<N;i++,o+=4){GEO[o+1]=COAST[i]; GEO[o+2]=-1; GEO[o+3]=dLand[i]; flat[o]=112; flat[o+1]=106; flat[o+2]=96; even[o+3]=1;}
  ground.set('GEO',GEO); ground.set('DEAD',flat); ground.set('LIVE',flat); ground.set('NRM',even); view.redraw(); }
});
