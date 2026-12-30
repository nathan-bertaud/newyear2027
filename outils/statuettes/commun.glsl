precision highp float; uniform vec2 res; uniform vec2 off; uniform float turn;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cyl(vec3 p,float r,float h,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r-e,h-e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float box3(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
// Matières : 1 or, 2 laque noire, 3 émail rouge, 4 lumière, 5 led rouge.
vec2 add(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
float legs(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);
  float b=cap(q,vec3(.13,.98,0.),vec3(.165,1.35,-.02),.085,.135);
  b=smin(b,cap(q,vec3(.165,1.35,-.02),vec3(.15,1.95,0.),.13,.2),.12);
  b=smin(b,ell(p-vec3(0,2.05,0),vec3(.33,.26,.23)),.15);
  return smin(b,ell(p-vec3(0,.95,.05),vec3(.34,.1,.3)),.08);}
float torso(vec3 p){
  vec3 t=p;t.z*=1.35;
  float b=cap(t,vec3(0,2.15,0),vec3(0,2.78,0),.25,.37)*.8;
  b=smin(b,cap(p,vec3(-.35,2.98,0),vec3(.35,2.98,0),.15,.15),.16);
  return smin(b,cap(p,vec3(0,3.05,0),vec3(0,3.35,.02),.115,.09),.14);}
float body(vec3 p){return smin(legs(p),torso(p),.12);}
float face(vec3 p){return smin(ell(p-vec3(0,3.6,.03),vec3(.19,.265,.21)),ell(p-vec3(0,3.57,.235),vec3(.03,.075,.035)),.05);}
float arm(vec3 p,vec3 s,vec3 e,vec3 h){
  float a=smin(cap(p,s,e,.125,.09),cap(p,e,h,.09,.06),.06);
  return smin(a,length(p-h)-.085,.05);}
float hat(vec3 h,float s){
  h/=s;float hr=mix(.225,.012,clamp(h.y/.78,0.,1.));
  float d=max((length(h.xz)-hr)*.93,max(-h.y,h.y-.78))-.008;
  d=min(d,length(vec2(length(h.xz)-.225,h.y))-.022);
  return min(d,length(h-vec3(0,.8,0))-.075)*s;}
float bottle(vec3 c){
  float bo=cyl(c-vec3(0,.3,0),.135,.32,.03);
  bo=smin(bo,cap(c,vec3(0,.6,0),vec3(0,.78,0),.11,.05),.08);
  bo=smin(bo,cap(c,vec3(0,.78,0),vec3(0,1.02,0),.047,.047),.04);
  bo=min(bo,cyl(c-vec3(0,1.09,0),.062,.05,.02));
  return min(bo,cyl(c-vec3(0,.33,0),.139,.12,.004));}
vec2 plinth(vec3 p){
  float b=cyl(p-vec3(0,.84,0),.42,.035,.015);
  b=min(b,cyl(p-vec3(0,.4,0),.587,.09,.012));
  b=min(b,cyl(p-vec3(0,.05,0),.68,.03,.012));
  float k=cyl(p-vec3(0,.42,0),.575,.38,.035);
  k=min(k,cyl(p-vec3(0,.0,0),.7,.045,.02));
  return b<k?vec2(b,1.):vec2(k,2.);}
//FIGURE
vec3 tint(float m){return m<1.5?vec3(1.,.76,.42):m<2.5?vec3(.05):m<3.5?vec3(.5,.02,.03):m<4.5?vec3(2.,1.4,.7):vec3(2.,.08,.05);}
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float box(vec3 d,vec3 c,vec2 s,float bl){vec3 z=normalize(c),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);float w=dot(d,z);if(w<=0.)return 0.;vec2 u=vec2(dot(d,x),dot(d,y))/w;vec2 v=smoothstep(s+bl,s-bl,abs(u));return v.x*v.y;}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.03,.012,.01),vec3(.11,.075,.055),smoothstep(-.5,1.,d.y));
  c+=vec3(1.,.93,.82)*2.3*box(d,vec3(-1.,.35,.75),vec2(.24,1.3),.12);
  c+=vec3(1.,.86,.68)*1.5*box(d,vec3(1.1,.2,.25),vec2(.2,1.5),.14);
  c+=vec3(1.,.95,.88)*1.7*box(d,vec3(.1,1.,.35),vec2(.6,.35),.25);
  c+=vec3(.9,.5,.3)*.32*box(d,vec3(.3,-.4,1.),vec2(.5,.35),.3);
  c+=vec3(.6,.07,.08)*.5*smoothstep(.1,-.9,d.z);
  return c;}
float march(vec3 o,vec3 d,float mx){float t=.02;for(int i=0;i<130;i++){float h=map(o+d*t).x;if(h<.0006)return t;t+=h*.85;if(t>mx)break;}return -1.;}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.05*float(i);o+=(h-map(p+n*h).x)*s;s*=.75;}return clamp(1.-1.5*o,0.,1.);}
vec4 shade(vec2 fc){
  vec2 u=(fc-.5*res)/res.y;
  vec3 ro=vec3(0,2.55,15.),ta=vec3(0,2.33,0);
  vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
  vec3 rd=normalize(f*2.95+r*u.x+up*u.y);
  float A=.32+turn;mat2 R=mat2(cos(A),-sin(A),sin(A),cos(A));ro.xz=R*ro.xz;rd.xz=R*rd.xz;
  float t=march(ro,rd,22.);if(t<0.)return vec4(0);
  vec3 p=ro+rd*t,n=nor(p),l=reflect(rd,n);float m=map(p).y,o=ao(p,n);
  float fr=pow(1.-max(dot(n,-rd),0.),5.);
  vec3 le=l,ne=n;le.xz=l.xz*R;ne.xz=n.xz*R;
  vec3 F=vec3(1.,.76,.42),e=env(le);
  float t2=march(p+n*.01,l,2.5);
  if(t2>0.){vec3 p2=p+l*t2,n2=nor(p2),l2=reflect(l,n2);l2.xz=l2.xz*R;e=env(l2)*tint(map(p2).y)*.8;}
  vec3 c;
  if(m<1.5){c=e*mix(F,vec3(1),fr)+F*F*env(ne)*.28+F*.025;c*=mix(.35,1.,o);}
  else if(m>4.5){float on=step(fract(.02-turn*.95493),.62);c=mix(vec3(.22,.004,.006),vec3(1.5,.012,.012)+vec3(.5,.16,.12)*pow(max(dot(n,-rd),0.),12.),on);}
  else if(m>3.5){c=vec3(1.,.72,.34)*(1.1+1.2*max(dot(n,-rd),0.));}
  else if(m>2.5){c=vec3(.42,.006,.016)*(.25+env(ne)*1.1)+e*mix(.07,.8,fr);c*=mix(.4,1.,o);}
  else{c=vec3(.007,.005,.006)+e*mix(.05,.8,fr);c*=mix(.4,1.,o);}
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  return vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}
void main(){vec4 s=vec4(0);vec2 fc=gl_FragCoord.xy+off;
 for(int i=0;i<2;i++)for(int j=0;j<2;j++)s+=shade(fc+vec2(float(i),float(j))*.5-.25);
 gl_FragColor=s/4.;}
