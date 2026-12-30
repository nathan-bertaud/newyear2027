// Toge, barbe, chapeau de diplômé, doigt levé et livre à l'envers.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  float b=body(p);
  vec3 h=p-vec3(0,3.35,0);h.xy=rot(-.08)*h.xy;h.yz=rot(-.12)*h.yz;h.y+=3.35;
  b=smin(b,face(h),.05);
  float an=atan(p.x,p.z);
  // barbe
  float ba=cap(h,vec3(0,3.43,.17),vec3(0,3.13,.27),.125,.03);
  b=smin(b,ba-.008*sin(h.x*60.)*smoothstep(3.5,3.3,h.y),.02);
  b=smin(b,cap(vec3(abs(h.x),h.yz),vec3(.02,3.49,.24),vec3(.13,3.45,.2),.03,.014),.01);
  // toge
  vec3 t=p;t.x*=.85;float y=clamp((2.4-p.y)/1.45,0.,1.),ta=atan(t.x,t.z);
  float f=.27+.13*y+y*(.028*cos(ta*8.+p.y*1.5)+.012*cos(ta*15.));
  float g=max(length(t.xz)-f,max(p.y-2.4,1.02+.03*cos(ta*8.)-p.y));
  b=smin(b,g*.7,.06);
  float dr=dot(p.xy-vec2(-.05,2.62),vec2(-.72,.69));
  b=smin(b,max(torso(p)-.045-.014*cos(dr*55.),max(abs(dr)-.2,2.2-p.y))*.7,.02);
  // bras
  b=smin(b,arm(p,vec3(.47,2.95,0),vec3(.76,2.72,.2),vec3(.64,3.36,.32)),.07);
  b=smin(b,cap(p,vec3(.63,3.4,.33),vec3(.62,3.68,.34),.034,.028),.02);
  b=smin(b,arm(p,vec3(-.47,2.95,0),vec3(-.68,2.42,.08),vec3(-.42,2.36,.42)),.07);
  // livre
  vec3 k=p-vec3(-.42,2.56,.56);k.xz=rot(-.3)*k.xz;k.yz=rot(.25)*k.yz;
  vec3 o=vec3(abs(k.x),k.yz);o.xz=rot(.35)*o.xz;
  b=min(b,box3(o-vec3(.125,0,.0),vec3(.115,.165,.028),.01));
  r=add(r,b*.9,1.);
  r=add(r,box3(o-vec3(.13,0,.038),vec3(.135,.185,.012),.008),3.);
  r=add(r,box3(o-vec3(.13,-.07,.05),vec3(.07,.014,.008),.004),1.);
  // lunettes
  vec3 e=vec3(abs(h.x),h.yz)-vec3(.088,3.645,.225);e.xz=rot(.3)*e.xz;
  float n=tor(e,.068,.013);
  n=min(n,cap(h,vec3(-.03,3.66,.245),vec3(.03,3.66,.245),.011,.011));
  n=min(n,cap(vec3(abs(h.x),h.yz),vec3(.15,3.65,.19),vec3(.2,3.64,-.02),.01,.01));
  // chapeau
  vec3 c=h-vec3(0,3.78,-.01);
  n=min(n,cyl(c-vec3(0,.03,0),.2,.08,.02));
  vec3 d=c-vec3(0,.13,0);d.xz=rot(.6)*d.xz;
  n=min(n,box3(d,vec3(.32,.018,.32),.01));
  r=add(r,n,2.);
  r=add(r,length(d-vec3(0,.025,0))-.03,1.);
  float to=cap(d,vec3(0,.025,0),vec3(-.31,.03,.31),.01,.01);
  to=min(to,cap(d,vec3(-.32,.02,.32),vec3(-.33,-.2,.33),.012,.012));
  to=min(to,cap(d,vec3(-.33,-.2,.33),vec3(-.33,-.32,.33),.025,.042));
  return add(r,to,3.);}
