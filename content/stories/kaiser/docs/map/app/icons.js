part(function(){
// ---------- icons ----------
// Every symbol of the map as an SVG string, shared by the marks layer (marks.js) and the legend (legend.js).
const {icon,ICON,volcIcon,cloth,FLAGS,hut,PEN}=(()=>{
  // drawn around (0,0) in icon units, some 11-14 px each on the map: a detail under .1 is lost there. No ids: the legend puts
  // them all in one page. Each people builds differently and in its own colour: humans cream stone under red tiles, dwarves
  // brown steps with a hearth in the gate, elves ivory under green leaf roofs, beastmen ochre hides, Dahran sand and domes.
  // Every shape is a filled silhouette with a dark halo drawn under the fill, so it reads on any ground. The light comes from
  // the northwest, as on the land: lit() on the left of a shape, dim() on its right, both inside the silhouette.
  const INK='#17110d', C='#f3e8cb', SAND='#e6bd70', DW='#a06c3b', DWL='#cf9f65', EL='#6cc077', IVORY='#eef2dc', LEAF='#4f9e52', BS='#dd8d3a',
    TILE='#c25a3c', TURF='#7d9f52', WOOD='#9a6a3e', ROCK='#928a80', BLUE='#62aaf2', TEAL='#7fd6c8', EMBER='#ff9a3c';
  const P_=(d,fill=C,w=.2)=>`<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${+w.toFixed(3)}" stroke-linejoin="round" paint-order="stroke"/>`;
  const F=(d,fill,o=1)=>`<path d="${d}" fill="${fill}"${o<1?` fill-opacity="${o}"`:''}/>`, ink=d=>F(d,'#2a1c14'), lit=(d,o=.42)=>F(d,'#fffbe8',o), dim=(d,o=.3)=>F(d,'#24102a',o);
  const line=(d,w,c=INK)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const drawn=(d,w,c=C,halo=.2)=>line(d,w+halo)+line(d,w,c), at=(x,y,s,svg,turn=0)=>`<g transform="translate(${x} ${y})${turn?` rotate(${turn})`:''}${s===1?'':` scale(${s})`}">${svg}</g>`;
  const oval=(x,y,rx,ry=rx)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;

  // banners: each realm's cloth, drawn with its pole's foot at (x,y). Dwarves hang banners from a crossbar, elves fly
  // a swallowtail, Dahran a long pennant, Volna's riders a tongued flag, the other human realms a plain flag. Beastmen clans have none.
  const CLOTH={flag:'M0 0H.72V.46H0Z',swallow:'M0 0H.86L.66 .23L.86 .46H0Z',hang:'M0 0H.5V.62L.25 .5L0 .62Z',pennant:'M0 0L.9 .21L0 .42Z',tongues:'M0 0H.6L.8 .08L.6 .15L.8 .23L.6 .31L.8 .38L.6 .46H0Z'};
  const star=(x,y,r,f)=>`<path d="M${[...Array(10)].map((_,j)=>{const a=-Math.PI/2+j*Math.PI/5, q=j%2?r*.42:r; return (x+q*Math.cos(a)).toFixed(3)+' '+(y+q*Math.sin(a)).toFixed(3);}).join('L')}Z" fill="${f}"/>`;
  const FLAGS={
    jarn:['hang','#6e4a2a','<path d="M.11 .12L.39 .44M.39 .12L.11 .44" stroke="#f0a43c" stroke-width=".08" stroke-linecap="round"/>'],   // crossed picks
    ozerna:['flag','#b3342a',star(.36,.23,.17,'#f4efe4')],   // the commune's star
    nord:['flag','#d99a2b','<path d="M.36 .09V.37M.22 .37H.5M.14 .14H.58" fill="none" stroke="#1d1c22" stroke-width=".05" stroke-linecap="round"/><path d="M.06 .27H.22L.14 .14ZM.5 .27H.66L.58 .14Z" fill="#1d1c22"/>'],   // the assayer's balance
    ithrien:['swallow','#2e7a4a','<path d="M.12 .23Q.33 .02.56 .23Q.33 .44.12 .23Z" fill="#e8f4dc"/><path d="M.12 .23H.56" stroke="#2e7a4a" stroke-width=".03"/>'],   // the leaf
    most:['flag','#f0ece0','<path d="M0 .23H.72V.46H0Z" fill="#2b80aa"/><path d="M.06 .46V.3Q.36 .04.66 .3V.46H.55V.32Q.36 .16.17 .32V.46Z" fill="#3a2c22"/>'],   // the bridge over two seas
    dahran:['pennant','#5e2a72','<path d="M0 0H.1V.42H0Z" fill="#f2c443"/><circle cx=".25" cy=".21" r=".085" fill="#f2c443"/><circle cx=".45" cy=".21" r=".06" fill="#f2c443"/><circle cx=".61" cy=".21" r=".04" fill="#f2c443"/>']};   // three wells on the caravan line
  const cloth=k=>{const [sh,f,ch]=FLAGS[k]; return `<path d="${CLOTH[sh]}" fill="${f}" stroke="#17110d" stroke-width=".1" stroke-linejoin="round" paint-order="stroke"/>${ch}<path d="${CLOTH[sh]}" fill="none" stroke="#17110d" stroke-width=".035"/>`;};
  const banner=(k,x,y,s=1)=>!FLAGS[k]?'':`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 .02V-.82" stroke="#17110d" stroke-width=".13"/>`
    +(FLAGS[k][0]==='hang'?'<path d="M-.06 -.78H.56" stroke="#17110d" stroke-width=".09"/>':'')+`<g transform="translate(.04 -.8)">${cloth(k)}</g></g>`;

  // ---- the parts settlements are built of; s: size, the halo stays as wide ----
  const house=(x,y,s=1)=>at(x,y,s,P_('M-.44 .34V.04L-.21-.3H.24L.47 .06V.34Z',C,.2/s)+dim('M.02 .06H.47V.34H.02Z',.24)+F('M-.21-.3H.24L.47 .08H.03Z',TILE)+line('M-.44 .06L-.21-.28',.08,TILE)+ink('M-.28 .34V.1h.14v.24Z'));   // gable to the left, tiled roof to the right
  const turret=x=>at(x,0,1,P_('M-.19 .6V-.28H.19V.6Z')+dim('M.04 .6V-.28H.19V.6Z')+P_('M-.28-.24L0-.8L.28-.24Z',TILE)+dim('M0-.8L.28-.24H.05Z')+ink('M-.09 .02h.1v.2h-.1Z'));
  const leafTower=(x,y,s,h,w=.34,top=-.7)=>{const b=+(w*.6).toFixed(2), q=+(w*1.18).toFixed(2); return at(x,y,s,P_(`M${-b} ${h}V-.1H${b}V${h}Z`,IVORY,.2/s)+dim(`M.04 ${h}V-.1H${b}V${h}Z`,.24)   // w: half the roof, top: its tip
    +P_(`M0 ${top}Q${q}-.22 ${w} .06Q0-.1 ${-w} .06Q${-q}-.22 0 ${top}Z`,EL,.2/s)+dim(`M0 ${top}Q${q}-.22 ${w} .06Q${b} 0 .04-.01Z`)+lit(`M0 ${top+.12}Q${-b}-.24 ${-b}-.04Q${-b/2}-.09-.04-.09Q-.1-.32 0 ${top+.12}Z`)+ink(`M-.07 ${Math.min(h,.34)}V.12h.14V${Math.min(h,.34)}Z`));};
  const domed=(x,y,s,h)=>at(x,y,s,P_(`M-.3 ${h}V-.1H.3V${h}Z`,SAND,.2/s)+dim(`M.08 ${h}V-.1H.3V${h}Z`,.26)+P_('M-.32-.08Q-.44-.42 0-.68Q.44-.42.32-.08Z','#fbf0d0',.2/s)+dim('M0-.68Q.44-.42.32-.08H.08Q.2-.4 0-.68Z',.28));
  const tent=(x,y,s=1)=>at(x,y,s,line('M-.12-.5L.05-.28M.12-.5L-.05-.28',.09/s)+P_('M-.44 .34L-.04-.34H.04L.44 .34Z',BS,.2/s)+dim('M.02-.34H.04L.44 .34H.14Z',.34)+lit('M-.03-.32L-.39 .32H-.25Z')+ink('M-.12 .34L0 .02L.12 .34Z'));
  const gem=(x,y,h,w,c,turn=0)=>{const r=n=>+n.toFixed(2), a=r(w*1.3-h), b=r(w*.6); return at(x,y,1,P_(`M0 ${-h}L${w} ${a}V0L0 ${b}L${-w} 0V${a}Z`,c)+lit(`M0 ${-h}L${-w} ${a}V0L${r(-w*.25)} ${r(b*.75)}V${a}Z`,.5)+dim(`M0 ${-h}L${w} ${a}V0L${r(w*.4)} ${r(b*.6)}V${a}Z`,.26),turn);};
  const swanShip=sail=>P_('M-.74 .08Q-.3 .22.3 .16Q.48 .12.46-.12Q.44-.46.62-.5Q.76-.5.82-.32L.66-.32Q.6-.2.66 .02Q.68 .42.34 .48H-.42Q-.68 .4-.74 .08Z',IVORY)+dim('M-.7 .22Q-.1 .36.64 .2Q.6 .44.34 .48H-.42Q-.62 .42-.7 .22Z',.26)+P_('M-.1 .06Q-.54-.4-.08-.84Q.36-.4-.02 .06Z',sail)+dim('M-.08-.84Q.36-.4-.02 .06Q.08-.4-.08-.84Z',.22)+line('M-.07-.6L-.06 .04',.05,'#3f7f4c');   // swan-necked, under a leaf sail

  const some=one=>at(-.52,-.16,.95,one)+at(.52,-.1,.95,one)+at(0,.26,1.05,one);   // a village: a mark stands for the whole place, never for one house

  const ICONS={
    human:{capital:k=>P_('M-.36 .2V-1.05H-.2V-.92H-.08V-1.05H.08V-.92H.2V-1.05H.36V.2Z')+dim('M.1 .2V-.92H.2V-1.05H.36V.2Z')+ink('M-.18-.66h.11v.22h-.11ZM.03-.66h.11v.22H.03Z')
        +P_('M-.66 .6V-.12h.14v.12h.12v-.12h.16v.12h.12v-.12h.24v.12h.12v-.12h.16v.12h.12v-.12h.14V.6Z','#e3d3a8')+dim('M-.66 .6V.44H.66V.6Z',.2)+ink('M-.18 .6V.34A.18 .18 0 0 1 .18 .34V.6Z')+turret(-.76)+turret(.76)+banner(k,0,-1.05,1.7),   // walled keep between two towers
      town:()=>P_('M-.17 .2V-.44H.17V.2Z')+dim('M.04 .2V-.44H.17V.2Z')+P_('M-.25-.4L0-.88L.25-.4Z',TILE)+dim('M0-.88L.25-.4H.05Z')+house(-.5,.04,.86)+house(.5,.02,.86)+house(0,.22,.94),   // roofs round a spire
      watch:k=>P_('M-.2 .5L-.15-.14H.15L.2 .5ZM-.3-.14V-.5H-.16V-.4H-.08V-.5H.08V-.4H.16V-.5H.3V-.14Z','#d9c7a2')+dim('M.04 .5V-.14H.15L.2 .5ZM.08-.14V-.5V-.4H.16V-.5H.3V-.14Z')+ink('M-.07 .5V.28h.13V.5ZM-.05 .1V-.06h.09V.1Z')+banner(k,0,-.46,1),   // lone watchtower
      fort:k=>P_('M-.6 .5V-.5h.11v.12h.1v-.12h.12v.2h.54v-.2h.12v.12h.1v-.12h.11V.5Z','#d9c7a2')+dim('M.27 .5V-.5h.12v.12h.1v-.12h.11V.5ZM-.33 .5V-.38h.06v.08H-.2V.5Z')+ink('M-.13 .5V.2a.13 .13 0 0 1 .26 0V.5ZM-.48-.14h.08v.18h-.08Z')+banner(k,0,-.3,1),
      village:()=>some(house(0,0))},
    dwarf:{capital:k=>P_('M-1 .6L-.94-.12H-.72L-.68-.34H-.46L-.42-.56H.42L.46-.34H.68L.72-.12H.94L1 .6Z',DW)+dim('M.3-.56H.42L.46-.34H.68L.72-.12H.94L1 .6H.6V-.2H.3Z')+line('M-.9-.07H-.72M-.64-.29H-.46M-.38-.51H.3',.08,DWL)   // stepped stone hall front
        +P_('M-.58 .6V-.02H-.35V.6ZM.35 .6V-.02H.58V.6Z',DWL)+P_('M-.66-.2H.66V.02H-.66Z',DWL)+dim('M.5 .6V.02H.58V.6ZM-.43 .6V.02H-.35V.6ZM-.66-.04H.66V.02H-.66Z')+ink('M-.25 .6V.12H.25V.6ZM0-.18L.09-.09L0 0L-.09-.09Z')+F('M-.13 .6V.26H.13V.6Z',EMBER)+banner(k,0,-.56,1.7),   // two pillars under a heavy lintel, the hearth in the gate
      fort:k=>P_('M-.52 .5L-.33 .06V-.24H-.41V-.5H-.14V-.37H.14V-.5H.41V-.24H.33V.06L.52 .5Z',DW)+dim('M.14 .5V-.5H.41V-.24H.33V.06L.52 .5Z')+line('M-.35-.44H-.2M-.28 .02H.28',.08,DWL)+ink('M-.16 .5V.12H.16V.5Z')+F('M-.07 .5V.24H.07V.5Z',EMBER)+banner(k,0,-.5,1),   // squat keep: battered base, two heavy merlons, lintelled gate
      village:()=>some(P_('M.16-.14V-.42H.31V-.14Z',ROCK)+P_('M-.4 .34V.04H.4V.34Z',DWL)+dim('M.14 .34V.04H.4V.34Z')+P_('M-.5 .1L-.32-.24H.32L.5 .1Z',TURF)+dim('M.12-.24H.32L.5 .1H.18Z')+ink('M-.12 .34V.14H.1V.34Z'))},   // stone longhouses, turf roofs, chimneys
    elf:{capital:k=>leafTower(0,-.08,1,.6,.26,-.97)+[-.44,.44].map(x=>leafTower(x,.1,1,.5,.21,-.76)).join('')+[-.8,.8].map(x=>leafTower(x,.32,1,.28,.18,-.5)).join('')+P_('M-.3 .6V.42Q-.26 .22 0 .12Q.26 .22.3 .42V.6Z',IVORY)+dim('M.12 .6V.18Q.28 .26.3 .42V.6Z',.24)+ink('M-.12 .6V.42Q-.1 .32 0 .27Q.1 .32.12 .42V.6Z')+banner(k,0,-1.05,1.7),   // one hall among five tall spires
      fort:k=>leafTower(0,0,1,.55)+banner(k,0,-.7,1),   // green tower
      village:()=>some(P_('M.14 .36V.1h.1V.36Z',WOOD)+P_(oval(.19,-.1,.28,.28),LEAF)+lit('M.0-.12Q.02-.32.2-.32Q.1-.2.1-.1Z',.3)+leafTower(-.16,.06,.66,.42)),   // leaf-roofed houses, each beside its tree
      enclave:()=>leafTower(.46,.1,1,.38)+house(-.3,.12,1.08),   // one roof of each people
      port:()=>swanShip('#9fdc9b')},   // swan-prowed ship under a leaf sail
    beast:{gather:()=>tent(-.52,.05,.86)+tent(.52,.05,.86)+tent(0,.06,1.16),   // a ring of tents
      village:()=>some(tent(0,0)),   // hide tents
      port:()=>P_('M-.02 .1V-.7Q.4-.4.52 .02Z','#f0e0b8')+dim('M-.02 .1V-.7Q.1-.3.52 .02Z',.16)+P_('M-.8 .06Q-.4 .22 0 .22T.8 .06Q.62 .48.3 .48H-.3Q-.62 .48-.8 .06Z',BS)+dim('M-.7 .24Q0 .42.7 .24Q.56 .48.3 .48H-.3Q-.56 .48-.7 .24Z')}};   // canoe under a hide sail
  ICONS.desert={capital:k=>domed(0,-.29,1.12,.5)+ink('M-.16-.24Q-.15-.36-.09-.4Q-.03-.36-.02-.24V-.1H-.16Z')+P_('M-.66 .6V-.02h.2v.09h.16v-.09h.6v.09h.16v-.09h.2V.6Z',SAND)+dim('M-.66 .6V.44H.66V.6Z',.2)+ink('M-.17 .6V.36Q-.14 .22 0 .14Q.14 .22.17 .36V.6Z')+domed(-.78,.06,.76,.71)+domed(.78,.06,.76,.71)+banner(k,0,-1.04,1.7),   // three domes behind a wall
    village:()=>some(P_('M-.06 .1V-.26H.36V.1Z',SAND)+dim('M.2 .1V-.26H.36V.1Z')+P_('M-.44 .34V-.02H.2V.34Z','#f0cd85')+P_('M.2 .34V.1H.46V.34Z',SAND)+dim('M.04 .34V-.02H.2V.34ZM.34 .34V.1H.46V.34Z')+ink('M-.3 .34V.12h.15v.22Z'))};   // flat-roofed mud houses, one over the other
  const icon=(p,kind,rk)=>(ICONS[p]?.[kind]||ICONS.human[kind]||ICON[kind])(rk);

  // ---- beasts and sights, one colour each ----
  const leaf=(x,y,turn,c,s=1)=>at(x,y,s,P_('M0 0Q.22-.16 0-.46Q-.22-.16 0 0Z',c,.2/s)+dim('M0 0Q.22-.16 0-.46Z',.24),turn);
  const DOME='M-.54 .04Q-.5-.46 0-.48Q.5-.46.54 .04Q0 .16-.54 .04Z', LUMP='M-.3 .2L-.34-.04L-.12-.24L.16-.2L.34 .02L.26 .2Z';
  const domeShade=dim('M.1-.46Q.5-.4.54 .04Q.36 .1.2 .1Q.34-.2.1-.46Z')+lit('M-.42-.06Q-.38-.34-.1-.38Q-.24-.24-.26-.05Z');
  const GLYPH={
    hoof:c=>P_('M-.05 .3Q-.24 .4-.38 .26Q-.56-.2-.16-.5Q-.02-.36-.05 .3ZM.05 .3Q.24 .4.38 .26Q.56-.2.16-.5Q.02-.36.05 .3Z'+oval(-.22,.5,.09,.06)+oval(.22,.5,.09,.06),c)+dim('M.16-.5Q.56-.2.38 .26Q.3 .35.2 .35Q.38-.1.16-.5Z')+lit('M-.36 .16Q-.46-.16-.2-.38Q-.3-.1-.26 .2Z'),
    antler:c=>drawn('M-.1-.02Q-.5-.06-.46-.52M.1-.02Q.5-.06.46-.52M-.42-.2L-.2-.4M.42-.2L.2-.4M-.34-.1L-.6-.2M.34-.1L.6-.2',.09,c)+P_('M-.12-.08H.12L.32-.02L.17 .1L.08 .46Q0 .54-.08 .46L-.17 .1L-.32-.02Z',c)+dim('M.02-.08H.12L.32-.02L.17 .1L.08 .46L.02 .5Z')+ink(oval(-.09,.12,.035,.05)+oval(.09,.12,.035,.05)),   // a stag's head
    wing:c=>P_('M-.62 .42Q-.62-.02-.3-.26Q.02-.48.62-.46Q.58-.28.42-.22Q.5-.18.48-.1Q.38 0 .26 .01Q.32 .06.28 .12Q.16 .2.04 .18Q.08 .26-.02 .3Q-.4 .28-.62 .42Z',c)+dim('M.42-.22Q.5-.18.48-.1Q.38 0 .26 .01Q.32 .06.28 .12Q.16 .2.04 .18Q.08 .26-.02 .3Q-.4 .28-.62 .42Q-.3 .04.42-.22Z')+lit('M-.5 .1Q-.42-.12-.2-.24Q0-.36.3-.38Q-.2-.24-.5 .1Z')+line('M.36-.2Q.1-.16-.1-.04M.2 .02Q-.02 .04-.2 .13',.05),
    husk:c=>drawn('M-.14-.1L-.34-.52L-.5-.14M-.16 0L-.48-.34L-.68 .16M-.16 .1L-.5-.02L-.64 .46M-.12 .18L-.3 .2L-.36 .58M.14-.1L.34-.52L.5-.14M.16 0L.48-.34L.68 .16M.16 .1L.5-.02L.56 .22M.12 .18L.3 .2L.36 .58',.065,c,.17)+P_(oval(0,-.12,.17,.16)+oval(0,.24,.24,.27),c)+dim('M0-.28A.17 .16 0 0 1 .05 .03Q.24 .06.24 .24Q.22 .5 0 .51Z')+ink('M-.03-.22L.06-.1L0 .02L.08 .16L.01 .38L-.05 .14L-.01 .02Z'),   // a shed spider's skin, split down the back, one leg broken
    lizard:c=>drawn('M-.3 .06L-.34 .36H-.44M.1 .06L.16 .36H.06',.09,c,.18)+P_('M.64-.2Q.62-.06.36 .02Q.26 .2-.06 .2Q-.36 .2-.42 .32Q-.48 .5-.24 .5Q-.5 .62-.62 .42Q-.7 .1-.36-.06Q-.06-.22.18-.16Q.26-.34.46-.32Q.62-.32.64-.2Z',c)+dim('M.64-.2Q.62-.06.36 .02Q.26 .2-.06 .2Q-.36 .2-.42 .32Q-.48 .5-.24 .5Q-.5 .62-.6 .4Q-.52 .12-.1 .1Q.3 .08.64-.2Z')+line('M-.3 .0L-.22-.1L-.12-.05L-.02-.15L.08-.08',.05)+ink(oval(.42,-.21,.04)),   // in profile, tail curled
    shell:c=>P_('M.36-.02Q.4-.24.56-.2Q.7-.12.62 .04Q.52 .16.4 .2ZM-.42 .2H-.2V.4H-.4ZM.12 .2H.34V.4H.16Z',c)+P_('M-.58 .24Q-.52-.38-.04-.4Q.42-.38.46 .24Z',c)+dim('M.04-.4Q.42-.36.46 .24H.18Q.24-.14.04-.4Z')+line('M-.22 .2L-.3-.08L-.14-.34M-.3-.08L-.5 0M.12 .2L.18-.08L.06-.34M-.3-.08H.18L.38 0',.05)+ink(oval(.55,-.08,.03,.03)),   // a tortoise, walking right
    fluke:c=>P_('M0 .5Q-.16 .16-.11-.06Q-.52 .02-.64-.42Q-.24-.44 0-.18Q.24-.44.64-.42Q.52 .02.11-.06Q.16 .16 0 .5Z',c)+dim('M0-.18Q.24-.44.64-.42Q.52 .02.11-.06Q.16 .16 0 .5Z')+lit('M-.54-.36Q-.28-.34-.08-.12Q-.4-.1-.54-.36Z'),
    thorn:c=>P_('M-.44 .42L-.5 .06L-.22 .32ZM-.2 .3L-.2-.12L.06 .12ZM.04 .1L.02-.32L.28-.1ZM-.28 .4L.08 .5L-.04 .2ZM0 .22L.36 .28L.18-.04ZM.22 .0L.56 .02L.36-.26Z',c)+drawn('M-.54 .5Q-.1 .36.12 .02T.36-.4Q.46-.62.58-.46Q.6-.34.48-.34',.1,c)+line('M-.46 .45Q-.12 .32.08 0T.3-.34',.04,'#fffbe8'),   // a briar, its tip curling
    kelp:c=>P_('M-.04 .54Q-.54 .34-.4 .06T-.46-.44Q-.12-.26-.18 .04T-.04 .54ZM.04 .54Q.54 .36.4 .12T.5-.34Q.14-.2.18 .1T.04 .54Z',c)+P_('M0 .56Q-.26 .2-.08-.06T-.06-.6Q.26-.36.14-.06T0 .56Z',c)+dim('M0 .56Q.04 .2.06-.06T-.06-.6Q.26-.36.14-.06T0 .56ZM.04 .54Q.54 .36.4 .12T.5-.34Q.3-.1.3 .12T.04 .54Z')+line('M-.3-.24Q-.22-.06-.28 .06',.05,'#fffbe8'),   // three long blades
    tree:c=>P_('M-.24 .54Q-.08 .44-.1 .1H.1Q.08 .44.24 .54Z',WOOD)+P_('M0-.6Q.3-.64.36-.38Q.64-.3.54 0Q.38 .26 0 .18Q-.38 .26-.54 0Q-.64-.3-.36-.38Q-.3-.64 0-.6Z',c)+dim('M.36-.38Q.64-.3.54 0Q.38 .26 0 .18Q-.2 .22-.36 .15Q.3 .1.36-.38Z')+lit('M-.4-.1Q-.46-.28-.26-.3Q-.2-.52.02-.5Q-.2-.24-.4-.1Z',.3),
    honey:()=>P_('M-.7 .34Q-.66 .12-.3 .14Q0 .04.3 .12Q.68 .12.7 .34Q.6 .58.1 .56Q-.62 .6-.7 .34Z','#f0a52c')+lit('M-.5 .3Q-.3 .2-.06 .22Q-.3 .3-.4 .42Z',.6)+P_('M0-.66Q.36-.22.3 .06Q.22 .28 0 .28T-.3 .06Q-.36-.22 0-.66Z','#ffc23f')+dim('M0-.66Q.36-.22.3 .06Q.22 .28 0 .28Q.24-.1 0-.66Z',.22)+lit('M-.16-.16Q-.24 .04-.12 .14Q-.1-.02-.06-.2Z',.8),   // a drop, and the pool it falls in
    steps:()=>[[.3,-.34,.36,.2],[.02,-.02,.5,.24],[-.12,.32,.58,.26]].map(([x,y,w,h])=>P_(`M${x-w} ${y-.06}Q${x-w} ${y+h} ${x} ${y+h}T${x+w} ${y-.06}Z`,'#fbe6b4')+dim(`M${x} ${y+h}Q${x+w} ${y+h} ${x+w} ${y-.06}H${x+w*.5}Q${x+w*.4} ${y+h*.8} ${x} ${y+h}Z`,.22)+F(oval(x,y-.04,w-.07,.1),'#d9861e')+lit(oval(x-w*.3,y-.07,w*.26,.03),.6)).join(''),   // basins one below another
    lime:()=>P_('M-.2 .6Q-.08 .44-.1 .1H.1Q.08 .44.2 .6Z',WOOD)+P_('M0 .24Q-.62 .3-.6-.12Q-.5-.52 0-.68Q.5-.52.6-.12Q.62 .3 0 .24Z','#86b94a')+dim('M0-.68Q.5-.52.6-.12Q.62 .3.02 .24Q.4-.1 0-.68Z')+[[-.34,-.1],[-.08,-.4],[.22,-.26],[-.06,-.02],[.32,.04],[-.3,-.34]].map(([x,y])=>F(oval(x,y,.075),'#fff0a0')).join(''),   // a lime in flower
    meadow:()=>drawn('M-.36 .56V-.02M.02 .58V-.3M.4 .56V.08',.07,'#5f9a48')+leaf(0,.5,-50,'#8fce68',.8)+leaf(.04,.5,50,'#8fce68',.8)+[[-.36,-.06,.62,'#f28cb6'],[.02,-.36,.7,'#ffffff'],[.4,.04,.56,'#8f9cf2']].map(([x,y,s,c])=>at(x,y,s,petals(()=>P_(PETAL,c,.2/s)+F(PETAL,c))+F(oval(0,0,.16),'#ffd23f'))).join(''),   // flowers of three kinds
    spire:c=>P_('M-.66 .46L-.56 .0L-.5-.3L-.36-.6L-.22-.34L.06-.3L.34-.38L.5-.2L.52 .06L.64 .46H.32L.26 .06Q.1-.12-.1-.02Q-.24 .08-.2 .46Z',c)+dim('M.06-.3L.34-.38L.5-.2L.52 .06L.64 .46H.32L.26 .06Q.14-.1-.02-.06L.14-.18ZM-.36-.6L-.22-.34L-.3 .1L-.2 .46H-.34L-.38 .1Z')+lit('M-.58 .4L-.42-.4L-.44 .1L-.42 .42Z'),   // a crag and the arch that springs from it
    fall:c=>P_('M-.64-.5L-.28-.44H.28L.64-.52L.58 .36H-.58Z',ROCK)+dim('M.24-.43L.28-.44L.64-.52L.58 .36H.24ZM-.3-.44H-.22V.36H-.3Z')+F('M-.22-.44H.24V.36H-.22Z',c)+line('M-.08-.34V.2M.1-.4V.16',.06,'#5f9fc4')+P_(oval(-.36,.4,.2,.13)+oval(0,.42,.24,.15)+oval(.36,.4,.2,.13),'#ffffff'),
    ice:c=>drawn('M0-.54V.54M-.47-.27L.47 .27M-.47 .27L.47-.27'+'M-.13-.44L0-.3L.13-.44M-.13 .44L0 .3L.13 .44M-.45-.1L-.26-.15L-.32-.34M.45 .1L.26 .15L.32 .34M-.45 .1L-.26 .15L-.32 .34M.45-.1L.26-.15L.32-.34',.08,c,.18),
    glass:c=>P_('M-.58 .44L-.36-.24L-.14 .02L.08-.56L.32 .04L.46-.12L.6 .44Z',c)+lit('M-.58 .44L-.36-.24L-.3 .44ZM-.1 .44L.08-.56L.08 .44Z',.55)+dim('M.08-.56L.32 .04L.46-.12L.6 .44H.34L.28 .1Z',.24),
    steam:c=>drawn('M-.3 .26Q-.46 .06-.3-.1T-.3-.42M0 .24Q-.18-.02 0-.22T0-.6M.3 .26Q.14 .06.3-.1T.3-.42',.1,c)+P_('M-.56 .52Q-.4 .3-.16 .34L0 .42L.16 .34Q.4 .3.56 .52Z',ROCK)+dim('M.1 .52V.37L.16 .34Q.4 .3.56 .52Z'),   // a vent
    whirl:c=>drawn('M.04 .02Q.02-.14-.12-.08Q-.24 .06-.06 .2Q.2 .26.3 .02Q.32-.32-.02-.38Q-.46-.34-.5 .06Q-.44 .44-.04 .5Q.3 .5.5 .28',.11,c)+line('M-.42 .06Q-.38-.28-.02-.32',.04,'#ffffff'),
    fog:c=>P_(oval(-.24,-.2,.24,.18)+oval(.1,-.28,.26,.24)+oval(.36,-.14,.2,.16)+'M-.44-.16H.5V0H-.44Z',c)+dim('M-.44-.08H.55Q.52 .02.4 .02H-.3Q-.42 .02-.44-.08Z',.2)+drawn('M-.5 .2H.3M-.2 .42H.54',.09,c)};

  // ---- goods ----
  const lump=(x,y,s,c)=>at(x,y,s,P_(LUMP,c,.2/s)+lit('M-.34-.04L-.12-.24L.16-.2L-.04-.04Z')+dim('M-.04-.04L.16-.2L.34 .02L.26 .2H.04Z'));
  const ingot=(x,y,c)=>at(x,y,1,P_('M-.29 .15L-.19-.12H.19L.29 .15Z',c)+lit('M-.19-.12H.19L.21-.04H-.22Z',.7)+dim('M.12 .15L.1-.04H.21L.29 .15Z'));
  const block=(x,y,c)=>at(x,y,1,P_('M-.29 .2V-.1L-.17-.22H.3V.08L.18 .2Z',c)+lit('M-.29-.1L-.17-.22H.3L.18-.1Z',.55)+dim('M.18 .2V-.1L.3-.22V.08Z'));
  const heap=(x,y,c)=>at(x,y,1,P_('M-.32 .2Q-.14-.22 0-.22T.32 .2Z',c)+dim('M0-.22Q.14-.22.32 .2H.08Q.12-.06 0-.22Z'));
  const cube=(x,y,s)=>at(x,y,s,P_('M0-.36L.32-.18V.18L0 .36L-.32 .18V-.18Z','#f6f8fa',.2/s)+dim('M0 0L.32-.18V.18L0 .36Z',.34)+dim('M0 0L-.32-.18V.18L0 .36Z',.1));
  const log=(x,y)=>drawn(`M${x} ${y}l.44-.14`,.3,WOOD)+line(`M${x+.08} ${y-.1}l.34-.11`,.06,'#c08c58')+F(oval(x,y,.15),'#ecca92')+line(oval(x,y,.07),.04,WOOD);
  const cell=(x,y)=>at(x,y,1,P_('M0-.27L.24-.13V.13L0 .27L-.24 .13V-.13Z','#f0b63a')+F('M0-.16L.14-.08V.08L0 .16L-.14 .08V-.08Z','#c97a1c')+lit(oval(-.05,-.05,.05)));
  const coin=(x,y,r,c)=>P_(oval(x,y,r),c)+dim(`M${x} ${y-r}A${r} ${r} 0 0 1 ${x} ${y+r}Q${x+r*.9} ${y} ${x} ${y-r}Z`,.24)+line(oval(x,y,+(r*.6).toFixed(2)),.05,'#6b4a1c');
  const toadstool=(x,y,s,c)=>at(x,y,s,P_('M-.15 0H.15L.2 .5H-.2Z','#f2e8d2',.2/s)+P_(DOME,c,.2/s)+domeShade+F(oval(-.2,-.2,.08)+oval(.14,-.28,.08)+oval(.3,-.06,.06),'#fff4dc'));
  const PETAL='M0 0Q-.32-.3-.14-.54Q0-.64.14-.54Q.32-.3 0 0Z', petals=draw=>[0,72,144,216,288].map(a=>at(0,0,1,draw(a),a)).join('');
  const RES={
    cave:()=>ICON.deep()+gem(-.12,.32,.36,.1,BLUE,-12)+gem(.11,.32,.5,.11,BLUE,8),
    iron:()=>P_('M-.64-.24H-.34V-.34H.52V-.16Q.36 .06.14 .08V.18Q.18 .28.4 .3V.46H-.36V.3Q-.14 .28-.1 .18V.08Q-.48 .06-.64-.24Z','#8d99a6')+lit('M-.64-.24H-.34V-.34H.52V-.24Z',.6)+dim('M.04 .46V.08H.14V.18Q.18 .28.4 .3V.46ZM-.5-.1Q-.36 .06-.1 .08H.14Q.36 .06.5-.12Z'),   // an anvil
    copper:()=>drawn('M-.4-.2Q0-.86.4-.2',.07,'#b8623a')+P_('M-.46-.1H.46Q.52 .46 0 .48Q-.52 .46-.46-.1Z','#d9804a')+dim('M.14-.1H.46Q.52 .46 0 .48Q.36 .3.14-.1Z')+P_('M-.54-.26H.54V-.08H-.54Z','#e89a62')+F('M-.36-.08H-.16V.08Q-.2 .2-.26 .06Q-.32 .12-.36-.08Z','#5fb59c'),   // a copper pot, going green
    brass:()=>P_(oval(0,.36,.12)+oval(0,-.5,.1),'#b98225')+P_('M-.54 .32Q-.3 .16-.29-.12Q-.27-.46 0-.46Q.27-.46.29-.12Q.3 .16.54 .32Z','#ecb93e')+dim('M.04-.46Q.27-.46.29-.12Q.3 .16.54 .32H.18Q.16-.2.04-.46Z')+lit('M-.38 .22Q-.2 .06-.19-.12Q-.18-.32-.06-.38Q-.12-.1-.14 .1Q-.18 .2-.38 .22Z',.55)+line('M-.4 .2H.4',.05),   // a bell
    tin:()=>ingot(-.3,.3,'#c3cfd8')+ingot(.3,.3,'#c3cfd8')+ingot(0,.02,'#c3cfd8'),   // cast bars
    gold:()=>coin(.22,-.14,.31,'#dfe5ea')+coin(-.16,.14,.36,'#f2c43c'),   // a silver piece and a gold one
    coal:()=>lump(.04,-.16,.9,'#4b4b55')+lump(-.27,.2,.95,'#4b4b55')+lump(.3,.22,.9,'#4b4b55'),
    peat:()=>P_('M-.62 .5V.2H-.06V.5ZM.06 .5V.2H.62V.5ZM-.34 .12V-.18H.3V.12ZM-.14-.26L-.04-.54H.3L.2-.26Z','#74503a')+dim('M-.2 .5V.2H-.06V.5ZM.48 .5V.2H.62V.5ZM.16 .12V-.18H.3V.12Z')+line('M-.62 .22H-.06M.06 .22H.62M-.34-.16H.3',.05,'#a07a58'),   // cut bricks, stacked to dry
    charcoal:()=>drawn('M-.02-.24Q-.16-.38-.02-.46T.04-.62',.09,'#d9d4cc')+P_('M-.58 .44Q-.5-.2 0-.26Q.5-.2.58 .44Z','#6a5848')+dim('M.08-.25Q.5-.16.58 .44H.26Q.3 0 .08-.25Z')+line('M-.3 .02L-.22 .12M-.08-.1L-.04 .04M.16-.06L.2 .06M-.42 .24L-.34 .32',.05)+ink('M-.17 .44V.3Q0 .1.17 .3V.44Z')+F('M-.1 .44V.34Q0 .2.1 .34V.44Z',EMBER),   // a burner's mound, smoking
    stone:()=>block(-.29,.26,'#b7b2a9')+block(.28,.26,'#b7b2a9')+block(-.02,-.13,'#c6c1b8'),   // cut blocks
    clay:()=>drawn('M-.12-.36Q-.5-.42-.34-.04M.12-.36Q.5-.42.34-.04',.07,'#c9744c')+P_('M-.18-.56H.18V-.44H.11V-.32Q.42-.18.37 .12Q.3 .38.15 .54H-.15Q-.3 .38-.37 .12Q-.42-.18-.11-.32V-.44H-.18Z','#c9744c')+dim('M.04-.56H.18V-.44H.11V-.32Q.42-.18.37 .12Q.3 .38.15 .54H.04Q.26 0 .04-.32Z')+line('M-.33 .04H.33',.07,'#f0dcb4'),   // a jar
    earth:()=>heap(0,-.12,'#d2452c')+heap(-.3,.24,'#e6a838')+heap(.3,.24,'#f4eee0'),   // heaps of colour
    sand:()=>P_('M-.64 .4Q-.3 .3-.12-.02Q.02-.32.22-.36Q.14-.12.3 .08Q.44 .3.64 .4Z','#f7ecca')+dim('M.22-.36Q.14-.12.3 .08Q.44 .3.64 .4H.04Q-.02 0 .22-.36Z',.24)+line('M-.36 .28Q-.2 .2-.08 .06M-.16 .32Q-.06 .24-.02 .12',.05,'#b89a5c'),   // a dune
    salt:()=>cube(.24,-.16,.86)+cube(-.16,.12,1.16),   // salt crystals
    obsidian:()=>P_('M-.36 .46L-.4 .04L.06-.58L.36-.12L.24 .32L-.08 .52Z','#332c3d')+F('M-.4 .04L.06-.58L-.04-.06L-.2 .3L-.36 .46Z','#a79cc4',.75)+F('M.06-.58L.36-.12L.1 .0L-.04-.06Z','#6e6488')+lit('M-.3 .02L-.04-.36L-.12-.06Z',.6),   // a shard of black glass
    sulphur:()=>[[.26,.02,.8,14],[-.16,-.06,1.1,-10]].map(([x,y,s,turn])=>at(x,y,s,P_('M0-.46L.27 0L0 .46L-.27 0Z','#f2dc34',.2/s)+lit('M0-.46L-.27 0L-.04 .06Z',.6)+dim('M0-.46L.27 0L0 .46L-.04 .06Z',.24),turn)).join('')+P_('M-.62 .5Q-.5 .24-.26 .3Q0 .2.2 .3Q.5 .26.62 .5Z','#c9ad2c'),   // yellow crystals on their crust
    blue:()=>gem(-.22,.34,.5,.13,BLUE,-24)+gem(.3,.36,.44,.12,BLUE,24)+gem(.03,.4,.92,.18,BLUE),
    echo:()=>drawn('M.22-.24Q.38 0 .22 .24M.42-.44Q.72 0 .42 .44',.08,'#d8fff6')+gem(-.2,.34,.8,.19,TEAL),   // it rings
    hot:()=>P_('M-.6 .28Q-.62 .06-.3 .04Q0-.04.3 .04Q.62 .06.6 .28Q.5 .52 0 .52Q-.5 .52-.6 .28Z','#b3a48e')+F(oval(0,.26,.44,.16),'#46c2b8')+lit('M-.4 .2Q-.2 .1.1 .12Q-.16 .18-.24 .3Z',.5)+drawn('M-.24 .04Q-.36-.12-.24-.26T-.24-.54M.02 0Q-.1-.16.02-.3T.02-.6M.28 .04Q.16-.12.28-.26T.28-.54',.08,'#ffffff',.12),   // a steaming pool
    spring:()=>ICON.way(),
    crop:()=>drawn('M-.04 .56Q.02 .1 0-.2',.07,'#c99a35')+[.34,.14,-.06].map(y=>leaf(0,y,-34,'#ecc64a',.8)+leaf(0,y,34,'#ecc64a',.8)).join('')+leaf(0,-.2,0,'#ecc64a',.84),   // an ear of wheat
    fruit:()=>line('M0-.2Q.02-.4.12-.52',.12)+P_('M0-.18Q.24-.34.44-.16Q.6 .1.36 .4Q.2 .56 0 .46Q-.2 .56-.36 .4Q-.6 .1-.44-.16Q-.24-.34 0-.18Z','#d84a34')+dim('M.18-.26Q.36-.26.44-.16Q.6 .1.36 .4Q.2 .56 0 .46Q.4 .24.18-.26Z')+lit(oval(-.24,.04,.09,.12))+leaf(.06,-.3,64,'#7fb35a'),   // an apple
    herb:()=>drawn('M0 .56V-.1',.07,'#5f9a48')+leaf(0,.4,-62,'#8fce68')+leaf(0,.4,62,'#8fce68')+leaf(0,.12,-48,'#8fce68')+leaf(0,.12,48,'#8fce68')+leaf(0,-.12,0,'#8fce68'),   // a sprig
    pepper:()=>leaf(.02,-.36,-104,'#6fa84e',1.1)+drawn('M.06-.56V-.3',.06,'#6fa84e')+[[-.06,-.2],[.2,-.2],[-.1,.06],[.17,.06],[-.02,.3],[.2,.3],[.09,.5]].map(([x,y])=>P_(oval(x,y,.13),'#cc3a28')+lit(oval(x-.04,y-.04,.045),.6)).join(''),   // a string of peppercorns
    dye:()=>petals(()=>P_(PETAL))+petals(a=>F(PETAL,a>50&&a<200?'#3a4fb8':'#5d78ea')+line('M0-.16V-.4',.05,'#2b3a90'))+F(oval(0,0,.13),'#ffd95a'),   // a blue flower
    mana:()=>drawn('M0 .56V-.02',.07,'#5f9a48')+leaf(0,.44,-58,'#7fbf86')+leaf(0,.44,58,'#7fbf86')+P_('M0-.62Q.36-.24.3 .02Q.2 .22 0 .22Q-.2 .22-.3 .02Q-.36-.24 0-.62Z','#d3e6fb')+dim('M0-.62Q.36-.24.3 .02Q.2 .22 0 .22Q.2-.14 0-.62Z',.2)+F('M0-.3Q.14-.1.1 .04Q0 .16-.1 .04Q-.14-.1 0-.3Z','#8f7fdc')+lit(oval(-.13,-.08,.05,.1),.8),   // a pale bud, violet at the heart
    nut:()=>P_('M-.36-.12H.36Q.42 .3 0 .54Q-.42 .3-.36-.12Z','#c98a45')+dim('M.1-.12H.36Q.42 .3 0 .54Q.3 .2.1-.12Z')+lit('M-.26 0Q-.26 .2-.14 .32Q-.16 .14-.14 0Z')+P_('M-.46 .02L-.42-.3Q-.2-.52 0-.5Q.2-.52.42-.3L.46 .02L.28-.08L.16 .08L0-.06L-.16 .08L-.28-.08Z','#86b255')+dim('M.06-.5Q.2-.52.42-.3L.46 .02L.28-.08L.16 .08Z'),   // a hazelnut in its husk
    gum:()=>P_('M-.46-.56H.06V.56H-.46Z','#7d5535')+dim('M-.1-.56H.06V.56H-.1Z')+line('M-.36-.4V-.1M-.26 .1V.42M-.34 .28V.46',.05,'#4e3320')+line('M-.34-.02L.02-.2',.1,'#f3c98a')+P_('M.16-.26Q.52 .16.4 .36A.26 .26 0 0 1-.08 .36Q-.2 .16.16-.26Z','#e8962a')+dim('M.16-.26Q.52 .16.4 .36Q.32 .52.16 .52Q.34 .2.16-.26Z',.24)+lit(oval(.06,.26,.06,.1),.7),   // it weeps from the cut bark
    mushroom:()=>toadstool(.28,.18,.62,'#c65a38')+toadstool(-.14,0,.92,'#c65a38'),
    honey:()=>cell(-.25,.2)+cell(.25,.2)+cell(0,-.23),   // comb
    timber:()=>log(-.36,.3)+log(.02,.34)+log(-.17,-.02),
    herd:()=>P_('M-.62 .5Q-.3 .34 0 .38T.62 .5Z','#8fbf5c')+line('M-.26 .2V.42M-.1 .24V.42M.12 .24V.42M.26 .2V.42',.1)+P_(oval(-.3,-.04,.18)+oval(-.1,-.18,.2)+oval(.16,-.16,.19)+oval(-.14,.1,.22)+oval(.14,.08,.22),'#fbf4e2')+dim('M-.42 .1Q0 .16.34-.04Q.34 .22.14 .29H-.14Q-.36 .3-.42 .1Z',.2)+P_('M.26-.24L.44-.34L.64-.12Q.62 .04.48 .02L.34-.04Z','#4a3c34'),   // a sheep on grass
    fur:()=>P_('M-.14-.54H.14L.2-.34L.54-.42L.38 0L.54 .34L.18 .26L.08 .4L0 .6L-.08 .4L-.18 .26L-.54 .34L-.38 0L-.54-.42L-.2-.34Z','#b27a48')+dim('M.04-.54H.14L.2-.34L.54-.42L.38 0L.54 .34L.18 .26L.08 .4L.04 .5Z')+F('M0-.36Q.18-.1.1 .2L0 .36L-.1 .2Q-.18-.1 0-.36Z','#e2b27c'),   // a stretched pelt
    bird:()=>line('M-.02 .3V.52M.14 .3V.52M-.04 .52H.04M.12 .52H.22',.09)+P_('M-.64 .34L-.28 .02Q-.14-.2 0-.34Q.12-.54.32-.46Q.44-.4.44-.28L.62-.2L.42-.14Q.46 .16.24 .3Q-.02 .42-.3 .28Z','#c9d2d6')+F('M-.64 .34L-.28 .02Q-.1-.14.12-.08Q.2 .12.02 .2Q-.2 .28-.64 .34Z','#6f7f8c')+F('M.44-.28L.62-.2L.42-.14Z','#efae3c')+ink(oval(.3,-.32,.045)),   // a falcon
    fish:()=>P_('M-.62 .02Q-.34-.34.02-.28L.14-.42L.24-.2Q.32-.12.36-.06L.62-.3Q.52 0 .62 .32L.36 .1Q.02 .44-.36 .24Z','#a9cbdc')+dim('M-.6 .06Q-.1 .16.36 .02L.62 .32L.36 .1Q.02 .44-.36 .24Z')+line('M-.26-.14Q-.16 .04-.26 .2',.05)+ink(oval(-.42,-.03,.05)),
    shore:()=>P_('M-.18 .5L-.12 .34L-.58-.06Q-.5-.5 0-.54Q.5-.5.58-.06L.12 .34L.18 .5Z','#f2b69a')+dim('M.04-.54Q.5-.5.58-.06L.12 .34L.18 .5H.04Z',.2)+line('M-.04 .3L-.36-.18M-.02 .3L-.14-.36M.02 .3L.14-.36M.04 .3L.36-.18',.05,'#a5533c'),   // a scallop
    kelp:()=>GLYPH.kelp('#7fae4a'),
    seal:()=>P_('M-.66 .3Q-.6 .14-.4 .18Q-.1 .06.04-.14Q.1-.5.34-.5Q.54-.48.52-.3L.62-.2L.5-.12Q.52 .1.38 .26L.5 .42H.18L.1 .34Q-.2 .42-.42 .32L-.6 .46Z','#8c9dab')+dim('M.5-.12Q.52 .1.38 .26L.5 .42H.18L.1 .34Q-.2 .42-.42 .32Q.3 .28.5-.12Z')+lit('M-.2 .1Q.04 0 .12-.18Q.16-.38.28-.42Q.24-.02-.2 .1Z',.35)+ink(oval(.38,-.32,.05)),
    whale:()=>drawn('M-.28-.24V-.4Q-.3-.56-.46-.5M-.28-.4Q-.26-.56-.1-.5',.06,'#e4f3fa')+P_('M-.66 .14Q-.6-.2-.2-.18Q.18-.18.36 .06Q.46 .06.46-.1Q.28-.18.26-.36Q.42-.36.48-.24Q.54-.38.65-.36Q.68-.16.56-.08Q.6 .4.1 .44H-.3Q-.62 .42-.66 .14Z','#5f86a4')+F('M-.64 .22Q-.3 .3 0 .24Q-.02 .4-.1 .44H-.3Q-.58 .42-.64 .22Z','#e2edf2')+ink(oval(-.4,.08,.045))};

  // ---- on the road and at sea: small and thinly outlined, so a town always wins the eye; all face right ----
  const T=(d,c)=>P_(d,c,.14), man=(x,y,c='#7a4a3a')=>T(`M${x-.08} ${y+.24}L${x-.06} ${y}H${x+.06}L${x+.08} ${y+.24}Z`,c)+T(oval(x,y-.08,.075),'#e8c39a'), legs=(d,c)=>drawn(d,.05,c,.12);
  const beastOfBurden=(x,c,load)=>at(x,.06,1,legs('M-.22 .06V.36M-.12 .1V.36M.06 .1V.36M.14 .06V.36',c)+T('M-.28 .12Q-.32-.08-.2-.1H.06L.18-.3L.17-.44L.25-.35L.4-.2L.36-.12L.26-.14L.16 .12Z',c)+load);
  const TRAVEL={
    ship:()=>line('M.02 .1V-.62',.08)+T('M-.3-.56Q.04-.5.36-.56Q.5-.26.36 .02Q.04-.06-.3 .02Q-.16-.26-.3-.56Z','#f3e8cb')+dim('M.12-.53Q.28-.54.36-.56Q.5-.26.36 .02Q.24-.02.14-.02Q.26-.28.12-.53Z',.2)+T('M-.6 .06L-.5 .14H.44L.66 .02Q.6 .44.34 .44H-.36Q-.56 .4-.6 .06Z','#9a6a3e')+dim('M-.56 .26H.58Q.5 .44.34 .44H-.36Q-.5 .42-.56 .26Z'),
    swan:()=>at(-.02,.06,.84,swanShip('#cfeec4')),
    canoe:()=>drawn('M-.34 .5H.4M-.2 .3V.5M.24 .3V.5',.05,'#c98a4a',.12)+man(-.24,-.12)+man(.2,-.12)+T('M-.76 .04Q-.4 .16 0 .16T.76 .04Q.62 .36.34 .36H-.34Q-.62 .36-.76 .04Z','#c4803c')+dim('M-.62 .24H.62Q.52 .36.34 .36H-.34Q-.52 .36-.62 .24Z')+drawn('M-.02-.12L-.14 .4M.42-.12L.3 .4',.05,'#f6e6bf',.11),
    raft:()=>drawn('M.34-.5L.06 .38',.045,'#f0d9a8',.12)+man(-.04,-.12,'#5d7a8a')+T('M-.58 .16H.6V.3H-.58ZM-.62 .3H.56V.44H-.62Z','#b98048')+line('M-.56 .3H.58M-.34 .16V.42M.3 .16V.42',.05,'#5a3a20'),
    barge:()=>T(oval(-.34,.04,.17,.13)+oval(0,.04,.17,.13)+oval(.32,.04,.17,.13)+oval(-.18,-.14,.17,.13)+oval(.16,-.14,.17,.13),'#ecd9a4')+line('M-.4-.06L-.34 0M-.06-.06L0 0M.26-.06L.32 0M-.24-.24L-.18-.18M.1-.24L.16-.18',.05,'#8a6a34')+man(-.62,-.14)+T('M-.78 .12H.78L.66 .4H-.66Z','#8a5a34')+dim('M-.72 .28H.72L.66 .4H-.66Z'),
    mules:()=>beastOfBurden(-.4,'#8a6a50',T('M-.24-.2H.04V.04H-.24Z','#e6c888'))+beastOfBurden(.38,'#6e5444',T('M-.24-.2H.04V.04H-.24Z','#d99a5a')),
    wagon:()=>legs('M.3 .12V.4M.42 .16V.4M.6 .12V.4','#a0633a')+T('M.2 .16V-.08Q.24-.14.36-.12L.54-.16L.52-.28L.62-.2L.72-.28L.7-.12L.78 .02L.68 .08L.62 .04L.6 .18Z','#a0633a')+line('M-.04 .16H.24',.09)+T('M-.74 .06L-.7-.24Q-.6-.44-.34-.44T.02-.24L.04 .06Z','#f3e8cb')+line('M-.5-.38V.04M-.2-.4V.04',.05,'#b39a6a')+T('M-.76 .06H.08V.18H-.76Z','#8a5a34')+T(oval(-.54,.28,.15)+oval(-.12,.28,.15),'#c99a5c')+ink(oval(-.54,.28,.05)+oval(-.12,.28,.05)),
    camels:()=>[-.4,.36].map(x=>at(x,.02,1,legs('M-.22 .06V.44M-.1 .08V.44M.06 .08V.44M.14 .04V.44','#ecdcb8')+T('M-.28 .1V-.02H.12Q.2-.08.18-.36Q.18-.48.28-.48L.4-.4L.38-.33L.28-.32Q.32 .04.12 .12Z','#ecdcb8')+line('M.22-.48Q.2-.58.28-.6',.05)+T('M-.32 0Q-.3-.34-.08-.34T.14 0Z','#a8743f')+line('M-.16-.3L-.18-.02M0-.3L.02-.02',.045,'#5a3a20'))).join(''),
    beetle:()=>legs('M-.42 .2L-.52 .44M-.14 .24L-.18 .46M.14 .24L.2 .46M.36 .18L.5 .42','#4a4f63')+drawn('M.62 .02Q.72-.36.5-.56M.64 .04Q.82-.2.78-.44',.035,'#4a4f63',.11)+T(oval(.56,.12,.17,.14),'#5f6680')+T('M-.68 .24Q-.66-.18-.12-.2Q.42-.18.46 .24Z','#5f6680')+dim('M-.1 .24Q.2 .04-.12-.2Q.42-.18.46 .24Z',.22)+lit('M-.54 .1Q-.46-.1-.2-.12Q-.4-.02-.44 .12Z',.35)+T('M-.46-.12V-.36H-.2V-.18ZM-.18-.18V-.42H.1V-.16Z','#d9a860')+line('M-.46-.24H-.2M-.18-.3H.1',.045,'#7a5228')+man(.32,-.24,'#8a4a7a')};

  const PLAIN='#efd5a4', SIGHT={tree:LEAF,spire:'#a89c90',fall:'#c4e6f4',ice:'#c9ecfa',glass:'#c3dd86',steam:'#ffffff',whirl:'#a9dcec',fog:'#c3bccb'};
  const ICON={
    wild:kind=>GLYPH[kind](SIGHT[kind]||PLAIN),
    port:()=>drawn(oval(0,-.5,.11)+'M0-.36V.46M-.28-.18H.28M-.5 .1Q-.44 .46 0 .5Q.44 .46.5 .1',.13)+P_('M-.68 .2L-.54-.14L-.32 .14ZM.68 .2L.54-.14L.32 .14Z')+line('M.03-.34V.4Q.42 .36.5 .1',.05,'#b39c72'),
    mine:()=>[-1,1].map(q=>`<g transform="scale(${q} 1)">`+drawn('M-.44 .52L.3-.34',.12,'#b98048')+drawn('M-.06-.56Q.42-.52.6 .02',.14,q>0?'#aeb9c4':'#dfe6ea')+'</g>').join(''),   // crossed picks
    oasis:()=>P_(oval(.02,.42,.56,.17),'#58b9d8')+lit('M-.4 .38Q-.2 .28.02 .3Q-.14 .36-.18 .44Z',.5)+drawn('M.04 .4Q.12 .04 0-.26',.1,'#a8763f')+['M0-.28Q-.34-.5-.62-.1Q-.3-.26 0-.28Z','M0-.28Q.34-.5.62-.1Q.3-.26 0-.28Z','M0-.28Q-.16-.66-.5-.56Q-.18-.46 0-.28Z','M0-.28Q.16-.66.5-.56Q.18-.46 0-.28Z','M0-.28Q-.28-.2-.3 .12Q-.12-.1 0-.28Z'].map((d,j)=>P_(d,j%2?'#3f8a48':'#67b85e')).join(''),   // a palm over its pool
    crystal:()=>gem(-.32,.36,.72,.17,TEAL,-20)+gem(.33,.38,.62,.16,TEAL,20)+gem(0,.46,1.2,.24,TEAL),
    ruin:()=>P_('M-.64 .42V-.08L-.54-.2L-.44-.1V-.5H-.32V-.4H-.22V-.54L-.06-.3V.0L.1-.06L.2 .1H.32V-.16L.44-.3L.6-.12V.42Z','#b1aa9e')+dim('M-.22 .42V-.54L-.06-.3V0L.1-.06L.2 .1H.32V.42ZM.46 .42V-.28L.6-.12V.42Z')+ink('M-.14 .42V.24Q0 .08.14 .24V.42ZM-.38-.18h.08v.18h-.08Z')+F(oval(-.56,.34,.11,.09)+oval(-.44,.38,.1,.07)+oval(.4,.36,.13,.08)+oval(.46,.24,.06,.1),'#6f9a4e'),   // broken walls, ivy
    pin:(text,now)=>`<path d="M0 0C-.5 -.6 -.95 -.95 -.95 -1.5A.95 .95 0 0 1 .95 -1.5C.95 -.95 .5 -.6 0 0Z" fill="${now?'#ffd27a':'#cbbf9f'}" stroke="#24160b" stroke-width=".14"/><text y="-1.2" font-size="${text.length>2?.78:1}" font-family="Georgia,serif" font-weight="bold" text-anchor="middle" fill="#24160b">${text}</text>`,   // Kaiser's: the chapters in its head
    camp:()=>line('M-.3-.44L-.2-.3M-.14-.44L-.24-.3',.09)+P_('M-.6 .36L-.24-.34H.24L.52 .36Z','#eadcb6')+dim('M-.24-.34H.24L.52 .36H.12Z')+ink('M-.34 .36L-.24-.02L-.12 .36Z')+P_('M.48 .42Q.36 .24.56 .04Q.76 .24.64 .42Z',EMBER)+F('M.52 .42Q.48 .3.56 .2Q.64 .3.6 .42Z','#ffe08a'),   // a canvas tent and its fire
    way:()=>P_('M-.27 .3V-.26h.1V.3ZM.17 .3V-.26h.1V.3Z',WOOD)+P_('M-.5-.18L0-.56L.5-.18Z','#b5743e')+dim('M0-.56L.5-.18H.08Z')+line('M0-.16V.0',.05)+P_('M-.42 .1H.42L.36 .5H-.36Z','#b7b0a4')+dim('M.1 .24H.4L.36 .5H.1Z')+F(oval(0,.14,.34,.09),BLUE)+line('M-.3 .36H-.1M.06 .36H.26',.04,'#6b6258'),   // roofed well: water on the road
    res:k=>RES[k](),
    deep:()=>P_('M-.62 .42Q-.68 0-.42-.22L-.22-.42L.12-.46L.4-.26Q.66-.02.62 .42Z',ROCK)+lit('M-.58 .4Q-.62 0-.4-.2L-.22-.38L-.02-.4L-.3-.1L-.4 .4Z',.32)+dim('M.12-.46L.4-.26Q.66-.02.62 .42H.36Q.42-.1.12-.46Z')+F('M-.32 .42V.08Q-.28-.22 0-.24Q.28-.22.32 .08V.42Z','#0d090c'),   // a black arch into the rock
    sky:big=>{const s=big?1.5:.8, w=.2/s; return at(0,0,s,`<ellipse cx=".45" cy=".75" rx=".55" ry=".14" fill="#000" fill-opacity=".35"/>`
      +P_('M-.62-.14H.62L.44 .12L.26 .2L.08 .62L-.12 .34L-.28 .3L-.46 .08Z','#94867a',w)+dim('M.1-.1H.62L.44 .12L.26 .2L.08 .62Z')+lit('M-.52-.08H-.24L-.3 .24L-.42 .06Z',.25)+P_(oval(.24,-.4,.15,.13)+oval(-.18,-.34,.09,.08),'#4f8f4c',w)+P_('M-.66-.13Q-.5-.3-.1-.3Q.42-.32.66-.13Q.4-.0.2-.06Q0 .02-.2-.05Q-.42 .0-.66-.13Z','#93bf63',w)
      +(big?P_('M.72-.52H1.22L1.04-.24L.88 .02L.8-.24Z','#94867a',w)+P_('M-1.2-.47H-.78L-.92-.2L-1 -.08Z','#94867a',w)+P_('M.7-.52Q.96-.66 1.24-.52Q.96-.42.7-.52ZM-1.22-.47Q-1-.6-.76-.47Q-1-.38-1.22-.47Z','#93bf63',w):''));},
    mire:()=>`<path d="M-.7 .02Q-.66-.34-.24-.32Q.02-.48.34-.34Q.72-.32.7 .04Q.66 .36.26 .36Q0 .48-.3 .38Q-.68 .34-.7 .02Z" fill="#6f3a94" fill-opacity=".72" stroke="#cfa4f0" stroke-width=".09" stroke-dasharray=".2 .13" stroke-linecap="round" stroke-linejoin="round"/>`
      +line('M-.4 .06Q-.28 .0-.16 .06M.1 .22Q.24 .16.38 .22',.06,'#d9b6f5')+F(oval(.26,-.08,.12)+oval(.04,-.16,.07)+oval(-.2,.22,.07),'#c894f0')+lit(oval(.22,-.12,.04),.8)};   // a bubbling violet pool
  const volcIcon=(st,sz)=>{const k=+(.55+.3*sz).toFixed(2), w=.2/k, cone=(top,c)=>P_(`M-1 .5Q-.42 .22-.26-.42${top}Q.42 .22 1 .5Z`,c,w);
    return at(0,0,k,st==='extinct'   // worn down, its crater open on one side and green
      ?cone('L-.16-.44L-.02-.2L.12-.22L.24-.3','#8b877e')+dim('M.12-.22L.24-.3Q.42 .22 1 .5H.36Q.1 .2.12-.22Z')+F('M-1 .5Q-.6 .3-.44 .04Q-.36 .2-.46 .34Q-.2 .24-.1 .4Q.1 .28.2 .42Q.5 .3.74 .38L1 .5Z','#7d9256')
      :st==='dormant'?cone('L-.1-.34L.1-.34L.26-.42','#8a7060')+dim('M.1-.34L.26-.42Q.42 .22 1 .5H.3Q.1 .1.1-.34Z')+lit('M-.86 .46Q-.4 .24-.24-.3L-.12-.26Q-.3 .24-.5 .46Z',.2)
        +(sz>2?F('M-.26-.42L-.1-.34L.1-.34L.26-.42Q.32-.12.4 .04L.24-.04L.12 .14L-.02-.04L-.16 .12L-.24-.02L-.4 .04Q-.32-.12-.26-.42Z','#f2f6f8'):'')
      :F(oval(0,-.44,.42,.36),'#ff7a30',.32)+drawn('M.02-.5Q-.16-.66.04-.76T.22-.96',.1,'#cfc6c0',w)+cone('L-.1-.34L.1-.34L.26-.42','#64463a')+dim('M.1-.34L.26-.42Q.42 .22 1 .5H.36Q.12 .1.1-.34Z')+F('M-.24-.41L-.1-.33L.1-.33L.24-.41L.2-.24L.12-.2L.18 .1L.34 .3L.1 .18L.02-.12L-.08-.16L-.2 .16L-.3 .28L-.2-.14Z','#ff8a34')+F('M-.14-.34L.12-.34L.06-.22H-.08Z','#ffe08a'));};
  // a hamlet's mark: two small houses of its people
  const hut=p=>{ const one=p==='elf'?leafTower(0,.06,.42,.3):p==='beast'?tent(0,0,.46):p==='desert'?P_('M-.18 .15V-.12H.18V.15Z',SAND)+dim('M.06 .15V-.12H.18V.15Z')+ink('M-.1 .15V.0h.1v.15Z'):p==='dwarf'?P_('M-.16 .15V0H.16V.15Z',DWL)+P_('M-.22 .03L-.13-.14H.13L.22 .03Z',TURF)+dim('M.06-.14H.13L.22 .03H.1Z'):house(0,0,.46); return at(-.33,-.12,1.75,one)+at(.33,.14,1.75,one); };
  ICON.traveller=kind=>TRAVEL[kind]&&at(0,0,.9,TRAVEL[kind]());   // what moves on the roads and lanes: ship swan canoe raft barge mules wagon camels beetle
  return {icon,ICON,volcIcon,cloth,FLAGS,hut,PEN:{P_,F,ink,lit,dim,line,drawn,at,oval}};   // PEN: for creatures.js
})();
});
