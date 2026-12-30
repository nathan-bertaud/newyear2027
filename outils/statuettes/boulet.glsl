float ane(vec3 h){
  float d=max(ell(h-vec3(0,.02,0),vec3(.225,.2,.235)),-h.y-.02);
  d=min(d,length(vec2(length(h.xz)-.222,h.y))-.024);
  vec3 e=vec3(abs(h.x)-.2,h.y-.39,h.z);e.xy=rot(-.32)*e.xy;
  float o=max(ell(e,vec3(.09,.31,.055)),-ell(e-vec3(0,-.02,.06),vec3(.055,.23,.045)));
  return smin(d,o,.04);}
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
  vec3 o=p-vec3(-.38,1.18,.32);
  r=add(r,length(o)-.375,2.);
  vec3 a=o-vec3(.22,-.05,.29);return add(r,length(a)-.06,1.);}
