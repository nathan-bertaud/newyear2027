// Haut-de-forme sur un drap qui flotte sur des chaussures vides : personne dessous.
vec2 map(vec3 p){
  vec2 r=plinth(p);
  vec3 q=vec3(abs(p.x),p.yz);
  float an=atan(p.x,p.z),l=length(p.xz);
  float y=clamp((3.2-p.y)/1.84,0.,1.);
  float R=.33+.25*pow(y,1.4)+y*y*(.06*cos(an*7.+1.2*sin(p.y*2.))+.022*cos(an*13.+2.));
  // Tête et drap se rejoignent à l'équateur de la tête, même rayon et même pente.
  float d=p.y>3.2?ell(p-vec3(0,3.2,0),vec3(.33,.42,.33)):l-R;
  d=smin(d,cap(q,vec3(.3,2.85,.05),vec3(.78,3.02,.28),.17,.1),.16);
  d=smin(d,cap(q,vec3(.76,2.98,.27),vec3(.62,2.45,.2),.085,.03),.22);
  float hem=1.36+.05*cos(an*7.+2.2)+.03*sin(an*3.);
  d=max(max(d,hem-p.y),-(max(d+.035,p.y-2.6)));
  r=add(r,d*.6,1.);
  vec3 e=q-vec3(.12,3.24,.295);e.xy=rot(.12)*e.xy;
  r=add(r,ell(e,vec3(.062,.105,.07)),2.);
  r=add(r,ell(p-vec3(0,3.0,.34),vec3(.06,.08,.07)),2.);
  vec3 h=p-vec3(.02,3.53,0);h.xy=rot(-.2)*h.xy;
  h.y+=.03;
  float t=cyl(h-vec3(0,.25,0),.185+.12*h.y*h.y,.25,.015);
  t=min(t,cyl(h-vec3(0,.0,0),.33,.016,.012));
  r=add(r,t*.85,1.);
  r=add(r,cyl(h-vec3(0,.075,0),.197,.045,.01),3.);
  // chaussures vides
  vec3 c=q-vec3(.17,.95,.06);c.xz=rot(-.18)*c.xz;
  float s=smin(ell(c-vec3(0,-.005,.12),vec3(.1,.075,.17)),cap(c,vec3(0,.0,-.08),vec3(0,.1,-.09),.09,.085),.08);
  s=max(s,-cap(c,vec3(0,.12,-.09),vec3(0,.4,-.09),.06,.07));s=max(s,.888-p.y);
  s=min(s,box3(c-vec3(0,-.06,.05),vec3(.1,.02,.22),.02));
  return add(r,s,1.);}
