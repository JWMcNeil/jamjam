export const VERTEX_SHADER =
  'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0,1);}'

/**
 * Lights the ink drawing in /rider.webp from a moving point.
 * Texture channels: red = ink, green = helmet shell, blue = visor glass.
 * Units are drawing units (400 x 560), mirrored so the rider faces the headline.
 * `L` is the light position, `on` its strength from 0 to 1.
 */
export const FRAGMENT_SHADER = `#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 L;uniform float on;
const vec2 C=vec2(258.,158.);
vec3 tex(vec2 p){return p.x<0.||p.x>400.?vec3(0):texture2D(t,p/vec2(400.,642.)).rgb;}
float hatch(float s,float ink){float w=fwidth(s)*.9;float d=abs(fract(s)-.5)*2.;return smoothstep(1.-ink-w,1.-ink+w,1.-d)*smoothstep(0.,.12,ink);}
void main(){
 vec2 p=vec2(1.-v.x,v.y)*vec2(400.,560.);
 vec2 look=clamp((L-C)/320.,-1.,1.);
 // the head turns a little towards the light; its middle moves more than its edge
 float dome=1.-smoothstep(0.,1.,length((p-C)/vec2(175.)));
 vec2 q=p-look*vec2(11.,6.)*dome;
 vec3 m=tex(q);
 // the skull sits further back than the visor
 float skull=tex(q+look*vec2(9.,5.)).r*m.b;
 vec2 u=(q-C)/vec2(136.,134.);float r2=min(dot(u,u),.98);
 vec3 n=vec3(u,sqrt(1.-r2));
 vec3 P=vec3(q,n.z*110.);vec3 D=vec3(L,170.)-P;float d=length(D);D/=d;
 float reach=1./(1.+pow(d/330.,2.));
 float lum=clamp(max(dot(n,D),0.)*reach*2.05*on+.05,0.,1.);
 // shading is inked, not blurred: lines thicken as the light leaves
 float s1=(asin(clamp(u.x,-1.,1.))*13.+asin(clamp(u.y,-1.,1.))*9.);
 float s2=(asin(clamp(u.x,-1.,1.))*-11.+asin(clamp(u.y,-1.,1.))*13.);
 float dark=1.-smoothstep(.08,.78,lum);
 float a1=hatch(s1,dark*1.08);
 float a2=hatch(s2,clamp((dark-.5)*1.7,0.,1.));
 float shell=m.r*m.g*(1.-max(a1,a2));
 float rw=fwidth(r2);float rim=m.g*m.r*smoothstep(.93-rw,.93+rw,r2)*.62;
 shell=max(shell,rim);
 float dj=length(vec3(p-L,120.));
 float glow=on/(1.+pow(dj/190.,2.4));
 float jacket=m.r*(1.-m.g)*(1.-m.b)*(.2+1.25*glow);
 vec3 lamp=vec3(.384,.569,.408);
 vec3 col=vec3(.93)*shell+mix(vec3(.87),lamp,clamp(glow*1.1,0.,.9))*jacket;
 // visor: skull only shows when lit, with the headlamp sliding across the glass
 float near=on*exp(-pow(length((L-vec2(325.,165.))/vec2(230.,200.)),2.)*1.3);
 col+=vec3(.93)*skull*(.07+near*1.15);
 vec2 g=q-vec2(318.-look.x*46.,146.-look.y*34.);
 float arc=g.x+g.y*g.y*.0045+g.y*.22;
 float glint=smoothstep(8.,5.5,abs(arc))+smoothstep(2.6,1.4,abs(arc-15.));
 glint*=smoothstep(52.,30.,abs(g.y));
 col+=lamp*glint*m.b*(1.-skull*.8)*on;
 float fade=1.-smoothstep(430.,552.,p.y);
 float A=clamp(max(max(col.r,col.g),max(m.g,m.b)*step(.5,max(m.g,m.b))),0.,1.)*fade;
 gl_FragColor=vec4(col*fade,A);
}`
