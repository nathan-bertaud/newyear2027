// Cône de chantier sur la tête, affalé contre le lampadaire, la bouteille au bout du bras.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 g=p;float u=clamp((p.y-.95)/2.6,0.,1.2);
  g.x-=-.2+.4*u*u;g.z+=.0;
  float b=body(g);
  vec3 h=p-vec3(.06,3.33,0);h.xy=rot(.42)*h.xy;h.yz=rot(.15)*h.yz;h.y+=3.35;
  b=smin(b,face(h),.06);
  b=smin(b,arm(p,vec3(.42,2.93,0),vec3(.74,2.75,.3),vec3(.56,3.12,.14)),.07);
  b=smin(b,arm(p,vec3(-.43,2.95,0),vec3(-.66,2.5,.05),vec3(-.66,2.0,.24)),.07);
  vec3 c=h-vec3(-.07,3.72,.0);c.xy=rot(.5)*c.xy;
  
  vec3 w=p-vec3(-.66,2.0,.25);w.xy=rot(-.25)*w.xy;
  b=min(b,bottle((w+vec3(0,.72,0))/.82)*.82);
  // lampadaire
  vec3 l=p-vec3(.5,0,-.02);
  float k=cap(l,vec3(0,.8,0),vec3(0,3.85,0),.05,.036);
  k=smin(k,cyl(l-vec3(0,.88,0),.11,.09,.02),.06);
  k=min(k,cyl(l-vec3(0,1.25,0),.066,.025,.012));
  k=min(k,cyl(l-vec3(0,3.86,0),.12,.022,.01));
  k=min(k,cyl(l-vec3(0,4.27,0),.17,.018,.01));
  k=min(k,max(cap(l,vec3(0,4.27,0),vec3(0,4.42,0),.16,.03),4.27-p.y));
  k=min(k,length(l-vec3(0,4.48,0))-.035);
  vec3 a=abs(l);k=min(k,cap(vec3(max(a.x,a.z),l.y,min(a.x,a.z)),vec3(.105,3.87,0),vec3(.145,4.27,0),.011,.011));
  b=min(b,k);
  r=add(r,b*.9,1.);
  float n=max((length(c.xz)-mix(.19,.045,clamp(c.y/.66,0.,1.)))*.95,max(-c.y,c.y-.66))-.008;
  vec2 cone=vec2(n,mod(c.y+.07,.26)<.13?1.:3.);
  cone=add(cone,box3(c,vec3(.27,.024,.27),.02),3.);
  r=add(r,cone.x,cone.y);
  return add(r,cap(l,vec3(0,3.97,0),vec3(0,4.14,0),.07,.095),4.);}
