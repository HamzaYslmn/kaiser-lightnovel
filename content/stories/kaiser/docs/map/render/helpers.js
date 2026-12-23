part(function(){
// Procedural render of the world-map drawing spec: 200x132 units, open sea on every edge, origin top-left, x east, y south.
// The fields here hold 8 px a unit (1600x1056). The shader in app/ground.js draws the picture from them at any zoom.
// The painted map has no text (spec §35); region names, settlements, volcanoes, violet mires, roads and the red
// dome circles are drawn by marks.js (toggle with L). Life exists only inside
// the domes the Mana Wells feed, the rest is Dead Land.
// ---------- helpers ----------
function chain(...segs){
  const o=[];
  for(const s of segs) for(const p of s){const q=o[o.length-1]; if(!q||q[0]!==p[0]||q[1]!==p[1]) o.push(p);}
  const f=o[0], l=o[o.length-1];
  console.assert(f[0]===l[0]&&f[1]===l[1], 'coast ring does not close');
  o.pop(); return o;
}
const cl=v=>v<0?0:v>1?1:v;
const sm=(a,b,x)=>{const t=cl((x-a)/(b-a)); return t*t*(3-2*t);};
const zone=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
function mx(a,b,t,o){o[0]=a[0]+(b[0]-a[0])*t; o[1]=a[1]+(b[1]-a[1])*t; o[2]=a[2]+(b[2]-a[2])*t; return o;}
function blur(src,units){ // separable box blur, radius in units
  const r=Math.max(1,Math.round(units*S)), tmp=new Float32Array(N), out=new Float32Array(N), n=2*r+1;
  for(let y=0;y<H;y++){let s=0; const o=y*W;
    for(let x=-r;x<=r;x++) s+=src[o+Math.min(W-1,Math.max(0,x))];
    for(let x=0;x<W;x++){tmp[o+x]=s/n; s+=src[o+Math.min(W-1,x+r+1)]-src[o+Math.max(0,x-r)];}}
  for(let x=0;x<W;x++){let s=0;
    for(let y=-r;y<=r;y++) s+=tmp[Math.min(H-1,Math.max(0,y))*W+x];
    for(let y=0;y<H;y++){out[y*W+x]=s/n; s+=tmp[Math.min(H-1,y+r+1)*W+x]-tmp[Math.max(0,y-r)*W+x];}}
  return out;
}
function rng(s){return()=>{s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296;};}
const rnd=rng(-435559516);   // one sequence for the whole world: a draw added or dropped before the coasts are done moves every coast
// a random value in 0..1 for each whole grid point. KX and KY are what one step in x and in y adds, so vn gets its four corners from one seed
const KX=374761393, KY=668265263, seed=(ix,iy)=>Math.imul(ix,KX)+Math.imul(iy,KY)+2531011|0;
const scramble=h=>{h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296;}, hash=(ix,iy)=>scramble(seed(ix,iy));
function vn(x,y){const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf),
  h=seed(xi,yi), a=scramble(h), b=scramble(h+KX|0), c=scramble(h+KY|0), d=scramble(h+KX+KY|0); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
// vn bent by itself: same values, but a tight threshold on it draws round spots, not the grid's squares
function vw(x,y){return vn(x+.6*vn(y+31.7,x+13.1),y+.6*vn(x+7.3,y+51.9));}
// each octave is rotated so value-noise grid artefacts don't line up into squares
function fbm(x,y,o=4){let s=0,a=1,t=0; for(let i=0;i<o;i++){s+=a*vn(x,y); t+=a; a*=.5; const u=x; x=(.8*u-.6*y)*2.03+17.1; y=(.6*u+.8*y)*2.03-9.7;} return s/t;}
function ridged(x,y,o=3){let s=0,a=1,t=0; for(let i=0;i<o;i++){s+=a*(1-Math.abs(2*vn(x,y)-1)); t+=a; a*=.5; const u=x; x=(.8*u-.6*y)*2.07+5.3; y=(.6*u+.8*y)*2.07+11.9;} return s/t;}

// Midpoint displacement: keeps every spec vertex, so capes stay sharp and nothing overshoots.
function roughen(poly,f=.22,cap=.8){
  const out=[];
  const sub=(a,b,c)=>{const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy); if(L<.14) return;
    const o=(rnd()*2-1)*Math.min(L*f,c), m=[(a[0]+b[0])/2-dy/L*o,(a[1]+b[1])/2+dx/L*o];
    sub(a,m,c*.6); out.push(m); sub(m,b,c*.6);};
  for(let i=0;i<poly.length;i++){out.push(poly[i]); sub(poly[i],poly[(i+1)%poly.length],cap);}
  return out;
}
// corner-cutting for lakes, whose spec outlines are coarse polygons
const chaikin=(p,k)=>{for(;k>0;k--) p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length]; return [[.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]]];}); return p;};
// the same for an open line, ends kept; every component is smoothed, so a river keeps its width and level
const smoothOpen=(p,k)=>{for(;k>0;k--) p=[p[0],...p.slice(0,-1).flatMap((a,i)=>[a.map((v,n)=>.75*v+.25*p[i+1][n]),a.map((v,n)=>.25*v+.75*p[i+1][n])]),p.at(-1)]; return p;};
const circle=(x,y,r,n=9)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2, q=r*(.75+.4*rnd()); return [x+Math.cos(a)*q,y+Math.sin(a)*q];});
// open polyline into the current path; trace closes it
function line(c,p){p.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));}
function trace(c,poly){line(c,poly); c.closePath();}
// Catmull-Rom through crest/river points (open lines only); each sample carries its segment parameter u.
function spline(p,step){
  const o=[];
  for(let i=0;i<p.length-1;i++){
    const p0=p[Math.max(i-1,0)], p1=p[i], p2=p[i+1], p3=p[Math.min(i+2,p.length-1)];
    const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
    for(let j=0;j<n;j++){const t=j/n, t2=t*t, t3=t2*t;
      const f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);
      o.push([f(0),f(1),i+t]);}
  }
  const l=p[p.length-1]; o.push([l[0],l[1],p.length-1]); return o;
}
// a round glow from colour c0 in the middle to c1 at the rim
const disc=(c,x,y,r,c0,c1)=>{const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,c0); g.addColorStop(1,c1); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill();};
// A stand-in 2D context that records its calls, and disc's, so vector work drawn once (water.js) can be replayed at any scale
const recorder=ops=>new Proxy({},{get:(_,k)=>(...a)=>{ops.push([k,a]);},set:(_,k,v)=>{ops.push(['=',k,v]); return true;}});
function drawOps(c,ops){for(const [k,a,v] of ops) if(k==='=') c[a]=v; else if(k==='disc') disc(c,...a); else c[k](...a);}
// bilinear read of a w x h field at pixel coordinates u,v (pixel centres on integers)
const bil=(A,w,h,u,v)=>{let i=Math.floor(u), k=Math.floor(v); i=i<0?0:i>w-2?w-2:i; k=k<0?0:k>h-2?h-2:k;
  const fx=u-i, fy=v-k, o=k*w+i; return (A[o]*(1-fx)+A[o+1]*fx)*(1-fy)+(A[o+w]*(1-fx)+A[o+w+1]*fx)*fy;};
// least value first: push(key, value), pop() gives the key, undefined when empty
function heap(){const K=[], V=[];
  return {push(k,v){let j=K.length; while(j>0){const p=(j-1)>>1; if(V[p]<=v) break; K[j]=K[p]; V[j]=V[p]; j=p;} K[j]=k; V[j]=v;},
    pop(){const top=K[0], k=K.pop(), v=V.pop(), n=K.length; if(!n) return top; let j=0;
      for(let m=1;m<n;m=2*j+1){if(m+1<n&&V[m+1]<V[m]) m++; if(V[m]>=v) break; K[j]=K[m]; V[j]=V[m]; j=m;}
      K[j]=k; V[j]=v; return top;}};}
// map boxes [x0,y0,x1,y1]: around a point, and around a line of points with a margin
const around=(x,y,r)=>[x-r,y-r,x+r,y+r], inBox=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
const bounds=(p,m=0)=>{const X=p.map(q=>q[0]), Y=p.map(q=>q[1]); return [Math.min(...X)-m,Math.min(...Y)-m,Math.max(...X)+m,Math.max(...Y)+m];};
// a 4-unit grid over the world: each cell keeps, in list order, the items whose box [x0,y0,x1,y1] touches it (edge cells
// reach past the border), so a per-pixel loop tests only the few items near it
const cells=(L,box)=>{const B=L.map(box); return Array.from({length:50*33},(_,c)=>{const i=c%50, j=c/50|0, x0=i?i*4:-1e9, x1=i<49?i*4+4:1e9, y0=j?j*4:-1e9, y1=j<32?j*4+4:1e9;
  return L.filter((_,k)=>{const b=B[k]; return b[0]<=x1&&b[2]>=x0&&b[1]<=y1&&b[3]>=y0;});});};
const cellAt=(C,x,y)=>C[Math.min(32,Math.max(0,y/4|0))*50+Math.min(49,Math.max(0,x/4|0))];
const at=(v,u)=>{if(!Array.isArray(v)) return v; const i=Math.min(Math.floor(u),v.length-2); return v[i]+(v[i+1]-v[i])*(u-i);};
const plin=(k,v,a,b)=>{let i=1; while(i<k.length-1&&v>k[i][a]) i++; const p=k[i-1], q=k[i]; return p[b]+(q[b]-p[b])*(v-p[a])/(q[a]-p[a]);};
});
