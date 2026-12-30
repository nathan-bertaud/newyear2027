// Bob, moustache, nuque longue, bedaine, sac banane, canette et merguez.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 q=vec3(abs(p.x),p.yz);
  float b=body(p);
  b=smin(b,ell(p-vec3(0,2.42,.17),vec3(.35,.34,.33)),.14);
  b=max(b,-(length(p-vec3(0,2.36,.515))-.03));
  vec3 h=p-vec3(0,3.35,0);h.xy=rot(.07)*h.xy;h.y+=3.35;
  b=smin(b,face(h),.05);
  vec3 a=vec3(abs(h.x),h.yz);
  // nuque longue
  float n=smin(ell(h-vec3(0,3.55,-.13),vec3(.19,.2,.13)),ell(h-vec3(0,3.25,-.2),vec3(.17,.24,.075)),.1);
  b=smin(b,n+.008*sin(h.x*70.),.02);
  // bras : canette et fourchette
  b=smin(b,arm(p,vec3(-.47,2.95,0),vec3(-.74,2.5,.05),vec3(-.6,2.62,.48)),.07);
  b=smin(b,arm(p,vec3(.47,2.95,0),vec3(.76,2.62,.1),vec3(.64,3.02,.45)),.07);
  vec3 k=p-vec3(-.6,2.7,.56);k.xy=rot(-.12)*k.xy;
  r=add(r,cyl(k,.098,.17,.025),3.);
  b=min(b,cyl(k-vec3(0,.175,0),.075,.012,.006));b=min(b,cyl(k+vec3(0,.175,0),.078,.012,.006));
  b=min(b,cyl(k,.103,.045,.004));
  vec3 f=p-vec3(.64,3.02,.5);f.xy=rot(.1)*f.xy;
  b=min(b,cap(f,vec3(0,-.28,0),vec3(0,.42,0),.018,.014));
  b=min(b,cap(vec3(abs(f.x),f.yz),vec3(0,.42,0),vec3(.055,.48,0),.012,.012));
  b=min(b,cap(vec3(abs(f.x),f.yz),vec3(.055,.48,0),vec3(.055,.68,0),.012,.007));
  float me=cap(f-vec3(0,.03*cos(f.x*9.),0),vec3(-.19,.56,0),vec3(.19,.56,0),.052,.052);
  // short
  float sh=smin(ell(p-vec3(0,2.03,.02),vec3(.365,.25,.275)),cap(q,vec3(.15,1.95,0),vec3(.19,1.52,0),.215,.225),.08);
  sh=max(sh,max(p.y-2.12,1.5-p.y));
  r=add(r,sh*.9,3.);
  b=min(b,max(abs(sh)-.012,abs(p.y-1.53)-.025)*.9);
  b=min(b,max(sh-.012,abs(q.x-.335)-.018)*.9);
  // claquettes et chaussettes
  vec3 c=q-vec3(.16,.93,.12);c.xz=rot(-.2)*c.xz;
  b=min(b,length(vec2(length(q.xz-vec2(.135,0))-.105,p.y-1.2))-.028);
  r=add(r,box3(c+vec3(0,.03,0),vec3(.115,.022,.24),.018),2.);
  r=add(r,max(abs(ell(c-vec3(0,-.02,.08),vec3(.125,.115,.12)))-.014,-c.y-.02),2.);
  b=min(b,ell(c-vec3(0,.02,.04),vec3(.09,.065,.19)));
  // bob
  vec3 d=h-vec3(0,3.72,0);float l=length(d.xz);
  float bo=max((l-.225+.1*max(d.y,0.))*.95,max(-d.y,d.y-.24))-.02;
  bo=smin(bo,max(abs(d.y+.02+(l-.2)*.55)-.014,max(l-.37,.17-l))*.85,.03);
  r=add(r,bo,3.);
  b=min(b,length(vec2(l-.24,d.y-.045))-.02);
  // chaîne
  vec3 z=p-vec3(0,2.98,.12);z.yz=rot(-.75)*z.yz;
  b=min(b,length(vec2(length(z.xz)-.2,z.y))-.02);
  r=add(r,b*.9,1.);
  r=add(r,me*.9,3.);
  // moustache et lunettes de sport
  float m=smin(cap(a,vec3(.0,3.5,.255),vec3(.1,3.475,.225),.036,.032),cap(a,vec3(.1,3.475,.225),vec3(.135,3.36,.19),.03,.016),.02);
  m=min(m,max(abs(ell(h-vec3(0,3.6,.03),vec3(.2,.275,.222)))-.014,max(abs(h.y-3.655)-.042-.02*cos(h.x*18.),-h.z+.02)));
  // sac banane
  m=min(m,smin(ell(p-vec3(.02,2.13,.36),vec3(.2,.085,.09)),length(vec2(length((p.xz-vec2(0,.02))*vec2(.78,1.))-.29,p.y-2.15))-.022,.03));
  r=add(r,m*.9,2.);
  return add(r,cap(p,vec3(-.11,2.155,.445),vec3(.13,2.155,.445),.009,.009),1.);}
