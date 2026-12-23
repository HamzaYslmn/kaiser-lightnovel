// Makes the map's texts from the wiki, so that each is written once, in a .md file. After changing one, or map/data/, run: node build.mjs (writes map/made.js)
//   > **Blood-wolf / blood-wolves:** What it is.    on any page: a word the map explains, with its other forms -> TERMS
//   ### Tundra `ice_tundra`, then - Label: text     in world/grounds.md: a kind of ground -> GROUNDS
//   - **Rudnik:** text, then - Label: text        in places/: a place on the map -> its words, by its name in map/data/
//   location: "..."                                 at the head of a chapter: where Kaiser is when it ends -> KAISER
//   ## Name, then - Size:, - Mana:, - Habitat: ...   in bestiary/: a creature -> the table in bestiary/index.md, and all its fields -> SHEETS
// It stops at a word explained twice, at any such line it cannot read whole, at a creature whose fields are missing or out of order and at
// a place in map/data/ that names what does not exist, and then writes nothing.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
const root=import.meta.dirname+'/', read=f=>readFileSync(root+f,'utf8').replace(/\r\n/g,'\n'), fail=why=>{throw new Error(why);};
const plain=(text,where)=>{ const t=text.replace(/\n(> | +)/g,' ').trim(); return !t||/[*`<>[\]]/.test(t)?fail(`${where}: empty, or not plain text: "${t}"`):t; };

const terms={}, owner={};
for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.md')).sort()){ const page=read(file);
  for(const [quote] of page.matchAll(/^ *>.*(?:\n(?!#).+)*/gm)){ const [,names,says]=quote.match(/^> \*\*([^*]+):\*\*(.*(?:\n> .+)*)$/)||[];
    if(!names){ if(/^ *> *\*\*[^*.]+\*\*/.test(quote)) fail(`${file}: not "> **Word:** text": ${quote}`); continue; }   // any other quote
    const forms=names.toLowerCase().split(' / ');
    for(const f of forms) owner[f]=owner[f]?fail(`"${f}" is explained in ${owner[f]} and again in ${file}`):file;
    terms[forms.join('|')]=plain(says,`${file}, ${names}`); }}

const LISTS={'Kinds of going':'GOING','Living ground':'BIOMES','Dead Land':'WASTES','Relief':'RELIEF','Hearts':'HEARTS'}, LABELS=['tint','means','about','way','going','life','look'], grounds={};
for(const part of read('world/grounds.md').split(/^## /m).slice(1)){ const title=part.split('\n')[0], list=grounds[LISTS[title]??fail(`grounds.md: unknown part "${title}"`)]={};
  for(const entry of part.split(/^### /m).slice(1)){ const [,name,key]=entry.match(/^(.+) `(\w+)`\n/)??fail(`grounds.md: no key in "${entry.split('\n')[0]}"`), g={name};
    const rest=entry.replace(/^.*\n/,'').replace(/^- (\w+): (.+(?:\n +.+)*)/gm,(_,label,text)=>{ const l=label.toLowerCase(); if(!LABELS.includes(l)) fail(`grounds.md, ${name}: unknown label "${label}"`);
      if(l!=='look') g[l]=plain(text,`grounds.md, ${name}`); return ''; }).trim();
    if(rest) fail(`grounds.md, ${name}: not "- Label: text": ${rest}`);
    if(g.way&&!grounds.GOING[g.way]) fail(`grounds.md, ${name}: no such going "${g.way}"`);
    const {GOING,HEARTS,...lands}=grounds; if((list===GOING||list===HEARTS?[list]:Object.values(lands)).some(l=>l[key])) fail(`grounds.md: two grounds with the key ${key}`);
    list[key]=title==='Kinds of going'?[name,g.tint,g.means]:g; }}

// what the hand-written places point at must be there
const LISTED='REALMS,TOWNS,FORTS,VILLAGES,DOMES,RESOURCES,NATURE,WILD,DEEP,SKY,MIRES,ROUTES,LANES,BOATS,TRAFFIC,TRAILS,REGIONS,CONTINENTS,SEAS,RIVERS,LAKES';
const data=new Function(readdirSync(root+'map/data').map(f=>read('map/data/'+f)).map(t=>t.slice(t.indexOf('{')+1,t.lastIndexOf('}'))).join('\n')+`\nreturn {${LISTED}};`)();
// The words of the places are in places/, "- **Name:** text" with "  - Label: text" lines under it; the marks they belong to are in
// map/data/, by the same name (a footpath by its two ends, a traveller by who and where). Each page serves these lists:
const PAGES={settlements:['TOWNS','FORTS','VILLAGES'],domes:['DOMES'],goods:['RESOURCES'],sights:['NATURE','WILD','DEEP','SKY','MIRES'],ways:['ROUTES','LANES','BOATS','TRAILS','TRAFFIC'],lands:['REALMS','CONTINENTS','SEAS','RIVERS','LAKES']};
const SAYS='means,what,local,en,known,seen,going,guard,crops,herds,wild,ore,mana,stone,water,game,fish,makes,sells,buys'.split(','), told={};
const keyOf=p=>p.name??(p.who?`${p.who}, ${p.on}`:`${p.stops[0]} – ${p.stops.at(-1)}`);
for(const [page,lists] of Object.entries(PAGES)){ const file=`places/${page}.md`, words={}, used=new Set();
  const rest=read(file).replace(/^[^]*?\n(?=## )/,'').replace(/^- \*\*([^*]+):\*\*(.*(?:\n  (?!- ).+)*)((?:\n  - .+(?:\n    .+)*)*)/gm,(_,name,note,lines)=>{ const w=words[name]=words[name]?fail(`${file}: ${name} is there twice`):{};
    if(note.trim()) w.note=plain(note,`${file}, ${name}`);
    for(const line of lines.split(/\n  - /).slice(1)){ const [,label,text]=line.match(/^(\w+): ([^]+)$/)??fail(`${file}, ${name}: not "- Label: text": ${line}`), l=label.toLowerCase();
      if(!SAYS.includes(l)||w[l]) fail(`${file}, ${name}: unknown or repeated label "${label}"`); w[l]=plain(text,`${file}, ${name}`); } return ''; });
  if(/^ *- |\*\*/m.test(rest)) fail(`${file}: not "- **Name:** text": ${rest.match(/^.*(?:- |\*\*).*$/m)[0]}`);
  for(const list of lists){ told[list]={}; for(const p of Object.values(data[list])){ const name=keyOf(p), w=words[name]; if(!w){ if(p.note) continue; fail(`${file}: "${name}" is on the map (${list}) but not here`); }
    for(const l in w) if(l in p) fail(`"${name}": ${l} is in ${file} and again in map/data`); told[list][name]=w; Object.assign(p,w); used.add(name); } }
  for(const name in words) if(!used.has(name)) fail(`${file}: "${name}" has no mark in map/data`); }
const known=(list,key,of,what)=>{ if(key!==undefined&&!(list instanceof Set?list.has(key):key in list)) fail(`map/data: ${of} names the ${what} "${key}", which does not exist`); };
const homes=[...data.TOWNS,...data.FORTS,...data.VILLAGES], places=new Set();
for(const {name,x,y} of [...homes,...data.WILD,...data.DEEP,...data.RESOURCES,...data.NATURE]){ if(places.has(name)||!(x>=0&&y>=0)) fail(`map/data: "${name}" is there twice or has no x, y`); places.add(name); }
for(const {name,kind,what} of data.NATURE){ const w=what.toLowerCase().split(' and ')[0]; if(!kind&&!owner[w]&&!owner[w.replace(/s$/,'')]) fail(`map/data/nature.js: "${name}" has no kind, and no page explains "${w}"`); }   // its symbol, or a creature with a picture
for(const p of homes) known(data.REALMS,p.realm??'(none)',p.name,'realm');
for(const d of data.DOMES){ known(data.REALMS,d.realm,d.name,'realm'); known(grounds.HEARTS,d.heart,d.name,'heart');
  for(const b of [d.biome??'(none)',d.second]) known(grounds.BIOMES,b,d.name,'ground'); for(const w of [d.way,d.laid]) known(grounds.GOING,w,d.name,'going'); }
const ways=new Set([...data.ROUTES,...data.LANES,...data.BOATS].map(w=>w.name));
for(const w of [...data.ROUTES,...data.LANES,...data.TRAILS]) for(const s of w.stops) if(!Array.isArray(s)&&!ways.has(s)) known(places,s,w.name??w.stops[0],'stop');
for(const b of data.BOATS) for(const s of [b.from,b.to]) known(places,s,b.name,'stop');
for(const t of data.TRAFFIC) known(ways,t.on,t.who,'way');

// An entry's fields as the side panel shows them: [label, html], a line for each point under it and for each row of a table.
const sheetOf=part=>part.split(/^- (?=[A-Z][^:\n]*:)/m).slice(1).map(f=>{ const [,label,text]=f.split(/\n\n(?! )/)[0].match(/^([^:]+):([^]*)$/);
  return [label,text.replace(/\n +\|[-:| ]+\|(?=\n|$)/g,'').replace(/\n +\| (.+) \|(?=\n|$)/g,(_,row)=>`\n  - ${row.replace(/ \| /g,' · ')}`).split(/\n +- /)
    .map(t=>t.replace(/\s*\(\[§\d+\]\([^)]+\)\)|[,;]?\s*\[§\d+\]\([^)]+\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/[*`]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean).join('<br>')]; });
// The creatures. Each entry has the fields of MUST, each once and all in the order of ORDER, its own extras last, and a bold name for each trick on its Magic line. The table in
// bestiary/index.md is made from them. Where one lives comes from its marks in map/data/ and from the places its Habitat line names;
// a creature with neither is listed as having no place yet.
const ORDER=['What','Looks','Size','Mana','Habitat','Food','Habits','Crystal','Magic','Danger','Parts'], MUST=['Size','Mana','Habitat','Magic','Danger','Parts'];
const NOT_ONE=['Mundane beasts','Mounts and draught by region'], roster=[], dash=t=>t.replace(/\r/g,'').replace(/\s+/g,' ');
const marks=[...data.NATURE,...data.WILD,...data.DEEP].map(p=>({...p,says:`${p.name} ${p.what??''}`.toLowerCase(), dome:data.DOMES.find(d=>Math.hypot(d.x-p.x,d.y-p.y)<d.r)?.name}));
const NAMED=[...new Set(['Dead Land','Sky Islands','Volna','north continent',...Object.values(data.REALMS).map(r=>r.name),...data.DOMES.map(d=>d.name),...data.REGIONS.map(r=>r[0]),...homes.map(p=>p.name),...data.LAKES.map(p=>p.name),...data.RESOURCES.map(p=>p.name)])];
for(const file of readdirSync(root+'bestiary').filter(f=>f!=='index.md')) for(const part of read('bestiary/'+file).split(/^## /m).slice(1)){
  const [,name,,turkish='']=part.match(/^([^(\n]+?) *(\((.+)\))?\n/), where=`bestiary/${file}, ${name}`; if(NOT_ONE.includes(name)) continue;
  const field=label=>part.match(new RegExp(`^- ${label}: ?(.*(?:\\n +.*)*)`,'m'))?.[1], need=label=>field(label)??fail(`${where}: no "- ${label}:" line`);
  const flat=t=>dash(t).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*/g,''), bold=t=>[...t.matchAll(/\*\*([^*]+?):?\*\*/g)].map(m=>dash(m[1])).filter(b=>!/\d/.test(b));
  const has=[...part.matchAll(/^- (\w+)/gm)].map(m=>ORDER.indexOf(m[1])), at=has.map(i=>i<0?99:i); MUST.forEach(need);
  if(has.some((i,k)=>i>=0&&has.indexOf(i)!==k)||at.some((i,k)=>k&&i<at[k-1])) fail(`${where}: its fields are twice there or not in the order ${ORDER.join(', ')}, then the rest`);
  const magic=need('Magic'), tricks=/^none(?! in )/.test(magic)?['none']:bold(magic), home=flat(need('Habitat')); if(!tricks.length) fail(`${where}: no trick in bold on its Magic line`);
  const words=[...(part.match(/^> \*\*([^*]+):\*\*/m)?.[1].split(' / ')??[]),name].map(w=>w.toLowerCase()), called=new RegExp(`\\b(${words.join('|')})(e?s)?\\b`);
  const live=marks.filter(m=>called.test(m.says)).map(m=>m.dome??m.name), told=NAMED.filter(n=>home.toLowerCase().includes(n.toLowerCase()));
  roster.push({name,file,turkish:turkish.replace(/\*/g,'')||name,size:bold(need('Size').split(' (')[0]).join(', ')||flat(need('Size')).split(',')[0],mana:flat(need('Mana')).match(/^[\w-]+/)[0],tricks:tricks.join(', '),home:home.split(/[;.(]|, (?=thickest)/)[0].trim(),
    sheet:words.some(w=>owner[w])&&sheetOf(part),
    places:/^everywhere/.test(home)?['everywhere']:[...new Set([...live,...told])], marked:live.length>0}); }
roster.sort((a,b)=>a.name.localeCompare(b.name));
const lost=roster.filter(c=>!c.places.length).map(c=>c.name), link=c=>`[${c.name}](${c.file})`;
const table=`**No place yet:** ${lost.join(', ')||'none'}.\n\n| Creature | Turkish | Size | Mana | Magic | Habitat | Places |\n|---|---|---|---|---|---|---|\n`+roster.map(c=>`| ${[link(c),c.turkish,c.size,c.mana,c.tricks,c.home,c.places.join(', ')||'**none yet**'].join(' | ')} |`).join('\n')+'\n';
const index=read('bestiary/index.md'), MADE=/(<!-- made by build\.mjs -->\n)[\s\S]*?(\n<!-- end -->)/; if(!MADE.test(index)) fail('bestiary/index.md: no room for the table');

// Where Kaiser is when a chapter ends: location: "Hunters' camp", a place on the map, or "74.83, 47.85 | What it is" -> KAISER.
// Chapters 1 and 2 are not in this world.
const kaiser=[], spots=[...homes,...data.WILD,...data.DEEP,...data.RESOURCES,...data.NATURE];
for(const n of readdirSync(root+'../chapters').map(f=>+f.match(/^chapter(\d+)\.mdx$/)?.[1]).filter(n=>n>2).sort((a,b)=>a-b)){
  const stamp=read(`../chapters/chapter${n}.mdx`).match(/^location: "(.+)"$/m)?.[1]??fail(`chapter${n}.mdx: no location: "..." line`), [,x,y,about]=stamp.match(/^([\d.]+), ([\d.]+) \| (.+)$/)??[];
  const at=x?{name:about,x:+x,y:+y,guess:true}:spots.find(p=>p.name===stamp)??fail(`chapter${n}.mdx: "${stamp}" is not a place on the map`), last=kaiser.at(-1);
  if(last?.name===at.name) last.to=n; else kaiser.push({from:n,to:n,name:at.name,x:at.x,y:at.y,guess:at.guess}); }

writeFileSync(root+'bestiary/index.md',index.replace(MADE,(_,a,b)=>a+table+b));
const made={TERMS:terms,...grounds,TURKISH:Object.fromEntries(roster.map(c=>[c.name,c.turkish])),SHEETS:Object.fromEntries(roster.filter(c=>c.sheet).map(c=>[c.name,c.sheet])),KAISER:kaiser};
writeFileSync(root+'map/made.js',`part(function(){\n// ---------- made ----------\n// Made from the wiki by docs/build.mjs. Do not edit: change the .md and run it again.\n${Object.entries(made).map(([name,texts])=>`const ${name}=${JSON.stringify(texts)};`).join('\n')}\nconst GROUNDS={...BIOMES,...WASTES,...RELIEF};\n// ---------- told ----------\nfor(const [list,words] of [${Object.entries(told).map(([list,words])=>`[${list},${JSON.stringify(words)}]`).join(',\n')}]) for(const p of Object.values(list)) Object.assign(p,words[(${keyOf})(p)]);\n});\n`);
console.log(`${Object.keys(terms).length} terms, ${Object.keys(grounds.BIOMES).length+Object.keys(grounds.WASTES).length} grounds, ${roster.length} creatures\nNo place yet: ${lost.join(', ')||'none'}`);

// what lies round him, for whoever writes the next chapter
const now=kaiser.at(-1), off=p=>Math.hypot(p.x-now.x,p.y-now.y), near=(list,n)=>list.filter(p=>p.name!==now.name).sort((a,b)=>off(a)-off(b)).slice(0,n)
  .map(p=>`  ${Math.round(off(p)*20)} km ${['E','SE','S','SW','W','NW','N','NE'][Math.round(Math.atan2(p.y-now.y,p.x-now.x)/Math.PI*4+8)%8]}: ${p.name}${p.what?`, ${p.what}`:''}`).join('\n');
console.log(`Kaiser, end of chapter ${now.to}: ${now.name} (${now.x}, ${now.y}), ${data.DOMES.filter(d=>off(d)<d.r).map(d=>`${d.name}, ${off(d)/d.r>.75?'rim':off(d)/d.r>.5?'frontier':'deep'}`).join('; ')||'outside every dome'}
Nearest settlements:\n${near(homes,5)}\nNearest of the rest:\n${near(spots.filter(p=>!homes.includes(p)),8)}`);
