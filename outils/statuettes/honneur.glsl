// Lauriers, écharpe et grande étoile.
float star(vec3 p,float R){float a=atan(p.x,p.y),s=1.2566,j=abs(mod(a+s*.5,s)-s*.5),l=length(p.xy);
  vec2 u=l*vec2(cos(j),sin(j)),A=vec2(R,0),B=R*.45*vec2(cos(s*.5),sin(s*.5)),e=B-A;
  float side=dot(u-A,normalize(vec2(e.y,-e.x)));
  float h=.1*clamp(-side/(R*.4),0.,1.);
  return max(side,abs(p.z)-.02-h)*.75-.012;}
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 q=vec3(abs(p.x),p.yz);
  float b=body(p);
  r=add(r,max(torso(p)-.022,max(abs(dot(p.xy-vec2(0,2.6),vec2(.66,.75)))-.075,2.1-p.y)),3.);
  b=smin(b,face(p),.05);
  b=smin(b,arm(q,vec3(.47,2.95,0),vec3(.62,2.4,.1),vec3(.17,2.12,.44)),.07);
  // lauriers
  vec3 c=p-vec3(0,3.74,.0);c.yz=rot(-.2)*c.yz;
  float an=atan(c.x,c.z),l=length(c.xz);
  float w=length(vec2(l-.215,c.y))-.02;
  for(int i=0;i<2;i++){float f=float(i),s=.38,o=f*.19;
    float j=mod(abs(an)+o,s)-s*.5;vec3 e=vec3(l*sin(j),c.y-.03+.05*f,l*cos(j)-.235-.02*f);
    e.xy=rot(f<.5?.95:1.75)*e.xy;e.yz=rot(.35)*e.yz;w=min(w,ell(e-vec3(0,.05,0),vec3(.042,.13,.02))*.8);}
  b=min(b,w);
  r=add(r,b,1.);
  vec3 s=p-vec3(0,2.42,.5);
  r=add(r,star(s,.37),1.);
  b=cyl(p-vec3(0,2.1,.47),.075,.07,.02);
  return add(r,b,2.);}
