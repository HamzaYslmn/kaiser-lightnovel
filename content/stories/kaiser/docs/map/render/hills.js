part(function(){
// ---------- hills ----------
// Velika Step's relief, low and long as on a real steppe: broad swells between the rivers, a few groups of hills, a dry upland in the
// northeast, and dry valleys that the melting snow has cut, each running down to a river. All of it is laid on after the rivers and roads,
// which stay where they were traced; light, shadow and the heights on the hover card read it. The plain round the cave stays level (Ch6),
// and so do the marsh and the ground beside water. Here .01 of height is some 25 m.
// groups of hills: x, y, how far they reach, how high
const TORS=[[85.2,42.1,2.2,.016],[86.3,36.4,1.8,.016],[78.3,46,1.9,.014],[82.6,42.7,1.6,.014],[83.4,48.7,1.7,.018],[87.6,45.2,1.8,.014]];
{ const {x:X,y:Y,r:R}=DOMES.find(d=>d.name==='Velika Step'), near=(q,far)=>q.some(([x,y])=>Math.hypot(x-X,y-Y)<R*1.5+far);
  const water=RIV.filter(q=>near(q,2)), ways=PATHS.filter(p=>!/lane|river/.test(p.kind)&&near(p.pts,2)).map(p=>p.pts), meres=MERES.filter(q=>near(q,2)), edge=shape({poly:UPLAND});
  const least=(lines,x,y)=>lines.reduce((m,q)=>Math.min(m,segD(q,x,y,false)),9);
  const x0=(X-1.4*R)*S|0, y0=(Y-1.4*R)*S|0, n=2.8*R*S|0, rise=new Float32Array(n*n), from=new Int32Array(n*n).fill(-2), rain=new Float32Array(n*n).fill(1), open=heap(), order=[];
  const at=k=>(y0+(k/n|0))*W+x0+k%n;
  for(let k=0;k<n*n;k++){ const i=at(k), x=(x0+k%n+.5)/S, y=(y0+(k/n|0)+.5)/S, t=Math.hypot(x-X,y-Y)/R, bank=least(water,x,y);
    if(bank<.1||bed(x,y)<.12||t>1.38||!land[i]){from[k]=-1; open.push(k,Hh[i]);}   // where the water of the dry valleys ends
    let on=land[i]?sm(1.36,1.02,t)*sm(.24,.08,M[i])*sm(1.5,2.7,Math.hypot(x-74.9,y-47.7))*sm(.95,1.5,Math.hypot((x-84.2)/3.2,(y-45.4)/1.9))*sm(.1,1.6,bank):0; if(!on) continue;
    const shore=sm(.45,1.3,bed(x,y))*sm(.12,1.1,meres.reduce((m,q)=>Math.min(m,pip(q,x,y)?0:segD(q,x,y)),9)), bend=.9*(fbm(x*.5+3,y*.5,3)-.5);   // a lake lies on the land, not in a pit, and the dried one keeps its flat bed
    let h=.026*sm(.32,.68,fbm(x*.26+31,y*.26,3))+.010*fbm(x*.9+5,y*.9,3);
    for(const [a,b,far,k] of TORS){const q=Math.hypot(x-a+bend,(y-b-bend)*1.3)/far; if(q<1) h+=k*(1-q*q)*(1-q*q)*(.6+.8*fbm(x*1.3,y*1.3+9,3));}
    rise[k]=on*(.034*shapeW(edge,x,y,1.3)+shore*h)*(.5+.5*sm(.1,.7,least(ways,x,y))); }
  // every point sends its water to the neighbour it was reached from, going up from the rivers over the lowest ground first
  for(let k;(k=open.pop())!==undefined;){ order.push(k);
    for(const d of [-1,1,-n,n,-n-1,-n+1,n-1,n+1]){const m=k+d; if(m<0||m>=n*n||from[m]!==-2||Math.abs(m%n-k%n)>1) continue; from[m]=k; open.push(m,Hh[at(m)]+rise[m]);} }
  for(let j=order.length;j--;) if(from[order[j]]>=0) rain[from[order[j]]]+=rain[order[j]];
  const cut=rain.map(a=>sm(2,6,Math.log(a)));
  for(let k=0;k<n*n;k++) if(rise[k]){ const c=(4*cut[k]+2*(cut[k-1]+cut[k+1]+cut[k-n]+cut[k+n])+cut[k-n-1]+cut[k-n+1]+cut[k+n-1]+cut[k+n+1])/16; Hh[at(k)]+=rise[k]*(1-.8*c); } }
const Hb=blur(Hh,1.2);   // where terrain sits below its surroundings (valleys, gullies) it is shaded deeper
});
