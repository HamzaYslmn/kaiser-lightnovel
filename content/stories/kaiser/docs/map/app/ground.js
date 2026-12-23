// The ground layer: one WebGL shader draws land, sea, light and cloud for whatever the camera sees. The world is worked out
// once into a handful of 1600x1056 field textures (render/terrain.js), 8 texels a unit; the shader redraws the coast, rivers and
// lakes from distances, so they stay sharp at any zoom, and lays trees, grass, dunes, rock and waves over the colours close up.
// Nothing is painted ahead or kept per place: a view costs one draw, and a still map costs nothing.
const ground=(()=>{
  const canvas=document.getElementById('ground'), gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
  const FW=1600, FH=1056;   // the fields' size: 8 texels a map unit
  if(!gl){ document.getElementById('find').insertAdjacentHTML('beforeend','<p>This browser has no WebGL 2, so the ground stays blank.</p>'); return {set(){},done(){},draw(){},moving:1}; }
  canvas.addEventListener('webglcontextlost',()=>location.reload());   // ponytail: the fields are not kept on the page; a reload works them out again

  const VERT=`#version 300 es
  void main(){vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(v,0.,1.);}`;

  // ---- the noise the shader lays over the fields: three tiles that repeat without a seam, drawn once at start ----
  // N1: soft noise, ridged noise, one random value per tree crown, the crown's height. N2: slope of rock, slope of the crowns.
  // N3: a pavement of cracked plates: how far a point is from a crack, one random value per plate.
  const NOISE=`#version 300 es
  precision highp float; precision highp int; layout(location=0) out vec4 n1; layout(location=1) out vec4 n2; layout(location=2) out vec4 n3;
  float rnd(ivec2 c,int per,int s){c=(c%per+per)%per; uint h=uint(c.x)*374761393u+uint(c.y)*668265263u+uint(s)*2246822519u; h=(h^(h>>13))*1274126177u; return float((h^(h>>16))&65535u)/65535.;}
  float vn(vec2 p,int per,int s){vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 c=ivec2(i);
    return mix(mix(rnd(c,per,s),rnd(c+ivec2(1,0),per,s),f.x),mix(rnd(c+ivec2(0,1),per,s),rnd(c+ivec2(1,1),per,s),f.x),f.y);}
  float fbm(vec2 u){float s=0.,a=.5; int per=6; for(int o=0;o<6;o++){s+=a*vn(u*float(per)+float(o)*3.7,per,o); a*=.5; per*=2;} return s/.984;}
  float ridged(vec2 u){float s=0.,a=.5; int per=8; for(int o=0;o<5;o++){s+=a*(1.-abs(2.*vn(u*float(per)+float(o)*1.3,per,20+o)-1.)); a*=.5; per*=2;} return s/.969;}
  vec2 crown(vec2 u){vec2 p=u*44.; ivec2 c=ivec2(floor(p)); vec2 best=vec2(0.);
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ivec2 q=c+ivec2(x,y); vec2 at=vec2(q)+.5+.8*(vec2(rnd(q,44,50),rnd(q,44,51))-.5); float r=.5+.4*rnd(q,44,52), d=length(p-at)/r, h=1.-d*d; if(h>best.x) best=vec2(h,rnd(q,44,53));}
    return best;}
  // Rock is read as a slope, where noise made from grid values shows its squares as a weave. This one is made from slopes and
  // bent a little, and each finer layer keeps to the crests of the last, so spurs stand up with smooth ground between them.
  vec2 dir(ivec2 c,int per,int s){float a=rnd(c,per,s)*6.2832; return vec2(cos(a),sin(a));}
  float gn(vec2 p,int per,int s){vec2 i=floor(p),f=p-i,w=f*f*f*(f*(f*6.-15.)+10.); ivec2 c=ivec2(i),x=ivec2(1,0),y=ivec2(0,1);
    return mix(mix(dot(dir(c,per,s),f),dot(dir(c+x,per,s),f-vec2(x)),w.x),mix(dot(dir(c+y,per,s),f-vec2(y)),dot(dir(c+x+y,per,s),f-1.),w.x),w.y);}
  float rock(vec2 u){u+=.035*vec2(gn(u*5.,5,40),gn(u*5.,5,41)); float s=0.,a=.55,w=1.; int per=5;
    for(int o=0;o<6;o++){float n=1.-min(1.,1.7*abs(gn(u*float(per)+float(o)*1.3,per,60+o))); s+=a*w*n*n; w=min(1.,.35+n); a*=.52; per*=2;} return s;}
  vec2 plates(vec2 u){u+=.012*vec2(gn(u*9.,9,42),gn(u*9.,9,43)); vec2 p=u*24.; ivec2 c=ivec2(floor(p)); float a=9.,b=9.,id=0.;
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ivec2 q=c+ivec2(x,y); float d=length(p-vec2(q)-vec2(rnd(q,24,54),rnd(q,24,55))); if(d<a){b=a; a=d; id=rnd(q,24,56);} else b=min(b,d);}
    return vec2(min(1.,b-a),id);}
  void main(){vec2 u=gl_FragCoord.xy/512.; vec2 c=crown(u); n1=vec4(fbm(u),ridged(u),c.y,c.x); n3=vec4(plates(u),0.,1.); float e=1./900.;
    vec2 r=vec2(rock(u+vec2(e,0.))-rock(u-vec2(e,0.)),rock(u+vec2(0.,e))-rock(u-vec2(0.,e)))/(2.*e);
    vec2 t=vec2(crown(u+vec2(e,0.)).x-crown(u-vec2(e,0.)).x,crown(u+vec2(0.,e)).x-crown(u-vec2(0.,e)).x)/(2.*e);
    n2=vec4(.5+r/44.,.5+t/260.);}`;

  const FRAG=`#version 300 es
  precision highp float; precision highp sampler2D; out vec4 outCol;   // a phone may read textures at low precision by default
  uniform vec2 O; uniform float K,PX,TOP,DETAIL,READY;   // O: the world point at the canvas corner; K: device px a unit; PX: device px a screen px; TOP: canvas height
  // Closer than detail 24 the patterns shrink in the world as the eye comes down. NIGH: how many times closer than 24, 1 before it. Two sizes
  // of the noise tiles, each step 2.5 times finer, are laid over each other and one passes into the next: every PA units, turned, and every PB; PW: how much of PB shows
  uniform float NIGH; float nigh,PA,PB,PW; vec4 D1,S1;   // nigh: 0 at detail 24, 1 past 43; D1, S1: N1 and N2 at the size that shows
  uniform sampler2D GEO,NRM,LIVE,DEAD,MAT,SEAS,FLOW,KIND,N1,N2,N3;
  uniform int RIVERS; uniform vec4 REACH[64]; uniform vec2 WIDE[64];   // the stretches of river in sight and their half widths at both ends
  const vec2 WORLD=vec2(200.,132.), SIZE=vec2(1600.,1056.);
  // smooth reads: a B-spline from four bilinear taps, so magnified fields show no squares; a plain read where a texel is under two pixels
  vec4 smoothly(sampler2D t,vec2 p){ if(K<17.) return textureLod(t,p/WORLD,0.); vec2 c=p*8.-.5,f=fract(c),i=c-f,f2=f*f,f3=f2*f;
    vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3;
    vec2 a=(i-.5+w1/g0)/SIZE,b=(i+1.5+w3/g1)/SIZE;
    return g0.y*(g0.x*textureLod(t,a,0.)+g1.x*textureLod(t,vec2(b.x,a.y),0.))+g1.y*(g0.x*textureLod(t,vec2(a.x,b.y),0.)+g1.x*textureLod(t,b,0.));}
  // noise that repeats every per units, blurred to the size of a pixel, so it never glitters
  float lod(float per){return max(0.,log2(512./(per*K)));}
  vec4 n1(vec2 p,float per){return textureLod(N1,p/per,lod(per));}
  vec4 n2(vec2 p,float per){return textureLod(N2,p/per,lod(per))-.5;}
  float comb(vec2 w,float per){return n1(w,per).r;}
  const mat2 TURN=mat2(.8,.6,-.6,.8);
  vec4 slopes(vec2 p){vec4 a=n2(TURN*p,PA); return mix(vec4(a.xy*TURN,a.zw*TURN),n2(p,PB),PW);}
  float hash(vec2 c){vec3 q=fract(vec3(c.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);}

  vec3 sea(vec2 p,vec4 g,float soft,float fine){
    float d=max(0.,g.w)*(.75+.5*soft), shelf=n1(TURN*p,21.).r;
    vec3 c=mix(vec3(.30,.55,.55),vec3(.17,.39,.44),smoothstep(0.,1.1,d));
    c=mix(c,vec3(.105,.265,.335),smoothstep(.8,4.,d+2.*(shelf-.5))); c=mix(c,vec3(.062,.165,.235),smoothstep(3.,11.,d+5.*(shelf-.5))); c=mix(c,vec3(.040,.108,.170),smoothstep(9.,26.,d));
    if(g.w<2.6&&K>14.){ vec4 b=n1(TURN*p,5.7);   // the bed shows through the shallows: pale bars where the sand gathers, dark rock between
      float bar=b.r+.35*(b.g-.5)+.10*(fine-.5); c=mix(c,vec3(.42,.63,.58),smoothstep(.50,.66,bar)*smoothstep(1.9,.25,g.w)*smoothstep(14.,50.,K)*.55); c*=1.-.20*smoothstep(.46,.34,bar)*smoothstep(2.6,.4,g.w)*smoothstep(14.,50.,K); }
    vec4 s=textureLod(SEAS,p/WORLD,0.);   // what lives in the water: kelp, reef, a drowned mire
    if(s.r>.004){ vec3 kelp=mix(vec3(.16,.42,.36),vec3(.29,.52,.38),smoothstep(.5,.72,n1(vec2(p.x*.6,p.y*2.4),13.).r));
      vec3 reef=mix(vec3(.24,.55,.53),vec3(.60,.74,.58),smoothstep(.47,.66,n1(p,7.).r)*smoothstep(3.5,.6,g.w)*.8);
      c=mix(c,mix(kelp,reef,s.g),s.r*.72); }
    c=mix(c,vec3(.27,.20,.34),s.b*.85);
    // Meliket's inner gulf: cloudy past the Wax bar, sweet and brown under the south and east shore, where the sour skin floats in pieces
    if(p.x>44.&&p.x<47.6&&p.y>51.&&p.y<53.4){ float in_=smoothstep(44.15,44.85,p.x+.5*(shelf-.5)), side=max(smoothstep(51.8,52.15,p.y),smoothstep(46.,46.5,p.x)*smoothstep(51.5,51.8,p.y));
      float sweet=side*smoothstep(.36,.12,g.w+.2*(fine-.5)), skin=side*smoothstep(.28,.18,g.w)*smoothstep(.50,.53,n1(TURN*p+4.,2.3).r+.10*(fine-.5));
      c=mix(c,vec3(.37,.49,.35)*(.88+.24*fine),.85*in_); c=mix(c,vec3(.46,.29,.12)*(.85+.3*soft),.85*sweet*in_); c=mix(c,vec3(.76,.62,.40)*(.85+.3*fine),.85*skin*in_); }
    vec2 w=n2(vec2(p.x*.7+p.y*.3,p.y*1.6-p.x*.2),6.).xy; if(K>60.) w+=.7*smoothstep(60.,150.,K)*n2(vec2(p.x*.5+p.y*.35,p.y*1.7-p.x*.3),1.7).xy; if(nigh>0.) w=mix(w,.35*w+.32*S1.xy,nigh);
    c*=1.+.5*(w.x+w.y)*smoothstep(9.,40.,K);   // swell
    c*=.94+.12*soft;
    float near=-g.y, f=max(.045/NIGH,1.3/K);
    if(near<.6){ float open=.35+.95*textureLod(KIND,p/WORLD,0.).r;   // two broken lines of surf, wide off a cape and thin in a bay
      c+=vec3(.42,.47,.44)*open*(smoothstep(f,0.,near)*(.35+.5*fine)+.35*smoothstep(f*.5,0.,abs(near-f*2.6*open))*smoothstep(.45,.62,fine)
        +.22*smoothstep(f*.5,0.,abs(near-f*5.2*open))*smoothstep(.52,.68,fine)*smoothstep(30.,80.,K)); }
    return c; }

  // a dune's slope along the wind: a long lit back, then a face in the lee half as long and twice as steep
  float dune(float u){float s=fract(u); return s<.67?.5*sin(s*4.689):-sin((s-.67)*9.52);}
  // where a crown stands: each has a number, and grows where the wood is dense enough for it
  float stands(vec4 t,float wood){return smoothstep(t.b-.12,t.b+.12,wood*1.15)*smoothstep(.02,.3,t.a);}

  vec3 land(vec2 p,vec4 g,float soft,vec2 both){ float fine=both.x;
    float close=smoothstep(10.,44.,K), near=smoothstep(45.,130.,K), far=1.-smoothstep(10.,20.,K);
    vec4 tiny=K>40.?n1(TURN*p,.62):vec4(.5); if(nigh>0.) tiny=mix(tiny,D1,nigh);
    vec2 wp=p+(both-.5)*(.5+.35*close)+(tiny.rg-.5)*.16*near/NIGH, uv=wp/WORLD;   // the fields' edges break up on the noise
    vec4 D=textureLod(DEAD,uv,0.), A=D; if(D.a<1.) D=smoothly(DEAD,wp); if(D.a>0.) A=smoothly(LIVE,wp);
    vec4 M=textureLod(MAT,uv,0.), Q=textureLod(KIND,uv,0.), nr=smoothly(NRM,p);
    float life=clamp(D.a+(fine-.5+.5*(tiny.r-.5)*near)*3.2*D.a*(1.-D.a)*(.4+close),0.,1.), wood=A.a*life*(1.-.35*smoothstep(.58,.70,fine)), dead=1.-life, grass=min(1.,Q.g*1.25)*life, tall=smoothstep(.80,.92,Q.g)*life, wet=Q.a*1.25*life;   // tall: grass over a man's head
    vec3 c=mix(D.rgb,A.rgb,life); c*=.93+.16*soft; c*=1.+(fine-.5)*.34*close+(tiny.r-.5)*.30*near;
    vec4 r1=n2(p,3.3)*(1.-.7*nigh), r2=n2(TURN*p,.9); if(nigh>0.) r2=mix(r2,.75*S1,nigh);
    float slope=clamp(length(nr.xy)*1.3,0.,1.), rough=max(M.b,slope*.7)+.14*dead;
    vec2 gr=nr.xy*1.05+(r1.xy*2.1*smoothstep(7.,26.,K)+r2.xy*1.5*smoothstep(30.,95.,K))*(.10+.95*rough)*(1.-.6*wood);
    // Ambar's wood grows as a tumour does: swollen masses that run into each other, thickest toward the well, many dead in the middle,
    // and small ones that have already jumped into the sound grass
    float far_=distance(p,vec2(55.8,47.1)); if(far_<2.5&&K>10.5){ float ill=max(smoothstep(.45,.75,A.a),smoothstep(.3,.7,Q.b))*life, colony=smoothstep(.44,.58,n1(p+9.,9.).r), in_=smoothstep(2.,.5,far_);
      vec2 q=p+(both-.5)*.24; vec4 a=n1(TURN*q+3.,15.), b=n1(q+5.,7.), over=n1(TURN*(q-.07)+3.,15.);
      float la=ill*(.12+.40*in_+.42*colony), lb=max(ill*(.25+.55*colony),.06*life*(1.-M.r)*smoothstep(2.3,2.,far_));
      float ta=smoothstep(a.b-.04,a.b+.04,la)*smoothstep(.04,.2,a.a), tb=smoothstep(b.b-.04,b.b+.04,lb)*smoothstep(.04,.2,b.a), m=max(ta,tb), h=mix(b.a,a.a,ta), id=mix(b.b,a.b,step(.5,ta));
      vec3 flesh=mix(vec3(.37,.23,.20),vec3(.50,.42,.27),fract(id*37.)); flesh=mix(flesh,vec3(.27,.30,.19),step(.7,fract(id*91.)));
      float rot=step(.5,fract(id*53.))*smoothstep(.66,.90,h+.3*(fine-.5))*m;
      c*=1.-.45*smoothstep(over.b-.04,over.b+.04,la)*smoothstep(.1,.5,over.a)*(1.-ta);   // the shadow of the big ones
      c=mix(c,flesh*(.75+.5*fine),.85*m); c*=1.-.55*m*smoothstep(.45,.05,h); c=mix(c,vec3(.085,.065,.065),.9*rot);
      gr+=mix(n2(q+5.,7.).zw,n2(TURN*q+3.,15.).zw*TURN,ta)*6.5*m; wood=mix(wood,.62*(1.-rot),m); wet*=1.-m; grass*=1.-m; }
    if(dead>.02&&K>14.){ float gap=n1(p+.5*fine,11.).g+.10*(tiny.g-.5); c*=1.-.45*dead*(1.-M.g)*smoothstep(.80,.90,gap)*close; }   // rifts in the scorched ground
    float snow=M.a<.02?0.:smoothstep(.34,.60,M.a+(n1(p,4.7).g-.5)*.42*(1.-abs(2.*M.a-1.))*(.5+close));
    float rk=max(M.b,smoothstep(.25,.7,slope)*.8);
    if(rk>.08&&K>34.&&snow<.95){ float s=fract(smoothly(GEO,p).x*46.+2.6*fine+.7*tiny.g), face=smoothstep(.45,.72,s)*smoothstep(1.,.88,s)*rk*smoothstep(34.,90.,K)*smoothstep(.40,.60,soft*.5+fine*.5)*(1.-nigh);   // ledges: the beds of the rock where they come out, along the height lines
      gr+=nr.xy*(face*1.3-.2*rk); c*=1.-.18*face; }
    if(Q.b>.03&&K>34.){ // a skin that shrank and cracked into plates: dried clay, salt, cooled lava, ground that freezes and thaws
      vec2 q=textureLod(N3,p/3.3+fine*.02,lod(3.3)).rg; if(nigh>0.) q=mix(q,mix(textureLod(N3,TURN*p/PA,lod(PA)),textureLod(N3,p/PB,lod(PB)),PW).rg,nigh); float on=smoothstep(.42,.62,Q.b*.55+fine*.55+.1*(tiny.g-.5))*smoothstep(34.,90.,K);
      float crack=smoothstep(max(.10,8./K),0.,q.r)*(.45+.8*tiny.g)*on, hot=smoothstep(.05,.13,c.r-c.b)*smoothstep(.34,.2,c.g)*dead, salt=smoothstep(.50,.62,c.b)*smoothstep(-.01,.03,c.r-c.b);
      c*=1.+(q.g-.5)*.14*on*(1.-.7*salt); c=mix(c,mix(mix(c*.55,vec3(.95,.36,.10),hot),vec3(.98,.96,.93),salt),crack*.8);   // a crack is dark, or it glows, but salt grows out of it in a white ridge
      gr+=(vec2(q.g,fract(q.g*7.3))-.5)*.16*on; float glass=dead*smoothstep(.20,.13,c.g)*smoothstep(.55,.7,Q.b)*(1.-hot); c+=vec3(.20,.23,.28)*glass*on*smoothstep(.72,.95,fract(q.g*5.7))*smoothstep(.2,.6,tiny.r); }   // black glass: here and there a face throws back the sky
    if(g.y<.3){ float beach=smoothstep((.05+.42*max(0.,fine-.3))/NIGH,.0,g.y)*(1.-smoothstep(.2,.6,rk))*(1.-.7*wet)*smoothstep(8.,20.,K); c=mix(c,mix(vec3(.64,.57,.44),c*1.45+.03,dead),beach*.8); wood*=1.-beach; grass*=1.-beach; }   // sand on a low shore, grey shingle under Dead Land
    if(M.g>.02){ // sand: trains of dunes where it lies deep, thin sheets with the gravel showing between
      float v=dot(p,vec2(.85,.53)), u=dot(p,vec2(-.53,.85)), lat=n1(vec2(v*.8,u*.3),6.).r, deep=smoothstep(.45,.95,M.g+.6*(lat-.5));
      float a=dune(v*1.35+.45*sin(u*.62+1.2*sin(v*.37))+.18*sin(u*1.7+v*.5))*mix(.05,.24,smoothstep(36.,80.,K))*smoothstep(.24,.46,lat);   // long crests, broken where the sand runs thin
      float b=dune(v*4.6+.45*sin(u*2.3+v)+.22*sin(u*5.9-v*1.3)+.8*fine)*.15*smoothstep(50.,110.,K)*smoothstep(.36,.58,fine), r=sin(v*150.+22.*fine+5.*sin(u*6.))*.07*smoothstep(130.,230.,K);
      if(nigh>0.){ a*=1.-.6*nigh; b=mix(b,.16*mix(dune(dot(TURN*p/PA,vec2(3.,7.))+1.4*D1.r),dune(dot(p/PB,vec2(7.,4.))+1.4*D1.r),PW)*smoothstep(.36,.58,fine),nigh); r*=1.-nigh; }   // smaller dunes on the backs of the great ones
      gr=mix(gr,gr*.6+vec2(.85,.53)*(a+b+r),deep); grass*=1.-deep; }
    if(M.r>.02){ float w=smoothstep(.32,.6,M.r+.35*(fine-.5))*life; c=mix(c,vec3(.45,.50,.26)*(.75+.5*fine),w*.7); wood*=1.-.85*w; grass*=1.-.4*w; wet*=1.-w; }   // cleared land; its fields are marks (plots.js)
    if(grass>.05&&K>34.){ vec2 u=p+1.6*vec2(sin(p.y*.55+1.3*sin(p.x*.23)),sin(p.x*.47+1.1*sin(p.y*.31))); float lie=n1(vec2(u.x*.35,u.y),2.4).r-.5; if(nigh>0.) lie=mix(lie,D1.r-.5,nigh*(1.-tall)); c*=1.+vec3(1.,.9,.5)*lie*(.9-.45*tall)*grass*smoothstep(34.,90.,K);   // grass lies in whorls
      if(tall>.02){ vec2 w=vec2(dot(u,vec2(.94,.34))*.1,dot(u,vec2(-.34,.94))); float b=comb(w,.6); if(nigh>0.) b=mix(b,mix(comb(w,PA*.6),comb(w,PB*.6),PW),nigh);
        c*=1.+tall*1.1*(b-.5)*near; } }   // the giant grass: stems the wind has combed one way
    if(wet>.15&&K>14.){ ivec2 at=ivec2(floor(wp*8.-.5)); float mud=0.; for(int k=0;k<4;k++) mud=max(mud,step(.83,texelFetch(KIND,clamp(at+ivec2(k&1,k>>1),ivec2(0),ivec2(SIZE)-1),0).a)); vec4 b=n1(TURN*p,3.9);   // mud: beside a pool of the marsh, whose water is a lake's blue with a breath of green
      float v=b.g+.35*(fine-.5)+.12*(tiny.g-.5)+.35*(wet-1.)+6.*max(0.,wet-1.), lie=smoothstep(.66,.72,v)*close;  // standing water in winding cuts, reeds along it; past 1 the field itself says where it stands (marsh)
      c=mix(c,c*vec3(.80,.95,.62)*(.75+.7*tiny.g),smoothstep(.50,.64,v)*wet*close*.7); c=mix(c,mix(c*vec3(.34,.50,.56)+vec3(.02,.05,.06),mix(vec3(.15,.35,.41),vec3(.17,.36,.33),smoothstep(.35,.65,fine))*(.92+.16*b.r)+.10*c,mud),lie*mix(.85,.96,mud)); gr*=1.-.8*lie; grass*=1.-lie; wood*=1.-.8*lie; }
    if(snow>.01){ vec2 w=n2(vec2(dot(p,vec2(.8,.6))*.3,dot(p,vec2(-.6,.8))),2.6).xy; if(nigh>0.) w=mix(w,S1.xy,nigh); c=mix(c,vec3(.735,.785,.84),snow); gr=gr*(1.-.45*snow)+vec2(-.6,.8)*w.y*1.5*snow*close; }   // drifts combed one way
    if(near>0.&&wood<.6&&snow<.8){ // tussocks in the grass, stones on the bare ground, thicker under cliffs
      vec4 t=n1(TURN*p,1.05); vec2 s=n2(TURN*p,1.05).zw*TURN; if(nigh>0.){t=mix(t,D1,nigh); s=mix(s,S1.zw,nigh);} float bare=1.-min(1.,max(max(grass,wet),wood*2.)), scree=max(smoothstep(1.,.86,nr.w)*rk,max(1.4*smoothstep(.30,.42,M.b)*smoothstep(.62,.5,M.b),.6*dead*(1.-Q.b))*(1.-slope));   // and close on stony desert and on Dead Land
      float tuft=smoothstep(.75,.25,t.b)*grass*(1.-tall)*(1.-.6*snow)*smoothstep(.36,.60,fine*.5+tiny.r*.5), stone=smoothstep(.93-.35*scree,.98-.35*scree,t.b)*bare*(1.-smoothstep(.4,.8,M.g))*(1.-snow), on=smoothstep(.12,.5,t.a)*near;
      c*=1.+on*(tuft*.26*(t.a-.45)+stone*.12); gr+=s*on*(tuft*1.1+stone*2.4); }
    // trees: at every zoom crowns of the size that shows, one passing into the next. Q.r: needles, broad leaves, jungle, mushroom caps
    if(wood>.02){ float t=wood*.7, id=.5, top=.5; vec2 s=vec2(0.);
      if(K>10.5){ bool hi=K>76.; float pa=hi?4.3:15., pb=hi?1.7:4.3, f=hi?smoothstep(90.,190.,K):smoothstep(24.,62.,K); vec2 a=hi?p:TURN*p, b=hi?TURN*p:p;
        vec4 ta=n1(a,pa), tb=n1(b,pb); vec2 sa=n2(a,pa).zw, sb=n2(b,pb).zw; if(hi) sb=sb*TURN; else sa=sa*TURN;
        if(NIGH>1.){ ta=n1(TURN*p,PA); tb=n1(p,PB); f=PW; sa=n2(TURN*p,PA).zw*TURN; sb=n2(p,PB).zw;   // and the shadow each throws to the southeast
          c*=1.-.38*nigh*mix(stands(n1(TURN*(p-.010*PA),PA),wood),stands(n1(p-.010*PB,PB),wood),f); }
        t=mix(mix(stands(ta,wood),stands(tb,wood),f),t,far); id=mix(ta.b,tb.b,f); top=mix(ta.a,tb.a,f); s=mix(sa,sb,f)*7.5; }
      float spiky=smoothstep(.22,.08,Q.r), rain=smoothstep(.5,.66,Q.r)*smoothstep(.88,.8,Q.r), cap=smoothstep(.84,.95,Q.r), l=length(s)+.001, seen=smoothstep(14.,24.,K);
      vec3 leaf=c*mix(vec3(.50,.62,.50),vec3(1.08,1.12,1.0),wood)*(.86+.28*id);
      if(spiky>0.){ t*=mix(1.,smoothstep(.0,.2,top-.12-.16*cos(atan(s.y,s.x)*7.+id*20.)),spiky*seen); s=mix(s,s/l*1.5,spiky); leaf*=mix(vec3(1.),vec3(.82,.92,.98)*(.72+.7*top),spiky); }   // cones with ragged skirts
      if(rain>0.){ leaf*=mix(vec3(1.),mix(vec3(.80,.90,.80),vec3(1.5,1.38,1.0),smoothstep(.80,.92,id)),rain*seen); }                                                      // a dark roof, pale giants above it
      if(cap>0.){ s*=1.-cap*.7*smoothstep(.3,.6,top); leaf=mix(leaf,vec3(.80,.68,.58)*(.5+.5*id),cap*(smoothstep(.93,.98,top)+.55*smoothstep(.16,.10,abs(top-.62)*2.)*step(.5,id))*seen); leaf*=1.-.35*cap*smoothstep(.35,.1,top); }   // flat caps, ringed and eyed
      s+=r2.xy*3.*near*(1.-spiky)*(1.-cap);                    // leaves in clumps
      leaf=mix(leaf,vec3(.66,.72,.76),snow*smoothstep(.2,.7,top)*.7);
      c=mix(c*mix(1.,.55,wood),leaf,t); gr=gr*(1.-.35*t)+s*t*smoothstep(7.,24.,K); }
    // light: a low warm sun from the northwest, its cast shadows, and the blue of the sky filling them
    vec3 n=normalize(vec3(-gr,1.)); float sun=max(0.,dot(n,vec3(-.545,-.545,.637)))/.637, shade=1.-.60*nr.z, ao=nr.w; sun=min(sun,mix(1.9,1.22,snow));
    return c*(vec3(1.0,.955,.86)*sun*shade*.80+vec3(.31,.355,.44)*ao*(.72+.28*n.z)); }

  // The great tree of the elves (Pob Pren, data/nature.js), seen from above at one size on the map: thousands of trees grown into one.
  // Its boughs are plaited like creepers, show between the leaves and run out as roots under the wood; every mass of leaves is another kind of tree
  const vec2 GREAT=vec2(15.4,39.6); const float SPAN=.5;   // its middle and half its width, in map units
  vec4 mass(vec2 u){ vec4 m=vec4(-9.,0.,0.,0.);   // the highest mass over a point, u in half widths: height, its slope, its number
    for(int i=0;i<52;i++){ float k=float(i), a=k*2.4+1.3*hash(vec2(k,3.)), s=sqrt((k+.5)/52.), r=.125+.10*hash(vec2(k,7.))+.035*s; vec2 at=s*(.80+.20*hash(vec2(k,5.)))*vec2(cos(a),sin(a)), d=(u-at)/r;
      float l=dot(d,d), h=1.05-.80*s*s+.18*hash(vec2(k,9.))-.24*l; if(l<1.&&h>m.x) m=vec4(h,-.22*d/r,k); }
    return m; }
  vec4 tuft(vec2 p){ vec2 c=floor(p); vec4 m=vec4(0.); for(int j=0;j<9;j++){ vec2 q=c+vec2(j%3-1,j/3-1), d=p-q-.5-.7*(vec2(hash(q),hash(q+19.))-.5); float r=.55+.3*hash(q+7.), h=1.-dot(d,d)/(r*r); if(h>m.x) m=vec4(h,-2.*d/r,hash(q+31.)); } return m; }   // a clump of leaves: height, slope, number
  // n boughs of three strands, turning by turn as they go out from the middle: how round the strand is here, 0 beside it, and its slope
  vec4 plait(vec2 u,float turn,float n,float broad,float bend){ float r=length(u), t=(atan(u.y,u.x)+turn*r+.5*sin(r*3.1+n)+.35*(bend-.5))/6.2832*n, k=mod(floor(t),n), reach=n>9.?.95:1.25+.6*hash(vec2(k,43.+n)), wide=broad*pow(max(0.,1.-r/reach),.7), d=(fract(t)-.5+.35*(hash(vec2(k,41.+n))-.5))*6.2832/n*r;
    vec4 m=vec4(0.); if(wide<.004) return m; for(int i=0;i<3;i++){ float f=r*2./broad+1.6*sin(r*9.+k*2.)+float(i)*2.094+k, q=(d/wide-.6*sin(f))/.46, h=(1.-q*q)*(1.3+cos(f)); if(h>m.x) m=vec4(h,-q*vec2(-u.y,u.x)/(r+.01),0.); }
    m.x*=smoothstep(reach,reach*.8,r); return m; }
  vec3 great(vec3 c,vec2 p,vec2 both){ vec2 u=(p-GREAT)/SPAN; float r=length(u); if(r>2.1) return c;
    float px=K*SPAN, seen=smoothstep(4.,12.,K), sun; vec4 rag=n1(TURN*p,.9); vec2 S=mix(n2(p,.55).xy,S1.xy,nigh), fray=(D1.rg-.5)*.05*nigh/NIGH;
    vec2 v=u+(rag.rg-.5)*.13+(tuft(u/.05).yz)*.006+fray, w=u+(rag.rg-.5)*.03+fray;
    // the wood at its foot lies in haze, then in its long shadow to the southeast
    c=mix(c,vec3(.27,.36,.36),.20*smoothstep(1.7,.8,r)*seen);
    float shade=0.; for(int i=1;i<8;i++){ float o=float(i)*.12; shade=max(shade,smoothstep(-.12,.10,mass(v-vec2(.72,.69)*o).x-o*1.05)); }
    c*=1.-.70*shade*seen;
    // seven plaited boughs turn as they go out, and thin creepers wind the other way
    vec4 m=mass(v), big=plait(w,1.1,7.,.115,both.y), thin=plait(w,-1.7,11.,.034,both.x), bough=big.x>0.?big:thin;
    float bark=bough.x, on=smoothstep(0.,.35,bark)*seen, over=smoothstep(-.03,.03,(big.x>0.?.84:.98)-.80*r*r+.10*bark-m.x);   // over: here the bough lies above the leaves
    // the leaves
    if(m.x>-1.){ float kind=fract(hash(vec2(m.w,61.))*7.31), t1=smoothstep(2.,7.,px*.06), t2=smoothstep(2.,7.,px*.02), t3=smoothstep(2.5,7.,px*.006);
      vec4 none=vec4(.6,0.,0.,.5), a=mix(none,tuft(w/.06+m.w*3.),t1), b=mix(none,tuft(w/.02+m.w*5.),t2), e=t3>0.?mix(none,tuft(w/.006+m.w*7.),t3):none;
      vec2 g=m.yz*1.3+a.yz*.60*t1+b.yz*.45*t2+e.yz*.40*t3+S1.zw*1.3*nigh+u*.55;
      vec3 leaf=kind<.30?vec3(.155,.235,.095):kind<.46?vec3(.235,.305,.115):kind<.58?vec3(.275,.325,.235):kind<.70?vec3(.105,.185,.110):kind<.80?vec3(.285,.310,.125):vec3(.185,.270,.125);
      leaf*=.80+.20*a.w+.20*b.w+.20*e.w;
      float some=mix(b.w,e.w,t3), high=mix(b.x,e.x,t3), bloom=kind>.80?smoothstep(.40,.60,some*.5+a.w*.5+.15*(rag.g-.5)):0.; leaf=mix(leaf,kind>.93?vec3(.70,.68,.58):kind>.87?vec3(.62,.38,.42):vec3(.60,.50,.50),bloom*.72);   // some are in blossom
      float ripe=step(.70,fract(some*13.7))*smoothstep(.70,.86,high)*t2*(1.-step(.8,kind)); leaf=mix(leaf,kind<.30?vec3(.56,.13,.07):kind<.46?vec3(.72,.40,.09):kind<.58?vec3(.30,.15,.33):kind<.70?vec3(.68,.56,.18):vec3(.52,.12,.17),ripe*.85);   // and each kind bears its own fruit
      float under=0.; for(int i=1;i<4;i++){ float o=float(i)*.07; under=max(under,smoothstep(.02,.20,mass(v-vec2(.72,.69)*o).x-m.x-o*.7)); }
      sun=min(1.8,max(0.,dot(normalize(vec3(-g,1.)),vec3(-.545,-.545,.637)))/.637);
      vec3 lit=leaf*(vec3(1.10,1.0,.84)*sun*(1.-.62*under)*1.15+vec3(.30,.36,.44)*.8)*(.42+smoothstep(0.,.75,a.x)*.33+smoothstep(0.,.6,b.x)*.18+smoothstep(0.,.6,e.x)*.12)*(.70+.52*smoothstep(.2,1.15,m.x));
      c=mix(c,lit,seen*mix(1.,smoothstep(.0,.10,a.x+.3*b.x+.1),t1)); } else over=1.;
    if(on*over>0.){ vec3 wood=mix(vec3(.20,.145,.10),vec3(.40,.315,.22),rag.g)*(.8+.4*D1.g); wood=mix(wood,vec3(.20,.26,.12),.55*smoothstep(.48,.68,rag.r+.2*(D1.r-.5)));   // moss on it
      sun=max(0.,dot(normalize(vec3(-bough.yz*1.25-S*.55-u*.4,1.)),vec3(-.545,-.545,.637)))/.637; c=mix(c,wood*(.34+.85*sun)*(1.-.5*shade*step(1.,r)),on*over); }
    // cloud caught on it, more on one side than on the other
    float wisp=smoothstep(.50,.74,n1(vec2(p.x*.55,p.y)+7.,4.1).r+.24*(rag.g-.5))*smoothstep(.45,.95,r)*smoothstep(1.6,1.0,r); c=mix(c,vec3(.80,.85,.88),wisp*.34*seen);
    return c; }

  // rivers and lakes. FLOW holds the way to the nearest river's middle, its plain length and the river's half width (below 0: a dry bed)
  vec3 fresh(vec3 c,vec2 p,vec4 g,float fine){
    vec4 f=textureLod(FLOW,p/WORLD,0.); float hw=abs(f.w), d=length(f.xy), life=0.; bool lake=g.z>-.3, river=f.z<hw+.2&&f.w!=0.; if(!lake&&!river) return c;
    life=textureLod(DEAD,p/WORLD,0.).a; vec4 b=K>30.?n1(p,1.3):vec4(.5); if(nigh>0.) b=mix(b,D1,nigh);
    if(river){
      // in a bend or a fork the four texels point at different reaches and their mean points at none: measure to the stretch between each two feet that lie on one reach
      ivec2 t=ivec2(floor(p*8.-.5)); vec3 e[4]; vec2 v[4]; float near=9., wide=0.; 
      if(RIVERS>=0&&f.w>0.) for(int i=0;i<RIVERS;i++){ vec2 a=p-REACH[i].xy, s=REACH[i].zw-REACH[i].xy; float h=clamp(dot(a,s)/dot(s,s),0.,1.), l=length(a-s*h), w=mix(WIDE[i].x,WIDE[i].y,h); if(l-w<near-wide){near=l; wide=w;} }   // a narrow river shows every bend: measure to its own line
      else { for(int k=0;k<4;k++){ivec2 q=t+ivec2(k&1,k>>1); vec4 to=texelFetch(FLOW,q,0); v[k]=to.xy; e[k]=vec3((vec2(q)+.5)/8.+to.xy-p,to.w);}
      for(int i=0;i<4;i++) for(int j=i;j<4;j++){ vec3 s=e[j]-e[i]; float n=dot(s.xy,s.xy); if(n>.035||e[i].z*e[j].z<=0.) continue; vec2 u=v[i], o=v[j]; float q=dot(s.xy,u), r=dot(s.xy,o); if(q*q>.2*n*dot(u,u)||r*r>.2*n*dot(o,o)) continue;   // a way to the river stands square to it: a stretch that does not would join two rivers at a fork
       
        vec3 at=e[i]+s*clamp(-dot(e[i].xy,s.xy)/max(n,1e-6),0.,1.); float l=length(at.xy); if(l-abs(at.z)<near-abs(wide)){near=l; wide=at.z;} } }
      hw=abs(wide); float deep=hw;   // its true width, but on no screen thinner than a line one can see: 1.4 px for a brook, 3 for a great river, a little less over the whole map
      float w=max(hw,mix(.7,1.5,smoothstep(.0004,.009,hw))*mix(.6,1.,smoothstep(1.,6.,DETAIL))*PX/K), faint=mix(.7,1.,max(smoothstep(.0004,.004,hw),smoothstep(1.,3.,hw*K))); d=near+((fine-.5)*.35+(b.r-.5)*.25)*w*smoothstep(20.,80.,K); float in_=clamp(.5+(w-d)*K,0.,1.)*faint;
      if(wide>0.){ float bank=smoothstep(w*(1.5+2.*b.g*b.g),w*1.1,d)*smoothstep(1.,4.,w*K);
        c*=1.-.45*faint*smoothstep(w*1.9,w,d); c=mix(c,mix(vec3(.50,.48,.41),vec3(.24,.31,.14)*(.6+.9*b.g),smoothstep(.2,.6,life)*smoothstep(.62,.45,fine)),bank*.6);   // gravel on one reach, reeds on the next
        vec3 water=mix(vec3(.27,.55,.66),vec3(.09,.35,.54),smoothstep(0.,.75,1.-d/w)*smoothstep(0.,.001,deep))*(.93+.2*fine);
        water=mix(water,vec3(.60,.57,.45),smoothstep(.66,.72,fine+.2*(b.r-.5)+.16*(d/w-.5))*smoothstep(.25,.6,d/w)*smoothstep(.002,.006,deep)*smoothstep(20.,50.,w*K)*smoothstep(24.,70.,K)*.8);   // bars in the wide reaches
        c=mix(c,water,in_*.96); }
      else { w*=.9+1.2*fine; float bed=smoothstep(w*1.6,w*.2,d+w*(b.g-.5))*faint*smoothstep(24.,48.,K);   // an empty bed: a dark cut in the ground, no pale line, or it reads as a road; close up, gravel left in strings
        c*=1.-.40*bed; c=mix(c,c*1.9,bed*smoothstep(.50,.62,b.g+.3*(b.r-.5))*smoothstep(50.,110.,K)*.8); } }
    float z=g.z+((fine-.5)*.06+(b.r-.5)*.02/NIGH)*smoothstep(12.,60.,K);
    if(z>-.2){ c*=1.-.32*smoothstep(-.14/NIGH,0.,z)*step(z,0.); float reed=life*smoothstep(.55,.44,fine);
      c=mix(c,mix(vec3(.56,.54,.41),vec3(.25,.33,.15)*(.55+.9*b.g),reed),smoothstep((-.05-.09*fine)/NIGH,-.01/NIGH,z)*.6);
      float t=1.-exp(-max(0.,z)*2.1); vec3 w=mix(vec3(.38,.58,.53),vec3(.17,.40,.45),smoothstep(0.,.35,t)); w=mix(w,vec3(.09,.24,.35),smoothstep(.3,.75,t)); w=mix(w,vec3(.055,.15,.26),smoothstep(.7,1.,t));
      vec2 rip=n2(vec2(p.x,p.y*1.7),2.6).xy; if(nigh>0.) rip=mix(rip,.5*S1.xy,nigh); w*=1.+.35*(rip.x+rip.y)*smoothstep(14.,50.,K); c=mix(c,w,clamp(.5+z*K,0.,1.)); }
    return c; }

  void main(){
    nigh=smoothstep(1.,1.8,NIGH); D1=vec4(.5); S1=vec4(0.);
    vec2 p=O+vec2(gl_FragCoord.x,TOP-gl_FragCoord.y)/K, q=clamp(p,vec2(.1),WORLD-.1);
    if(NIGH>1.){ float n=log(NIGH)/log(2.5), i=floor(n), odd=mod(i,2.), f=smoothstep(.3,1.,n-i); PA=1.7*pow(.4,i+odd); PB=1.7*pow(.4,i+1.-odd); PW=mix(f,1.-f,odd);
      D1=mix(n1(TURN*p,PA),n1(p,PB),PW); S1=slopes(p); }
    float soft=n1(p,27.).r; vec2 both=n1(p,2.3).rg; float fine=both.x;
    vec4 g=textureLod(GEO,q/WORLD,0.); if(abs(g.y)<.35||g.z>-.4) g=smoothly(GEO,q);   // only a shore needs it smooth
    g.y+=(fine-.5)*.10*smoothstep(12.,50.,K)+(D1.r-.5)*.04*nigh/NIGH;
    float out_=length(max(max(-p,p-WORLD),0.)); g.w+=out_*2.5;
    float a=clamp(.5+g.y*K,0.,1.); vec3 c=vec3(0.);
    if(a<1.){ c=sea(p,g,soft,fine); if(g.w<.5) c*=1.-.45*textureLod(NRM,q/WORLD,0.).z*smoothstep(.5,.1,g.w)*READY; }
    if(a>0.) c=mix(c,fresh(land(q,g,soft,both),q,g,fine),a);
    c=great(c,p,both);
    // the dark spiral of mist round Nebulosa
    vec2 s=p-vec2(181.,91.); float gr=length(s);
    if(gr<16.){ float th=atan(s.y,s.x)+gr*.28, sw=n1(vec2(cos(th),sin(th))*gr*.55,24.).r; c=mix(c,mix(vec3(.15,.21,.20),vec3(.36,.44,.43),smoothstep(2.,12.,gr)),smoothstep(14.,6.,gr+5.*(sw-.5))*clamp(.1+.9*sw,0.,1.)*.72*READY); }
    // weather: cloud over open sea and over wet living ground, thinning as the eye comes down; its shadow falls southeast
    float thin=1.-.85*smoothstep(1.,7.,DETAIL);
    if(thin>.16){ float wet=textureLod(SEAS,q/WORLD,0.).a+min(out_*.1,.5); vec2 cp=vec2(p.x*.55,p.y); float w1=n1(cp,46.).r, cl=smoothstep(.50,.74,w1*.75+.25*n1(cp,13.).r)*wet, sh=smoothstep(.50,.74,n1(cp-vec2(.55,1.)*1.1,46.).r*.75+.125)*wet;
      c*=1.-.26*sh*thin*READY; c=mix(c,vec3(.80,.85,.87),cl*.40*thin*READY); }
    // off the edge of the known world the sea goes dark; the fall-off to the corners of the window is in map.css
    c=mix(c,vec3(.024,.052,.078),smoothstep(0.,26.,out_)*.95);
    float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12); c=c*(1.+.10*(1.-c));
    outCol=vec4(c+(hash(gl_FragCoord.xy)-.5)/255.,1.); }`;

  const program=(frag)=>{ const p=gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,frag]]){const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); gl.attachShader(p,o); p['s'+t]=o;} gl.linkProgram(p); return p; };
  const linked=p=>{ if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error('shader: '+(gl.getShaderInfoLog(p['s'+gl.FRAGMENT_SHADER])||gl.getProgramInfoLog(p))); return p; };
  const main=program(FRAG), noise=program(NOISE);   // both compile on the driver's side while the page works out the world
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);

  const texture=(unit,format,w,h,wrap,levels=1)=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t); gl.texStorage2D(gl.TEXTURE_2D,levels,format,w,h);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,wrap); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,levels>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR); return t; };
  const UNITS=['GEO','NRM','LIVE','DEAD','MAT','SEAS','FLOW','KIND'], TILES=['N1','N2','N3'], FLOATS=new Set(['GEO','NRM','FLOW']);
  UNITS.forEach((name,u)=>texture(u,FLOATS.has(name)?gl.RGBA16F:gl.RGBA8,FW,FH,gl.CLAMP_TO_EDGE));

  let at=null;   // the uniforms, once the program is there
  const setUp=()=>{ linked(noise); const tiles=TILES.map((_,k)=>texture(UNITS.length+k,gl.RGBA8,512,512,gl.REPEAT,10)), fb=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb); tiles.forEach((t,k)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+k,gl.TEXTURE_2D,t,0)); gl.drawBuffers(tiles.map((_,k)=>gl.COLOR_ATTACHMENT0+k));
    gl.viewport(0,0,512,512); gl.useProgram(noise); gl.drawArrays(gl.TRIANGLES,0,3); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.deleteFramebuffer(fb); gl.deleteProgram(noise);
    tiles.forEach((_,k)=>{gl.activeTexture(gl.TEXTURE0+UNITS.length+k); gl.generateMipmap(gl.TEXTURE_2D);});
    gl.useProgram(linked(main)); [...UNITS,...TILES].forEach((n,u)=>gl.uniform1i(gl.getUniformLocation(main,n),u));
    at=Object.fromEntries(['O','K','PX','TOP','DETAIL','READY','NIGH','RIVERS','REACH','WIDE'].map(n=>[n,gl.getUniformLocation(main,n)])); };

  let ready=0, cost=0, drawn=null;   // cost: ms one full draw takes on this machine (measured in done); drawn: the view on the canvas, null until there is a field and when one has changed
  let has=false, sheets=null, last=null;   // two sheets the size of the canvas, the newest first; last: what the newest shows, null when it cannot be kept
  // draws a box of the sheet: x, y (from below), a wide, b high. Past detail 24 it goes tile by tile, each with the stretches of river it touches,
  // so a river has the same bends in every view and few stretches to measure to. RIVERS below 0: the field alone
  const TILE=360; let bends=null;
  const fill=(cam,h,k,x,y,a,b)=>{ const near=cam.nigh>1&&ready, e=.05+.1/cam.nigh, step=near?TILE:1e9;
    const touching=(list,x,y,a,b)=>{ const x0=(x/k-cam.X/cam.k)-e, x1=x0+a/k+2*e, y0=(h-y-b)/k-cam.Y/cam.k-e, y1=y0+b/k+2*e; return list.filter(([p,q,,r,s])=>Math.max(p,r)>x0&&Math.min(p,r)<x1&&Math.max(q,s)>y0&&Math.min(q,s)<y1); };
    const all=near?touching(bends??=COURSE.flatMap(r=>r.slice(1).map((to,j)=>[r[j][0],r[j][1],r[j][4],to[0],to[1],to[4]])),x,y,a,b):[];
    for(let u=x;u<x+a;u+=step) for(let v=y;v<y+b;v+=step){ const w=Math.min(step,x+a-u), t=Math.min(step,y+b-v), some=touching(all,u,v,w,t), fits=near&&some.length<=64;
      gl.uniform1i(at.RIVERS,fits?some.length:-1); if(fits&&some.length){gl.uniform4fv(at.REACH,some.flatMap(([p,q,,r,s])=>[p,q,r,s])); gl.uniform2fv(at.WIDE,some.flatMap(([,,m,,,n])=>[m/2,n/2]));}
      gl.scissor(u,v,w,t); gl.drawArrays(gl.TRIANGLES,0,3); } };
  // q: how sharp, 1 = a pixel for each device pixel
  const draw=(cam,q=1)=>{ const now=[cam.X,cam.Y,cam.k,cam.canvas.width,cam.canvas.height,q].join(); if(!has||now===drawn) return; drawn=now; if(!at) setUp();
    const w=Math.round(cam.canvas.width*q), h=Math.round(cam.canvas.height*q); if(canvas.width!==w||canvas.height!==h){canvas.width=w; canvas.height=h; last=null;
      for(const s of sheets??=[0,1].map(()=>({fb:gl.createFramebuffer(),rb:gl.createRenderbuffer()}))){gl.bindRenderbuffer(gl.RENDERBUFFER,s.rb); gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,w,h);
        gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,s.rb);} }
    const k=cam.k*q; gl.viewport(0,0,w,h); gl.uniform2f(at.O,-cam.X/cam.k,-cam.Y/cam.k); gl.uniform1f(at.K,k); gl.uniform1f(at.PX,cam.dpr*q); gl.uniform1f(at.TOP,h); gl.uniform1f(at.DETAIL,cam.detail); gl.uniform1f(at.READY,ready); gl.uniform1f(at.NIGH,cam.nigh);
    // a pan keeps what the last sheet shows, moved to its new place, and draws only the strips that came into sight
    const dx=cam.X-last?.X, dy=last?.Y-cam.Y, kept=q===1&&last?.k===cam.k&&Math.abs(dx)<w&&Math.abs(dy)<h, to=(src,dst)=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,src); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,dst);}; last=q===1?{X:cam.X,Y:cam.Y,k:cam.k}:null;
    sheets.reverse(); to(sheets[1].fb,sheets[0].fb);
    if(kept) gl.blitFramebuffer(0,0,w,h,dx,dy,w+dx,h+dy,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.enable(gl.SCISSOR_TEST); for(const box of kept?[[dx>0?0:w+dx,0,Math.abs(dx),h],[0,dy>0?0:h+dy,w,Math.abs(dy)]]:[[0,0,w,h]]) fill(cam,h,k,...box); gl.disable(gl.SCISSOR_TEST);
    to(sheets[0].fb,null); gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER,null); };
  return {draw,
    // rows y0.. of a field: four values a texel, floats or bytes
    set(name,data,y0=0){ const u=UNITS.indexOf(name), real=FLOATS.has(name); gl.activeTexture(gl.TEXTURE0+u); has=true; drawn=last=null;
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,y0,FW,data.length/FW/4,gl.RGBA,real?gl.FLOAT:gl.UNSIGNED_BYTE,data); },
    // the world is complete. How long does this machine take for one draw? A slow one draws coarser while the map moves
    done(cam){ ready=1; const px=new Uint8Array(4), full=()=>{const t=performance.now(); drawn=last=null; draw(cam); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); return performance.now()-t;}; full(); cost=Math.min(full(),full(),full()); },
    get cost(){return cost;}, get moving(){return cost<12?1:Math.max(.4,Math.sqrt(9/cost));}};   // about 9 ms a frame while zooming
})();
