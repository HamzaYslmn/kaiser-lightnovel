part(function(){
// ---------- features ----------
// What breaks the biomes: single spots of odd ground, and the volcanoes.

// small features: [shape, paint(colour, weight, x, y, i)]
const FEATURES=[
  [shape({poly:[[110,40],[117,39.5],[119,44],[116,47],[110,46]]}),(o,w,x,y,i)=>{if(LIFE[i]>.5) return;   // badlands on the Neck
    const b=Math.sin(Hh[i]*70+4*fbm(x*.4,y*.4,2)); mx(o,b>0?[124,116,110]:[84,80,78],w*.6*Math.abs(b),o); mx(o,[40,32,28],w*.5*sm(.86,.95,ridged(x*1.2,y*1.2,3)),o);}],
  [shape({line:[[141,56],[144,57.5],[147,58.5]],w:.35}),(o,w)=>mx(o,[44,30,24],w*.85,o)],   // canyon through the highland tip
  [shape({line:[[88,60.5],[92,61],[96,62.5]],w:.7}),(o,w,x,y,i)=>mx(o,PAL.mangrove[0],w*sm(1.2,.4,dSea[i]),o)],   // mangrove fringe
  ...[[124,39.5],[127,41]].map(([x,y])=>[shape({e:[x,y,1.3,1]}),(o,w,x,y,i)=>mx(o,mx([126,134,116],[96,108,96],vn(x*5,y*5),tB),w*.75*sm(1.6,.5,dSea[i]),o)]),   // salt marsh
  [shape({e:[22,107,2.8,2.8]}),(o,w,x,y)=>{const d=Math.hypot(x-22,y-107);   // mana-surge crater: glassy pit, rays
    mx(o,[38,42,50],w*sm(1.3,.6,d),o); mx(o,[120,124,128],w*.5*sm(.25,0,Math.abs(d-1.35)),o);
    mx(o,[96,100,104],w*.35*sm(2.8,1.4,d)*sm(.75,.95,Math.abs(Math.sin(Math.atan2(y-107,x-22)*7))),o);}],
  [shape({e:[78.5,31.5,1.2,1.2]}),(o,w)=>mx(o,[146,136,120],w*.7,o)],   // the sky-island scar: bare hollow, no rubble
];
const FC=cells(FEATURES,f=>f[0].bb), VC=cells(VOLCANOES,({x,y,size})=>around(x,y,2+2.2*size));   // VC: the larger reach, volcGround's
function features(x,y,i,o){for(const [sh,paint] of cellAt(FC,x,y)){const w=shapeW(sh,x,y,.5); if(w>0) paint(o,w,x,y,i);} return o;}
// volcano relief: cones with a crater, one collapsed caldera ring, one low shield
function volcH(x,y){let h=0;
  for(const {x:vx,y:vy,state:st,size:sz,shape:kind} of cellAt(VC,x,y)){const R=1.3+1.1*sz, dx=x-vx, dy=y-vy; if(dx>R||dx<-R||dy>R||dy<-R) continue;
    const q=Math.sqrt(dx*dx+dy*dy)/R; if(q>=1) continue; const k=(st==='extinct'?.14:.2)+.07*sz;
    if(kind==='ring') continue;
    if(kind==='caldera'){h+=k*.55*Math.exp(-(((q-.55)/.15)**2))-.03*sm(.5,.2,q); continue;}
    if(kind==='shield'){h+=k*.45*(1-q*q); continue;}
    h+=k*Math.pow(1-q,1.6)*(.85+.3*fbm(x*1.2,y*1.2,2)); if(q<.13) h-=k*.45*(1-q/.13);}
  return h;}
// volcanic ground: lava fields on active cones, ash plains around active and dormant ones. LAVA[0] is left holding how much of the point is lava
const LAVA=[0];
function volcGround(x,y,o){ LAVA[0]=0;
  for(const {x:vx,y:vy,state:st,size:sz} of cellAt(VC,x,y)){ if(st==='extinct') continue;
    const dx=x-vx, dy=y-vy, R=2+2.2*sz; if(dx>R||dx<-R||dy>R||dy<-R) continue;
    const d=Math.sqrt(dx*dx+dy*dy), wob=.7+.6*fbm(x*.5+vx,y*.5,3);
    mx(o,[108,102,96],(st==='active'?.75:.35)*sm(R,R*.35,d*wob),o);                      // ash plain
    if(st==='active'){const L=(1+.9*sz)*(1.15+.35*dx/(d||1))*wob, lw=sm(L,L*.7,d);              // lava runs east, downhill to the sea
      if(lw>0){LAVA[0]=Math.max(LAVA[0],lw); mx(o,[34,30,28],lw,o); mx(o,[96,52,38],lw*.8*sm(.9,.96,ridged(x*1.8+vx,y*1.8,2)),o);}}
  }
  return o;
}
});
