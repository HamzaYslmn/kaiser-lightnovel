// Search box: type part of any name on the map; Enter or a click goes to it, the arrows choose. Empty, it lists the capitals. "/" jumps to the box.
// A plain script, not a part(): it reads the map's globals only when you type, after the map has drawn.
{ const inp=document.querySelector('#find input'), ul=document.querySelector('#find ul');
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ı/g,'i');
  let IDX=null;   // [name, what, x, y, zoom, the detail it shows from, icon, what is matched: a creature by its Turkish name too]
  const index=()=>{ const L=[], add=(n,w,x,y,z,need=0,svg='')=>{ if(!n) return; const says=saysOf(n), beast=BEAST.get(says), tr=beast&&beast.turkish!==beast.name?beast.turkish:''; L.push([n,tr?`${tr} · ${w}`:w,x,y,z,need,svg||PICTURE.get(says)||'',norm(tr?`${n} ${tr}`:n)]); };
    for(const {x,y,z,name,svg} of MARKS) if(name) add(name.text,name.what,x,y,8,Math.max(z,name.z||0),svg);
    for(const {name,what,x,y,zoom,kind} of NATURE) add(what,`at ${name}`,x,y,8,zoom+.6,sightIcon({kind,what}));   // a beast with its own ground is found there
    for(const {name,x,y,zoom,kind} of RESOURCES) if(kind==='mana') add('Mana plant',`at ${name}`,x,y,8,zoom+.6,ICON.res(kind));
    for(const d of DOMES){const z=Math.min(10,Math.max(3,200/(3*d.r))), ring='<circle r=".7" fill="none" stroke="#ff7d63" stroke-width=".16"/>'; add(d.name,'dome',d.x,d.y,z,0,ring); if(d.en!==d.name) add(d.en,'dome',d.x,d.y,z,0,ring);}
    for(const [n,x,y] of REGIONS) add(n,'region',x,y,3);
    for(const {name,x,y} of CONTINENTS) add(name,'continent',x,y,1.6);
    for(const {name,x,y} of SEAS) add(name,'sea',x,y,2.5);
    for(const {name,x,y} of RIVERS) add(name,'river',x,y,6);
    for(const {name,x,y,zoom=8} of LAKES) add(name,'lake',x,y,zoom);
    for(const {name,x,y} of MIRES) add(name,'violet mire',x,y,6,0,ICON.mire());   // marked without a written name
    for(const p of PATHS){const m=p.pts[p.pts.length>>1], need=p.kind==='path'?FOOTPATHS:0; add(p.name,WAY_KIND[p.kind],m[0],m[1],2.5,need); add(p.local,p.kind,m[0],m[1],2.5,need);}
    // creatures: each phrase of a biome's life points at the middle of every dome patch of it, Dead Land left out; a guard at the dome heart
    const P=new Map();   // 'dome|biome' -> [sx,sy,n,cells]
    for(let y=.5;y<132;y++) for(let x=.5;x<200;x++){ const i=pix(x,y); if(!land[i]) continue; const [a,t]=owners(x,y); if(a<0||t>=1.5||t>=1&&LIFE[i]<=.3) continue;
      const k=a+'|'+biomeAt(x,y), p=P.get(k)||P.set(k,[0,0,0,[]]).get(k); p[0]+=x; p[1]+=y; p[2]++; p[3].push([x,y]); }
    for(const [k,[sx,sy,n,c]] of P){ const [a,b]=k.split('|'), {name:dome}=DOMES[a], {name:ground,life}=BIOMES[b];
      const [x,y]=c.reduce((m,q)=>Math.hypot(q[0]-sx/n,q[1]-sy/n)<Math.hypot(m[0]-sx/n,m[1]-sy/n)?q:m);   // a cell of the patch nearest its centroid
      for(const f of life.split(/,| and |;/)) add(f.split(/ in /)[0].trim(),`lives in ${ground}, ${dome}`,x,y,5); }   // "slimes in the undergrowth": the beast, not the place
    for(const {name,guard,x,y} of DOMES) add(guard,`heart of ${name}`,x,y,6);
    return L; };
  let hits=[], on=0;
  // zoom far enough that what was found is drawn: a phone counts detail lower (view.js), and a footpath shows from FOOTPATHS
  const go=h=>{ if(!h) return; view.focus(h[2],h[3],Math.max(h[4],(h[5]+.05)/view.narrow)); PING={x:h[2],y:h[3],r:60,t0:performance.now()}; view.redraw();
    inp.value=h[0]; ul.innerHTML=''; inp.blur(); document.getElementById('info').hidden=true; };   // an open panel would cover the new place
  const list=()=>{ if(!document.querySelector('#load.done')) return;   // the map is still being worked out
    IDX=IDX||index(); const q=norm(inp.value.trim()); on=0;
    // exact part first, then the word with its ending cut, so 'veliki' also finds Velika and Veliko
    const by=p=>IDX.filter(e=>e[7].includes(p)).sort((a,b)=>(b[7].startsWith(p)-a[7].startsWith(p))||a[0].length-b[0].length);
    hits=q?[...new Set([...by(q),...(q.length>3?by(q.slice(0,-1)):[]),...(q.length>4?by(q.slice(0,-2)):[])])].slice(0,14):IDX.filter(e=>e[1]==='capital');
    ul.innerHTML=hits.map(([name,what,,,,,svg],k)=>`<li data-k="${k}"${k?'':' class="on"'}><svg viewBox="${what==='capital'?'-1.4 -2.6 3.3 3.4':/fort|watch|tower/i.test(what)?'-1.2 -1.7 2.4 2.4':'-1.2 -1.2 2.4 2.4'}">${svg||'<circle r=".22" fill="#a9a391"/>'}</svg><span><b>${name}</b><i>${what}</i></span></li>`).join('')||'<li class="none">Nothing on the map by that name.</li>'; };
  const choose=d=>{ const li=ul.children, n=hits.length; if(!n) return; li[on].classList.remove('on'); on=(on+d+n)%n; li[on].classList.add('on'); li[on].scrollIntoView({block:'nearest'}); };
  inp.addEventListener('input',list); inp.addEventListener('focus',()=>{inp.select(); if(!inp.value) list();});
  ul.addEventListener('mousedown',e=>{const li=e.target.closest('li[data-k]'); e.preventDefault(); if(li) go(hits[+li.dataset.k]);});
  inp.addEventListener('keydown',e=>{ e.stopPropagation();   // keys typed here are not map shortcuts
    if(e.key==='Enter') go(hits[on]); if(e.key==='Escape'){inp.value=''; inp.blur();} if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault(); choose(e.key==='ArrowDown'?1:-1);} });
  inp.addEventListener('blur',()=>setTimeout(()=>{ul.innerHTML='';},150));
  addEventListener('keydown',e=>{ if(e.key==='/'&&document.activeElement!==inp){e.preventDefault(); inp.focus();} });
}
