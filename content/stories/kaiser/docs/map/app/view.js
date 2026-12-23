// The camera, its input and the frame loop. The map is two canvases, one on the other, a margin wider than the window on every
// side: the ground (ground.js, WebGL) and the marks (2D). A paint draws both from the camera; a file adds its marks with
// view.layers.push(draw), bottom first, so run order is draw order. A move slides and scales what is painted until its margin
// runs out or the scale is 5% off, and a zoom ends on a paint. Whoever changes what is drawn calls view.redraw(). A still map draws nothing.
const view=(()=>{
  const WIDE=200, HIGH=132, canvas=document.getElementById('map'), world=document.getElementById('world'), g=canvas.getContext('2d');
  const cam={x:WIDE/2, y:HIGH/2, z:1, layers:[], canvas};   // x,y: the map point in mid-screen; z: zoom, 1 fits the whole world
  const touch=cam.touch=matchMedia('(pointer:coarse)').matches, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // MARGIN in css px. Past ~5 M device px a paint jumps from 16 to 34 ms on an integrated GPU (measured), so the margin is
  // narrow, and a 4K screen draws a little coarser than it could
  const MARGIN=64, MOST=4.9e6;
  let queued=false, last=0;
  let glide=null, drift=null;   // a zoom under way about a screen point, {z,sx,sy}; the run-on after a throw, {vx,vy} in px/ms
  let painted=null;             // the last paint's {X,Y,k,q}, null when it is out of date; q: how sharp its ground is

  // narrow: how much smaller than on a desktop the whole map is drawn. A phone needs more zoom for the same ground, so the
  // zoom limit and cam.detail, which decides what appears, both allow for it.
  const measure=()=>{
    const w=innerWidth+2*MARGIN, h=innerHeight+2*MARGIN; cam.dpr=Math.min(devicePixelRatio,Math.sqrt(MOST/(w*h)));
    canvas.width=w*cam.dpr; canvas.height=h*cam.dpr; world.style.cssText=`left:${-MARGIN}px;top:${-MARGIN}px;width:${w}px;height:${h}px`;
    cam.fit=Math.min(innerWidth/WIDE,innerHeight/HIGH); cam.narrow=Math.min(1,cam.fit*WIDE/1000); };
  const limit=z=>Math.min(20*(cam.narrow<.8?85:130)/cam.fit,Math.max(1,z));   // down to where the scale bar (marks.js) says 1 km
  const clamp=(v,mid)=>{const room=mid*Math.min(1,2*(cam.z-1)); return Math.min(mid+room,Math.max(mid-room,v));};   // the world centres itself as it zooms out; mid-screen never leaves it
  // derived: k device px per unit, X,Y the world's corner in device px, detail the zoom as a desktop would count it, nigh how many times closer than detail 24: from there on shores, trees and the like shrink to their true size; rivers keep their width
  const place=()=>{
    cam.x=clamp(cam.x,WIDE/2); cam.y=clamp(cam.y,HIGH/2); cam.k=cam.fit*cam.z*cam.dpr; cam.detail=cam.z*cam.narrow; cam.nigh=Math.max(1,cam.detail/24);
    cam.X=Math.round(canvas.width/2-cam.x*cam.k); cam.Y=Math.round(canvas.height/2-cam.y*cam.k); };
  cam.sees=([x0,y0,x1,y1])=>cam.X+x1*cam.k>0&&cam.Y+y1*cam.k>0&&cam.X+x0*cam.k<canvas.width&&cam.Y+y0*cam.k<canvas.height;   // does this map box touch the canvas
  cam.at=(sx,sy)=>{const u=cam.fit*cam.z; return [cam.x+(sx-innerWidth/2)/u,cam.y+(sy-innerHeight/2)/u];};   // the map point under a screen point
  const shift=(dx,dy)=>{const u=cam.fit*cam.z; cam.x-=dx/u; cam.y-=dy/u;};
  const zoomAbout=(z,sx,sy)=>{const [x,y]=cam.at(sx,sy); cam.z=limit(z); const [a,b]=cam.at(sx,sy); cam.x+=x-a; cam.y+=y-b;};

  const step=dt=>{
    // the glide stays under reduced motion, where the throw does not: it only spreads a wheel notch over a few frames
    if(glide){const left=Math.log(glide.z/cam.z), done=Math.abs(left)<.003; zoomAbout(done?glide.z:cam.z*Math.exp(left*(1-Math.exp(-dt/110))),glide.sx,glide.sy); if(done) glide=null;}
    if(drift){shift(drift.vx*dt,drift.vy*dt); const f=Math.exp(-dt/180); drift.vx*=f; drift.vy*=f; if(Math.hypot(drift.vx,drift.vy)<.03) drift=null;} };
  const paint=q=>{ painted={X:cam.X,Y:cam.Y,k:cam.k,q}; ground.draw(cam,q); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,canvas.width,canvas.height);
    for(const draw of cam.layers){g.save(); draw(g,cam); g.restore();} };
  // how the last paint has to be scaled and moved (css px) to lie where the camera is now; NaN when it is out of date
  const slide=()=>{const s=cam.k/painted?.k; return [s,(cam.X-painted?.X*s)/cam.dpr,(cam.Y-painted?.Y*s)/cam.dpr];};
  const frame=now=>{
    queued=false; step(Math.min(50,now-last||16)); last=now; place();
    const zooming=!!glide||fingers.size>1, q=zooming?ground.moving:1;   // a slow machine draws the ground coarser while it zooms, and sharp once it rests; a pan draws only strips
    let [s,dx,dy]=slide(); const right=dx+canvas.width/cam.dpr*s, bottom=dy+canvas.height/cam.dpr*s;
    if(!(Math.abs(s-1)<(zooming?.05:1e-9)&&painted.q>=q&&dx<=MARGIN&&dy<=MARGIN&&right>=innerWidth+MARGIN&&bottom>=innerHeight+MARGIN)){paint(q); [s,dx,dy]=[1,0,0];}
    world.style.transform=`translate(${dx}px,${dy}px) scale(${s})`;
    if(glide||drift) wake(); else last=0; };
  const wake=()=>{ if(!queued){queued=true; requestAnimationFrame(frame);} };
  cam.near=(a,b)=>sm(a,b,cam.nigh);   // 0..1 while the eye comes down from a to b times closer than detail 24
  cam.redraw=()=>{painted=null; wake();};

  cam.focus=(x,y,z)=>{glide=drift=null; cam.x=x; cam.y=y; cam.z=limit(z); wake();};
  const zoomTo=(z,sx=innerWidth/2,sy=innerHeight/2)=>{drift=null; glide={z:limit(z),sx,sy}; wake();}, goal=()=>glide?.z??cam.z;
  // a tall screen opens with the map filling its height, on the two continents; a wide one shows the whole world
  const home=()=>{const f=innerHeight/HIGH/cam.fit; f>1.2?cam.focus(82,66,f):cam.focus(WIDE/2,HIGH/2,1);};

  // one finger or the mouse drags, two fingers drag and zoom about the point between them, the wheel zooms about the cursor
  const fingers=new Map(); let moved=0, vx=0, vy=0;   // pointer id -> [x,y]; the time and speed of the last move
  const grip=()=>{const [a,b=a]=[...fingers.values()]; return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];};
  canvas.addEventListener('pointerdown',e=>{ if(fingers.size>1) return; if(e.isTrusted) canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,[e.clientX,e.clientY]); glide=drift=null; vx=vy=0; canvas.classList.add('held'); });
  canvas.addEventListener('pointermove',e=>{ if(!fingers.has(e.pointerId)) return;
    const [x0,y0,d0]=grip(); fingers.set(e.pointerId,[e.clientX,e.clientY]); const [x1,y1,d1]=grip(), dt=Math.max(1,e.timeStamp-moved), w=Math.min(1,dt/40);
    moved=e.timeStamp; vx+=((x1-x0)/dt-vx)*w; vy+=((y1-y0)/dt-vy)*w;
    shift(x1-x0,y1-y0); if(d0&&d1) zoomAbout(cam.z*d1/d0,x1,y1); wake(); });
  const release=e=>{ if(!fingers.delete(e.pointerId)) return; if(fingers.size){vx=vy=0; cam.redraw(); return;}   // a pinch is over: paint at this zoom
    canvas.classList.remove('held'); if(!calm&&e.timeStamp-moved<50&&Math.hypot(vx,vy)>.1) drift={vx,vy}; wake(); };
  canvas.addEventListener('pointerup',release); canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('wheel',e=>{e.preventDefault(); zoomTo(goal()*Math.exp(-e.deltaY*(e.deltaMode?30:1)*.0015),e.clientX,e.clientY);},{passive:false});
  canvas.addEventListener('dblclick',e=>touch?zoomTo(goal()*2,e.clientX,e.clientY):home());
  document.getElementById('zin').onclick=()=>zoomTo(goal()*1.5);
  document.getElementById('zout').onclick=()=>zoomTo(goal()/1.5);
  document.getElementById('zre').onclick=home;
  addEventListener('resize',()=>{const was=cam.fit; measure(); if(cam.z>1) cam.z=limit(cam.z*was/cam.fit); cam.redraw();});   // a turned phone keeps its place and scale
  measure(); home(); place(); return cam;
})();
