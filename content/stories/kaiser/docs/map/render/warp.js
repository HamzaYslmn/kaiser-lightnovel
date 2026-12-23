part(function(){
// ---------- world warp ----------
// All data above is in spec coordinates. The drawing grows the northern continent B (~16% east-west,
// ~9% north-south) by squeezing the western ocean, the northern edge, the central sea and C a little.
// Both maps are monotone piecewise-linear, so every pixel can be traced back to spec space,
// where biome anchors, zones and noise live.
const YK=[[-50,-50],[0,0],[6,4.5],[62,66],[70,72.5],[120,120],[200,200]];   // spec y -> world y
const DK=[[-50,0],[0,0],[21,-11.04],[142,8.32],[178,0],[300,0]];           // x shift inside B's band
const band=y=>1-sm(58,70,y);
const fw=([x,y])=>[x+band(y)*plin(DK,x,0,1), plin(YK,y,0,1)];
const P=poly=>poly.map(fw);
function unwarpX(X,b){
  let i=1; for(;i<DK.length-1;i++) if(X<=DK[i][0]+b*DK[i][1]) break;
  const x0=DK[i-1][0], x1=DK[i][0], X0=x0+b*DK[i-1][1], X1=x1+b*DK[i][1];
  return x0+(x1-x0)*(X-X0)/(X1-X0);
}
});
