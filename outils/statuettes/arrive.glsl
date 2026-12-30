// Bonnet de douche, serviette et réveil géant.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 q=vec3(abs(p.x),p.yz);
  float b=body(p);
  vec3 h=p-vec3(0,3.35,0);h.xy=rot(.12)*h.xy;h.y+=3.35;
  b=smin(b,face(h),.05);
  b=smin(b,arm(q,vec3(.47,2.95,0),vec3(.68,2.5,.2),vec3(.37,2.5,.52)),.07);
  vec3 c=h-vec3(0,3.74,-.02);float an=atan(c.x,c.z),l=length(c.xz);
  float s=ell(c-vec3(0,.12,0),vec3(.3,.23,.3)+.012*cos(an*12.));
  s=smin(s,length(vec2(l-.225,c.y+.02))-.03,.03);
  s=min(s,length(vec2(l-.265-.012*cos(an*18.),c.y+.045))-.022);
  r=add(r,s*.8,1.);
  for(int i=0;i<3;i++){float f=float(i);r=add(r,ell(c-vec3(-.12+.14*f,.13+.06*mod(f,2.),.265),vec3(.04,.04,.03)),3.);}
  // serviette
  vec3 t=p;t.x*=.86;float ta=atan(t.x,t.z),y=clamp((2.18-p.y)/.85,0.,1.);
  float w=length(t.xz)-(.3+.05*y+.022*y*cos(ta*9.));
  w=max(abs(w)-.018,abs(p.y-1.77)-.41);
  r=add(r,w*.7,3.);
  r=add(r,max(abs(length(t.xz)-(.3+.05*y+.022*y*cos(ta*9.)))-.024,abs(p.y-1.46)-.025)*.7,1.);
  r=add(r,length(vec2(length(t.xz)-.305,p.y-2.17))-.034,3.);
  // réveil
  vec3 k=p-vec3(0,2.56,.55);k.xy=rot(-.12)*k.xy;vec3 z=k.xzy;
  float m=max(cyl(z,.32,.09,.03),-cyl(z-vec3(0,.1,0),.27,.05,.01));
  vec3 a=vec3(abs(k.x),k.yz);
  vec3 e=a-vec3(.19,.34,0);e.xy=rot(.5)*e.xy;
  m=min(m,max(length(e)-.12,-e.y-.01));m=min(m,cap(a,vec3(.13,.24,0),vec3(.19,.36,0),.02,.02));
  m=min(m,cap(a,vec3(.17,-.26,0),vec3(.24,-.38,0),.028,.035));
  m=min(m,cap(k,vec3(0,.3,0),vec3(0,.42,0),.016,.016));m=min(m,length(k-vec3(0,.44,0))-.035);
  m=min(m,cap(k,vec3(0,0,.075),vec3(.0,.2,.075),.016,.01));m=min(m,cap(k,vec3(0,0,.075),vec3(-.11,.08,.075),.02,.013));
  float g=atan(k.x,k.y),j=mod(g+.2618,.5236)-.2618,rl=length(k.xy);
  m=min(m,box3(vec3(rl*sin(j),rl*cos(j)-.235,k.z-.06),vec3(.009,.022,.012),.004));
  b=min(b,m);r=add(r,b,1.);
  return add(r,cyl(z-vec3(0,.03,0),.28,.022,.005),2.);}
