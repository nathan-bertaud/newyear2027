float duckHead(vec3 p){
  float b=ell(p,vec3(.215,.235,.23));
  float u=smin(ell(p-vec3(0,-.035,.36),vec3(.15,.04,.2)),ell(p-vec3(0,.02,.22),vec3(.085,.085,.14)),.07);
  float w=ell(p-vec3(0,-.125,.3),vec3(.115,.03,.17));
  return min(smin(b,u,.03),smin(b,w,.02));}
float duckEyes(vec3 p){return length(vec3(abs(p.x),p.yz)-vec3(.125,.065,.165))-.038;}
float heartF(vec3 p){float a=dot(p*p,vec3(1.,1.,2.25))-1.,y=p.y*p.y*p.y;return a*a*a-(p.x*p.x+.1125*p.z*p.z)*y;}
float heart(vec3 p){float l=length(p);if(l>1.6)return l-1.4;
  vec2 e=vec2(.01,0);float f=heartF(p);
  vec3 g=vec3(heartF(p+e.xyy)-f,heartF(p+e.yxy)-f,heartF(p+e.yyx)-f)/.01;
  return clamp(f/(length(g)+.15),-.3,.3)*.7;}
// Canard amoureux en béret de marin, cœur dans les bras, et son petit admirateur.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 q=vec3(abs(p.x),p.yz);
  float b=body(p);
  vec3 h=p-vec3(0,3.35,0);h.xz=rot(-.75)*h.xz;h.xy=rot(-.06)*h.xy;
  vec3 d=(h-vec3(0,.23,.03))/1.12;
  b=smin(b,duckHead(d)*1.12,.06);
  b=smin(b,arm(q,vec3(.47,2.95,0),vec3(.64,2.45,.12),vec3(.3,2.32,.5)),.07);
  vec3 t=h-vec3(0,.45,-.01);t.xy=rot(-.1)*t.xy;
  t.y-=.03;
  b=min(b,cyl(t,.2,.055,.02));
  b=min(b,ell(t-vec3(0,.1,0),vec3(.3,.085,.3)));
  b=min(b,ell(vec3(abs(t.x)-.05-.12*max(-t.y,0.),t.y+.16,t.z+.215+.1*t.y),vec3(.04,.18,.014))*.8);
  // petit canard
  vec3 c=p-vec3(-.42,1.0,.32);c.xz=rot(-.95)*c.xz;
  float k=ell(c,vec3(.17,.14,.24));
  k=smin(k,cap(c,vec3(0,.04,-.18),vec3(0,.17,-.3),.08,.02),.08);
  k=smin(k,cap(c,vec3(0,.05,.13),vec3(0,.26,.17),.085,.07),.07);
  k=smin(k,ell(vec3(abs(c.x),c.yz)-vec3(.15,.02,-.03),vec3(.04,.085,.16)),.02);
  vec3 m=(c-vec3(0,.36,.18));m.yz=rot(-.35)*m.yz;m/=.56;
  k=smin(k,duckHead(m)*.56,.03);
  b=min(b,k);
  r=add(r,b,1.);
  r=add(r,min(duckEyes(d)*1.12,duckEyes(m)*.56),2.);
  r=add(r,length(t-vec3(0,.2,0))-.062,3.);
  return add(r,heart((p-vec3(0,2.47,.52))/.32)*.32,3.);}
