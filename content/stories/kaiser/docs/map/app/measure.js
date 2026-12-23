part(function(){
// ---------- measure ----------
// The ruler beside the search box: two clicks give the straight distance, the way on foot and the heights along it.
{
  const button=document.getElementById('ruler'), card=document.getElementById('measure'), canvas=view.canvas;
  let on=false, ends=[], way=null;   // ends: [x, y, name]; way: the points walked, null when no way on foot joins them

  // The cheapest walk between two points, by A* on a grid as fine as the distance asks for. It climbs little, takes roads where they help,
  // goes round lakes, wells and deep rivers, or crosses a river where a road does. Then every stretch that is as cheap straight is drawn straight
  const ROAD=.75, dry=(x,y)=>x>=0&&y>=0&&x<200&&y<132&&land[pix(x,y)]&&GEO[pix(x,y)*4+2]<=0;
  const ground=(x,y)=>{ if(!dry(x,y)) return 0; const i=pix(x,y), slope=Math.hypot(Hh[pix(x+.25,y)]-Hh[pix(x-.25,y)],Hh[pix(x,y+.25)]-Hh[pix(x,y-.25)])*2;
    let well=1; for(const k of cellAt(DC,x,y)){const d=DOMES[k]; if(d.heart!=='held') well=Math.min(well,Math.hypot(x-d.x,y-d.y)/d.r);}
    return 1+25*slope+300*slope*slope+3*M[i]+30*cl((.6-well)/.6)**2; };
  const route=([ax,ay],[bx,by],step,margin)=>{
    const x0=Math.max(0,Math.min(ax,bx)-margin), y0=Math.max(0,Math.min(ay,by)-margin), w=Math.ceil((Math.min(200,Math.max(ax,bx)+margin)-x0)/step), h=Math.ceil((Math.min(132,Math.max(ay,by)+margin)-y0)/step), n=w*h;
    const cell=(x,y)=>{const i=(x-x0)/step|0, j=(y-y0)/step|0; return x<x0||y<y0||i>=w||j>=h?-1:j*w+i;}, mid=c=>[x0+(c%w+.5)*step,y0+((c/w|0)+.5)*step];
    const toll=new Float32Array(n), road=new Uint8Array(n), cost=new Float32Array(n).fill(-1);
    // a line on the grid, its corners filled, or a slanting step would slip between two of its cells
    const lay=(q,put)=>{ let was=-1; for(let j=1;j<q.length;j++){ const [px,py]=q[j-1], [qx,qy]=q[j], d=Math.hypot(qx-px,qy-py), m=Math.ceil(d/step*2)||1; if(Math.max(px,qx)<x0||Math.max(py,qy)<y0||Math.min(px,qx)>x0+w*step||Math.min(py,qy)>y0+h*step){was=-1; continue;}
      for(let k=0;k<=m;k++){ const c=cell(px+(qx-px)*k/m,py+(qy-py)*k/m); if(c<0){was=-1; continue;} if(c===was) continue; put(c,q[j]); if(was>=0&&c%w!==was%w&&(c/w|0)!==(was/w|0)) put((c/w|0)*w+was%w,q[j]); was=c; } } };
    for(const q of COURSE) lay(q,(c,p)=>{toll[c]=Math.max(toll[c],p[2]<.135?p[4]:.5+4*(p[2]-.135));});   // a brook costs its width, deep water a detour of 10 km and more
    for(const p of PATHS) if(!/lane|river/.test(p.kind)) lay(p.pts,c=>{road[c]=1;});
    const s=cell(ax,ay), e=cell(bx,by), price=c=>{ if(cost[c]<0){const g=ground(...mid(c)); cost[c]=road[c]?ROAD:g?g+toll[c]/step:c===s||c===e?1:0;} return cost[c]; };
    const far=new Float64Array(n).fill(Infinity), from=new Int32Array(n).fill(-1), open=heap(), left=c=>{const dx=Math.abs(c%w-e%w), dy=Math.abs((c/w|0)-(e/w|0)); return ROAD*step*(Math.max(dx,dy)+.414*Math.min(dx,dy));};
    far[s]=0; open.push(s,left(s));
    for(let c;(c=open.pop())!==undefined&&c!==e;){ const i=c%w, j=c/w|0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ if(!di&&!dj||i+di<0||j+dj<0||i+di>=w||j+dj>=h) continue; const d=c+dj*w+di, p=price(d); if(!p||di&&dj&&!price(c+di)&&!price(c+dj*w)) continue;
        const f=far[c]+(price(c)+p)*.5*step*(di&&dj?1.414:1); if(f<far[d]){far[d]=f; from[d]=c; open.push(d,f+left(d));} } }
    if(far[e]===Infinity) return null;
    const line=[]; for(let c=e;c>=0;c=from[c]) line.push(c); line.reverse(); const at=line.map(mid); at[0]=[ax,ay]; at[at.length-1]=[bx,by];
    const straight=(p,q)=>{ const d=Math.hypot(q[0]-p[0],q[1]-p[1]), m=Math.ceil(d/step*2)||1; let sum=0; for(let k=0;k<=m;k++){const v=price(cell(p[0]+(q[0]-p[0])*k/m,p[1]+(q[1]-p[1])*k/m)); if(!v) return Infinity; sum+=v;} return sum*d/(m+1); };
    const out=[at[0]]; for(let i=0,j;i<at.length-1;i=j){ for(j=at.length-1;j>i+1&&straight(at[i],at[j])>(far[line[j]]-far[line[i]])*1.01;j--); out.push(at[j]); }
    return out; };
  const onFoot=(a,b)=>{ if(!dry(...a)&&!a[2]||!dry(...b)&&!b[2]) return null; const d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    return d<30&&route(a,b,Math.max(.002,d/60),d)||route(a,b,.5,200); };   // near points on a fine grid round them; when that finds no way, the whole world

  // metres between the pixels too, or a short way climbs in stairs
  const height=(x,y)=>{ const u=x*S-.5, v=y*S-.5, i=Math.floor(u), j=Math.floor(v), at=(a,b)=>{const p=[(a+.5)/S,(b+.5)/S]; return land[pix(...p)]?metres(pix(...p)):0;};
    return (at(i,j)*(1-u+i)+at(i+1,j)*(u-i))*(1-v+j)+(at(i,j+1)*(1-u+i)+at(i+1,j+1)*(u-i))*(v-j); };
  const profile=(pts,length)=>{ const out=[], N=120; let j=1, past=0; for(let k=0;k<=N;k++){ const t=length*k/N; let d;
    while((d=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]))+past<t&&j<pts.length-1){past+=d; j++;} const f=d?Math.min(1,(t-past)/d):0; out.push(height(pts[j-1][0]+f*(pts[j][0]-pts[j-1][0]),pts[j-1][1]+f*(pts[j][1]-pts[j-1][1]))); } return out; };

  const num=v=>Math.round(v).toLocaleString('en'), dist=u=>{const d=u*20; return d<1?num(d*1000)+' m':(d<20?d.toFixed(1):num(d))+' km';};
  const time=u=>{const d=u*20, h=d/4; return d<4?`${Math.max(1,Math.round(h*60))} min`:d<=25?`${num(h)} h`:`${Math.ceil(d/25)} days`;};   // 4 km an hour, 25 km a day like a mule train (hover.js)
  const show=()=>{ card.hidden=!on; if(!on) return;
    if(ends.length<2){ card.innerHTML=`<p>${view.touch?'Tap':'Click'} ${ends.length?'the second':'the first'} point.</p>`; return; }
    const [a,b]=ends, air=Math.hypot(a[0]-b[0],a[1]-b[1]), length=way&&way.reduce((s,p,j)=>j?s+Math.hypot(p[0]-way[j-1][0],p[1]-way[j-1][1]):0,0);
    const high=profile(way||ends,length||air), top=Math.max(...high), low=Math.min(...high), room=Math.max(50,top-low); let up=0, down=0; high.forEach((m,k)=>{const d=k&&m-high[k-1]; if(d>0) up+=d; else down-=d;});
    const line=high.map((m,k)=>`${k*2.5},${(58-50*(m-low)/room).toFixed(1)}`).join(' ');
    card.innerHTML=(a[2]||b[2]?`<b>${a[2]||'Open ground'} – ${b[2]||'open ground'}</b>`:'')
      +`<div class="g"><span class="k">Straight</span><span>${dist(air)}</span></div><div class="g"><span class="k">On foot</span><span>${way?`${dist(length)} · about ${time(length)}`:'no way, there is water between'}</span></div>`
      +`<svg viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label="Heights from ${num(low)} to ${num(top)} m"><polygon points="0,64 ${line} 300,64"/><polyline points="${line}"/></svg>`
      +`<div class="ends"><span>${num(high[0])} m</span><span>▲ ${num(up)} m &nbsp; ▼ ${num(down)} m &nbsp; top ${num(top)} m</span><span>${num(high.at(-1))} m</span></div>`; };

  const flip=()=>{ on=!on; ends=[]; way=null; button.classList.toggle('on',on); canvas.classList.toggle('ruler',on); if(on) document.getElementById('info').hidden=true; show(); view.redraw(); };
  button.onclick=flip; addEventListener('keydown',e=>{ if(e.key==='Escape'&&on||e.key.toLowerCase()==='m'&&!e.ctrlKey&&!e.metaKey&&!e.altKey) flip(); });
  // while it is on, a click sets a point and nothing else hears it (hover.js, view.js); a drag still moves the map
  let from=[0,0]; canvas.addEventListener('pointerdown',e=>{from=[e.clientX,e.clientY];});
  canvas.addEventListener('dblclick',e=>{ if(on) e.stopImmediatePropagation(); },true);
  canvas.addEventListener('click',e=>{ if(!on) return; e.stopImmediatePropagation(); if(Math.hypot(e.clientX-from[0],e.clientY-from[1])>5) return;
    const [x,y]=view.at(e.clientX,e.clientY), m=noteAt.mark(x,y); if(x<0||y<0||x>=200||y>=132) return;
    if(ends.length>1){ends=[]; way=null;} ends.push(m?.name?[m.x,m.y,m.name.text]:[x,y]); if(ends.length>1) way=onFoot(...ends); show(); view.redraw(); },true);

  view.layers.push((g,{X,Y,k,dpr})=>{ if(!ends.length) return; g.setTransform(k,0,0,k,X,Y); g.lineCap=g.lineJoin='round'; const px=dpr/k;
    const stroke=(pts,ink,w,dash=[])=>{ g.setLineDash(dash.map(d=>d*px)); g.beginPath(); line(g,pts); g.strokeStyle=ink; g.lineWidth=w*px; g.stroke(); };
    if(ends.length>1) stroke(ends,'rgba(255,255,255,.75)',1.5,[2,6]);
    if(way){ stroke(way,'rgba(20,12,4,.7)',6); stroke(way,'#ffd27a',3); }
    g.setLineDash([]); for(const [x,y] of ends){ g.beginPath(); g.arc(x,y,5*px,0,7); g.fillStyle='#ffd27a'; g.fill(); g.strokeStyle='#1b120a'; g.lineWidth=2*px; g.stroke(); } });
}
});
