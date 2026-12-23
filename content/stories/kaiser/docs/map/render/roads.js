part(function(){
// ---------- roads ----------
// roads and sea lanes follow the ground: each leg between two waypoints is the cheapest walk (or sail) on a half-unit grid.
// Walking costs climb, mountain rock, rivers, Dead Land and any dome no city holds; sailing costs open water a little (ships
// keep in sight of the coast) and a sea dome's heart a lot.
// Beasts thicken toward a well: a way keeps to a dome's outer ring or goes round it. The cost starts at .88 of the radius, a
// little outside the .8 no way may pass, because a line smoothed round a small dome cuts inward.
// the lake's box first: pip on its 342 vertices for every land cell cost ~0.9 s (measured)
// every lake and pond water.js drew, the great lake first. A small one is shut with a margin: a half-unit grid steps past a
// pond between its cells, and the smoothed road cuts across it
const SHORE=.35, LBOX=MERES.map((q,k)=>bounds(q,k?SHORE:0)), nearMere=(x,y)=>MERES.some((q,k)=>inBox(LBOX[k],x,y)&&(pip(q,x,y)||k&&segD(q,x,y)<SHORE));
// a river's cost on the cells under it: a brook is nothing, a wide river worth a long way round. The cells join side to side,
// corners filled, or a slanting step slips between two of them
const BED=new Float32Array(CN), WET=.05;   // WET: water.js draws no river narrower than this
for(const q of RIV){ let was=-1; for(const [x,y,w] of q){ if(w<WET) continue;
  const c=cellOf(x,y), put=k=>{BED[k]=Math.max(BED[k],1+40*Math.max(0,w-.12));};
  put(c); if(was>=0&&c%CW!==was%CW&&(c/CW|0)!==(was/CW|0)) put((c/CW|0)*CW+was%CW); was=c;} }
const WALK=new Float32Array(CN), SAIL=new Float32Array(CN);   // 0 = impassable
for(let gy=0;gy<CH;gy++) for(let gx=0;gx<CW;gx++){
  const x=(gx+.5)*CS, y=(gy+.5)*CS, i=pix(x,y), g=gy*CW+gx;
  let t=1; for(const k of cellAt(DC,x,y)){const d=DOMES[k]; if(d.heart!=='held') t=Math.min(t,Math.hypot(x-d.x,y-d.y)/d.r);}   // how near a well, in radii
  if(land[i]){ if(nearMere(x,y)) continue;
    const sl=Math.hypot(Hh[pix(x+.5,y)]-Hh[pix(x-.5,y)],Hh[pix(x,y+.5)]-Hh[pix(x,y-.5)]);
    WALK[g]=1+25*sl+300*sl*sl+3*M[i]+100*cl((.88-t)/.38)**2+(LIFE[i]<.15?.7:0)+BED[g];}
  else { const dl=dLand[i]; SAIL[g]=1+.6*sm(1.5,7,dl)+(dl<.4?1.5:0)+80*sm(.6,.3,t); }
}
// A* on the grid between two points; both ends snap to the nearest passable cell
const AST=(()=>{const n=CN, gs=new Float64Array(n), pv=new Int32Array(n), mark=new Uint32Array(n); let run=0;
  const snap=(c,x,y)=>{const cx=Math.floor(x/CS), cy=Math.floor(y/CS); for(let r=0;r<10;r++) for(let dy=-r;dy<=r;dy++) for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dy))!==r) continue; const gx=cx+dx, gy=cy+dy; if(gx>=0&&gy>=0&&gx<CW&&gy<CH&&c[gy*CW+gx]>0) return gy*CW+gx;} return -1;};
  return (c,ax,ay,bx,by)=>{
    const s=snap(c,ax,ay), e=snap(c,bx,by); if(s<0||e<0) return [[ax,ay],[bx,by]];
    run++; const ex=e%CW, ey=(e/CW)|0, open=heap();
    const h=k=>{const dx=Math.abs(k%CW-ex), dy=Math.abs(((k/CW)|0)-ey); return CS*(Math.max(dx,dy)+.414*Math.min(dx,dy));};
    mark[s]=run; gs[s]=0; pv[s]=-1; open.push(s,h(s));
    for(let k;(k=open.pop())!==undefined&&k!==e;){ const kx=k%CW, ky=(k/CW)|0, gk=gs[k];
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const nx=kx+dx, ny=ky+dy; if(nx<0||ny<0||nx>=CW||ny>=CH) continue;
        const m=ny*CW+nx; if(!(c[m]>0)) continue; const ng=gk+(c[k]+c[m])*.5*CS*(dx&&dy?1.414:1);
        if(mark[m]!==run||ng<gs[m]){mark[m]=run; gs[m]=ng; pv[m]=k; open.push(m,ng+h(m));}}}
    if(mark[e]!==run) return [[ax,ay],[bx,by]];
    const out=[]; for(let k=e;k>=0;k=pv[k]) out.push(cellMid(k)); out.reverse();
    return [[ax,ay],...out.filter((_,j)=>j%3===0),[bx,by]];
  };})();
// a bend [x,y] only steers the route: where the leg runs past it and comes back, the spur is cut (the closest pair of
// points within 1 unit across the join, as many points dropped as possible). Named stops and the end are always visited.
const unspur=(a,b)=>{let bi=a.length-1, bk=-1, best=0;
  for(let i=Math.max(0,a.length-12);i<a.length;i++) for(let k=0;k<Math.min(12,b.length-1);k++){const cut=a.length-1-i+k;
    if(cut>best&&Math.hypot(a[i][0]-b[k][0],a[i][1]-b[k][1])<1){best=cut; bi=i; bk=k;}}
  return [...a.slice(0,bi+1),...b.slice(bk+1)];};
const spot=p=>{ if(typeof p!=='string') return p; const {x,y}=[...TOWNS,...FORTS,...VILLAGES,...WILD,...RESOURCES].find(e=>e.name===p); return [x,y]; };   // a stop, by name or as a point
const traceRoute=(c,raw,n)=>{const pts=raw.map(spot); let out=null;
  for(let j=1;j<pts.length;j++){const leg=AST(c,...pts[j-1],...pts[j]);
    console.assert(leg.length>2,`${n}: no way from ${pts[j-1]} to ${pts[j]}, drawn straight`);
    out=!out?leg:typeof raw[j-1]==='string'?[...out,...leg.slice(1)]:unspur(out,leg.slice(1));}
  const far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])>.4, end=out.pop(), keep=[];   // a stop and its own grid cell side by side made 0.1-unit hooks
  for(const q of out) if(!keep.length||far(q,keep[keep.length-1])) keep.push(q); while(keep.length>1&&!far(keep[keep.length-1],end)) keep.pop(); out=[...keep,end];
  return smoothOpen(out,2);};
const nearest=(pts,[x,y])=>pts.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-y)<Math.hypot(a[0]-x,a[1]-y)?b:a);
const PATHS=[];
// the last stop of a branch or footpath may be a road, joined at its point nearest the stop before
const branch=(stops,name)=>{const s=[...stops], road=PATHS.find(r=>r.name===s.at(-1)); if(road) s[s.length-1]=nearest(road.pts,spot(s.at(-2))); return traceRoute(WALK,s,name);};
for(const p of ROUTES) PATHS.push({...p,pts:branch(p.stops,p.name)});
PATHS.push(...LANES.map(p=>({...p,kind:'lane',pts:traceRoute(SAIL,p.stops,p.name)})));
// river runs: from the river point nearest the start, down each river into the next, as far as the point nearest the landing
for(const run of BOATS){ const {name,from,to}=run;
  const near=(q,[x,y])=>q.reduce((b,p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y); return d<b[0]?[d,i]:b;},[1,-1]);
  let pts=[], at=spot(from); const seen=new Set();
  for(;;){let b=[1,-1], r=null; for(const q of RIV) if(!seen.has(q)){const c=near(q,at); if(c[0]<b[0]&&c[1]<q.length-2){b=c; r=q;}}
    if(!r) break; seen.add(r); pts.push(...r.slice(b[1]).map(p=>p.slice(0,2))); at=pts.at(-1);}
  const end=near(pts,spot(to))[1]; console.assert(end>0,`${name}: the river does not reach ${to}`);
  if(end>0) PATHS.push({...run,kind:'river',pts:pts.slice(0,end+1)}); }
for(const {stops,note} of TRAILS){const name=stops[0]+' – '+stops.at(-1); PATHS.push({name,kind:'path',note,pts:branch(stops,name)});}   // footpaths
// Where a way meets a river {x, y, a: the way's direction, span: from bank to bank along it, kind, way}: a small wooden bridge where the
// water is too deep to wade, a ford on a brook or a wadi. A town on its river sees to its own crossing and gets no mark.
const CROSSINGS=[];
{ const beds=COURSE.map(q=>({q,box:bounds(q,.5),dry:RIVERS.some(r=>r.name.startsWith('Wadi')&&segD(q,r.x,r.y,false)<.5)}));
  for(const {name,kind,pts} of PATHS) if(!/lane|river/.test(kind)) for(let j=1;j<pts.length;j++){ const [ax,ay]=pts[j-1], [bx,by]=pts[j], dx=bx-ax, dy=by-ay;
    for(const {q,box,dry} of beds) if(inBox(box,ax,ay)||inBox(box,bx,by)) for(let i=1;i<q.length;i++){ if(Math.abs(q[i][0]-ax)>1||Math.abs(q[i][1]-ay)>1) continue; const [px,py]=q[i-1], [qx,qy,w,,wide]=q[i], ex=qx-px, ey=qy-py, z=dx*ey-dy*ex; if(!z||w<WET) continue;
      const u=((px-ax)*ey-(py-ay)*ex)/z, v=((px-ax)*dy-(py-ay)*dx)/z; if(u<0||u>=1||v<0||v>=1) continue;
      const x=ax+u*dx, y=ay+u*dy; if([...TOWNS,...CROSSINGS].some(o=>Math.hypot(o.x-x,o.y-y)<.35)) continue;
      CROSSINGS.push({x,y,a:Math.atan2(dy,dx),span:wide/Math.max(.4,Math.abs(z)/Math.hypot(dx,dy)/Math.hypot(ex,ey)),kind:w>=.135&&!dry?'bridge':'ford',way:name}); } } }

// ---------- sea apron ----------
// Height runs on past the coast for a unit, so whoever reads Hh between its points finds no cliff down to the flat sea at the
// shore (the dark rim). Done after drainage and roads, which keep reading the old sea level.
FOOT=0; for(let i=0;i<N;i++) if(land[i]&&Mb[i]>0&&Mb[i]<=.005) Hh[i]+=foot(i,Mb[i]);   // the skirt's cut, filled in (relief.js)
eachPixel((i,x,y)=>{if(!land[i]&&dLand[i]<1) Hh[i]=heightAt(i,x,y);});
const Hb=blur(Hh,1.2);   // where terrain sits below its surroundings (valleys, gullies) it is shaded deeper
});
