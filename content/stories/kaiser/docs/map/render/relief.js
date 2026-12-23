part(function(){
// ---------- mountain field ----------
const M=new Float32Array(N);
function stamp(x,y,r,k){
  const R=r*1.35, x0=Math.max(0,Math.floor((x-R)*S)), x1=Math.min(W-1,Math.ceil((x+R)*S)),
        y0=Math.max(0,Math.floor((y-R)*S)), y1=Math.min(H-1,Math.ceil((y+R)*S)), iR=1/(R*R);
  for(let py=y0;py<=y1;py++){const dy=(py+.5)/S-y;
    for(let px=x0;px<=x1;px++){const dx=(px+.5)/S-x, q=(dx*dx+dy*dy)*iR;
      if(q<1){const v=k*(1-Math.sqrt(q)), i=py*W+px; if(v>M[i]) M[i]=v;}}}
}
for(const r of RIDGES){
  const s=spline(r.p,.25);
  for(let j=0;j<s.length;j++){
    const [x,y,u]=s[j], a=s[Math.max(j-1,0)], b=s[Math.min(j+1,s.length-1)];
    const tx=b[0]-a[0], ty=b[1]-a[1], tl=Math.hypot(tx,ty)||1, nx=-ty/tl, ny=tx/tl;
    // width and height drift along the range so it swells into massifs and thins at saddles
    const w=at(r.w,u)*(.7+.6*fbm(x*.12+3,y*.12,2)), k=at(r.k,u)*(.45+.75*fbm(x*.13,y*.13+8,3)), jit=1.1*(fbm(x*.25,y*.25,2)-.5)+3*(fbm(x*.07+21,y*.07,2)-.5);
    stamp(...fw([x+nx*jit,y+ny*jit]),w/2*1.08,k);
  }
}
for(const [x,y,k,w] of KNOBS){ // a rugged cluster, not a single dome
  const [X,Y]=fw([x,y]); stamp(X,Y,w*.4,k*.85);
  for(let n=0;n<5;n++){const a=rnd()*7, d=rnd()*w*.4; stamp(X+Math.cos(a)*d,Y+Math.sin(a)*d,w*(.18+.14*rnd()),k*(.5+.4*rnd()));}
}
for(const [x,y] of PASSES.map(fw)){ // low natural passes
  for(let py=Math.max(0,(y-3)*S|0);py<Math.min(H,(y+3)*S);py++) for(let px=Math.max(0,(x-3)*S|0);px<Math.min(W,(x+3)*S);px++){
    const dx=(px+.5)/S-x, dy=(py+.5)/S-y; M[py*W+px]*=1-.65*Math.exp(-(dx*dx+dy*dy)/2.4);}
}

const mAt=(x,y)=>M[pix(x,y)];   // the mountain field at a point
// ---------- height at a point ----------
// CB is the valley carve on the half-unit drainage grid; drainage fills it.
const CS=.5, CW=200/CS, CH=132/CS, CN=CW*CH, CB=new Float32Array(CN);
const cellOf=(x,y)=>Math.min(CH-1,y/CS|0)*CW+Math.min(CW-1,x/CS|0), cellMid=c=>[(c%CW+.5)*CS,((c/CW|0)+.5)*CS];   // a map point's cell, a cell's middle
// the foothill skirt. Rivers and roads were laid on ground that cut it off below mb .005, so drainage and roads still read
// that cut (FOOT .005; a lower ground moved rivers up to 2.7 units); the sea apron (roads.js) then fills it in for the picture,
// where the step shaded as a hairline ringing every range.
let FOOT=0; const foot=(i,mb)=>mb*(.22+.35*ridged(SX[i]*.4+13,SY[i]*.4,3));
// the ground's height at pixel i (world wx,wy); sea pixels take .3 here, and a sea apron after the roads (roads.js)
function heightAt(i,wx,wy){const x=SX[i], y=SY[i], g=grp[i], dc=dSea[i];
  let h=.31+.08*sm(0,5,dc)+.07*(fbm(x*.15,y*.15,4)-.5);
  // read the mountain field through a warp so flanks break into spurs and valleys instead of smooth tubes
  const m=mAt(wx+2.4*(fbm(x*.35+5,y*.35,3)-.5),wy+2.4*(fbm(x*.35,y*.35+5,3)-.5));
  if(m>0) h+=m*(.45+.65*ridged(x*.6,y*.6,4))+.1*m*ridged(x*2,y*2,2);
  const mb=Mb[i]; if(mb>FOOT) h+=foot(i,mb);
  h+=.035*ridged(x*.22+3,y*.22,3)*(1-sm(0,.15,mb));         // low rolling relief on the open land
  // the two continents meet on the bridge, where a rule for each left a step that showed as a hairline: the picture takes both
  // rules on either side, while the rivers and roads, as with FOOT, still read the step
  if(g===GB||g===GC&&!FOOT)
    h+=.09*sm(40,22,y)*sm(92,80,x)+.06*zone(x,y,96,26,9,8)+.045*zone(x,y,114,43,14,6)+.04*zone(x,y,103,66,3,3);   // the last: the bridge's low rise
  if(g===GC||g===GB&&!FOOT){
    h+=.04*zone(x,y,100,74,20,5);
    const ws=sm(118,123,x)*sm(93,99,y); if(ws>0) h+=ws*(.05+.1*ridged(x*.35,y*.35));
    const dz=zone(x,y,99,85,14,8), dm=dz>.01?dz*sm(.45,.65,fbm(x*.08+3,y*.08,3)):0; // dune clusters
    if(dm>.01) h+=.014*dm*Math.abs(Math.sin((x*.8+y*.35)*2.2+3*fbm(x*.3,y*.3,2)));
  }
  return h+volcH(wx,wy);
}
// height h after the valleys have cut it at a point (world units): deep in high ground, shallow on the plains
const carved=(h,wx,wy)=>h-bil(CB,CW,CH,wx/CS-.5,wy/CS-.5)*.55*sm(.4,.9,h);
// ---------- height ----------
const Mb=blur(blur(M,1.5),1.5);   // broad skirt of foothills around every range
const Hh=new Float32Array(N);
FOOT=.005;
eachPixel((i,x,y)=>{Hh[i]=land[i]?heightAt(i,x,y):.3;});
// ---------- drainage ----------
// Flow is routed on a half-unit grid by priority-flood: every land cell drains to the sea, pits fill as lakes.
// Flow from all ground carves the valleys, so ranges break into spurs along real drainage lines.
// Water comes only from the domes: it gathers downhill and evaporates in the Dead Land, so a river starts in a
// dome and dies out past it.
const RT=90;
const DN=new Int32Array(CN).fill(-1), CL=new Uint8Array(CN), WAT=new Float32Array(CN);
const rw=v=>Math.min(.5,.04+.009*Math.sqrt(v));   // river width from gathered water
// The great lake is one flat level in the flow: everything round it drains in, and it spills over its lowest rim only (LOUT).
// FEED marks the ground that drains into it: its streams are drawn from far less water (FT), or the ranges would look dry.
const FT=14, LAKEC=new Uint8Array(CN), FEED=new Uint8Array(CN), RM=new Float32Array(CN);   // RM: metres of the water level per cell
let LOUT=-1;
// Pixel to metres above the sea: plains some hundreds, the highest peaks about 5,500.
const metres=i=>{const a=Math.max(0,Hh[i]-.3); return (1500*a+4500*a*a)*(.06+.94*sm(0,1.2,dSea[i]));};   // the shore starts at the water
{
  const Z=new Float32Array(CN), ACC=new Float32Array(CN), CLF=new Float32Array(CN);
  for(let j=0;j<CH;j++) for(let i=0;i<CW;i++){const c=j*CW+i, p=pix((i+.5)*CS,(j+.5)*CS);
    CL[c]=land[p]; CLF[c]=LIFE[p]; Z[c]=CL[c]?Hh[p]+.015*(fbm(i*.23,j*.23,3)-.5):-1;}
  {const L=chaikin(P(LAKE),2); let lo=9;
    for(let c=0;c<CN;c++) if(CL[c]&&pip(L,...cellMid(c))){LAKEC[c]=1; lo=Math.min(lo,Z[c]);}
    for(let c=0;c<CN;c++) if(LAKEC[c]) Z[c]=lo-.02;}
  const todo=heap(), order=new Int32Array(CN), done=new Uint8Array(CN); let on=0;
  for(let c=0;c<CN;c++) if(!CL[c]){done[c]=1; todo.push(c,Z[c]);}
  for(let c;(c=todo.pop())!==undefined;){order[on++]=c; const i=c%CW, j=(c/CW)|0;
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){const ii=i+di, jj=j+dj;
      if((!di&&!dj)||ii<0||jj<0||ii>=CW||jj>=CH) continue;
      const n=jj*CW+ii; if(done[n]) continue; done[n]=1; if(Z[n]<=Z[c]) Z[n]=Z[c]+(LAKEC[n]?1e-7:1e-5); DN[n]=c; todo.push(n,Z[n]);}}
  for(let k=0;k<on;k++){const c=order[k], d=DN[c]; if(d<0) continue;   // downstream cells come first
    if(!LAKEC[c]) FEED[c]=LAKEC[d]||FEED[d];}
  for(let k=on-1;k>=0;k--){const c=order[k]; if(!CL[c]) continue;   // upstream cells come first
    ACC[c]+=1; WAT[c]=(WAT[c]+CLF[c])*(CLF[c]>.5?1:.86);
    const d=DN[c]; if(d>=0&&CL[d]){ACC[d]+=ACC[c]; WAT[d]+=WAT[c];}
    if(LAKEC[c]&&!LAKEC[d]&&(LOUT<0||WAT[c]>WAT[LOUT])) LOUT=c;}
  // Dahran's basin. The ground would send the jungle's water west past Tamrazet to the bridge; it sinks into the sand
  // instead, and Tamrazet lives on wells. One thin stream comes off the south range and ends in Birkat Ramla, which has no
  // outlet. Only WAT changes, so the valleys stay where they were. T: the last cell before the basin joins the dwarf river.
  {const T=cellOf(98.25,82.75), dry=new Uint8Array(CN), lost=WAT[T];
    for(let k=0;k<on;k++){const c=order[k], d=DN[c]; if(CL[c]&&(c===T||d>=0&&dry[d])) dry[c]=1;}   // downstream cells come first
    for(let j=DN[T];j>=0&&CL[j];j=DN[j]) WAT[j]-=lost;
    for(let c=0;c<CN;c++) if(dry[c]) WAT[c]=0;
    const s=[]; for(let k=cellOf(106.25,98.25);k>=0&&dry[k];k=DN[k]) s.push(k);   // the stream's cells, down to the lake
    const at=s.reduce((b,c,n)=>{const [x,y]=cellMid(c), d=Math.hypot(x-106,y-90.55); return d<b[0]?[d,n]:b;},[9,0])[1];
    for(let n=0;n<at;n++) WAT[s[n]]=RT+3*n;}   // up to the cell before the nearest, or the tracer's last point pokes out of the far shore
  // valley carving: deeper with upstream area, and far deeper in high ground than on the plains
  const CV=new Float32Array(CN);
  for(let c=0;c<CN;c++) if(CL[c]&&ACC[c]>1) CV[c]=Math.min(1,Math.log2(ACC[c])/10);
  for(let j=1;j<CH-1;j++) for(let i=1;i<CW-1;i++){const c=j*CW+i;
    CB[c]=(4*CV[c]+2*(CV[c-1]+CV[c+1]+CV[c-CW]+CV[c+CW])+CV[c-CW-1]+CV[c-CW+1]+CV[c+CW-1]+CV[c+CW+1])/16;}
  eachPixel((i,x,y)=>{if(land[i]) Hh[i]=carved(Hh[i],x,y);});
  // water levels. Where the flow meets a rise, half of it is cut through (CUT: the lowest ground upstream) and the rest backs
  // the water up; the last pass runs from the sea up and keeps every cell at least as high as the next one downstream
  const mc=c=>metres(pix(...cellMid(c))), CUT=new Float32Array(CN), sill=mc(LOUT);
  for(let c=0;c<CN;c++) if(CL[c]) CUT[c]=LAKEC[c]?sill:mc(c);
  for(let k=on-1;k>=0;k--){const c=order[k], d=DN[c]; if(CL[c]&&CL[d]&&!LAKEC[d]) CUT[d]=Math.min(CUT[d],CUT[c]);}
  const FILL=new Float32Array(CN); let lv=0;
  for(let k=0;k<on;k++){const c=order[k], d=DN[c]; if(!CL[c]) continue;
    FILL[c]=Math.max(FILL[d]+.01,LAKEC[c]?sill:mc(c)); RM[c]=LAKEC[c]&&lv?lv:Math.max(RM[d]+.01,CUT[c]+.3*(FILL[c]-CUT[c])); if(LAKEC[c]) lv=RM[c];}
}
// metres above the sea at a point; no ground reads lower than the water it drains to
const metresAt=(x,y)=>{const c=cellOf(x,y), d=DN[c]; return Math.max(metres(pix(x,y)),d>=0&&CL[c]?RM[d]:0);};
});
