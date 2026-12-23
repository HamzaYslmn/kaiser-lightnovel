part(function(){
// ---------- volcanoes ----------
// Each is a decal (water.js), so it stays sharp at any zoom.
{ const rgba=(rgb,a)=>`rgba(${rgb},${a})`;

// volcanoes: crater glow on active cones, smoke straight up (no wind), a thin wisp on dormant ones
for(const {x,y,state:st,size:sz} of VOLCANOES){ const k=.55+.3*sz; if(st==='extinct') continue; const c=decal(x,y,4*k);
  if(st==='active'){ c.disc(x,y,k*1.2,'rgba(255,140,60,.55)','rgba(255,90,30,0)');
    for(let j=0;j<7;j++) c.disc(x+k*.12*Math.sin(j*1.7),y-k*(.4+.42*j),k*(.25+.13*j),rgba('150,146,140',.32-.035*j),'rgba(150,146,140,0)'); }
  if(st==='dormant'){ c.strokeStyle='rgba(225,225,220,.22)'; c.lineWidth=.12; c.beginPath(); c.moveTo(x,y-.2); c.bezierCurveTo(x+.3*k,y-.7*k,x-.3*k,y-1.2*k,x+.1*k,y-1.8*k); c.stroke(); }
}
}
});
