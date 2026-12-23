part(function(){
// ---------- legend ----------
// One panel: the switches of the layers, then what every mark means, built from the map's own icons.
{
  const sym=(svg,r=1)=>`<svg viewBox="${-r} ${-r} ${2*r} ${2*r}">${svg}</svg>`, way=(ink,w,dash,cap='butt')=>sym(`<path d="M-1 0h2" stroke="${ink}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="${cap}"/>`);
  const capital=(people,realm)=>`<svg viewBox="-1.5 -2.6 3.3 3.4">${icon(people,'capital',realm)}</svg>`;
  const row=([mark,text,wide])=>`<div${wide?' class="wide"':''}>${mark}<span>${text}</span></div>`, many=(draw,...kinds)=>`<span class="many">${kinds.map(k=>sym(draw(k),.75)).join('')}</span>`;
  const group=(title,rows,note='')=>`<h4>${title}</h4><div class="rows">${rows.map(row).join('')}</div>${note&&`<p>${note}</p>`}`;
  const swatch=rgb=>`<span class="sw" style="background:rgb(${rgb})"></span>`;
  const box=document.getElementById('legend'), key=document.getElementById('key');
  box.innerHTML='<h4>Layers</h4>'+LAYERS.map(([what,letter,text])=>`<label class="switch"><span>${text}</span>${view.touch?'':`<kbd>${letter.toUpperCase()}</kbd>`}<input type="checkbox" data-layer="${what}"${SHOW[what]?' checked':''}></label>`).join('')
    +group('Domes and Dead Land',[[sym('<circle r=".8" fill="none" stroke="#ff7d63" stroke-width=".14"/>'),`Dome. ${TERMS.dome} The nearer the well, the deadlier, and only the rims are lived on. A thin green fringe runs a little past the circle.`,1]])
    +group('People',[[capital('human','ozerna'),'Human capital'],[sym(icon('human','town')),'Town'],[sym(icon('human','fort'),.8),'Fort'],[sym(icon('human','village'),1.05),'Village'],
      [capital('dwarf','jarn'),'Dwarven capital'],[sym(icon('dwarf','fort'),.8),'Dwarven fort'],[sym(icon('dwarf','village'),1.05),'Dwarven village'],
      [capital('elf','ithrien'),'Elven capital'],[sym(icon('elf','fort'),.8),'Elven tower'],[sym(icon('elf','village'),1.05),'Elven village'],
      [sym(icon('beast','gather')),'Beastmen: clan market'],[sym(icon('beast','village'),1.05),'Beastmen\'s village'],[sym(ICON.port()),'Port'],[sym(icon('elf','port'),.9),'Elven port'],[sym(icon('beast','port'),.9),'Beastmen\'s landing'],
      [sym(ICON.mine()),'Mine'],[sym(ICON.oasis()),'Oasis'],[sym(ICON.crystal()),'Synthora colony'],[sym(hut('human'),.8),'Hamlet, unnamed'],[sym(ICON.camp(),.8),'Seasonal camp'],[sym(ICON.ruin(),.8),'Ruin']],
      'A mark stands for a whole place, its houses and its land: a city is about 12 km across, a town 6, a village or a fort 2, a hamlet 1. Most of the world is wild: villages keep to the rims of the domes, hamlets to the cities, ports and forts. Forts show from zoom 1.8×, villages from 2.6×, hamlets from 4.5×.')
    +group('Realms',Object.keys(FLAGS).map(k=>[`<svg viewBox="-.1 -.15 1.1 .8">${cloth(k)}</svg>`,REALMS[k].name]))
    +group('Ways',[[way('#efe2bf',.24,'.4 .24'),'Trade road'],[way('#e2d0a8',.14,'.2 .2'),'Mule track'],[way('#ffbe60',.2,'.01 .33','round'),'Footpath'],[way('#d6e8f0',.14,'.3 .3'),'Sea lane or river run'],['<svg viewBox="-1 -.5 2 1"><path d="M-.85,-.36H.85V.36H-.85Z" fill="#24160b"/><path d="M-.8,-.25H.8V.25H-.8Z" fill="#a87a48"/><path d="M-.6,-.25V.25M-.3,-.25V.25M0,-.25V.25M.3,-.25V.25M.6,-.25V.25" stroke="#4a2e14" stroke-width=".07"/></svg>','Small wooden bridge'],
      ...(ICON.traveller?[[many(ICON.traveller,'wagon','mules','camels','ship','canoe'),'Who is on the way: caravans, pack trains, ships and canoes',1]]:[])])
    +group('The land',[[sym(volcIcon('active',1),1.1),'Active volcano'],[sym(volcIcon('dormant',1),1.1),'Dormant volcano'],[sym(volcIcon('extinct',1),1.1),'Extinct volcano'],[sym(ICON.mire(),.9),'Violet mire'],
      [sym(ICON.deep(),.8),'Way underground'],[sym(ICON.sky(false),1),'Sky islands'],[sym(ICON.res('cave'),.8),'Crystal cave'],[sym(ICON.res('hot'),.8),'Hot spring'],[sym(ICON.res('spring'),.8),'Cold spring']])
    +group('Goods',[[many(ICON.res,'iron','copper','brass','tin','gold'),'Iron, copper, brass earth, tin, silver',1],[many(ICON.res,'blue','stone','earth','coal','salt'),'Crystal, stone, earths and colours, coal, salt',1],
      [many(ICON.res,'crop','fruit','herb','nut','dye'),'Crop, orchard, healing herbs, nuts, dye',1],[many(ICON.res,'mana'),'Mana plant',1],[many(ICON.res,'timber','gum','honey'),'Timber, tar and incense, honey',1],[many(ICON.res,'herd','fur','fish','shore','whale'),'Pasture, furs, fish, shells and pearls, seals and whales',1]],
      `From zoom ${PLOT_Z}× every settlement shows the fields, gardens, orchards and fishing boats it lives on. ${view.touch?'Tap':'Hover over'} one to see what it gives.`)
    +group('Beasts and sights',[[many(what=>sightIcon({what}),'griffin','blood-wolf','wyvern','snow stag','cave bear','drakehound'),'Where a creature lives: each has its own picture',1],[many(ICON.wild,'hoof','antler','wing','fluke'),'Ordinary animals',1],
      [many(ICON.wild,'honey','steps','lime','meadow'),'Honey, honey steps, limes, flowers',1],[many(ICON.wild,'fall','ice','steam','spire','whirl'),'Waterfall, ice, steam, rock, whirlpool',1]])
    +group('Ground',Object.keys(PAL).filter(k=>!SEAB(k)).map(k=>[swatch(PAL[k][0].join(' ')),BIOMES[k].name]))
    +group('Going',Object.values(GOING).map(([name,rgb,text])=>[swatch(rgb),`<b>${name}.</b> ${text}`,1]),'What the ground lets through, away from the roads. The Going layer lays these colours over the map, and the note under the cursor says what is underfoot.')
    +`<p>${view.touch?'Tap the map for details. Two fingers zoom, and more appears as you come closer.':'Hover for details, click a place for all it lives on. The wheel zooms, and more appears as you come closer. Double click shows the whole map.'}</p>`;
  const toggle=()=>{ box.hidden=!box.hidden; key.classList.toggle('on',!box.hidden); if(innerWidth<=820) document.getElementById('info').hidden=true; };   // a narrow window has room for one panel
  key.onclick=toggle; addEventListener('keydown',e=>{ if(e.key==='Escape'&&!box.hidden) toggle(); });
  if(view.touch) view.canvas.addEventListener('pointerdown',()=>{ if(!box.hidden) toggle(); });   // on a phone the sheet covers the map: a touch beside it closes it
  box.addEventListener('change',e=>flip(e.target.dataset.layer));
}
});
