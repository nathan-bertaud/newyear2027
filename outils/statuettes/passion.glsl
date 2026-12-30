float coeur(vec2 p){
  p.x=abs(p.x);p.y+=.5;
  if(p.x+p.y>1.)return length(p-vec2(.25,.75))-.35355;
  return sqrt(min(dot(p-vec2(0,1),p-vec2(0,1)),dot(p-.5*max(p.x+p.y,0.),p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}
// Casquette à hélice, lunettes cœur, surf, crayon de coloriage géant et boussole : toutes les passions d'un coup.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 g=p;g.x+=.05*sin((p.y-.95)*2.4);
  float b=body(g);
  vec3 h=p-vec3(0,3.35,0);h.xz=rot(-.2)*h.xz;h.xy=rot(.1)*h.xy;h.y+=3.35;
  b=smin(b,face(h),.05);
  b=smin(b,arm(p,vec3(.47,2.95,0),vec3(.76,2.86,.3),vec3(.6,3.4,.44)),.07);
  b=smin(b,arm(p,vec3(-.47,2.95,0),vec3(-.74,2.5,.08),vec3(-.78,2.05,-.08)),.07);
  // casquette
  vec3 c=h-vec3(0,3.73,0);c.xy=rot(-.1)*c.xy;c.yz=rot(-.08)*c.yz;
  float dome=max(ell(c,vec3(.232,.215,.24)),-c.y-.02);
  b=min(b,length(vec2(length(c.xz)-.232,c.y))-.022);
  b=min(b,cap(c,vec3(0,.2,0),vec3(0,.33,0),.026,.018));
  vec3 e=c-vec3(0,.335,0);e.xz=rot(turn*8.+.5)*e.xz;
  float s=sign(e.x);e.x=abs(e.x)-.15;e.yz=rot(.45*s)*e.yz;
  b=min(b,ell(e,vec3(.14,.014,.055))*.7);
  b=min(b,length(c-vec3(0,.35,0))-.03);
  // montures cœur
  vec3 l=vec3(abs(h.x),h.yz)-vec3(.1,3.635,.235);l.xz=rot(.25)*l.xz;
  float k=coeur(l.xy/.18)*.18;
  b=min(b,length(vec2(max(abs(k)-.012,0.),max(abs(l.z)-.022,0.)))-.008);
  b=min(b,cap(vec3(abs(h.x),h.yz),vec3(.18,3.66,.18),vec3(.2,3.65,-.02),.014,.012));
  b=min(b,cap(h,vec3(-.03,3.65,.24),vec3(.03,3.65,.24),.013,.013));
  // boussole et son cordon
  vec3 m=p-vec3(0,2.62,.31);m.yz=rot(-.1)*m.yz;
  b=min(b,cyl(m.xzy,.135,.03,.012));
  b=min(b,cap(vec3(abs(p.x),p.yz),vec3(.03,2.74,.32),vec3(.13,3.02,.215),.015,.015));
  b=min(b,cap(vec3(abs(p.x),p.yz),vec3(.13,3.02,.215),vec3(.15,3.2,.02),.015,.015));
  // crayon : mine rouge, bois doré, corps laqué
  vec3 q=p-vec3(.6,3.4,.5);q.xy=rot(.16)*q.xy;q.yz=rot(.05)*q.yz;
  float hx=max(abs(q.x)*.866+abs(q.z)*.5,abs(q.z))-.085;
  float cone=max(hx*.96,(length(q.xz)-(.98-q.y)*.3)*.95);
  b=min(b,max(cone,max(.66-q.y,q.y-.9)));
  b=min(b,cyl(q-vec3(0,-.62,0),.094,.045,.012));
  // surf
  vec3 f=p-vec3(-.6,2.17,-.21);f.xy=rot(-.04)*f.xy;f.z+=.05*f.y*f.y*.5;
  float w=length(vec2(f.x/.27,f.y/1.24))-1.;w*=.26;
  vec2 sq=vec2(w+.02,abs(f.z)-.022);float board=(min(max(sq.x,sq.y),0.)+length(max(sq,0.))-.02)*.8;
  b=min(b,length(vec2(max(abs(w+.005)-.008,0.),f.z))-.03);
  b=min(b,max(abs(f.x)-.016,max(board-.006,-f.z)));
  r=add(r,b*.95,1.);
  r=add(r,dome,mod(floor(atan(c.x,c.z)/1.0472),2.)<.5?3.:1.);
  r=add(r,max(k,abs(l.z)-.016),3.);
  r=add(r,board,3.);
  r=add(r,max(cone,max(.9-q.y,q.y-.965)),3.);
  r=add(r,cyl(q-vec3(0,-.69,0),.08,.05,.03),3.);
  r=add(r,max(hx,abs(q.y-.04)-.62)*.95,2.);
  r=add(r,cyl(m.xzy-vec3(0,.02,0),.108,.016,.004),2.);
  vec3 n=m-vec3(0,0,.042);n.xy=rot(.6)*n.xy;
  r=add(r,ell(n-vec3(0,.04,0),vec3(.02,.05,.01))*.7,3.);
  return add(r,ell(n+vec3(0,.04,0),vec3(.02,.05,.01))*.7,1.);}
