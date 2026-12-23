part(function(){
// ---------- life at a point ----------
// the life the wells give a point (world units): LN[0] life, LN[1] a smooth falloff (NEAR, for the rivers).
// A function: the workers that colour the ground (terrain.js) call it for their own rows.
const LN=[0,0];
function lifeAt(wx,wy){let L=0, Nr=0, n=-1;
  for(const k of cellAt(DC,wx,wy)){const {x,y,r}=DOMES[k], dx=wx-x, dy=wy-y, t=Math.sqrt(dx*dx+dy*dy)/r; if(t>=1.5) continue;
    const base=sm(1.5,.97,t);                                   // full inside the circle, gone by 1.4 radii
    if(t>=1&&n<0) n=cl(.5+2.4*(.4*fbm(wx*.45+11,wy*.45-4,4)+.35*fbm(wx*2.2-7,wy*2.2+5,3)+.25*vn(wx*7,wy*7)-.5));   // patch noise for the spill
    const b=Math.pow(base,1.2), v=t<1?1:cl(.1*b+sm(n-.3,n+.3,b));   // spill thins out fast past the circle
    if(v>L) L=v; if(base>Nr) Nr=base;}
  LN[0]=L; LN[1]=Nr; return LN;}
// ---------- life fields ----------
const LIFE=new Float32Array(N);   // of the land; the sea's is SEA
eachPixel((i,x,y)=>{if(land[i]) LIFE[i]=lifeAt(x,y)[0];});
// At sea a dome's life does not stay round: the currents drag it into a tongue, short upstream, long and widening
// downstream, streaked along the flow. The current is the curl of a broad noise field, so it swirls without sinks.
const psi=(x,y)=>fbm(x*.022+7,y*.022-3,3)+.35*Math.sin(y*.045+.6);
const flow=(x,y)=>{const e=.5, u=(psi(x,y+e)-psi(x,y-e)), v=-(psi(x+e,y)-psi(x-e,y)), l=Math.hypot(u,v)||1; return [u/l,v/l];};
const SEA=new Float32Array(N), REEF=new Uint8Array(N);   // REEF: how much of the living water is reef sea, 0 to 255
{ const F=S/2, w=W/2, h=H/2, sea=new Float32Array(w*h), reefs=new Uint8Array(w*h);   // stamped at half the fields' sharpness: the streaks are broad, and it takes a quarter of the time
  for(const d of DOMES){const {x:x0,y:y0,r}=d, reef=biomeOf(d,false)==='reef_sea'?1:0;
    for(const [dir,L] of [[1,3.2*r],[-1,.35*r]]) for(let x=x0,y=y0,s=0;s<=L;s+=.5){
      const q=s/L, rad=r*(dir>0?.5+.4*q:.5-.25*q), fade=dir>0?1-q*q:1-q, R=rad*1.2, [ux,uy]=flow(x,y);
      for(let py=Math.max(0,(y-R)*F|0);py<Math.min(h,(y+R)*F+1);py++) for(let px=Math.max(0,(x-R)*F|0);px<Math.min(w,(x+R)*F+1);px++){
        const i=py*w+px; if(dSea[2*(py*W+px)]>.5) continue;   // inland
        const X=(px+.5)/F, Y=(py+.5)/F, dd=Math.sqrt((X-x)*(X-x)+(Y-y)*(Y-y))/rad; if(dd>=1.2) continue;
        const top=sm(1.2,.45,dd)*fade; if(top<=sea[i]) continue;   // streak <= 1: this stamp cannot win, skip the noise
        const al=X*ux+Y*uy, ac=-X*uy+Y*ux, v=top*(.55+.45*sm(.3,.7,fbm(al*.12+x0,ac*1.1,3)));   // along and across the current
        if(v>sea[i]){sea[i]=v; reefs[i]=reef;}}
      x+=ux*.5*dir; y+=uy*.5*dir; }}
  eachPixel((i,x,y)=>{if(!land[i]){SEA[i]=bil(sea,w,h,x*F-.5,y*F-.5); REEF[i]=reefs[(y*F|0)*w+(x*F|0)];}}); }
// blurred, so two seas meet without an edge
{ const all=blur(SEA,1), warm=blur(SEA.map((v,i)=>v*REEF[i]),1);
  for(let i=0;i<N;i++) if(SEA[i]>0) REEF[i]=Math.round(255*cl(warm[i]/all[i])); }
});
