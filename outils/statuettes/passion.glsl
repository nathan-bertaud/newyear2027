// Couronne, selfie, lunettes noires et caméra braquée sur sa personne.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 g=p;g.x+=.05*sin((p.y-.95)*2.4);
  float b=body(g);
  vec3 h=p-vec3(0,3.35,0);h.xz=rot(-.35)*h.xz;h.xy=rot(.12)*h.xy;h.y+=3.35;
  b=smin(b,face(h),.05);
  b=smin(b,arm(p,vec3(.47,2.95,0),vec3(.7,3.02,.4),vec3(.68,3.58,.52)),.07);
  b=smin(b,arm(p,vec3(-.47,2.95,0),vec3(-.8,2.52,-.08),vec3(-.33,2.2,.14)),.07);
  vec3 c=h-vec3(0,3.75,0);c.xy=rot(-.12)*c.xy;
  float an=atan(c.x,c.z),sec=6.2832/6.,ar=mod(an+sec*.5,sec)-sec*.5,cl=length(c.xz);
  float cr=.205+.18*c.y;
  float cd=max(abs(cl-cr)-.017,max(-c.y-.02,c.y-.1-.2*(1.-abs(ar)/(sec*.5))))*.6;
  cd=min(cd,length(vec2(cl-.205,c.y))-.026);
  vec3 cp=vec3(cl*sin(ar),c.y,cl*cos(ar));
  cd=min(cd,length(cp-vec3(0,.31,.258))-.034);
  b=min(b,cd);
  // téléphone
  vec3 f=p-vec3(.68,3.78,.55);f.xz=rot(.5)*f.xz;f.yz=rot(-.15)*f.yz;
  b=min(b,box3(f,vec3(.125,.235,.024),.022));
  // caméra sur trépied
  vec3 k=p-vec3(-.36,1.66,.36);k.xz=rot(.75)*k.xz;
  float m=box3(k,vec3(.085,.1,.17),.02);
  m=min(m,cap(k,vec3(0,-.02,-.17),vec3(0,-.02,-.27),.045,.07));
  m=min(m,length(max(vec2(length(k.yz-vec2(.2,-.085))-.105,abs(k.x)-.035),0.))-.01);
  m=min(m,length(max(vec2(length(k.yz-vec2(.18,.115))-.085,abs(k.x)-.035),0.))-.01);
  for(int i=0;i<3;i++){float a=2.094*float(i)+.5;m=min(m,cap(k,vec3(0,-.1,0),vec3(.13*sin(a),-.84,.13*cos(a)),.022,.016));}
  b=min(b,m);
  r=add(r,b*.95,1.);
  vec3 s=vec3(abs(h.x),h.yz)-vec3(.1,3.645,.215);s.xz=rot(.3)*s.xz;
  float n=box3(s,vec3(.092,.07,.024),.022);
  n=min(n,cap(vec3(abs(h.x),h.yz),vec3(.165,3.67,.16),vec3(.2,3.66,-.02),.014,.012));
  n=min(n,cap(h,vec3(-.04,3.675,.245),vec3(.04,3.675,.245),.014,.014));
  n=min(n,length(vec3(f.x+.055,f.y-.14,f.z-.026))-.034);n=min(n,length(vec3(f.x+.055,f.y-.055,f.z-.026))-.034);
  n=min(n,length(k-vec3(0,-.02,-.29))-.052);
  r=add(r,length(cp-vec3(0,.085,.232))-.034,3.);
  return add(r,n,2.);}
