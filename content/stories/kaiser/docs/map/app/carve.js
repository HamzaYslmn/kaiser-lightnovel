part(function(){
// ---------- carving the isles ----------
// Draws the pictures app/sky.js hangs over the map: five rocks and the two halves of a ring of cloud. Two shaders march through
// a solid shape, once, while the map loads; from then on the pictures only move. CARVED gives an address for each when all are
// done. Look and light are made here; where an isle hangs and how it floats, in sky.js.
const CARVED=(()=>{
// [name, px, seed, root: how deep it reaches down, crag: how high the rock stands on it (the small ones are swept flat)]
const ROCKS=[['main',640,5.8,1.05,.62],['a',256,11,1,0],['b',256,17.2,1.1,.12],['c',256,23.9,.95,0],['d',256,31.4,1.1,.16]];
const HEAD=`#version 300 es
precision highp float; uniform vec4 I; uniform float SIZE; out vec4 o;   // I: seed, root, crag, half of the cloud
const vec3 F=vec3(0.,-.42,-.9075), U=vec3(0.,.9075,-.42), L=normalize(vec3(-.62,.62,.30));   // seen from the south and a little above, so the torn underside shows; the ground's sun: low, warm, in the northwest
float h3(vec3 p){p=fract(p*.1031+I.x*.11); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}`;
const ROCK=HEAD+`
float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+I.x*.37); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5; for(int k=0;k<4;k++){s+=a*n2(p); p=mat2(.8,.6,-.6,.8)*p*2.03+7.1; a*=.5;} return s/.94;}
float ridge(vec2 p){float s=0.,a=.5; for(int k=0;k<4;k++){s+=a*(1.-abs(2.*n2(p)-1.)); p=mat2(.8,.6,-.6,.8)*p*2.07+3.7; a*=.5;} return s/.94;}
float edge(vec2 q){vec2 a=q/(length(q)+1e-4); return .86*(.74+.36*fbm(a*1.5+4.)+.07*(n2(a*6.)-.5));}   // the outline, by direction
float crag(vec2 q){vec2 c=q-vec2(-.12,-.16); return I.z*(exp(-dot(c,c)*9.)*(.45+.75*ridge(q*2.6+2.))+.35*exp(-dot(q-vec2(.3,.02),q-vec2(.3,.02))*22.)*ridge(q*3.+8.));}
float top(vec2 q,float d){return .05*fbm(q*3.)+crag(q)-.10*smoothstep(.72,1.,d);}
float rock(vec3 p){ float l=length(p.xz), R=edge(p.xz), d=l/R; if(d>1.25) return (l-R)*.7;
  float in_=max(0.,1.-d), low=-.12-I.y*pow(in_,.62)*(.22+1.35*pow(ridge(p.xz*2.3+11.),2.));   // hanging blades, deepest under the middle
  float f=max(max(p.y-top(p.xz,d),(low-p.y)*.62)*.55,(l-R)*.7);
  return f<.12?f+.05*(n3(p*vec3(5.,3.,5.))-.5)+.024*(n3(p*vec3(13.,17.,13.))-.5)+.010*(n3(p*34.)-.5):f; }
void main(){
  vec2 u=(gl_FragCoord.xy/SIZE*2.-1.)*1.02; u.y-=.30;
  vec3 eye=vec3(u.x,0.,0.)+U*u.y-F*2.2, q=eye, p, n=vec3(0.); float t=0., lit=1., occ=0., s=.03; int stage=0, j=0;
  // to the rock, then its slope, its hollows and its cast shadow, all in one loop round one call of rock(): with a call for each, the shader took 8.4 s to compile, not .75 (measured)
  for(int k=0;k<460;k++){ float f=rock(q);
    if(stage==0){ if(f<.0015||t>4.4||k>419){ if(f>.006) break; p=q; stage=1; } else {t+=f*.4; q=eye+F*t;} }
    else if(stage==1){ n[j/2]+=j%2==0?f:-f; if(++j==6){n=normalize(n); stage=2; j=1;} }
    else if(stage==2){ occ+=(float(j)*.05-f)/float(j); if(++j==5) stage=3; }
    else { lit=min(lit,12.*max(0.,f)/s); s*=1.33; if(s>=.9){stage=4; break;} }
    if(stage==1){q=p; q[j/2]+=j%2==0?.006:-.006;} if(stage==2) q=p+n*float(j)*.05; if(stage==3) q=p+n*.012+L*s; }
  if(stage<4){o=vec4(0.); return;}
  float ao=clamp(1.-1.9*occ,.0,1.), sun=max(0.,dot(n,L))*clamp(lit,0.,1.), d=length(p.xz)/edge(p.xz), g=fbm(p.xz*9.), up=smoothstep(.35,.75,n.y);
  // foamed rock: pale, in beds, full of holes
  float bed=n3(vec3(p.x*1.6,p.y*15.+2.*n2(p.xz*3.),p.z*1.6)), hole=smoothstep(.63,.74,n3(p*30.))*smoothstep(.3,.6,n3(p*7.+3.));
  vec3 c=mix(vec3(.50,.46,.42),vec3(.80,.74,.65),.25+.75*bed); c=mix(c,vec3(.56,.60,.64),.45*smoothstep(-.1,-I.y,p.y)); c*=1.-.5*hole;
  // moss where it can lie, ivy over the rim
  float high=smoothstep(.16,.34,p.y+.10*(g-.5)), moss=up*(1.-.85*high*step(.2,I.z)), hang=.10+.42*pow(n2(vec2(atan(p.z,p.x)*7.,1.)),2.2);
  float ivy=(1.-up)*smoothstep(.0,.05,p.y+hang)*smoothstep(.72,.9,d)*smoothstep(.38,.56,n3(p*vec3(22.,9.,22.)));
  c=mix(c,mix(vec3(.17,.25,.12),vec3(.47,.50,.25),smoothstep(.22,.8,g))*(.74+.4*n3(p*42.)),moss); c=mix(c,mix(vec3(.12,.24,.10),vec3(.32,.46,.18),n3(p*36.)),ivy*.92);
  // the sun, the sky's blue in the shade, and a little light thrown back up by the ground far below
  vec3 e=vec3(1.18,1.06,.86)*sun*1.12+vec3(.38,.45,.57)*(.5+.5*max(0.,n.y*.5+.5))*(.3+.7*ao)+vec3(.30,.26,.22)*max(0.,-n.y)*ao;
  c*=e; c+=vec3(1.,.9,.7)*.16*pow(1.-max(0.,dot(n,-F)),3.)*step(0.,dot(n,L))*ao;   // a bright rim against the ground
  c=mix(c,vec3(.55,.64,.74),.09);                                                // air between it and the eye
  o=vec4(pow(clamp(c,0.,1.),vec3(.92)),1.); }`;
// the ring of cloud round an isle, in two halves: I.w -1 the one behind the rock, 1 the one before it. The picture is 1.72 times as wide as the isle's
const CLOUD=HEAD+`
float puff(vec3 p){float s=0.,a=.5; for(int k=0;k<5;k++){s+=a*n3(p); p=p.yzx*2.04+5.3; a*=.5;} return s/.97;}
float den(vec3 p){ float l=length(p.xz), a=atan(p.z,p.x), body=1.-length(vec2((l-1.08-.06*sin(a*2.+1.))/.33,(p.y+.24-.05*sin(a*3.))/.17));
  if(body<-.75) return 0.; float thin=n3(vec3(cos(a)*1.7+9.,sin(a)*1.7,3.));   // here a bank, there a wisp
  return clamp((body*.95+(puff(p*3.4+2.)-.5)*2.5-.30+.75*(thin-.45))*2.2,0.,1.); }
void main(){ vec2 u=(gl_FragCoord.xy/SIZE*2.-1.)*1.75; u.y-=.30; vec3 p=vec3(u.x,0.,0.)+U*u.y-F*2.4, c=vec3(0.);
  float T=1., st=.02; for(int k=0;k<240;k++){ vec3 q=p+F*st*float(k); if(q.z*I.w<0.) continue; float d=den(q)*smoothstep(0.,.06,q.z*I.w); if(d<=0.) continue;
    float sh=0.; for(float s=1.;s<7.;s++) sh+=den(q+L*s*.05); float a=1.-exp(-d*st*13.), lit=exp(-sh*.42);
    c+=T*a*mix(vec3(.50,.56,.66),vec3(1.,.97,.90),lit); T*=1.-a; if(T<.01) break; }
  float e=1.-T, rim=smoothstep(1.74,1.55,abs(u.x)); o=vec4(c,e)*rim*.94; }`;
return (async()=>{
  const c=new OffscreenCanvas(1,1), gl=c.getContext('webgl2',{preserveDrawingBuffer:true}); if(!gl) throw Error('the isles cannot be carved: no WebGL2');   // sky.js falls back to the icon
  const ready=gl.getExtension('KHR_parallel_shader_compile'), urls={}, pause=()=>new Promise(r=>setTimeout(r,20));
  const bench=src=>{ const pr=gl.createProgram(); for(const [kind,text] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,src]]){const s=gl.createShader(kind); gl.shaderSource(s,text); gl.compileShader(s); gl.attachShader(pr,s);}
    gl.linkProgram(pr); return pr; };
  const carve=async(pr,name,px,...I)=>{ while(ready&&!gl.getProgramParameter(pr,ready.COMPLETION_STATUS_KHR)) await pause();   // asking sooner would hold the page up
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw Error('the isles cannot be carved: '+gl.getProgramInfoLog(pr));
    const big=c.width=c.height=2*px; gl.viewport(0,0,big,big); gl.useProgram(pr); gl.uniform4f(gl.getUniformLocation(pr,'I'),...I); gl.uniform1f(gl.getUniformLocation(pr,'SIZE'),big);
    gl.enable(gl.SCISSOR_TEST); for(let y=0;y<big;y+=160){gl.scissor(0,y,big,160); gl.drawArrays(gl.TRIANGLES,0,3); await pause();}   // in strips, so the map can move meanwhile
    const half=new OffscreenCanvas(px,px), g=half.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(c,0,0,px,px);   // drawn at twice the size, then halved: smooth edges
    urls[name]=URL.createObjectURL(await half.convertToBlob()); };
  const rock=bench(ROCK), cloud=bench(CLOUD);
  await carve(cloud,'cloud-back',640,4.2,0,0,-1); await carve(cloud,'cloud-front',640,4.2,0,0,1); for(const [name,px,...I] of ROCKS) await carve(rock,name,px,...I,0);
  gl.getExtension('WEBGL_lose_context')?.loseContext(); return urls; })();
})();
});
