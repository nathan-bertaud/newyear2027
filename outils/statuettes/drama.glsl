// Grande robe rouge, capeline à plume, main sur le front et mouchoir.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 g=p;float u=clamp((p.y-1.8)/1.7,0.,1.);g.x-=.2*u*u;g.z+=.12*u*u;
  float b=torso(g);
  b=smin(b,ell(g-vec3(0,2.12,0),vec3(.26,.25,.21)),.12);
  // robe
  float an=atan(g.x,g.z),y=clamp((2.3-p.y)/1.42,0.,1.),l=length(g.xz);
  float R=.25+.31*pow(y,1.5)+y*(.035*cos(an*9.+2.*y)+.015*cos(an*17.));
  float d=max(l-R,max(p.y-2.3,.86-p.y));
  float co=max(torso(g)-.02,p.y-2.86-.09*abs(cos(g.x*7.)));
  r=add(r,smin(d*.65,max(smin(co,ell(g-vec3(0,2.12,0),vec3(.275,.27,.225)),.1),p.y-2.95),.05),3.);
  r=add(r,length(vec2(length(g.xz*vec2(.92,1.))-.258,p.y-2.3))-.03,1.);
  r=add(r,length(vec2(l-R-.005,p.y-.9))*.7-.018,1.);
  // tête renversée
  vec3 h=p-vec3(.2,3.33,-.12);h.xy=rot(-.3)*h.xy;h.yz=rot(-.2)*h.yz;h.y+=3.35;
  b=smin(b,face(h),.06);
  b=smin(b,arm(p,vec3(-.29,2.95,-.1),vec3(-.56,3.3,.3),vec3(.24,3.69,.2)),.07);
  b=smin(b,arm(p,vec3(.62,2.9,-.1),vec3(.8,2.5,.05),vec3(.74,2.02,.28)),.07);
  // capeline
  vec3 c=h-vec3(0,3.75,-.03);c.yz=rot(-.25)*c.yz;float ca=atan(c.x,c.z),cl=length(c.xz);
  float m=max(cl-.44,abs(c.y-.035*cos(ca*2.)*cl/.44)-.012)*.8;
  m=smin(m,max(ell(c,vec3(.205,.23,.215)),-c.y),.03);
  r=add(r,m,2.);
  r=add(r,length(vec2(cl-.2,c.y-.04))-.026,3.);
  vec3 f=c-vec3(-.2,.1,.06);f.xy=rot(.55)*f.xy;f.x+=.35*f.y*f.y;
  b=min(b,ell(f-vec3(0,.24,0),vec3(.075,.27,.025))*.7);
  // mouchoir
  vec3 k=p-vec3(.74,1.78,.3);float ka=atan(k.x,k.z),ky=clamp((.2-k.y)/.42,0.,1.);
  b=min(b,max(length(k.xz)-.02-.1*ky-.03*ky*cos(ka*4.),abs(k.y)-.2+.05*cos(ka*4.))*.6);
  // larmes
  b=min(b,ell(h-vec3(.1,3.5,.205),vec3(.024,.04,.02)));
  b=min(b,ell(h-vec3(-.09,3.44,.2),vec3(.022,.036,.02)));
  r=add(r,b*.9,1.);
  vec3 e=vec3(abs(h.x),h.yz)-vec3(.085,3.61,0.);
  return add(r,max(max(abs(length(e.xy)-.045)-.011,e.y),abs(ell(h-vec3(0,3.6,.03),vec3(.19,.265,.21)))-.016)*.8,2.);}
