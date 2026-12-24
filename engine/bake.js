// The city's surfaces, made on the graphics card while the game loads: 32 materials (asphalt, brick, limestone, shingles, grass ...), their relief,
// and the leaves. Each is brushed over once, so that it looks painted. Pictures from art/tex can take their place one by one (see loadPainted).
import * as THREE from './three.js';
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
function rng32(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.range = (lo, hi) => lo + (hi - lo) * f(); f.int = n => Math.floor(f() * n); f.pick = arr => arr[Math.floor(f() * arr.length)]; f.sign = () => f() < .5 ? -1 : 1; return f; }

// ---------- surface materials: every texture is generated on the GPU when the game loads ----------
// index, tile size in metres (all divide 48 so chunks join up), bump strength
export const MATS = {
  plain: [0, 2, 2, .3], asphalt: [1, 6, 6, .8], sidewalk: [2, 3, 3, .8], grass: [3, 4, 4, 1.3], dirt: [4, 4, 4, 1.2], gravel: [5, 2, 2, 1.3], brick: [6, 2, 2, 1.1], limestone: [7, 3, 3, 1.4],
  stucco: [8, 3, 3, .8], siding: [9, 1.5, 1.5, 1.5], shingle: [10, 2, 2, 1.3], tileroof: [11, 2, 2, 2.6], seam: [12, 1.5, 1.5, 1.4], flatroof: [13, 6, 6, .7], woodfloor: [14, 2, 2, .7], tilefloor: [15, 2, 2, .8],
  carpet: [16, 1, 1, .6], glass: [17, 3, 4, .6], windows: [18, 3, 3.4, 1.2], block: [19, 3, 3, .9], planks: [20, 2, 2, 1.6], rust: [21, 2, 2, 1.8], flagstone: [22, 4, 4, 1.5], pavers: [23, 2, 2, 1.2],
  crops: [24, 4, 4, 2.2], brush: [25, 4, 4, 1.5], polished: [26, 4, 4, .3], corrugate: [27, 2, 2, 2.2], slab: [28, 12, 12, .7], bark: [29, 1, 1, 2], serape: [30, 2, 2, .5], drygrass: [31, 4, 4, 1.4]
};
const ML = {}; for (const k in MATS) ML[k] = MATS[k][0];
const WATER_LAYER = 200, FLAT_LAYER = 0;
const NOISE_GLSL = `
uint hu(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v.x;}
float rn(ivec2 p,ivec2 per,int s){p=((p%per)+per)%per;return float(hu(uvec2(p)+uvec2(uint(s)*7919u,uint(s)*10473u)))/4294967295.;}
float vn2(vec2 uv,ivec2 per,int s){vec2 p=uv*vec2(per);ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rn(i,per,s),rn(i+ivec2(1,0),per,s),f.x),mix(rn(i+ivec2(0,1),per,s),rn(i+1,per,s),f.x),f.y);}
float vn(vec2 uv,int per,int s){return vn2(uv,ivec2(per),s);}
float fbm(vec2 uv,int per,int o,int s){float a=.5,v=0.,n=0.;for(int k=0;k<o;k++){v+=a*vn(uv,per,s+k*13);n+=a;per*=2;a*=.5;}return v/n;}
vec3 voro(vec2 uv,int per,int s){vec2 p=uv*float(per);ivec2 i=ivec2(floor(p));vec2 f=fract(p);float d1=9.,d2=9.;ivec2 id=ivec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(x,y);vec2 o=vec2(rn(i+c,ivec2(per),s),rn(i+c,ivec2(per),s+31));vec2 r=vec2(c)+.12+.76*o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=i+c;}else if(d<d2)d2=d;}
 return vec3(sqrt(d1),sqrt(d2)-sqrt(d1),rn(id,ivec2(per),s+77));}
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
float ln(float x,float w){return smoothstep(w,w*.35,abs(x));}
// short curved blades, root dark and tip light, nearest one on top. returns height, a random number, how far up the blade
vec3 blades(vec2 u,int per,int s,float len,float wid,float lean){vec3 b=vec3(0.);for(int L=0;L<4;L++){vec2 p=u*float(per)+vec2(.37,.61)*float(L);ivec2 i=ivec2(floor(p));vec2 f=fract(p);
 for(int y=0;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 c=((i+ivec2(x,y))%per+per)%per;uint k=hu(uvec2(c)+uvec2(uint(s+L*7)*7919u,uint(s+L*7)*10473u));float r1=float(k&255u)/255.,r2=float((k>>8)&255u)/255.,r3=float((k>>16)&255u)/255.,r4=float(k>>24)/255.;
  vec2 q=f-vec2(float(x),float(y))-vec2(r2,r3);float a=(r1-.5)*lean;vec2 d=vec2(sin(a),-cos(a));float t=dot(q,d)/(len*(.65+.7*r4));if(t<0.||t>1.)continue;float of=dot(q,vec2(-d.y,d.x))-(r2-.5)*.7*t*t;float w=wid*(1.-.85*t*t);float m=smoothstep(w,w*.35,abs(of));float h=m*(.28+.72*t)*(.62+.38*r3);if(h>b.x)b=vec3(h,r4,t);}}return b;}
`;
const BAKE_FS = NOISE_GLSL + `
in vec2 vUV;uniform int uL;layout(location=0) out vec4 o;
void main(){vec2 u=vUV;vec3 c=vec3(.8);float h=.5;int L=uL;
 if(L==0){c=vec3(1.)*(.955+.045*fbm(u,8,4,1));h=.5+.03*vn(u,90,2);}
 else if(L==1){float n=fbm(u,5,5,3),g=vn(u,256,5),g2=rn(ivec2(u*512.),ivec2(512),8);c=C(87.,89.,89.)*(.78+.32*n)*(.91+.18*g);c+=vec3(.05,.048,.046)*smoothstep(.9,1.,g2);c*=1.-.3*smoothstep(.93,1.,rn(ivec2(u*512.),ivec2(512),18));
  vec2 w=u+.045*vec2(fbm(u,12,3,11)-.5,fbm(u,12,3,12)-.5)*2.;vec3 v=voro(w,3,21);float m=smoothstep(.56,.70,vn(u,4,23));float cr=smoothstep(.0075,.0015,v.y)*m;vec3 v2=voro(w*1.,11,24);float m2=smoothstep(.72,.82,vn(u,5,25));cr=max(cr,smoothstep(.012,.003,v2.y)*m2*.8);
  float pt=smoothstep(.80,.815,vn(u,6,26));c=mix(c,c*vec3(.80,.80,.82),pt*.35);c=mix(c,C(44.,44.,46.),cr*.72);h=.5+.22*g+.1*(n-.5)-cr*.42;}
 else if(L==2){float n=fbm(u,6,5,31);c=C(186.,180.,168.)*(.82+.3*n)*(.96+.08*vn(u,200,33));vec2 q=abs(fract(u*2.+.5)-.5)/2.;float l=max(ln(q.x,.006),ln(q.y,.006));c*=1.-.45*l;c*=1.-.08*smoothstep(.62,.8,vn(u,5,34));h=.6+.1*vn(u,220,35)-l*.55;
  float gum=smoothstep(.05,.03,voro(u,9,36).x)*step(.8,voro(u,9,36).z);c*=1.-.18*gum;}
 else if(L==3){float n=fbm(u,4,4,41),m=fbm(u,11,3,47);vec3 b=blades(u,40,42,1.5,.15,1.5);h=b.x;
  vec3 g1=C(70.,98.,44.),g2=C(112.,136.,58.),g3=C(156.,156.,86.);c=mix(g1,g2,clamp(.34+.10*n+.42*(b.y-.3),0.,1.));c=mix(c,g3,smoothstep(.86,1.,b.y)*.4);c*=.80+.46*h;}
 else if(L==4){float n=fbm(u,5,5,51);vec3 v=voro(u,34,52);c=mix(C(150.,118.,78.),C(196.,168.,122.),n);c*=.88+.2*vn(u,120,53);float p=smoothstep(.34,.2,v.x)*step(.72,v.z);c=mix(c,C(206.,194.,170.)*(.8+.4*v.z),p*.8);h=.45+.25*n+.14*vn(u,120,53)+p*.3;}
 else if(L==5){vec3 v=voro(u,26,61);float e=smoothstep(.0,.28,v.y);c=mix(C(96.,88.,76.),C(204.,194.,172.)*(.68+.5*v.z),e);c*=.85+.3*vn(u,140,62);h=e*(1.-v.x*.55);}
 else if(L==6){float r=24.;float row=floor(u.y*r);vec2 b=vec2(u.x*8.+mod(row,2.)*.5,u.y*r);vec2 f=fract(b);ivec2 id=ivec2(floor(b));id.x=((id.x%8)+8)%8;float k=rn(id,ivec2(8,24),71);float m=smoothstep(.0,.035,min(f.x,1.-f.x))*smoothstep(.0,.13,min(f.y,1.-f.y));
  vec3 br=mix(C(140.,66.,48.),C(178.,96.,68.),k);br=mix(br,C(108.,54.,46.),step(.86,k));br*=.82+.34*fbm(u,24,3,72);c=mix(C(176.,166.,150.),br,m);h=.25+m*.55+.12*vn(u,150,73)*m;}
 else if(L==7){float r=10.;float row=floor(u.y*r);float nb=3.+floor(rn(ivec2(0,int(row)),ivec2(1,10),81)*3.);float of=rn(ivec2(1,int(row)),ivec2(4,10),82);float x=u.x*nb+of;ivec2 id=ivec2(int(floor(x))%int(nb),int(row));vec2 f=vec2(fract(x),fract(u.y*r));float k=rn(id,ivec2(int(nb),10),83);
  vec2 w=vec2(nb,r);float dx=min(f.x,1.-f.x)/nb,dy=min(f.y,1.-f.y)/r;float wob=.004*vn(u,40,84);float m=smoothstep(.002,.010+wob,min(dx,dy));vec3 st=mix(C(214.,196.,160.),C(182.,160.,122.),k);st=mix(st,C(228.,218.,192.),step(.8,k));st*=.78+.42*fbm(u,14,5,85);c=mix(C(148.,134.,110.),st,m);h=.2+m*.45+.35*fbm(u,30,4,86)*m;}
 else if(L==8){float n=fbm(u,10,5,91);c=vec3(1.)*(.86+.14*fbm(u,4,4,92));c*=1.-.10*smoothstep(.6,.9,vn(u,3,93));h=.4+.35*n+.25*vn(u,190,94);}
 else if(L==9){float y=u.y*10.;float f=fract(y);float k=rn(ivec2(0,int(floor(y))),ivec2(1,10),101);float g=vn2(u,ivec2(6,180),102);c=vec3(1.)*(.84+.1*k)*(.93+.09*g);c*=.52+.48*smoothstep(.0,.14,f);h=.2+.7*(1.-f)*smoothstep(0.,.08,f)+.05*g;}
 else if(L==10){float r=12.;float row=floor(u.y*r);vec2 b=vec2(u.x*8.+mod(row,2.)*.5+.25*mod(floor(row/2.),2.),u.y*r);vec2 f=fract(b);ivec2 id=ivec2(int(floor(b.x))%8,int(row));float k=rn(id,ivec2(8,12),111);float g=rn(ivec2(u*512.),ivec2(512),112);c=vec3(1.)*(.55+.42*k)*(.84+.32*g);
  float e=smoothstep(.0,.05,min(f.x,1.-f.x));c*=.7+.3*e;c*=.5+.5*smoothstep(0.,.2,f.y);h=.25+.55*(1.-f.y*.8)*smoothstep(0.,.06,f.y)*(.6+.4*e)+.12*g;}
 else if(L==11){float x=u.x*8.,y=u.y*5.;float col=floor(x);y+=mod(col,2.)*.12;vec2 f=vec2(fract(x),fract(y));float k=rn(ivec2(int(col),int(floor(y))%5),ivec2(8,5),121);float b=sqrt(max(0.,1.-pow(f.x*2.-1.,2.)));vec3 t=mix(C(196.,98.,58.),C(158.,70.,44.),k);t=mix(t,C(216.,138.,90.),step(.8,k));t*=.8+.35*fbm(u,16,4,122);c=t*(.34+.72*b);c*=.6+.4*smoothstep(0.,.16,f.y);h=b*.8*(1.-.3*f.y)*(.5+.5*smoothstep(0.,.05,f.y));}
 else if(L==12){float x=fract(u.x*4.);float rib=smoothstep(.085,.05,abs(x-.5));float n=fbm(u,3,4,131);c=vec3(1.)*(.86+.12*n);c*=1.-.25*smoothstep(.13,.085,abs(x-.5))*(1.-rib);c*=1.-.1*smoothstep(.55,.8,vn2(u,ivec2(24,2),132));h=.25+rib*.65+.06*n;}
 else if(L==13){float n=fbm(u,5,5,141);c=C(196.,194.,188.)*(.74+.4*n);float s=ln(abs(fract(u.x*3.+.5)-.5)/3.,.004);c*=1.-.3*s;float p=smoothstep(.60,.72,fbm(u,3,4,142));c*=1.-.09*p;c*=.94+.1*vn(u,240,143);h=.5+.12*vn(u,240,143)-.2*s;}
 else if(L==14){float r=14.;float row=floor(u.y*r);float of=rn(ivec2(0,int(row)),ivec2(1,14),151);float x=u.x*2.+of;ivec2 id=ivec2(int(floor(x))%2,int(row));float k=rn(id,ivec2(2,14),152);vec2 f=vec2(fract(x),fract(u.y*r));float g=vn2(u+vec2(k,0.),ivec2(8,220),153)*.6+vn2(u,ivec2(18,320),154)*.4;vec3 w=mix(C(150.,100.,58.),C(186.,134.,84.),k);c=w*(.74+.42*g);float m=smoothstep(0.,.05,min(f.y,1.-f.y))*smoothstep(0.,.004,min(f.x,1.-f.x)*.5);c*=.45+.55*m;h=.3+.4*m+.12*g;}
 else if(L==15){vec2 f=fract(u*5.);ivec2 id=ivec2(floor(u*5.));float k=rn(id,ivec2(5),161);float m=smoothstep(0.,.045,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));c=mix(vec3(.42),vec3(1.)*(.84+.14*k)*(.92+.12*fbm(u,12,4,162)),m);h=.2+.5*m;}
 else if(L==16){float n=vn(u,110,171),m=vn(u,60,172);c=vec3(1.)*(.72+.2*n+.14*m)*(.92+.12*fbm(u,4,3,173));h=n*.7+m*.3;}
 else if(L==17){vec2 p=vec2(u.x*2.,u.y);vec2 f=fract(p);float mu=max(ln(min(f.x,1.-f.x),.05),ln(min(f.y,1.-f.y),.022));float sp=smoothstep(.27,.265,f.y);c=mix(C(70.,96.,120.),C(120.,150.,172.),pow(f.y,1.5)*.7+.3*vn(u,3,181));c=mix(c,C(58.,72.,86.),sp*.75);c=mix(c,C(176.,182.,188.),mu);h=.4+mu*.5-sp*.05;}
 else if(L==18){vec2 a=vec2(.25,.24),b=vec2(.75,.80);vec2 d=min(u-a,b-u);float in_=smoothstep(0.,.008,min(d.x,d.y));float fr=in_*(1.-smoothstep(.022,.03,min(d.x,d.y)));float mid=in_*ln(u.x-.5,.014);float sill=step(.21,u.x)*step(u.x,.79)*step(.195,u.y)*step(u.y,.245);vec3 wl=vec3(1.)*(.84+.18*fbm(u,8,5,191));wl*=1.-.16*ln(abs(u.y-.02),.012);
  c=mix(wl,mix(C(44.,56.,68.),C(96.,118.,132.),smoothstep(a.y,b.y,u.y+.25*(u.x-.5))),in_);c=mix(c,vec3(.72),max(fr,mid)*.8);c=mix(c,vec3(.92),sill*.7);c*=1.-.35*(1.-in_)*smoothstep(.05,.0,abs(u.y-.19))*step(.2,u.x)*step(u.x,.8);h=.7-.45*in_+.2*max(fr,mid)+.2*sill+.05*vn(u,160,192);}
 else if(L==19){vec2 b=vec2(u.x*6.+mod(floor(u.y*12.),2.)*.5,u.y*12.);vec2 f=fract(b);float m=smoothstep(0.,.05,min(f.x,1.-f.x))*smoothstep(0.,.09,min(f.y,1.-f.y));c=vec3(1.)*(.80+.16*fbm(u,9,5,201))*(.78+.22*m);h=.3+.4*m+.2*vn(u,170,202);}
 else if(L==20){float x=u.x*8.;float k=rn(ivec2(int(floor(x)),0),ivec2(8,1),211);float f=fract(x);float g=vn2(u+vec2(0.,k),ivec2(190,7),212)*.6+vn2(u,ivec2(300,14),213)*.4;vec3 w=mix(C(134.,98.,62.),C(176.,140.,96.),k);c=w*(.62+.55*g);float m=smoothstep(0.,.07,min(f,1.-f));c*=.28+.72*m;float ny=min(abs(u.y-.12),abs(u.y-.88));float nail=smoothstep(.012,.007,length(vec2((f-.5)/8.,ny)));c=mix(c,vec3(.12),nail*.8);h=.15+.6*m+.2*g-.3*nail;}
 else if(L==21){float r=.5+.5*sin(u.x*6.2831*12.);float n=fbm(u,5,5,221),m=smoothstep(.42,.66,n+.12*vn2(u,ivec2(40,3),222));c=mix(C(150.,152.,150.),mix(C(136.,72.,36.),C(92.,50.,32.),vn(u,40,223)),m);c*=.55+.5*r;h=r*.8+.1*n;}
 else if(L==22){vec2 w=u+.035*vec2(vn(u,8,231)-.5,vn(u,8,232)-.5);vec3 v=voro(w,7,233);float m=smoothstep(.02,.085,v.y);vec3 s=mix(C(188.,172.,144.),C(150.,140.,126.),v.z);s=mix(s,C(202.,178.,138.),step(.75,v.z));s*=.78+.4*fbm(u,16,4,234);c=mix(C(112.,102.,88.),s,m);h=.2+.55*m+.2*fbm(u,30,3,235)*m;}
 else if(L==23){float row=floor(u.y*16.);vec2 b=vec2(u.x*8.+mod(row,2.)*.5,u.y*16.);vec2 f=fract(b);ivec2 id=ivec2(int(floor(b.x))%8,int(row));float k=rn(id,ivec2(8,16),241);float m=smoothstep(0.,.05,min(f.x,1.-f.x))*smoothstep(0.,.1,min(f.y,1.-f.y));vec3 s=mix(C(176.,132.,106.),C(202.,170.,138.),k);s=mix(s,C(150.,104.,86.),step(.85,k));s*=.84+.3*vn(u,90,242);c=mix(C(120.,108.,94.),s,m);h=.25+.5*m+.1*vn(u,120,243);}
 else if(L==24){float r=fract(u.x*5.);float rw=smoothstep(.36,.08,abs(r-.5));float n=vn2(u,ivec2(70,60),251),q=fbm(u,20,4,252);float pl=smoothstep(.3,.7,rw*.75+n*.5-.12);vec3 so=mix(C(108.,78.,52.),C(140.,106.,72.),q);vec3 gr=mix(C(78.,112.,40.),C(142.,166.,66.),n);c=mix(so,gr,pl);c*=.6+.5*(pl*.7+q*.6);h=.25*q+.7*pl;}
 else if(L==25){float n=fbm(u,6,5,261);vec3 v=voro(u,30,262);c=mix(C(92.,80.,50.),C(124.,118.,66.),n);float lf=smoothstep(.36,.18,v.x);c=mix(c,mix(C(146.,112.,64.),C(96.,112.,52.),v.z),lf*.75);c*=.66+.5*vn(u,90,263);h=.3+.3*n+.4*lf*v.z;}
 else if(L==26){float n=fbm(u,3,5,271);c=vec3(1.)*(.82+.16*n);c*=.97+.05*step(.86,rn(ivec2(u*512.),ivec2(512),272));h=.5;}
 else if(L==27){float x=fract(u.x*10.);float r=smoothstep(.0,.14,x)*smoothstep(.62,.48,x);c=vec3(1.)*(.80+.16*fbm(u,4,4,281))*(.72+.28*r);c=mix(c,C(128.,74.,44.),smoothstep(.72,.86,fbm(u,9,4,282))*.55);h=.15+.75*r;}
 else if(L==28){vec2 f=abs(fract(u*2.+.5)-.5)/2.;float l=max(ln(f.x,.0022),ln(f.y,.0022));float n=fbm(u,7,6,291);c=C(178.,174.,164.)*(.78+.34*n);ivec2 id=ivec2(floor(u*2.));c*=.95+.1*rn(id,ivec2(2),292);c*=1.-.55*l;c*=1.-.18*smoothstep(.6,.9,vn2(u,ivec2(3,2),293));c*=.95+.1*vn(u,250,294);h=.5+.1*vn(u,250,294)-.3*l;}
 else if(L==29){float a=vn2(u,ivec2(22,5),301),b=vn2(u,ivec2(60,16),302);h=smoothstep(.25,.8,a*.65+b*.35);c=mix(C(66.,52.,40.),C(134.,112.,88.),h);}
 else if(L==30){float y=u.y*24.;int i=int(floor(y));float k=rn(ivec2(0,i),ivec2(1,24),311);vec3 p=k<.16?C(196.,48.,44.):k<.32?C(230.,162.,46.):k<.46?C(36.,122.,132.):k<.6?C(238.,228.,206.):k<.72?C(62.,68.,132.):k<.86?C(112.,44.,86.):C(214.,96.,42.);float z=abs(fract(u.x*8.)-.5)*.5;float dd=step(.5,fract(u.y*6.+z));c=p*(.86+.2*vn2(u,ivec2(160,24),312));c*=.92+.08*dd;h=.4+.3*vn(u,120,313);}
 else {float n=fbm(u,4,4,321),m=fbm(u,9,3,325);vec3 b=blades(u,36,322,1.7,.13,2.3);h=b.x;c=mix(C(142.,132.,86.),C(186.,174.,122.),clamp(.24+.14*n+.55*(b.y-.3),0.,1.));c=mix(c,C(118.,128.,70.),smoothstep(.3,.0,b.y)*.5);c*=.70+.46*h;}
 o=vec4(c,h);}`;
const BAKE_N_FS = `in vec2 vUV;uniform sampler2D uS;uniform float uK;uniform float uPx;uniform int uL;layout(location=0) out vec4 oN;
void main(){float h=texture(uS,vUV).a,hx=texture(uS,vUV+vec2(uPx,0.)).a-texture(uS,vUV-vec2(uPx,0.)).a,hy=texture(uS,vUV+vec2(0.,uPx)).a-texture(uS,vUV-vec2(0.,uPx)).a;
 vec3 n=normalize(vec3(-hx*uK,-hy*uK,1.));float av=0.;for(int i=0;i<8;i++){float a=float(i)*.785;av+=texture(uS,vUV+vec2(cos(a),sin(a))*uPx*5.).a;}av/=8.;float ao=clamp(1.-(av-h)*1.5,.35,1.);
 float r=.88;if(uL==17)r=.12;else if(uL==18)r=.75;else if(uL==26)r=.35;else if(uL==15)r=.4;else if(uL==14)r=.5;else if(uL==12||uL==27)r=.45;else if(uL==21)r=.6;else if(uL==11)r=.7;else if(uL==0)r=.6;
 if(uL==18){vec3 c=texture(uS,vUV).rgb;if(h<.33)r=.15;}
 oN=vec4(n.xy*.5+.5,r,ao);}`;

const PAINT_FS = `in vec2 vUV;uniform sampler2D uS;uniform float uPx;uniform float uR;layout(location=0) out vec4 o;
// brush strokes: of eight wedges round every point, the calmest ones win, so that edges stay crisp and what lies between them turns into dabs of paint
void main(){vec3 m[8];vec3 s[8];float w[8];for(int i=0;i<8;i++){m[i]=vec3(0.);s[i]=vec3(0.);w[i]=0.;}
 const int R=6;for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){vec2 q=vec2(float(x),float(y))/float(R);float d=dot(q,q);if(d>1.)continue;vec3 c=pow(texture(uS,vUV+q*uR*uPx).rgb,vec3(1./2.2));float g=exp(-2.4*d);float a=atan(q.y,q.x)*1.2732395;for(int i=0;i<8;i++){float da=abs(mod(a-float(i)+4.,8.)-4.);float k=g*max(0.,1.-da*.9)+(d<.01?.125:0.);if(k>0.){m[i]+=c*k;s[i]+=c*c*k;w[i]+=k;}}}
 vec3 r=vec3(0.);float t=0.;for(int i=0;i<8;i++){vec3 q=m[i]/w[i];vec3 v=abs(s[i]/w[i]-q*q);float k=1./(1.+pow(900.*(v.r+v.g+v.b),3.));r+=q*k;t+=k;}
 o=vec4(r/t,texture(uS,vUV).a);}`;
let gl = null; const GLX = {};
function program(name, vs, fs, defs = '') {
  const head = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2D;precision highp sampler2DShadow;\n' + defs + '\n';
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, head + src); gl.compileShader(s); return s; };
  const v = mk(gl.VERTEX_SHADER, vs), f = mk(gl.FRAGMENT_SHADER, fs), p = gl.createProgram();
  gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const e = s => { const l = gl.getShaderInfoLog(s); return l ? l : ''; };
    const msg = name + ': ' + e(v) + e(f) + (gl.getProgramInfoLog(p) || ''); console.error('SHADER ' + msg); throw new Error('SHADER ' + msg);
  }
  gl.deleteShader(v); gl.deleteShader(f);
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); let unit = 0; gl.useProgram(p);
  for (let i = 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''), loc = gl.getUniformLocation(p, a.name); u[nm] = loc;
    if (a.type === gl.SAMPLER_2D || a.type === gl.SAMPLER_2D_ARRAY || a.type === gl.SAMPLER_2D_SHADOW) { u['$' + nm] = unit; gl.uniform1i(loc, unit); unit += 1; }
  }
  return { p, u, name };
}
const Tex = {
  make(target, w, h, ifmt, fmt, type, data, o = {}) {
    const t = gl.createTexture(); gl.bindTexture(target, t);
    if (target === gl.TEXTURE_2D_ARRAY) gl.texStorage3D(target, o.levels || 1, ifmt, w, h, o.layers);
    else if (o.levels) { gl.texStorage2D(target, o.levels, ifmt, w, h); if (data) gl.texSubImage2D(target, 0, 0, 0, w, h, fmt, type, data); }
    else gl.texImage2D(target, 0, ifmt, w, h, 0, fmt, type, data || null);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, o.min || (o.levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, o.mag || gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, o.wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, o.wrap || gl.CLAMP_TO_EDGE);
    if (o.aniso && GLX.aniso) gl.texParameterf(target, GLX.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(o.aniso, GLX.maxAniso));
    return t;
  },
  hdr(w, h, o) { return GLX.hdr ? Tex.make(gl.TEXTURE_2D, w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, o) : Tex.make(gl.TEXTURE_2D, w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, o); },
  bind(pr, name, target, tex) { const u = pr.u['$' + name]; if (u === undefined) return; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(target, tex); }
};
function fbo(color, depth, stencil) {
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const cs = Array.isArray(color) ? color : color ? [color] : [];
  cs.forEach((c, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, c, 0));
  if (cs.length > 1) gl.drawBuffers(cs.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); if (!cs.length) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, stencil ? gl.DEPTH_STENCIL_ATTACHMENT : gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  return f;
}
// full-screen triangle
let _fsq = null; const FSQ_VS = 'out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
function fsq() { if (!_fsq) _fsq = gl.createVertexArray(); gl.bindVertexArray(_fsq); gl.drawArrays(gl.TRIANGLES, 0, 3); }

export function bakeMaterials(renderer, size, nsize, paint = 1) {
  gl = renderer.getContext(); GLX.cbf = gl.getExtension('EXT_color_buffer_float'); GLX.cbh = gl.getExtension('EXT_color_buffer_half_float'); GLX.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); GLX.maxAniso = GLX.aniso ? gl.getParameter(GLX.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1; GLX.hdr = !!(GLX.cbf || GLX.cbh);
  gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.colorMask(true, true, true, true); gl.disable(gl.SCISSOR_TEST);
  const N = 48, M0 = 32, lv = Math.log2(size) + 1, nl = Math.log2(nsize) + 1;
  const A = Tex.make(gl.TEXTURE_2D_ARRAY, size, size, gl.RGBA8, 0, 0, null, { layers: N, levels: lv, wrap: gl.REPEAT, aniso: 8 }), Nn = Tex.make(gl.TEXTURE_2D_ARRAY, nsize, nsize, gl.RGBA8, 0, 0, null, { layers: N, levels: nl, wrap: gl.REPEAT, aniso: 4 });
  const tmp = Tex.hdr(size, size, { wrap: gl.REPEAT }), f0 = fbo(tmp), f1 = gl.createFramebuffer(), P = program('bake', FSQ_VS, BAKE_FS), Q = program('bakeN', FSQ_VS, BAKE_N_FS), Cp = program('paint', FSQ_VS, paint ? PAINT_FS : 'in vec2 vUV;uniform sampler2D uS;layout(location=0) out vec4 o;void main(){vec4 t=texture(uS,vUV);o=vec4(pow(t.rgb,vec3(1./2.2)),t.a);}');
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); const mk = Object.values(MATS), stroke = { 3: 5, 31: 5, 6: 3.4, 23: 3, 15: 3, 18: 2, 17: 2, 9: 3, 10: 4, 16: 6, 8: 9, 0: 9, 1: 6, 2: 7, 28: 7, 7: 7, 22: 7, 14: 5, 20: 5, 25: 7, 4: 8, 5: 5 };
  for (let L = 0; L < M0; L++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, f0); gl.viewport(0, 0, size, size); gl.useProgram(P.p); gl.uniform1i(P.u.uL, L); fsq();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f1); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, A, 0, L); gl.useProgram(Cp.p); Tex.bind(Cp, 'uS', gl.TEXTURE_2D, tmp); if (paint) { gl.uniform1f(Cp.u.uPx, 1 / size); gl.uniform1f(Cp.u.uR, (stroke[L] || 5) * size / 1024 * paint); } fsq();
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, Nn, 0, L); gl.viewport(0, 0, nsize, nsize); gl.useProgram(Q.p); Tex.bind(Q, 'uS', gl.TEXTURE_2D, tmp); const m = mk.find(v => v[0] === L); gl.uniform1f(Q.u.uK, m[3] * size / 170); gl.uniform1f(Q.u.uPx, 1 / size); gl.uniform1i(Q.u.uL, L); fsq();
  }
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, A); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.bindTexture(gl.TEXTURE_2D_ARRAY, Nn); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
  gl.deleteTexture(tmp); gl.deleteFramebuffer(f0); gl.deleteFramebuffer(f1); gl.deleteProgram(P.p); gl.deleteProgram(Q.p); gl.deleteProgram(Cp.p);
  const own = (t, C, w, h, d) => { const x = new C(null, w, h, d); x.generateMipmaps = false; const p = renderer.properties.get(x); p.__webglTexture = t; p.__webglInit = true; return x; };
  const out = { alb: own(A, THREE.DataArrayTexture, size, size, N), nrm: own(Nn, THREE.DataArrayTexture, nsize, nsize, N) }; out.noise = noiseTex(); renderer.resetState(); return out;
}
function noiseTex() {
  const n = 256, px = new Uint8Array(n * n * 4), oct = (per, s) => { const g = new Float32Array(per * per), q = rng32(s); for (let i = 0; i < g.length; i++) g[i] = q(); return (x, y) => { const u = x * per / n, v = y * per / n, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const G = (p, q2) => g[((q2 % per + per) % per) * per + ((p % per + per) % per)]; return lerp(lerp(G(i, j), G(i + 1, j), a), lerp(G(i, j + 1), G(i + 1, j + 1), a), b); }; };
  const ch = [0, 1, 2, 3].map(c => [4, 8, 16, 32, 64].map((p, k) => oct(p * (c === 3 ? 2 : 1), 11 + c * 7 + k)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) { let v = 0, a = .5, s = 0; for (const o of ch[c]) { v += a * o(x, y); s += a; a *= .5; } px[(y * n + x) * 4 + c] = clamp((v / s - .5) * 1.7 + .5, 0, 1) * 255; }
  const t = new THREE.DataTexture(px, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const sat = v => v < 0 ? 0 : v > 1 ? 1 : v, smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// ---------- leaf / grass / flower cards, painted on a canvas ----------
export const LEAF = { oak: 0, oak2: 1, mesquite: 2, cypress: 3, palm: 4, myrtle: 5, shrub: 6, tuft: 7, bluebonnet: 8, corn: 9, bougain: 10, reed: 11, drytuft: 12, pecan: 13, ivy: 14, wildflower: 15 };
export function paintLeaves(S) {
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, c1 = cv(), c2 = cv(), C = S / 4;
  const draw = (g, mask) => {
    const col = (r, gg, b) => mask ? '#fff' : `rgb(${r | 0},${gg | 0},${b | 0})`;
    for (let k = 0; k < 16; k++) {
      const r = rng32(500 + k * 17), ox = (k % 4) * C, oy = Math.floor(k / 4) * C; g.save(); g.beginPath(); g.rect(ox + 1, oy + 1, C - 2, C - 2); g.clip(); g.translate(ox + C / 2, oy + C / 2); g.scale(C / 256, C / 256);
      const bg = [[70, 88, 40], [82, 98, 44], [112, 128, 62], [66, 96, 58], [92, 122, 52], [206, 92, 140], [64, 92, 40], [110, 130, 58], [66, 84, 168], [108, 138, 50], [190, 50, 120], [110, 134, 66], [176, 158, 98], [80, 108, 44], [58, 90, 42], [200, 150, 60]][k];
      if (!mask) { g.fillStyle = `rgb(${bg})`; g.fillRect(-128, -128, 256, 256); }
      const leaf = (x, y, a, l, w, cc) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cc; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w, l, 0); g.quadraticCurveTo(l * .5, w, 0, 0); g.fill(); g.restore(); };
      const twig = (x0, y0, x1, y1, w, cc) => { g.strokeStyle = cc; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + r.range(-12, 12), (y0 + y1) / 2 + r.range(-12, 12), x1, y1); g.stroke(); };
      const shade = (b, v) => col(b[0] * v, b[1] * v, b[2] * v);
      if (k <= 1 || k === 13) {              // broad-leaf clumps
        for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r.range(50, 100); twig(0, 0, Math.cos(a) * d, Math.sin(a) * d, 4, col(74, 58, 42)); }
        const n = k === 13 ? 260 : 330, L = k === 13 ? 30 : 24;
        for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 104, lob = 1 + .16 * Math.sin(a * 5 + k); const x = Math.cos(a) * d * lob, y = Math.sin(a) * d * lob, v = lerp(.55, 1.28, i / n) * r.range(.86, 1.14); const b = r() < .12 ? [146, 156, 70] : k === 1 ? [92, 112, 50] : k === 13 ? [88, 124, 48] : [76, 100, 44]; leaf(x, y, r() * TAU, L * r.range(.7, 1.15), L * .3, shade(b, v)); }
      } else if (k === 2) {                 // feathery mesquite
        for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 80, x = Math.cos(a) * d, y = Math.sin(a) * d, da = r() * TAU, l = r.range(34, 60), v = lerp(.65, 1.25, i / 46); twig(x, y, x + Math.cos(da) * l, y + Math.sin(da) * l, 2, shade([104, 96, 56], v)); for (let j = 3; j < 15; j++) { const t = j / 15, px = x + Math.cos(da) * l * t, py = y + Math.sin(da) * l * t; leaf(px, py, da + 1.2, 14, 2.6, shade([124, 142, 66], v)); leaf(px, py, da - 1.2, 14, 2.6, shade([110, 130, 60], v)); } }
      } else if (k === 3) {
        for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 92, x = Math.cos(a) * d, y = Math.sin(a) * d, v = lerp(.6, 1.25, i / 90); for (let j = 0; j < 9; j++) leaf(x, y, a + (j - 4) * .24 + r.range(-.1, .1), r.range(20, 34), 2.6, shade([70, 104, 62], v * r.range(.9, 1.1))); }
      } else if (k === 4) {                 // one palm frond, base at left edge
        g.strokeStyle = col(142, 140, 78); g.lineWidth = 6; g.beginPath(); g.moveTo(-126, 0); g.quadraticCurveTo(0, -14, 122, 6); g.stroke();
        for (let j = 0; j < 27; j++) { const t = j / 27, x = -112 + t * 226, y = -14 * Math.sin(t * Math.PI) + 5 * t, l = 100 * Math.sin(.22 + t * 2.5) + 16, v = r.range(.7, 1.2); leaf(x, y, -.55 - (1 - t) * .55, l, 3.4, shade([96, 128, 56], v)); leaf(x, y, .55 + (1 - t) * .55, l, 3.4, shade([82, 112, 48], v)); }
      } else if (k === 5 || k === 10 || k === 15) {
        const gr = [84, 112, 50], fl = k === 5 ? [[226, 98, 150], [240, 142, 180], [206, 74, 130]] : k === 10 ? [[204, 44, 122], [222, 70, 146], [176, 34, 108]] : [[232, 178, 52], [220, 96, 40], [244, 214, 96]];
        for (let i = 0; i < 170; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 104; leaf(Math.cos(a) * d, Math.sin(a) * d, r() * TAU, 24, 7, shade(gr, lerp(.55, 1.15, i / 170))); }
        for (let i = 0; i < 120; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 100, x = Math.cos(a) * d, y = Math.sin(a) * d, f = fl[r.int(3)], v = r.range(.82, 1.12); g.fillStyle = shade(f, v); for (let j = 0; j < 5; j++) { g.beginPath(); g.ellipse(x + Math.cos(j * 1.256) * 5, y + Math.sin(j * 1.256) * 5, 5.5, 4, j * 1.256, 0, TAU); g.fill(); } }
      } else if (k === 6 || k === 14) {
        const n = 420; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 112; leaf(Math.cos(a) * d, Math.sin(a) * d, r() * TAU, r.range(12, 20), 5.5, shade(k === 14 ? [62, 98, 44] : [74, 104, 46], lerp(.5, 1.3, i / n) * r.range(.88, 1.12))); }
      } else if (k === 7 || k === 12 || k === 11) {     // upright tufts, rooted at the bottom
        const n = k === 11 ? 46 : 74, dry = k === 12; for (let i = 0; i < n; i++) { const x = r.range(-62, 62), a = -Math.PI / 2 + x * .008 + r.range(-.26, .26), l = r.range(110, 226); leaf(x * .7, 126, a, l, k === 11 ? 5 : 4.2, shade(dry ? [186, 166, 104] : k === 11 ? [112, 138, 66] : [116, 138, 58], r.range(.66, 1.25))); }
      } else if (k === 8) {                 // bluebonnets
        for (let i = 0; i < 34; i++) { const x = r.range(-90, 90), l = r.range(50, 100); leaf(x * .8, 126, -Math.PI / 2 + r.range(-.5, .5), l, 7, shade([88, 118, 54], r.range(.7, 1.15))); }
        for (let i = 0; i < 9; i++) { const x = r.range(-88, 88), h = r.range(120, 210), tx = x + r.range(-14, 14); g.strokeStyle = col(92, 116, 58); g.lineWidth = 4; g.beginPath(); g.moveTo(x, 126); g.lineTo(tx, 126 - h); g.stroke(); for (let j = 0; j < 26; j++) { const t = j / 26, y = 126 - h + t * 92, w = 5 + t * 13; g.fillStyle = t < .16 ? col(236, 236, 240) : shade([58, 74, 176], r.range(.75, 1.3)); g.beginPath(); g.ellipse(tx + r.range(-w, w), y, 6, 5, 0, 0, TAU); g.fill(); } }
      } else if (k === 9) {
        twig(0, 126, 0, -120, 9, col(130, 150, 66)); for (let j = 0; j < 9; j++) { const y = 100 - j * 24, s = j % 2 ? 1 : -1; leaf(0, y, s > 0 ? -.5 : Math.PI + .5, r.range(86, 118), 9, shade([112, 146, 52], r.range(.78, 1.2))); }
      }
      g.restore();
    }
  };
  const a = c1.getContext('2d', { willReadFrequently: true }), b = c2.getContext('2d', { willReadFrequently: true }); draw(a, false); draw(b, true);
  const da = a.getImageData(0, 0, S, S), db = b.getImageData(0, 0, S, S).data, D = da.data; for (let i = 0; i < D.length; i += 4) D[i + 3] = db[i + 3];
  const t = new THREE.DataTexture(new Uint8Array(D.buffer), S, S); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// ---------- effect sprites (smoke, sparks, splats...) 4x4 ----------
export const FXS = { soft: 0, smoke: 1, smoke2: 2, flame: 3, spark: 4, flash: 5, splat: 6, splat2: 7, splat3: 8, scorch: 9, ring: 10, dust: 11, leaf: 12, drop: 13, track: 14, glow: 15 };
export function paintFX(S) {
  const C = S / 4, D = new Uint8Array(S * S * 4), r = rng32(77);
  const g = 32, G = new Float32Array(g * g); for (let i = 0; i < G.length; i++) G[i] = r();
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, s) => G[((s % g + g) % g) * g + ((p % g + g) % g)]; return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
  const fb = (x, y) => (vn(x, y) * .5 + vn(x * 2.1 + 7, y * 2.1) * .27 + vn(x * 4.3, y * 4.3 + 3) * .15 + vn(x * 8.7, y * 8.7) * .08);
  for (let k = 0; k < 16; k++) {
    const blobs = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.pow(r(), .7) * .78; blobs.push([Math.cos(a) * d, Math.sin(a) * d, r.range(.02, .11) * (1.15 - d), a]); }
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) {
      const u = (x + .5) / C * 2 - 1, v = (y + .5) / C * 2 - 1, d = Math.hypot(u, v), an = Math.atan2(v, u); let a = 0, l = 1;
      if (k === 0) a = sat(1 - d) ** 1.6; else if (k === 15) a = Math.exp(-d * d * 5) * smooth(1, .7, d);
      else if (k === 1 || k === 2 || k === 11) { const n = fb(u * 2.4 + 9 + k * 5, v * 2.4 + 9); a = smooth(.0, .5, (1 - d) * 1.25 + n - .62) * smooth(1, .75, d); l = .72 + .5 * fb(u * 3 + k * 11, v * 3 + 2) - .18 * v; if (k === 11) a *= .7; }
      else if (k === 3) { const n = fb(u * 2.2 + 3, v * 1.8 + 5); const w = .62 * (1 - .55 * sat(-v)) ; a = smooth(0, .35, (1 - Math.abs(u) / w) * .8 + n * .8 - .55 - .35 * sat(-v)) * smooth(1, .8, d); l = 1; }
      else if (k === 4) a = Math.exp(-Math.abs(v) * 14) * sat(1 - Math.abs(u)) ** 1.5;
      else if (k === 5) { const s = Math.pow(Math.abs(Math.cos(an * 2.5 + .4)), 14) * .55 + Math.pow(Math.abs(Math.cos(an * 1.5 + 1.1)), 22) * .4; a = sat(1.15 - d / (.36 + s)) ** 1.3; }
      else if (k >= 6 && k <= 8) { let m = sat((.36 + .1 * vn(an * 2 + 9 * k, 3) - d) * 14); for (const b of blobs) { const du = u - b[0], dv = v - b[1], s = Math.hypot(du * Math.cos(b[3]) + dv * Math.sin(b[3]), (-du * Math.sin(b[3]) + dv * Math.cos(b[3])) * 1.7); m = Math.max(m, sat((b[2] - s) * 40)); } a = m; l = .7 + .4 * fb(u * 5, v * 5); }
      else if (k === 9) { a = sat((1 - d) * 1.3 + fb(u * 4, v * 4) * .7 - .55) * smooth(1, .7, d); }
      else if (k === 10) a = Math.exp(-(((d - .8) * 14) ** 2)) + .35 * Math.exp(-(((d - .55) * 16) ** 2));
      else if (k === 12) { const w = .34 * (1 - u * u); a = sat((w - Math.abs(v)) * 20); l = .8 + .3 * sat(1 - Math.abs(v) * 14); }
      else if (k === 13) a = Math.exp(-(u * u) * 160) * smooth(1, .1, Math.abs(v));
      else if (k === 14) { const t = Math.abs(v) < .82 ? 1 : 0; a = t * (.55 + .45 * (Math.sin(u * 40 + Math.abs(v) * 9) > 0 ? 1 : 0)) * smooth(1, .85, Math.abs(u)); }
      const i = ((Math.floor(k / 4) * C + y) * S + (k % 4) * C + x) * 4; D[i] = D[i + 1] = D[i + 2] = clamp(l, 0, 1) * 255; D[i + 3] = sat(a) * 255;
    }
  }
  const t = new THREE.DataTexture(D, S, S); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
