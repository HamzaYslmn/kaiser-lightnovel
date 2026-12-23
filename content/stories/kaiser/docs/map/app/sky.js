part(function(){
// ---------- sky islands ----------
// Neba Stena and the fragments (SKY, data/wild.js), hanging over the map. What says that they fly: every isle has a height of
// its own, with its shadow that far off to the southeast, and rises and sinks in its own time. They are pictures of their own
// over the marks, moved by CSS alone (map.css), so neither the ground nor the marks are drawn again for them, and what is out of
// sight or switched off stands still. The rocks are carved in app/carve.js and carry only what the wiki
// lets live up there: moss, ivy, small white birds. No trees, no water, no soil.
{
  // [rock, x, y: its middle, w: its width, up: how high it hangs, s: seconds it takes to rise and sink], in half widths of its cluster
  const NEBA=[['a',-.84,-.22,.5,1.1,9],['main',-.14,.14,1.5,.95,13],['b',.76,.34,.58,.75,10],['c',-.78,.62,.34,.6,8],['d',.44,.84,.26,.45,7],['a',-.42,.98,.13,.4,6],['c',.5,-.3,.15,1.2,7]];
  // half a cluster's width in map units: they lie on the map at their true size, like the ground. Neba Stena is as wide as the hollow it rose from (render/features.js)
  const HALF={main:1.25,small:.4};
  const el=(to,cls,css='',tag='div')=>{const e=document.createElement(tag); e.className=cls; e.style.cssText=css; to.append(e); return e;};
  const box=(x,y,w,h)=>`left:${x-w/2}em;top:${y-h/2}em;width:${w}em;height:${h}em;`;
  const clusters=SKY.map(({x,y,size},j)=>{ const main=size==='main', units=HALF[size], q=rng(400+j), root=el(document.getElementById('world'),'sky');
    const isles=(main?NEBA:[['abcd'[j%4],0,0,1.7,.95,10]]).map(i=>[...i,`animation-duration:${i[5]}s;animation-delay:${-i[5]*q()}s`]);
    for(const [,a,b,w,up,,beat] of isles) el(root,'shade',box(a+.6*up,b+.74*up,1.05*w,.5*w)+beat);   // the shadows first: they lie on the ground, under every isle
    const picture=(name,cls,css)=>{const img=el(root,cls,css,'img'); img.alt=''; CARVED.then(urls=>img.src=urls[name]);}, [first,cx,cy,cw]=isles.find(i=>i[0]==='main')||isles[0];
    // the ring of cloud passes behind the rocks and before them
    const cloud=half=>picture('cloud-'+half,'cloud',box(cx,cy,1.72*cw,1.72*cw));
    cloud('back'); for(const [rock,a,b,w,,,beat] of isles) picture(rock,'isle',box(a,b,w,w)+beat); cloud('front');
    if(main){const ring=el(el(root,'flock'),'ring'); for(let k=0;k<9;k++){const a=.5*k+.35*q(), r=.62+.26*q(); el(ring,'bird',`left:${r*Math.cos(a)}em;top:${r*Math.sin(a)}em`);}}
    // the mark keeps its note and its place in the search; its icon gives way to the picture (marks.js), and the name moves out to the picture's edge
    const mark=MARKS.find(m=>m.x===x&&m.y===y); mark.pictured=true; mark.r=units; if(mark.name) Object.assign(mark.name,{x:x+units,dx:.1});
    CARVED.then(urls=>mark.svg=`<image href="${urls[first]}" x="-1.1" y="-1.1" width="2.2" height="2.2"/>`,()=>{mark.pictured=false; view.redraw();});   // the side panel and the search show the isle itself; where it cannot be drawn the mark keeps its icon
    return {x,y,mark,units,root}; });
  // every paint puts them where the marks are; between paints they slide with the world. The first paints come before the pictures are carved and before marks.js, whose switches this needs
  let carved=false; CARVED.then(()=>{carved=true; view.redraw();});
  view.layers.push((_,cam)=>{ for(const {x,y,mark,units,root} of clusters){ const above=1-cam.near(8,14); root.style.opacity=above;   // closer than that the eye is under them
    root.hidden=!(above&&carved&&typeof SHOW==='object'&&visible(mark)&&cam.sees(around(x,y,units+3))); if(root.hidden) continue;
    Object.assign(root.style,{left:(cam.X+x*cam.k)/cam.dpr+'px',top:(cam.Y+y*cam.k)/cam.dpr+'px',fontSize:units*cam.k/cam.dpr+'px'}); root.classList.toggle('near',cam.detail>=3); } });
}
});
