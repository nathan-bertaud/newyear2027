float ane(vec3 h){
  float d=max(ell(h-vec3(0,.02,0),vec3(.225,.2,.235)),-h.y-.02);
  d=min(d,length(vec2(length(h.xz)-.222,h.y))-.024);
  vec3 e=vec3(abs(h.x)-.2,h.y-.39,h.z);e.xy=rot(-.32)*e.xy;
  float o=max(ell(e,vec3(.09,.31,.055)),-ell(e-vec3(0,-.02,.06),vec3(.055,.23,.045)));
  return smin(d,o,.04);}
// Quadricoptère : coque noire, bras et hélices dorés, led sous le ventre.
vec2 drone(vec3 p){
  p.xy=rot(.2)*p.xy;p.yz=rot(-.12)*p.yz;
  float far=length(p)-.38;if(far>.15)return vec2(far,1.);
  vec3 q=vec3(abs(p.x),p.y,abs(p.z)),m=q-vec3(.17,.02,.17);
  float g=cap(q,vec3(.04,0,.04),vec3(.17,.01,.17),.024,.017);
  g=min(g,cyl(m-vec3(0,.02,0),.026,.04,.008));
  g=min(g,tor(m.xzy-vec3(0,0,.045),.098,.011));
  vec3 h=m-vec3(0,.055,0);h.xz=rot(.6)*h.xz;
  g=min(g,ell(h,vec3(.09,.009,.02))*.7);
  vec2 r=vec2(g,1.);
  r=add(r,smin(ell(p,vec3(.105,.055,.14)),ell(p-vec3(0,.035,-.01),vec3(.065,.045,.085)),.03),2.);
  return add(r,length(p-vec3(0,-.062,.03))-.045,5.);}
// Bonnet d'âne, main sur le visage, enchaîné à son boulet.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  float b=body(p);
  vec3 h=p-vec3(0,3.35,0);h.yz=rot(.38)*h.yz;h.xy=rot(.1)*h.xy;h.y+=3.35;
  b=smin(b,face(h),.05);
  b=smin(b,arm(p,vec3(.47,2.95,0),vec3(.62,2.72,.46),vec3(.13,3.42,.37)),.07);
  b=smin(b,ell(p-vec3(.04,3.52,.37),vec3(.13,.1,.05)),.05);
  b=smin(b,arm(p,vec3(-.47,2.95,0),vec3(-.63,2.42,-.04),vec3(-.52,1.92,.12)),.07);
  vec3 c=h-vec3(0,3.74,.01);c.xy=rot(-.2)*c.xy;
  b=min(b,ane(c));
  // fer à la cheville, puis maillons
  vec3 s=p-vec3(.15,1.1,0);b=min(b,length(vec2(length(s.xz)-.125,s.y*.6))-.028);
  for(int i=0;i<7;i++){float t=float(i)/6.;
    vec3 k=mix(mix(vec3(.16,1.06,.17),vec3(.05,.9,.62),t),mix(vec3(.05,.9,.62),vec3(-.2,1.12,.58),t),t);
    vec3 l=p-k;l.xy=rot(.9-1.9*t)*l.xy;if(mod(float(i),2.)<.5)l=l.xzy;l.x*=.72;b=min(b,tor(l,.045,.017)*.85);}
  r=add(r,b,1.);
  vec2 v=drone(p-vec3(.57,4.5,.12));r=add(r,v.x,v.y);
  vec3 o=p-vec3(-.38,1.18,.32);
  r=add(r,length(o)-.375,2.);
  vec3 a=o-vec3(.22,-.05,.29);return add(r,length(a)-.06,1.);}
