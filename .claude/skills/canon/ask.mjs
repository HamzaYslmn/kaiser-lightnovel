// What has already been said about a thing: the user's own words from every past session of this project, then the docs and
// the chapters. node .claude/skills/canon/ask.mjs hortlak "mana taşı|crystal|stone" : a line must hold every pattern (regex, i).
import {createReadStream, existsSync, readdirSync, readFileSync} from 'fs';
import {createInterface} from 'readline';
import {homedir} from 'os';
import {join, relative, resolve} from 'path';
import {fileURLToPath} from 'url';

const root=resolve(fileURLToPath(import.meta.url),'../../../..'), low=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const want=process.argv.slice(2).map(p=>new RegExp(low(p),'u')); if(!want.length){console.error('usage: ask.mjs PATTERN [PATTERN...]'); process.exit(1);}
const hit=s=>{const t=low(s); return want.every(p=>p.test(t));};

console.log('== THE USER SAID (newest first; a later word overrules an earlier one)');
const dir=join(homedir(),'.claude/projects',root.replace(/[^A-Za-z0-9]/g,'-')), said=new Map();
for(const f of existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.jsonl')):[]) for await(const line of createInterface({input:createReadStream(join(dir,f))})){
  let o; try{o=JSON.parse(line);}catch{continue;}
  if(o.type!=='user'&&o.type!=='queue-operation'||o.isMeta||o.isSidechain||o.isCompactSummary) continue;
  let c=o.message?.content??o.content; if(Array.isArray(c)) c=c.filter(x=>x.type==='text').map(x=>x.text).join('\n'); if(typeof c!=='string') continue;
  c=c.replace(/<(system-reminder|task-notification|side-sessions-event|agent-message|cross-session-message|command-[a-z]+|local-command-[a-z]+)[\s\S]*?<\/\1>/g,'').trim();
  if(!c||/^(Background \(from the session|This session is being continued|Base directory for this skill|\[SYSTEM NOTIFICATION|Another Claude session|<cross-session)/.test(c)||!hit(c)) continue;
  const key=low(c).slice(0,200); if(!said.has(key)||said.get(key)[0]>o.timestamp) said.set(key,[o.timestamp??'',f.slice(0,8),c]); }
for(const [at,f,c] of [...said.values()].sort((a,b)=>a[0]<b[0]?1:-1)){   // the sentences that hold a pattern, with one on each side
  const s=c.split(/(?<=[.!?])\s+|\n+/), keep=new Set(); s.forEach((x,i)=>{if(want.some(p=>p.test(low(x)))) for(const j of [i-1,i,i+1,i+2]) if(s[j]) keep.add(j);});
  console.log(`\n${at.slice(0,16)} ${f}\n  ${[...keep].sort((a,b)=>a-b).map(i=>s[i]).join(' ').slice(0,1500)}`); }

const show=(title,base,re)=>{ console.log(`\n== ${title}`); if(!existsSync(base)) return;
  for(const e of readdirSync(base,{recursive:true,withFileTypes:true})) if(e.isFile()&&re.test(e.name)&&!/[\\/]made$/.test(e.parentPath)){ const p=join(e.parentPath,e.name), lines=readFileSync(p,'utf8').split('\n');
    lines.forEach((l,i)=>{if(want.some(q=>q.test(low(l)))&&hit(lines.slice(Math.max(0,i-2),i+3).join(' '))) console.log(`${relative(root,p).replaceAll('\\','/')}:${i+1}: ${l.trim().slice(0,260)}`);}); } };
show('DOCS',join(root,'content/stories/kaiser/docs'),/\.(md|js)$/);
show('CHAPTERS',join(root,'content/stories/kaiser/chapters'),/\.mdx$/);
