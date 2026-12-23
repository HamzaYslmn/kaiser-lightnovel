part(function(){
// ---------- notes ----------
// The note under the cursor, or under a tap: the nearest mark in sight, else the way, the water or the ground there.
// Its words with a meaning are links: every form in TERMS and every named place, which is explained by its own entry.
const term=(word,says,kind='')=>`<dfn tabindex="0" aria-describedby="def" data-kind="${kind}" data-says="${says.replace(/"/g,'&quot;')}"${BEAST.has(says)?` data-tr="${BEAST.get(says).turkish}"`:''}>${word}</dfn>`;
const drawnOf=says=>PICTURE.has(says)?`<svg viewBox="-.9 -.9 1.8 1.8" aria-hidden="true">${PICTURE.get(says)}</svg>`:'';   // a creature's picture, in a list of life and in the box that explains it
const termed=(()=>{
  const MEANS=new Map([...Object.entries(TERMS).flatMap(([forms,says])=>forms.split('|').map(f=>[f,['',says]])),
    ...['violet_mire','rime_hollow','glass_desert'].map(k=>[k.replace('_',' '),['',BIOMES[k].about]])]), PLACE=new Map();   // the grounds that a mark names
  const anyCase=f=>f.replace(/(?<!\p{L})\p{L}/gu,c=>`[${c}${c.toUpperCase()}]`);   // a term may open a sentence; a place is always written as its entry has it
  const words=list=>new RegExp(`(?<![\\p{L}-])(?:${list.sort((a,b)=>b.length-a.length).map(w=>MEANS.has(w)?anyCase(w):w).join('|')})s?(?!\\p{L})`,'gu'), HAS=words([...MEANS.keys()]);
  // the first to claim a name keeps it, and a name with a term in it leaves the word to the term: Seren grove
  const place=(name,kind,says)=>{ if(name&&says&&!PLACE.has(name)&&name.search(HAS)<0) PLACE.set(name,[kind,says]); };
  for(const {name,note,colour} of Object.values(REALMS)) for(const n of [name,name.replace(/ (clans|islanders)$|^Commune of |^Free City of /g,'')]) if(n!=='Pontemar') place(n,colour?'realm':'people',note);
  for(const [kind,list] of [['town',TOWNS],['fort',FORTS],['village',VILLAGES],['wild place',WILD],['way below',DEEP],['sky islands',SKY.filter(s=>s.size==='main')],['way',PATHS],['way',PATHS.map(p=>({...p,name:p.local}))],
    ['river',RIVERS],['lake',LAKES],['sea',SEAS],['land',CONTINENTS],['violet mire',MIRES],['find',RESOURCES],['find',NATURE],['dome',DOMES]])
    for(const p of list) place(p.name,p.kind&&kind==='town'?p.kind:kind,p.known||p.note||p.seen);
  const WORDS=words([...MEANS.keys(),...PLACE.keys()]);
  const find=w=>{const l=w.toLowerCase(); return MEANS.get(l)||MEANS.get(l.replace(/s$/,''))||PLACE.get(w);};
  let raw, out;
  return html=>{ if(html===raw) return out; raw=html;   // the cursor asks for the same note again and again
    const box=document.createElement('template'); box.innerHTML=html;
    const walk=document.createTreeWalker(box.content,NodeFilter.SHOW_TEXT), texts=[], shown=html.replace(/data-says="[^"]*"/g,''); while(walk.nextNode()) texts.push(walk.currentNode);
    const titled=t=>!!t.parentNode.closest?.('b'), told=new Set(); texts.sort((a,b)=>titled(a)-titled(b));   // the title last: it links only a term the card names nowhere else
    for(const t of texts){ if(t.parentNode.closest?.('dfn,.k,h4,h5')) continue; const title=titled(t), part=document.createElement('template');
      part.innerHTML=t.data.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(WORDS,w=>{ const [kind,says]=find(w)||[];
        if(!says||shown.includes(says)||title&&(kind||told.has(says))) return w; told.add(says); return term(w,says,kind); });   // a card does not explain itself
      t.replaceWith(part.content); }
    return out=box.innerHTML; };
})();
const noteAt=(()=>{
  const FINGER=view.touch;
  console.assert([...DOMES.flatMap(d=>[d.biome,d.second]),...ZONES_B.map(z=>z.id)].every(k=>!k||PAL[k]&&BIOMES[k]),'a biome lacks its colour or its text');
  console.assert(Object.entries(GROUNDS).every(([k,g])=>GOING[g.way]||SEAB(k))&&DOMES.every(d=>[d.way,d.laid].every(w=>!w||GOING[w])),'some ground lacks its kind of going');
  // [up to t, in a realm's dome, in an unheld one]
  const DANGER=[[.25,'Heart: legendary beasts, lethal','Heart: legendary beasts; nobody goes in'],[.5,'Deep: monster country','Deep: monster country; even hunters turn back here'],
    [.75,'Frontier: forts and patrols','Frontier: armed hunting parties, by daylight'],[1,'Rim: farms and towns, under guard','Wild rim: hunters and herders in company; few settle'],[1.5,'Spill: pasture and roads','Spill: thin grass; travellers keep together']];
  const row=(key,text,cls='')=>`<div class="g${cls}"><span class="k">${key}</span><span>${text}</span></div>`;

  // what a way costs, read off the traced line so it cannot go stale: length, days at a laden mule's 25 km a day, the longest
  // stretch between settlements and the longest one over Dead Land with no river (a wadi is dry)
  const homes=[...TOWNS,...FORTS,...VILLAGES];
  const trek=p=>{ if(p.trek) return p.trek; let length=0, gap=0, dry=0, sinceHome=0, sinceWater=0;
    walk(p.pts,(x,y,d)=>{length+=d; sinceHome+=d; sinceWater+=d;
      if(homes.some(h=>Math.hypot(h.x-x,h.y-y)<1)) sinceHome=0;
      if(LIFE[pix(x,y)]>=.15||nearLine(RIV,x,y,.5)) sinceWater=0;
      gap=Math.max(gap,sinceHome); dry=Math.max(dry,sinceWater);});
    const days=u=>{const n=Math.ceil(u*20/25); return n+(n>1?' days':' day');};
    return p.trek=p.kind==='lane'?km(length)+' by sea':p.kind==='river'?km(length)+' by river'
      :[`${km(length)}, ${days(length)} by mule`,gap>=5&&days(gap)+' between villages',dry>=2.5&&km(dry)+' without water'].filter(Boolean).join(' · ');};

  // [river, metres] within `reach` of the width it is drawn at, so a wide river is found anywhere across it
  const riverAt=(x,y,reach)=>{ let hit=null;
    for(const q of RIV) for(let j=1;j<q.length;j++){const a=q[j-1], b=q[j]; if(Math.abs(a[0]-x)>2||Math.abs(a[1]-y)>2) continue;
      const d=segD([a,b],x,y,false)-(a[4]+b[4])/4; if(d<reach){reach=d; hit=[q,(a[3]+b[3])/2];}}
    return hit; };

  const markAt=(x,y)=>{ let best=null, reach=(FINGER?1.6:1.2)*iconPx(view)/(view.fit*view.z)+.08/view.nigh;
    for(const m of MARKS){ if(!visible(m)) continue; const d=Math.hypot(m.x-x,m.y-y)-m.r; if(d<reach){reach=d; best=m;} }
    return best; };

  const wayNote=(x,y)=>{ if(!SHOW.ways) return null; const px=1/(view.fit*view.z);   // map units per screen px
    let way=null, reach=(FINGER?9:2)*px;
    for(const p of PATHS){ if(p.kind==='path'&&view.detail<FOOTPATHS) continue; const d=segD(p.pts,x,y,false)-(p.kind==='road'?2.3:1.6)*px; if(d<reach){reach=d; way=p;} }
    return way&&`<b>${way.local||way.name}</b>${way.local?` (${way.name})`:''} <i>· ${WAY_KIND[way.kind]}</i><br>${way.note}<br><span class="k">Way</span> ${trek(way)}`; };

  const wet=(q,x,y)=>pip(q,x,y)&&!(q===lakeR&&pip(isleR,x,y));   // the great lake's island is dry ground
  const waterNote=(x,y)=>{
    const mere=MERES.find(q=>wet(q,x,y)), lake=mere&&LAKES.find(l=>pip(mere,l.x,l.y)); if(lake) return head(lake.name,'lake')+lake.note;
    if(mere) return head('Tarn','unnamed')+'Snowmelt and rain, held in a hollow.';
    const river=riverAt(x,y,(FINGER?9:2)/(view.fit*view.z)); if(!river) return null;
    const [name,gloss]=RIVER_NAME.get(river[0])||[]; return name?head(name,'river')+gloss:'<b>Stream</b> <i>· unnamed</i>'; };

  // what the painters found underfoot (UNDER, biomes.js): the kind of going, then what the dome or else the ground says of it
  const goingNote=(i,d)=>{ if(!UNDER[i]) return ''; const key=GROUND_KEYS[UNDER[i]&255], says=d&&key===biomeOf(d,true)&&d.going||GROUNDS[key].going||'';
    const going=GOING[GOING_KEYS[UNDER[i]>>8]][0]; return row('Going',(says?term(going,says):going)+(M[i]>.12&&!RELIEF[key]?', steep here':''),' way'); };
  // the gulf of Meliket is its own inside the dome, and the open sea's past it
  const seaAt=(d,t)=>{const id=biomeOf(d,false); return id==='honey_sea'&&t>=1?'kelp_sea':id;};
  // the dome whose very middle this is, a finger's width or more; there the panel lists all that lives in the dome
  const heartAt=(x,y)=>DOMES.find(d=>Math.hypot(d.x-x,d.y-y)<Math.max(.08*d.r,(FINGER?14:8)/(view.fit*view.z)));
  // the creatures of bestiary/ as a list: picture, English, Turkish; the ordinary ones stay a line of words
  const beasts=list=>`<div class="life">${list.map(({says,note})=>{const {name,turkish}=BEAST.get(says); return term(`${drawnOf(says)||'<svg></svg>'}<span>${name}${note?`<small>${note}</small>`:''}</span><em>${turkish}</em>`,says);}).join('')}</div>`;
  const lifeList=(unique,ordinary)=>(unique&&`<h4>Unique life</h4>${unique}`)+(ordinary&&`<h4>Ordinary life</h4>${ordinary}`);
  // each ground of the dome with its life, the widest first, then the creatures that only a mark in it tells of
  const allLife=d=>{ const a=DOMES.indexOf(d), size={}, step=d.r/30, told=new Set(), unique=[], ordinary=[];
    for(let v=d.y-d.r;v<d.y+d.r;v+=step) for(let u=d.x-d.r;u<d.x+d.r;u+=step){ if(u<0||v<0||u>=200||v>=132) continue; const [o,t]=owners(u,v), i=pix(u,v); if(o!==a||t>=1||land[i]&&LIFE[i]<=.3) continue;
      const id=land[i]?biomeAt(u,v):biomeOf(d,false); size[id]=(size[id]||0)+1; }
    const of=(name,list)=>{ if(list.length) unique.push(`<h5>${name}</h5>${beasts(list)}`); for(const u of list) told.add(u.says); };
    for(const id of Object.keys(size).filter(id=>size[id]>4).sort((p,q)=>size[q]-size[p])){ const {name,life}=BIOMES[id], l=lifeOf(life); of(name,l.unique); if(l.ordinary) ordinary.push(row(name,l.ordinary)); }
    for(const n of NATURE) if(Math.hypot(n.x-d.x,n.y-d.y)<d.r){ const t=document.createElement('template'); t.innerHTML=termed(`${n.what}. ${n.note}`); of(n.name,[...t.content.querySelectorAll('dfn')].map(w=>({says:w.dataset.says})).filter(({says})=>BEAST.has(says)&&!told.has(says))); }
    return lifeList(unique.join(''),ordinary.join('')); };
  const groundNote=(x,y,all)=>{ const i=pix(x,y), dry=land[i], under=GROUND_KEYS[UNDER[i]&255], waste=under==='lava_field'?BIOMES[under]:WASTES[under];
    const [a,t]=owners(x,y), d=DOMES[a];
    if(!dry&&(a<0||t>=1.5)&&SEA[i]>=.3) return '<b>Living current</b><br>';
    if(a<0||t>=1.5||t>=1&&dry&&LIFE[i]<=.3) return dry?`<b>Dead Land</b>${waste?` <i>· ${waste.name.toLowerCase()}</i>`:''}<br>`+goingNote(i)+row('Danger','Keep moving and cast nothing.',' z'):'<b>Open sea</b><br>';
    const id=dry?biomeAt(x,y):seaAt(d,t), {name,means,en,realm,heart,guard,seen}=d, ground=BIOMES[id], life=lifeOf(ground.life);
    const danger=heart==='held'&&t<.5?'Held Mana Well: the city stands on its heart':DANGER.find(q=>t<q[0])[realm?1:2];
    const holds=guard?'; '+guard:realm?'':'<br><i>Nobody has seen what holds its heart and come back.</i>';
    return `<b>${name}</b> <i>· ${means?`"${means}", `:''}${en} dome, ${Math.round(d.r*40)} km across</i><br>${seen}`
      +row('Ground',term(ground.name,ground.about))+(dry?goingNote(i,d):'')+(all?'':(life.unique.length?row('Unique',life.unique.map(({says})=>term(drawnOf(says)||BEAST.get(says).name,says)).join(''),' fauna'):'')+(life.ordinary&&row('Ordinary',life.ordinary)))
      +row('Danger',danger+holds+(t<.3?`<br><i>${HEARTS[heart].means}</i>`:''),' z')+`<div class="g own">${ownerOf(realm)}</div>${!all?'':heartAt(x,y)?allLife(d):lifeList(life.unique.length?beasts(life.unique):'',life.ordinary&&`<p>${life.ordinary}</p>`)}`; };

  // the height, from relief.js: ground, or the water level of a lake; the great lake tells its depth too. A settlement stands
  // on the bank, so it gives the ground's even where its mark lies on the river
  const heightNote=(x,y,ashore)=>{ const i=pix(x,y); if(!land[i]) return '';
    const middle=q=>[0,1].map(k=>q.reduce((s,p)=>s+p[k],0)/q.length), near10=m=>{const r=m<200?5:10; return (Math.round(m/r)*r).toLocaleString('en');};
    const mere=!ashore&&MERES.find(q=>wet(q,x,y)), great=mere===lakeR, river=!ashore&&!mere&&riverAt(x,y,0), depth=great&&Math.max(5,Math.round(130*Math.min(1,segD(lakeR,x,y)/LAKE_D)/5)*5);
    const metres=mere?RM[great?LOUT:cellOf(...middle(mere))]:river?river[1]:metresAt(x,y);   // the great lake is one level; its drawn shore runs past its cells
    return row('Height',`${near10(metres)} m${mere||river?' · water level':' above the sea'}${depth?` · about ${depth} m deep here`:''}`); };

  // all that its entry in bestiary/ says of a creature, and the creatures a mark is named for
  const sheetOf=(says,title='')=>`${title}<p>${says}</p>${facts(BEAST.get(says).sheet)}`, bothNames=({name,turkish})=>[...new Set([name,turkish])].join(' · ');
  const livesAt=m=>(m?.name?.what||'').split(' and ').map(saysOf).filter(says=>BEAST.has(says));

  const about=m=>m.tip+heightNote(m.x,m.y,!!m.more).replace('Height',m.pictured?'Ground':'Height');
  const textAt=(m,x,y,all)=>m?about(m):heartAt(x,y)?groundNote(x,y,all):(plotAt(x,y)?.tip||wayNote(x,y)||waterNote(x,y)||groundNote(x,y,all))+heightNote(x,y);
  // a finger can tap the words of the note itself; a cursor needs the panel for them
  const note=(x,y)=>{ const m=markAt(x,y), html=termed(textAt(m,x,y)), heart=!m&&heartAt(x,y); return html+(m?.more||livesAt(m).length||heart||!FINGER&&html.includes('<dfn')?`<div class="more">${FINGER?'Tap':'Click'} for ${heart?`all that lives in ${heart.name}`:'details'}</div>`:''); };

  // the side panel: the note in full, with everything a settlement lives on, or what the sky islands are
  const info=document.getElementById('info'), body=info.querySelector('div');
  const open=(m,x,y)=>{ const text=textAt(m,x,y,true), [title,kind='']=text.split('<br>')[0].split(' <i>· '), rest=text.slice(text.indexOf('<br>')+4);
    turned.length=0; fill(`<div class="top" style="--realm:${REALMS[m?.realm]?.colour||'#b98a50'}">${m?`<svg viewBox="${/capital/.test(kind)?"-1.4 -2.6 3.3 3.4":/fort|watch|tower/i.test(kind)?"-1.2 -1.7 2.4 2.4":"-1.1 -1.2 2.2 2.2"}">${m.svg}</svg>`:''}<div>${title} <i>${kind.replace('</i>','')}</i></div></div>${rest}${m?.more||''}${livesAt(m).map(says=>sheetOf(says,`<h4>${bothNames(BEAST.get(says))}</h4>`)).join('')}`); };
  const fill=html=>{ body.innerHTML=termed(html);
    if(innerWidth<=820&&!document.getElementById('legend').hidden) document.getElementById('key').click();   // a narrow window has room for one panel (map.css)
    info.hidden=false; info.scrollTop=0; hide(); };
  // a click on a creature's name, here or in the note, turns the panel to its entry, and "Back" turns it back
  const turned=[], turn=says=>{ if(info.hidden) turned.length=0; else turned.push([body.innerHTML,info.scrollTop]);
    fill(`<div class="top"><svg viewBox="-.9 -.9 1.8 1.8">${PICTURE.get(says)||''}</svg><div><b>${bothNames(BEAST.get(says))}</b></div></div>${turned.length?'<button class="back">‹ Back</button>':''}${sheetOf(says)}`); };
  for(const on of ['click','keydown']) document.addEventListener(on,e=>{ if(on==='keydown'&&e.key!=='Enter') return; const says=e.target.closest?.('dfn')?.dataset.says;
    if(BEAST.has(says)) turn(says); else if(on==='click'&&e.target.className==='back'){ const [html,top]=turned.pop(); body.innerHTML=html; info.scrollTop=top; } });
  info.querySelector('button').onclick=()=>{info.hidden=def.hidden=true;};
  addEventListener('keydown',e=>{ if(e.key==='Escape') info.hidden=def.hidden=true; });

  // a tap opens the note on a phone, the cursor elsewhere; at most one a frame
  const tip=document.getElementById('tip'), def=document.getElementById('def'), hide=()=>{tip.hidden=def.hidden=true;}; let at=null, tapped=[], down=[0,0];
  // the meaning of the word under the cursor, the finger or the keyboard's focus, below it or above it where there is no room
  const named=says=>[...BEAST].filter(([s,{name}])=>s!==says&&PICTURE.has(s)&&new RegExp(`\\b${name}s?\\b`,'i').test(says)).map(([s,{name,turkish}])=>`<span class="with">${drawnOf(s)}${name}${turkish===name?'':` · ${turkish}`}</span>`).join('');   // the creatures its meaning names: the fungi of a revenant
  const explain=e=>{ const word=e.target?.closest?.('dfn'); def.hidden=!word; if(!word) return;
    def.innerHTML=drawnOf(word.dataset.says)+(word.dataset.tr?`<b>${[...new Set([BEAST.get(word.dataset.says).name,word.dataset.tr])].join(' · ')}</b>`:'')+(word.dataset.kind&&`<i>${word.dataset.kind}</i>`)+word.dataset.says+named(word.dataset.says)+(word.dataset.tr?'<div class="more">Click for details</div>':''); const r=word.getClientRects()[0], below=r.bottom+6;
    def.style.left=Math.max(8,Math.min(innerWidth-def.offsetWidth-8,r.left))+'px'; def.style.top=(below+def.offsetHeight<innerHeight-8?below:r.top-def.offsetHeight-6)+'px'; };
  for(const box of [info,tip]){ for(const on of ['pointerover','focusin','click']) box.addEventListener(on,explain); for(const off of ['pointerleave','focusout']) box.addEventListener(off,()=>{def.hidden=true;});
    box.addEventListener('scroll',()=>explain({target:box.querySelector('dfn:focus-visible')})); }   // the words moved: only the one the keyboard is on keeps its box
  const show=()=>{ def.hidden=true; const [sx,sy]=at, [x,y]=view.at(sx,sy); at=null; if(x<0||y<0||x>=200||y>=132) return hide();
    const html=note(x,y); if(tip.shown!==html) tip.innerHTML=tip.shown=html; tip.hidden=false;
    tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,sx+16)+'px'; tip.style.top=Math.min(innerHeight-tip.offsetHeight-8,sy+16)+'px'; };
  view.canvas.addEventListener(FINGER?'click':'pointermove',e=>{ if(e.buttons) return hide(); if(!at) requestAnimationFrame(show); at=[e.clientX,e.clientY]; });
  view.canvas.addEventListener('pointerleave',()=>{if(!FINGER) hide();});
  view.canvas.addEventListener('wheel',hide); document.getElementById('ctl').addEventListener('click',hide);   // the camera moved under a still cursor: the note is stale
  // a click on whatever has more to say opens the panel, a drag does not; on a phone the tap brings the note, a sheet at the bottom,
  // and a tap on its last line the panel, on a word its meaning, anywhere else on it closes it
  view.canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
  view.canvas.addEventListener('click',e=>{ if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5) return;
    const [x,y]=view.at(e.clientX,e.clientY); tapped=[markAt(x,y),x,y]; if(!FINGER&&x>=0&&y>=0&&x<200&&y<132&&note(x,y).includes('class="more"')) open(...tapped); });
  tip.addEventListener('click',e=>{ if(e.target.className==='more') open(...tapped); else if(!e.target.closest('dfn')) hide(); });
  note.mark=markAt;   // for measure.js
  return note;
})();
});
