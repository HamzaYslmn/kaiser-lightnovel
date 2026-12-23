part(function(){
// ---------- marks ----------
// The layers over the ground: decals, the Going overlay, the ways, dome rims, what settlements cover, icons and names.
// [layer, its key, what the switch in the legend says]
const LAYERS=[['marks','l','Places and names'],['ways','r','Roads and sea lanes'],['domes','d','Dome rims'],['finds','b','Goods, beasts and sights'],['going','g','Going: how hard the ground is'],['kaiser','k','Kaiser Location']];
const SHOW={marks:true,ways:true,domes:true,finds:true,going:false,kaiser:false};
const flip=what=>{ SHOW[what]=!SHOW[what]; const box=document.querySelector(`[data-layer=${what}]`); if(box) box.checked=SHOW[what]; view.redraw(); };
const visible=m=>view.detail>=m.z&&SHOW[m.layer];   // is this mark on the map now
let PING=null;   // {x, y, r, t0}: the ring search.js throws round a place
// screen px of an icon unit and of a name unit: both stay near one size while the world grows under them, and step twice a
// doubling: names a hair larger on every paint made the browser draw all their glyphs anew, 40-60 ms on a phone (measured).
// where the whole world is only a few hundred px wide they shrink too, or five capitals cover a continent
const stepped=z=>2**(Math.round(2*Math.log2(z))/2), tiny=cam=>stepped(Math.min(1,cam.fit*cam.z/4.4))**.35;
// past detail 24 they stay as they are
const iconPx=cam=>Math.max(cam.fit,11)*stepped(cam.z/cam.nigh)**.1*tiny(cam), namePx=cam=>Math.max(cam.fit,6)*stepped(cam.z/cam.nigh)**.2*tiny(cam);
const FOOTPATHS=2.6;   // the detail at which footpaths come in, with the villages they serve
{
  // ---- decals: springs, hearts of the domes, smoke (water.js, domes.js, hearts.js) ----
  view.layers.push((g,{X,Y,k,sees})=>{ for(const {box,ops} of DECALS) if(sees(box)){g.save(); g.setTransform(k,0,0,k,X,Y); drawOps(g,ops); g.restore();} });

  // ---- going: a tint for each kind (GOING, made.js) on what the painters left in UNDER; made once, on first use ----
  let going=null;
  const drawGoing=()=>{ const c=new OffscreenCanvas(W,H), x=c.getContext('2d'), im=x.createImageData(W,H), p=new Uint32Array(im.data.buffer), tint=Object.entries(GOING).map(([kind,[,rgb]])=>{const [r,g,b]=rgb.split(' '); return ((kind==='open'?95:150)<<24|b<<16|g<<8|r)>>>0;});
    for(let i=0;i<N;i++) if(UNDER[i]) p[i]=tint[UNDER[i]>>8];
    x.putImageData(im,0,0); return c; };
  view.layers.push((g,{X,Y,k})=>{ if(SHOW.going&&!baking.left) g.drawImage(going??=drawGoing(),X,Y,200*k,132*k); });

  // ---- ways and dome rims: a few screen px wide at any zoom, a casing, then the line. They are cut into pieces so that only
  // what is in sight is drawn: the whole world's roads cost the GPU 8 ms a frame (measured) ----
  const WAY={path:{w:2.2,dash:[.1,5],ink:'rgb(255,196,110)',casing:4,under:'rgba(30,20,12,.8)',dashedUnder:true},
    lane:{w:1.4,dash:[4,6],ink:'rgba(214,234,244,.75)',casing:2.6,under:'rgba(8,26,34,.3)',dashedUnder:true},
    track:{w:1.6,dash:[3,4.5],ink:'rgba(244,228,190,.95)',casing:3.2,under:'rgba(38,28,18,.6)'},
    road:{w:2.4,dash:[8,4.5],ink:'rgba(250,236,200,.95)',casing:4.6,under:'rgba(38,28,18,.65)'}};
  WAY.river=WAY.lane;
  const PIECE=2, pieces=pts=>{ const out=[]; let run=[pts[0]], from=0, s=0;   // from: how far along the way a piece starts, so its dashes carry on
    for(let j=1;j<pts.length;j++){ run.push(pts[j]); s+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);
      if(s-from>PIECE||j===pts.length-1){ const path=new Path2D(); line(path,run); out.push({path,from,box:bounds(run)}); run=[pts[j]]; from=s; } }
    return out; };
  const ways=Object.keys(WAY).map(kind=>({kind,...WAY[kind],pieces:PATHS.filter(p=>p.kind===kind).flatMap(p=>pieces(p.pts))}));
  view.layers.push((g,{X,Y,k,dpr,fit,z,detail,sees})=>{
    g.setTransform(k,0,0,k,X,Y); g.lineJoin='round';
    const px=dpr/k, dashPx=1/(fit*2**Math.round(Math.log2(z)));   // dashes keep their place on the ground and halve at each doubling: in plain screen px they swam along the road while zooming
    const stroke=(pieces,ink,w,dash)=>{ g.setLineDash(dash?dash.map(d=>d*dashPx):[]); g.lineCap=dash?'round':'butt'; g.strokeStyle=ink; g.lineWidth=w*px;   // butt: round ends would double up where pieces meet
      for(const p of pieces){g.lineDashOffset=p.from; g.stroke(p.path);} };
    // a dome's rim: a thin line over a soft glow. Each circle is a stroke of its own: all in one path cost some 10 ms a paint at full screen (measured)
    if(SHOW.domes) for(const {x,y,r} of DOMES) if(sees(around(x,y,r))) for(const [ink,w] of [['rgba(255,92,62,.13)',7],['rgba(255,122,92,.85)',1.25]]){g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.strokeStyle=ink; g.lineWidth=w*px; g.stroke();}
    if(SHOW.ways) for(const w of ways){ if(w.kind==='path'&&detail<FOOTPATHS) continue; const seen=w.pieces.filter(p=>sees(p.box)); stroke(seen,w.under,w.casing,w.dashedUnder&&w.dash); stroke(seen,w.ink,w.w,w.dash); }
    // where a way crosses water: a timber deck over it, or stepping stones
    if(SHOW.ways&&detail>=4.5){ g.setLineDash([]); g.lineCap='butt';
      for(const {x,y,a,span,kind} of CROSSINGS) if(sees(around(x,y,.5))){ const L=Math.max(.6*span+2*px,7*px); g.save(); g.translate(x,y); g.rotate(a);
        if(kind==='bridge'){ g.fillStyle='#24160b'; g.fillRect(-L-px,-4.2*px,2*L+2*px,8.4*px); g.fillStyle='#a87a48'; g.fillRect(-L,-3*px,2*L,6*px);
          g.beginPath(); for(let u=-L+2.4*px;u<L;u+=2.4*px){g.moveTo(u,-3*px); g.lineTo(u,3*px);} g.strokeStyle='rgba(50,30,14,.75)'; g.lineWidth=.8*px; g.stroke(); }
        else for(let n=Math.round(L/(2.6*px)),i=-n;i<=n;i++) disc(g,i*L/n,(i%2?1:-1)*.9*px,1.7*px,i%2?'#cfc7b2':'#e6dfcc','#6f6a5c');
        g.restore(); } }
  });

  // ---- what settlements cover: the land and the fields at true size, their lines no wider than 3 px; trees and boats larger than life until the eye is near ----
  view.layers.push((g,{X,Y,k,dpr,detail,near,sees})=>{ if(!SHOW.marks) return; const signs=1-near(1.5,4); g.setTransform(k,0,0,k,X,Y);
    for(const {x,y,r,z,paints} of GROUND) if(detail>=z&&sees(around(x,y,r))) for(const p of paints){ if(p.sign&&!signs) continue; g.globalAlpha=p.sign?signs:1;
      if(p.fill){g.fillStyle=p.fill; g.fill(p.path);} else {g.strokeStyle=p.stroke; g.lineWidth=Math.min(p.width,3*dpr/k); g.stroke(p.path);} } });

  // ---- icons: each SVG becomes a bitmap at the size it is drawn, 6x6 icon units round its middle ----
  const sprites=new Map(); let loading=0;
  const sprite=(svg,px)=>{ let s=sprites.get(svg);
    if(!s){ s={img:new Image(),bitmap:new OffscreenCanvas(1,1),px:0}; sprites.set(svg,s); loading++; s.img.onload=()=>{s.ready=true; if(!--loading) view.redraw();};
      s.img.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 6 6" width="192" height="192">${svg}</svg>`); }
    if(s.ready&&s.px!==px){s.px=px; s.bitmap.width=s.bitmap.height=6*px; s.bitmap.getContext('2d').drawImage(s.img,0,0,6*px,6*px);}
    return s.ready&&s.bitmap; };
  for(const m of MARKS) sprite(m.svg,0);   // all of them ahead: loaded at first sight, an icon came late and had the whole map painted again

  // ---- names ----
  // size, spacing and halo in name units (icon units for the names that hang on an icon); rank: who stays when two would touch
  const HALO='rgba(14,16,20,.72)', SERIF='"Palatino Linotype",Palatino,"Book Antiqua","Iowan Old Style",Georgia,serif';
  const STYLE={cap:{size:1.75,face:'bold',ink:'#fff6df',halo:.34,icon:true}, realm:{size:1.8,face:'small-caps bold',halo:.36,spacing:.5,wide:true},
    land:{size:3.5,face:'small-caps',ink:'rgba(255,248,230,.55)',edge:'rgba(12,16,18,.32)',halo:.3,spacing:2}, town:{size:1.32,face:'',ink:'#fdf4dc',halo:.32,icon:true},
    sea:{size:2.4,face:'italic',ink:'rgba(190,222,236,.8)',edge:'rgba(6,22,34,.4)',halo:.26,spacing:.7}, vil:{size:1.08,face:'',ink:'#f6ecd2',halo:.3,icon:true},
    reg:{size:1.95,face:'italic',ink:'rgb(250,242,222)',halo:.3,spacing:.3,wide:true}, dome:{size:1.7,face:'italic',ink:'rgb(255,172,146)',halo:.28},
    wild:{size:1.02,face:'italic',ink:'#ecdcc0',halo:.3,icon:true}, find:{size:1.02,face:'italic',ink:'#ecdcc0',halo:.3,icon:true}};
  const RANK=Object.keys(STYLE), capitals=MARKS.filter(m=>m.name?.style==='cap');
  const names=[...MARKS.filter(m=>m.name).map(m=>({x:m.x,y:m.y,...m.name})), ...DOMES.map(({name,x,y,r})=>({x,y:y-r-.35,z:2.2,text:name,style:'dome'})),
    ...CONTINENTS.map(({name,x,y})=>({x,y,z:0,text:name,style:'land'})), ...SEAS.map(({name,x,y})=>({x,y,z:.5,text:name,style:'sea'})), ...REGIONS.map(([text,x,y])=>({x,y,z:.6,text,style:'reg'})),
    ...Object.values(REALMS).filter(r=>r.label).map(({label:[text,x,y],colour})=>({x,y,z:.6,text,style:'realm',ink:`color-mix(in srgb,${colour} 50%,#fff3d6)`}))].sort((a,b)=>RANK.indexOf(a.style)-RANK.indexOf(b.style));
  const ruler=new OffscreenCanvas(1,1).getContext('2d');
  for(const n of names){const s=STYLE[n.style]; ruler.font=`${s.face} 100px ${SERIF}`; n.wide=ruler.measureText(n.text).width/100*s.size+(s.spacing||0)*n.text.length;}   // width in the style's units

  // Names never lie on each other: the weightier one stays and the rest come in as zooming makes room. It depends on the zoom
  // alone, so nothing blinks on a pan. The name of an area also keeps off the icons and flags, a line up or down if it must. The
  // continents' faint names may lie under all of it where nothing is free, except on a phone, and a wide name that the map's
  // edge would cut is pulled inside. Places are device px from the world's corner.
  let shown=[], laidOut='';
  const layout=cam=>{ const {k,detail,narrow,dpr}=cam, now=[k,dpr,SHOW.marks,SHOW.domes,SHOW.finds].join(); if(now===laidOut) return; laidOut=now; shown=[];
    const i=iconPx(cam)*dpr, edge=Math.max(.5*k,10*dpr), about=(m,l,t,r,b)=>[m.x*k+l*i,m.y*k+t*i,m.x*k+r*i,m.y*k+b*i], hits=(box,list)=>list.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]);
    const taken=!SHOW.marks?[]:capitals.flatMap(m=>[about(m,-.9,-.9,.9,.7),about(m,-.3,-2.4,1.6,-.9)]), icons=MARKS.filter(m=>visible(m)&&m.layer==='marks').map(m=>about(m,-.6,-.6,.6,.6));
    for(const n of names){ const s=STYLE[n.style], u=s.icon?i:namePx(cam)*dpr, w=n.wide*u, h=s.size*u, faint=n.style==='land'&&narrow>.8; if(detail<n.z||!SHOW[n.style==='dome'?'domes':n.style==='find'?'finds':'marks']) continue;
      const x=s.icon?n.x*k+(n.dx+.2)*u:Math.min(200*k-edge-w,Math.max(edge,n.x*k-w/2)), y0=n.y*k+(s.icon?.42*u:0), at=y=>[x,y-.75*h,x+w,y+.25*h];
      let y=(s.icon?[0]:[0,-1.1,1.1]).map(d=>y0+d*h).find(y=>!hits(at(y),taken)&&(s.icon||!hits(at(y),icons))); if(y===undefined){ if(!faint) continue; y=y0; }
      if(!faint) taken.push(at(y)); shown.push({n,s,x,y,w,u}); } };

  const write=(g,{X,Y,canvas,detail},onIcons)=>{ g.save(); g.lineJoin='round'; let style=null;
    for(let j=shown.length-1;j>=0;j--){ const {n,s,x,y,w,u}=shown[j]; if(!!s.icon!==onIcons) continue; const a=Math.round(X+x), b=Math.round(Y+y); if(a+w<0||b<-u||a>canvas.width||b>canvas.height+4*u) continue;
      if(s!==style){ style=s; const px=Math.round(s.size*u), step=px/s.size;   // spacing and halo step with the whole-px size, so the browser reuses its glyphs: a halo a hair wider each frame cost ~10 ms (measured)
        g.font=`${s.face} ${px}px ${SERIF}`; g.letterSpacing=(s.spacing||0)*step+'px'; g.strokeStyle=s.edge||HALO; g.lineWidth=s.halo*step; g.globalAlpha=s.wide?(detail>3.5?.45:.85):1;}
      g.fillStyle=n.ink||s.ink; g.strokeText(n.text,a,b); g.fillText(n.text,a,b); }
    g.restore(); };

  // names of land and sea under the icons, names of places over them
  view.layers.push((g,cam)=>{ layout(cam); write(g,cam,false);
    const {X,Y,k,dpr}=cam, px=Math.round(iconPx(cam)*dpr), R=3*px, r=R/k;
    for(const m of MARKS){ if(m.pictured||!visible(m)||!cam.sees(around(m.x,m.y,r))) continue;
      const b=sprite(m.svg,px); if(b) g.drawImage(b,Math.round(X+m.x*k)-R,Math.round(Y+m.y*k)-R); }
    write(g,cam,true);
    if(PING){ const t=(performance.now()-PING.t0)/1300; if(t>=2){PING=null; return;}
      g.globalAlpha=1-t%1; g.strokeStyle='#ffd27a'; g.lineWidth=2*dpr; g.beginPath(); g.arc(X+PING.x*k,Y+PING.y*k,PING.r*dpr*(.3+1.3*(t%1)),0,7); g.stroke(); cam.redraw(); } });

  // scale bar: 1 map unit is about 20 km; the bar takes the longest round length that fits 140 px, 90 on a phone
  const bar=document.querySelector('#scale i'), text=document.querySelector('#scale span'); let drawn=0;
  view.layers.push((_,{fit,z,narrow})=>{ const kmPx=fit*z/20; if(kmPx===drawn) return; drawn=kmPx;
    const km=[1000,500,200,100,50,20,10,5,2].find(n=>n*kmPx<=(narrow<.8?90:140))||1; bar.style.width=km*kmPx+'px'; text.textContent=km+' km'; });

  addEventListener('keydown',e=>{ const hit=!e.ctrlKey&&!e.metaKey&&!e.altKey&&LAYERS.find(([,letter])=>letter===e.key.toLowerCase()); if(hit) flip(hit[0]); });
  view.redraw();
}
});
