part(function(){
// ---------- landforms ----------
// The shape a dome's ground has of its own (`form` in data/domes.js): scarps, dunes, sinkholes, raised beaches. For the eye only:
// the workers that colour the ground (terrain.js) add it to their own copy of the heights, so the light and the trees in the
// hollows follow it, while rivers, roads and the coast, worked out before, never see it. Sizes are map units (20 km).
const saw=u=>u-Math.floor(u);
// scattered round spots, one to a cell of size s, a share of the cells empty: 0 in the middle of the nearest, 1 at its edge
const spots=(p,s,empty,small,more)=>{const X=p.x/s, Y=p.y/s, cx=Math.floor(X), cy=Math.floor(Y); let best=9;
  for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){const a=cx+i, b=cy+j; if(vn(a*3.7+.5,b*5.1)<empty) continue;
    const d=Math.hypot(X-a-.2-.6*vn(a*7.7,b),Y-b-.2-.6*vn(a,b*8.3))/(small+more*vn(a*9.1,b*2.3)); if(d<best) best=d;}
  return best+.35*(vn(p.x*3,p.y*3)-.5);};
// kind: [height, f(u along the grain, v across it, p)], where p holds x, y, r and a (from the well), id, R (the dome's radius), k (its
// form's k, 1 as a rule), i (the texel) and sea (the way to the shore). f gives how high the ground stands and leaves in INK_ how much of it is laid bare.
// Ink thinner than .3 breaks into dashes: a texel is .125.
let INK_=0;
const FORMS={
  whaleback:[.014,(u,v)=>{const j=Math.floor(v/.42), at=(u+9*vn(j*7.3,3))/1.15, i=Math.floor(at), du=1.15*(at-i-.42-.1*vn(i*3.1,j*5.7)), dv=v-(j+.5)*.42;
    return (.35+vn(i*5.3,j*2.9))*Math.sqrt(Math.max(0,1-(du/(du<0?.32:.55))**2-(dv/.19)**2));}],   // smooth hills in rows, steep end first
  scarp:[.020,(u,v)=>{const s=saw(v/.95+2.2*fbm(u*.22+3,v*.12,3)), gap=sm(.8,.95,ridged(u*.55,v*.35+3,2)); INK_=sm(.68,.76,s)*sm(1,.93,s)*(1-gap); return (s<.72?s/.72:(1-s)/.28)*(1-.6*gap);}],
  hollow:[.016,(u,v,p)=>{const d=spots(p,1.25,.5,.16,.3); INK_=sm(.76,.62,d); return .25*sm(.25,0,Math.abs(d-1.12))-sm(1.05,.55,d);}],
  granite:[.022,(u,v,p)=>{const d=spots(p,1.05,.5,.16,.26); INK_=sm(.95,.8,d); return Math.sqrt(Math.max(0,1-d*d));}],
  bench:[.014,(u,v,p)=>{const s=p.sea/.8+1.1*(fbm(p.x*.5,p.y*.5,3)-.5), k=Math.floor(s), f=s-k; if(s>6) return 0; INK_=sm(.55,.65,f)*sm(1.02,.95,f); return .55*(k+sm(.8,1,f)-.35*s);}],   // old shores, each a step above the last
  dune:[.020,(u,v,p)=>{const s=saw(p.r/.92+2.2*fbm(p.x*.3,p.y*.3,3)); return (s<.7?s/.7:(1-s)/.3)*sm(.3,.5,.12+fbm(p.x*.3+4,p.y*.3,3));}],   // the air sinks over the well and blows outward, so the crests ring it
  rib:[.014,(u,v,p)=>{const s=p.a/6.2832*Math.round(p.R*4.2)+.35*vn(p.x*.7,p.y*.7), n=saw(p.r*.55+5*vn(Math.floor(s)*3.7,1)), h=sm(.75,.35,2*Math.abs(saw(s)-.5))*sm(0,.12,n)*sm(1,.55,n)*sm(.2,.3,p.r/p.R); INK_=1-h; return h;}],   // and what it carves points away from it
  stripe:[.004,(u,v)=>{const s=saw(v/.4+3*fbm(u*.45,v*.4,3)+.6*vn(u*1.7,v)); INK_=sm(.42,.54,s)*sm(1,.88,s); return 1-INK_;}],
  channel:[.010,(u,v)=>{const w=sm(.7,.82,ridged(u*.22+2,v*.62,2))*sm(4.2,3,Math.abs(v-3*(fbm(u*.13+5,1,2)-.5))); INK_=w; return -w;}],
  meander:[.005,(u,v)=>{let w=0; for(const k of [-1,0,1]){const a=u*1.7+2*k, m=.85*Math.sin(a)+.25*Math.sin(a*2.3+k), d=Math.abs(v-2.7*k-1.8*(vn(u*.3+9*k,4)-.5)-m)/Math.sqrt(1+(1.45*Math.cos(a))**2);
    w=Math.max(w,sm(.24,.13,d)*sm(.3,.42,vn(u*1.3+5*k,7*k+2)));} INK_=w; return -w;}],   // loops a river left behind, long filled in
  lava:[.018,(u,v,p)=>{const n=3.2*fbm(2*Math.cos(p.a)+p.id,2*Math.sin(p.a)+p.r*.28,3)+.55*fbm(p.x*1.1,p.y*1.1,3), k=Math.floor(n), f=n-k, on=vn(k*5.3+p.id,2)>.42?1:0; INK_=on*sm(.03,.12,f)*sm(1,.8,f); return on*sm(0,.16,f)*sm(1,.72,f);}],
  veil:[1,(u,v,p)=>{INK_=cl(.75*p.k)*sm(.54-.12*p.k,.66,fbm(p.x*.55+p.id,p.y*.9,4)); return INK_*(Hb[p.i]-Hh[p.i])/p.k;}],   // lies on the ground and evens it out: mist or snow
};
// and two biomes that are a shape themselves, on the noise that colours them (bioCol): gullies cut in clay, blades of limestone between green slots
const RAW={badlands:[.045,(x,y)=>-sm(.70,.88,ridged(x*.9+2,y*.9,3))], karst_spires:[.075,(x,y)=>sm(.60,.42,ridged(x*3,y*3,2))]};
// how much of a point is this biome (the mix landBiome paints)
const biomeW=(id,d,t,x,y,i)=>{let w=biomeOf(d,true)===id?1:0; if(d.second) w+=((d.second===id)-w)*secW(d,t,x,y,i); for(const z of cellAt(ZC,x,y)) w+=((z.id===id)-w)*shapeW(z,x,y,z.edge); return w*sm(1.3,1.05,t);};
// Adds each dome's form to the heights and leaves in INK how much of a point it lays bare (biomes.js colours it). It keeps off
// high rock (unless the form says high), fields, rivers and their belts, mana-born zones, and KEEP: the ways and the settlements.
let INK;
function landforms(){ INK=new Float32Array(N); const p={};
  for(let i=0;i<N;i++){ if(!land[i]) continue; const x=(i%W+.5)/S, y=OY+((i/W|0)+.5)/S, [k,t,,t2]=owners(x,y), d=DOMES[k], f=d&&d.form; if(!d||t>1.3) continue;
    const free=sm(.12,.03,BELT[i])*(1-KEEP[i]/255); if(!free) continue;
    for(const id in RAW) if(d.biome===id||d.second===id||cellAt(ZC,x,y).some(z=>z.id===id)){const w=free*biomeW(id,d,t,x,y,i); if(w>0) Hh[i]+=w*RAW[id][0]*RAW[id][1](x,y);}
    let w=f?sm(1.3,1.05,t)*sm(0,.12,t2-t)*(f.high?1:sm(.24,.12,M[i]))*free:0; if(!w) continue;
    for(const [a,b,r] of cellAt(FM,x,y)) w*=sm(.7*r,1.2*r,Math.hypot(x-a,y-b));
    for(const z of cellAt(ZC,x,y)) if(!(z.edge>.9)) w*=1-shapeW(z,x,y,z.edge); if(!w) continue;
    const dx=x-d.x, dy=y-d.y, g=(f.turn||0)*Math.PI/180, c=Math.cos(g), s=Math.sin(g), [high,shape]=FORMS[f.kind];
    p.x=x; p.y=y; p.r=Math.hypot(dx,dy); p.a=Math.atan2(dy,dx)+Math.PI; p.id=k*1.7; p.R=d.r; p.sea=dSea[i]; p.k=f.k||1; p.i=i; INK_=0;
    Hh[i]+=w*high*p.k*shape(dx*c+dy*s,dy*c-dx*s,p); INK[i]=w*INK_; } }
});
