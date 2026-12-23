// Runner. Every file hands its code to part() (index.html); the source text comes back from the function's toString,
// which works from file:// where fetch does not. Each "// ----------" section runs as a script and a task of its own, so
// the page paints between them: it never freezes for the whole draw, and the bar says what is being worked out.
// Sections share globals like one script would, but a section may use only what earlier sections define.
const body=f=>{const t=f.toString(); return t.slice(t.indexOf('{')+1,t.lastIndexOf('}'));};
const section=(()=>{
  const steps=PARTS.map(body).join('\n').split(/\n(?=\/\/ -{10} )/), name=s=>(s.match(/^\/\/ -{10} ([^(\n-]*)/m)?.[1]||'').trim();
  const box=document.getElementById('load'), bar=box.querySelector('i'), says=box.querySelector('span'), t0=performance.now(), took=[]; let k=0;
  // a message-channel task lets the page paint between steps and, unlike requestAnimationFrame, keeps running in a hidden tab
  const next=new MessageChannel();
  next.port1.onmessage=()=>{ const s=document.createElement('script'), t=performance.now(); s.textContent=steps[k]; document.body.append(s);
    took.push(`${name(steps[k++])||'header'} ${Math.round(performance.now()-t)}`);
    if(k<steps.length){says.textContent=name(steps[k]); bar.style.width=100*k/steps.length+'%'; next.port2.postMessage(0); return;}
    bar.style.width='100%'; box.className='done'; console.log(`map drawn in ${Math.round(performance.now()-t0)} ms; ${took.join(' | ')}`); };
  addEventListener('load',()=>next.port2.postMessage(0));
  return n=>steps.find(s=>name(s)===n);   // render/terrain.js builds its workers from these
})();
