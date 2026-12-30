// Un rat en chapeau melon, agrippé à son sac d'euros.
float euro(vec2 u){float c=abs(length(u)-.12)-.022;c=max(c,u.x-.06);return min(c,max(abs(abs(u.y)-.03)-.013,abs(u.x+.07)-.1));}
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 q=vec3(abs(p.x),p.yz);
  float b=body(p);
  vec3 h=p-vec3(0,3.35,0);h.xz=rot(-.7)*h.xz;h.y-=.22;
  float k=smin(ell(h,vec3(.2,.21,.22)),cap(h,vec3(0,-.02,.1),vec3(0,-.07,.44),.14,.045),.08);
  vec3 a=vec3(abs(h.x),h.yz);
  vec3 o=a-vec3(.215,.17,-.02);o.xz=rot(.35)*o.xz;
  k=smin(k,max(ell(o,vec3(.15,.16,.04)),-ell(o-vec3(0,0,.045),vec3(.105,.115,.035))),.03);
  k=min(k,box3(a-vec3(.022,-.155,.38),vec3(.019,.045,.012),.008));
  k=min(k,cap(a,vec3(.04,-.07,.4),vec3(.22,-.03,.36),.006,.004));
  k=min(k,cap(a,vec3(.04,-.08,.4),vec3(.21,-.12,.35),.006,.004));
  b=smin(b,k,.05);
  b=smin(b,arm(q,vec3(.47,2.95,0),vec3(.65,2.45,.2),vec3(.23,2.3,.7)),.07);
  // queue
  float t=9.;vec3 u=vec3(0,1.95,-.12);
  for(int i=1;i<13;i++){float f=float(i)/12.;
    vec3 v=vec3(.72*sin(f*2.1)-.1*f*f,1.95-2.6*f+2.35*f*f,-.12-.42*sin(f*3.14)+.12*f);
    t=min(t,cap(p,u,v,.072-.055*(f-.0833),.072-.055*f));u=v;}
  b=smin(b,t,.05);
  // melon
  vec3 c=h-vec3(0,.17,-.02);c.xy=rot(-.14)*c.xy;
  float m=max(ell(c-vec3(0,.02,0),vec3(.17,.2,.18)),-c.y);
  m=smin(m,cyl(c,.25,.014,.01),.03);
  r=add(r,m,2.);r=add(r,max(ell(c-vec3(0,.02,0),vec3(.18,.21,.19)),abs(c.y-.045)-.02),3.);
  // sac
  vec3 s=p-vec3(0,2.38,.5);float an=atan(s.x,s.z);
  float g=ell(s,vec3(.31,.31,.25));
  g=smin(g,cap(s,vec3(0,.2,0),vec3(0,.36,0),.12,.075),.08);
  g=smin(g,max((length(s.xz)-.06-(s.y-.34)*.8-.015*cos(an*8.))*.7,abs(s.y-.41)-.06),.03);
  b=min(b,g);
  // piles de pièces
  for(int i=0;i<3;i++){float f=float(i);vec3 z=p-vec3(-.41+.19*f,.8,.22+.12*f);float n=.05*(7.-2.*f);
    b=min(b,max(length(z.xz)-.095+.008*step(.5,fract(z.y*20.)),abs(z.y-n)-n)*.8);}
  r=add(r,b,1.);
  r=add(r,min(length(a-vec3(.1,.06,.17))-.036,length(h-vec3(0,-.06,.47))-.042),2.);
  r=add(r,length(vec2(length(s.xz)-.085,s.y-.32))-.022,3.);
  return add(r,max(g-.014,max(euro(s.xy-vec2(.01,-.03)),-s.z))*.8,3.);}
