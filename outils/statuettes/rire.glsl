// Bouffon plié de rire, larmes qui giclent.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 g=p;float u=clamp((p.y-1.9)/1.6,0.,1.);g.z+=.2*u*u;g.x-=.05*sin((p.y-1.)*2.);
  vec3 q=vec3(abs(g.x),g.yz);
  float b=body(g);
  b=smin(b,ell(g-vec3(0,2.4,.1),vec3(.26,.27,.24)),.1);
  b=smin(b,arm(q,vec3(.47,2.95,0),vec3(.72,2.5,.12),vec3(.17,2.42,.38)),.07);
  vec3 h=p-vec3(.0,3.35,-.17);h.xy=rot(-.14)*h.xy;h.yz=rot(-.22)*h.yz;h.y-=.27;
  b=smin(b,ell(h,vec3(.25,.27,.25)),.06);
  vec3 a=vec3(abs(h.x),h.yz);
  float mo=ell(h-vec3(0,-.09,.24),vec3(.145,.115,.13));mo=max(mo,h.y+.055);
  b=max(b,-mo);
  b=min(b,ell(h-vec3(0,.035,.25),vec3(.04,.045,.05)));
  float ey=max(abs(length(a.xy-vec2(.105,.045))-.05)-.014,.045-a.y);ey=max(ey,abs(ell(h,vec3(.25,.27,.25)))-.016);
  // larmes
  for(int i=0;i<6;i++){float t=float(i)/5.;vec3 k=vec3(.2+.52*t,.06+.5*t-.85*t*t,.2+.06*t);b=min(b,length(a-k)-.03-.016*t);}
  // bonnet à grelots
  vec3 c=h-vec3(0,.13,-.01);vec3 d=vec3(abs(c.x),c.yz);
  float n=max(ell(c,vec3(.255,.2,.26)),-c.y);
  float s1=smin(cap(d,vec3(.08,.1,0),vec3(.33,.36,0),.15,.09),cap(d,vec3(.33,.36,0),vec3(.53,.12,0),.09,.035),.08);
  float s2=smin(cap(c,vec3(0,.1,0),vec3(0,.5,-.04),.16,.09),cap(c,vec3(0,.5,-.04),vec3(.08,.66,.18),.09,.035),.08);
  r=add(r,c.x>0.?smin(n,s1,.05):s1,3.);
  b=min(b,min(s2,n));
  b=min(b,length(vec2(length(c.xz)-.25,c.y))-.03);
  float be=min(length(d-vec3(.55,.07,0))-.06,length(c-vec3(.09,.66,.23))-.06);
  b=min(b,be);
  r=add(r,b*.9,1.);
  r=add(r,ey*.8,2.);
  r=add(r,max(ell(h-vec3(0,-.09,.2),vec3(.14,.11,.1)),h.y+.06),2.);
  return add(r,ell(h-vec3(0,-.155,.255),vec3(.075,.035,.06)),3.);}
