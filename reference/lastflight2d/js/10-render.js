'use strict';
// ---------- shaders ----------
const LIGHT_GLSL = `
uniform mat4 uVP;uniform vec3 uCam,uSun,uSunC,uSky,uGnd,uHaze;uniform vec3 uRO;uniform mat4 uSM;uniform sampler2DShadow uSh;uniform vec2 uShP;uniform sampler2D uLA,uLB;uniform vec4 uLR;uniform float uT,uWet,uNight;uniform vec4 uFoc;uniform sampler2D uNoise;uniform vec4 uFlash;
float shadowAt0(vec3 p,vec3 n){vec3 q=p+n*uShP.x*1.6+uSun*uShP.x*.8;vec4 c=uSM*vec4(q,1.);vec3 s=c.xyz*.5+.5;if(s.x<.002||s.y<.002||s.x>.998||s.y>.998||s.z>.999)return 1.;float t=uShP.y,b=s.z-.00035;
 float r=0.;r+=texture(uSh,vec3(s.xy+vec2(-.75,-.25)*t,b));r+=texture(uSh,vec3(s.xy+vec2(.25,-.75)*t,b));r+=texture(uSh,vec3(s.xy+vec2(.75,.25)*t,b));r+=texture(uSh,vec3(s.xy+vec2(-.25,.75)*t,b));r+=texture(uSh,vec3(s.xy+vec2(-1.6,.9)*t,b));r+=texture(uSh,vec3(s.xy+vec2(1.6,-.9)*t,b));r+=texture(uSh,vec3(s.xy+vec2(.9,1.6)*t,b));r+=texture(uSh,vec3(s.xy+vec2(-.9,-1.6)*t,b));
 r*=.125;vec2 e=min(s.xy,1.-s.xy);return mix(1.,r,smoothstep(0.,.03,min(e.x,e.y)));}
// clouds drift over the city and dim the sun as they pass
float shadowAt(vec3 p,vec3 n){vec2 w=(p.xz+uRO.xz-uSun.xz/max(uSun.y,.25)*p.y)*.0039+uT*vec2(.0092,.0041);float k=smoothstep(.49,.66,texture(uNoise,w).r)*(1.-uNight);return shadowAt0(p,n)*(1.-.40*k);}
vec3 envAt(vec3 r){float u=clamp(r.y,0.,1.);vec3 c=mix(uHaze*.9,uSky*1.25,pow(u,.55));return c;}
float bayer(vec2 p){ivec2 i=ivec2(p)&3;int b=((i.x^i.y)&1)*8+((i.y)&1)*4+(((i.x^i.y)>>1)&1)*2+((i.y>>1)&1);return (float(b)+.5)/16.;}
bool cutFocus(vec3 p,float w,float k){if(uFoc.z<1.)return false;float d=length(gl_FragCoord.xy-uFoc.xy)/(uFoc.z*k);if(d>1.||w>uFoc.w-.9||p.y<1.25)return false;return smoothstep(1.,.72,d)>bayer(gl_FragCoord.xy);}
vec3 shadeAll(vec3 alb,vec3 N,vec3 G,vec3 p,float rough,float metal,float ao,float sheen){
 vec3 V=normalize(uCam-p);float sh=shadowAt(p,G);float nl=max(dot(N,uSun),0.);vec3 dif=uSunC*nl*sh;vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*ao;
 vec2 lp=(p.xz+G.xz*.5-uLR.xy)*uLR.z+.5;vec3 la=texture(uLA,lp).rgb;vec3 lb=texture(uLB,lp).xyz;float hf=smoothstep(7.5,2.4,p.y);la*=hf;float bl=length(lb);vec3 ld=bl>1e-4?lb/bl:vec3(0.,1.,0.);float ln=clamp(dot(N,ld)*.72+.28,0.,1.)*1.25;vec3 loc=la*ln*mix(.75,1.,ao);
 vec3 F0=mix(vec3(.04),alb,metal);vec3 H=normalize(V+uSun);float a=max(rough*rough,.02),nh=clamp(dot(N,H),0.,1.);float D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.));float nv=clamp(dot(N,V),.05,1.);float vis=.25/mix(nl*nv,.5*(nl+nv)+.05,rough+.2);vec3 F=F0+(1.-F0)*pow(clamp(1.-dot(H,V),0.,1.),5.);
 vec3 spec=uSunC*sh*nl*min(D*vis,14.)*F;vec3 H2=normalize(V+ld);float s2=pow(max(dot(N,H2),0.),mix(140.,6.,rough))*mix(5.,.12,rough);spec+=la*s2*F*3.;
 vec3 R=reflect(-V,N);vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);spec+=envAt(R)*Fe*ao*mix(1.15,.25,rough);
 return alb*(1.-metal)*(dif+amb+loc)+spec;}
vec3 haze(vec3 c,vec3 p){float d=length(uCam-p);return mix(c,uHaze,clamp((d-44.)*.0065,0.,.42));}
`;
const STAT_VS_IN = `layout(location=0) in vec3 aPos;layout(location=1) in vec2 aUV;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aNrm;layout(location=4) in uvec2 aId;
#ifdef INST
layout(location=5) in vec4 iP;layout(location=6) in vec4 iQ;layout(location=7) in vec4 iC;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#else
uniform vec3 uOrg;
#endif
`;
// standing high up in one building: everything that is not part of it is drawn uLf.x metres lower
const LIFT_GLSL = `uniform vec4 uLf,uLb;float liftAt(vec2 q){if(uLf.x<=0.)return 0.;vec2 d=q-uLb.xy,l=vec2(d.x*uLb.z-d.y*uLb.w,d.x*uLb.w+d.y*uLb.z);return abs(l.x)<uLf.y&&abs(l.y)<uLf.z?0.:uLf.x;}
`;
const STAT_VS = LIGHT_GLSL.split('float shadowAt')[0] + LIFT_GLSL + STAT_VS_IN + `
out vec3 vP;out vec3 vN;out vec2 vUV;out vec3 vC;out float vAO;out float vW;flat out float vL;flat out uvec2 vI;out float vE;
void main(){vec3 p=aPos,n=aNrm.xyz;vec3 c=aCol.rgb*aCol.rgb;vE=1.;
#ifdef INST
 p=qr(iQ,p*iP.w)+iP.xyz;p.y-=liftAt(iP.xz);n=qr(iQ,n);if((aId.y&1u)!=0u)c*=iC.rgb;vE=iC.a;
#else
 p+=uOrg;if(uLf.x>0.&&aId.x!=uint(uLf.w))p.y-=uLf.x;
#endif
 vP=p;vN=n;vUV=aUV;vC=c;vAO=aNrm.w;vL=floor(aCol.a*255.+.5);vI=aId;gl_Position=uVP*vec4(p,1.);vW=gl_Position.w;}`;
const STAT_FS = LIGHT_GLSL + `
uniform sampler2DArray uAlb,uNrm;uniform sampler2D uSign,uName;uniform uvec2 uCutId;uniform vec2 uCutY;uniform float uGhost,uLit;
in vec3 vP;in vec3 vN;in vec2 vUV;in vec3 vC;in float vAO;in float vW;flat in float vL;flat in uvec2 vI;in float vE;layout(location=0) out vec4 o;
float tsz(float L){return L==2.?3.:L==5.?2.:L==1.?6.:L==28.?12.:4.;}
vec3 water(vec3 p,vec2 uv){vec2 w=p.xz+uRO.xz;float t=uT;vec2 a=texture(uNoise,w*.085+vec2(.013,.021)*t).rg-.5,b=texture(uNoise,w*.19-vec2(.027,.012)*t).ba-.5,c=texture(uNoise,w*.41+vec2(.03,-.04)*t).rg-.5;vec2 n2=a*.45+b*.6+c*.5;vec3 N=normalize(vec3(n2.x*.42,1.,n2.y*.42));
 vec3 V=normalize(uCam-p);float e=abs(uv.x);float depth=smoothstep(1.,.35,e);vec3 deep=vec3(.018,.052,.046),shal=vec3(.10,.135,.085);vec3 alb=mix(shal,deep,depth)*(1.+.28*(a.x+b.y));float sh=shadowAt(p,vec3(0.,1.,0.));vec2 lp=(p.xz-uLR.xy)*uLR.z+.5;vec3 la=texture(uLA,lp).rgb;vec3 lb=texture(uLB,lp).xyz;
 vec3 col=alb*(uSunC*(.25+.75*sh)*max(dot(N,uSun),0.)+mix(uGnd,uSky,.8)*1.2+la*.8);float fr=.035+.5*pow(clamp(1.-dot(N,V),0.,1.),2.2);vec3 R=reflect(-V,N);col+=envAt(R)*fr*(.55+.45*sh);
 vec3 H=normalize(V+uSun);col+=uSunC*sh*pow(max(dot(N,H),0.),220.)*2.2;if(dot(lb,lb)>1e-6){vec3 H2=normalize(V+normalize(lb));col+=la*pow(max(dot(N,H2),0.),90.)*1.6;}
 float fo=smoothstep(.80,.985,e+(texture(uNoise,w*.3+t*.02).r-.5)*.16);float ln=smoothstep(.60,.78,texture(uNoise,w*.6+vec2(t*.05,-t*.03)).g)*smoothstep(.78,.97,e);col=mix(col,(uSunC*(.3+.7*sh)*.5+uSky*.8+la)*vec3(.62,.66,.58),clamp(fo*.35+ln*.3,0.,.6));return col;}
void main(){
 if(vI.x!=0u){if(vI.x==uCutId.x&&vP.y>uCutY.x)discard;if(vI.x==uCutId.y&&vP.y>uCutY.y)discard;}
 if(vE>2.5&&vP.y>uCutY.x)discard;
 if((vI.y&16u)==0u&&cutFocus(vP,vW,1.))discard;
 bool sg=vL>40.5;if(vL>39.&&!sg){o=vec4(haze(water(vP,vUV),vP),1.);return;}
 if(!gl_FrontFacing&&vI.x!=0u&&(vI.x==uCutId.x||vI.x==uCutId.y)&&vP.y>.2){o=vec4((uSky*.5+uSunC*.12+texture(uLA,(vP.xz-uLR.xy)*uLR.z+.5).rgb*.3)*vec3(.10,.088,.08),1.);return;}
 vec3 G=normalize(vN);if(!gl_FrontFacing)G=-G;vec3 uvl=vec3(vUV,sg?0.:vL);float bw=0.;bool bl=(vI.y&2048u)!=0u;if(bl)uvl.xy/=tsz(vL);vec4 A=texture(uAlb,uvl);vec4 M=texture(uNrm,uvl);if(bl){float L2=float(vI.x)-1.;vec3 uv2=vec3(vUV/tsz(L2),L2);vec4 A2=texture(uAlb,uv2),M2=texture(uNrm,uv2);bw=smoothstep(.36,.64,vAO+(A2.a-A.a)*.22+(texture(uNoise,(vP.xz+uRO.xz)*.13).g-.5)*.55);A=mix(A,A2,bw);M=mix(M,M2,bw);}if(sg)A=vec4((vL>41.5?texture(uName,vUV):texture(uSign,vUV)).rgb,.5);vec3 alb=A.rgb*vC;vec3 N=G;
 vec3 d1=dFdx(vP),d2=dFdy(vP);vec2 u1=dFdx(vUV),u2=dFdy(vUV);vec3 q2=cross(d2,G),q1=cross(G,d1);vec3 T=q2*u1.x+q1*u2.x,B=q2*u1.y+q1*u2.y;float im=max(dot(T,T),dot(B,B));if(im>1e-16){im=inversesqrt(im);vec2 m=M.xy*2.-1.;N=normalize(T*im*m.x+B*im*m.y+G*sqrt(max(1.-dot(m,m),.05)));}
 float rough=M.z,metal=0.,ao=(bl?1.:clamp(vAO,0.,1.))*mix(1.,M.w,.8);
 if((vI.y&256u)!=0u){vec2 w=vP.xz+uRO.xz;vec4 n=texture(uNoise,w*.0117),n2=texture(uNoise,w*.0031+.37);float k=n.r*.6+n2.g*.4;alb*=mix(.74,1.24,k);if(vL==3.&&bw<.5){alb=mix(alb,alb*vec3(1.32,1.05,.62),smoothstep(.45,.75,n2.b*.6+n.b*.4)*.8);}if(vL==1.){float st=smoothstep(.62,.8,texture(uNoise,w*.043).b);alb*=1.-.22*st;float ck=smoothstep(.47,.33,A.a)*(1.-smoothstep(.50,.64,texture(uNoise,w*.0263+.21).g));alb=mix(alb,vec3(.090,.0945,.0945)*vC*mix(.78,1.2,k),ck);N=normalize(mix(N,G,ck));}}
 if((vI.y&4u)!=0u)rough=min(rough,.32);if((vI.y&8u)!=0u){metal=.75;rough=min(rough,.42);}
 if((vI.y&32u)!=0u){rough=.06;ao=1.;}
 if(uWet>.01){float up=smoothstep(.55,.95,G.y);vec2 w=vP.xz+uRO.xz;float pd=0.;if((vI.y&256u)!=0u&&vL<24.&&vL!=3.)pd=smoothstep(.56,.64,texture(uNoise,w*.036).a+ (1.-A.a)*.05)*up;float wt=uWet*(.35+.65*up);alb*=mix(1.,.56,wt*(1.-metal));rough=mix(rough,rough*.42+.05,wt);if(pd>0.){float q=pd*uWet;rough=mix(rough,.04,q);vec2 rp=texture(uNoise,w*.9+uT*.31).rg-.5+texture(uNoise,w*.7-uT*.27).ba-.5;N=normalize(mix(N,vec3(rp.x*.12,1.,rp.y*.12),q));alb*=mix(1.,.6,q);}}
 vec3 c=shadeAll(alb,N,G,vP,rough,metal,ao,0.);
 if((vI.y&32u)!=0u){vec3 V=normalize(uCam-vP);vec3 R=reflect(-V,G);c+=envAt(R)*.32*(.6+.4*texture(uNoise,(vP.xz+vP.yy+uRO.xz)*.05).r);}
 if((vI.y&32u)!=0u&&vI.x!=0u&&uNight>.3){vec2 wq=floor((vP.xz+uRO.xz)*vec2(.42,.42));float r=fract(sin(dot(wq+vec2(float(vI.x)*.37),vec2(12.99,78.23)))*43758.5);if(r>mix(.925,.42,uLit))c+=vec3(1.,.56,.20)*(.34+.08*sin(uT*9.+r*90.))*uNight;}
 if((vI.y&2u)!=0u)c+=vC*vE*2.6;if((vI.y&512u)!=0u)c+=vC*vE*3.4*uNight;
 if(vL==17.||vL==18.){if(vI.y==0u&&uNight>.3){vec2 id=floor(vUV*vec2(2.,1.)+.001);float r=fract(sin(dot(id+vec2(float(vI.x)),vec2(12.99,78.23)))*43758.5);if(r>mix(.965,.46,uLit)&&A.a<.45)c+=vec3(1.,.62,.25)*.35*uNight;}}
 if(uGhost>0.){c=mix(c,vC*1.4,.45);}
 o=vec4(haze(c,vP),1.);}`;
const SKIN_IN = `layout(location=0) in vec3 aPos;layout(location=1) in vec4 aNrm;layout(location=2) in uvec4 aBW;layout(location=3) in float iCh;uniform sampler2D uB;
mat3x4 bm(int b,int r){return mat3x4(texelFetch(uB,ivec2(b*3,r),0),texelFetch(uB,ivec2(b*3+1,r),0),texelFetch(uB,ivec2(b*3+2,r),0));}`;
const SKIN_VS = LIGHT_GLSL.split('float shadowAt')[0] + LIFT_GLSL + SKIN_IN + `
out vec3 vP;out vec3 vN;out vec3 vO;out vec3 vC;out float vAO;out float vW;flat out vec4 vX;flat out float vS;
void main(){int r=int(iCh);float w=float(aBW.z)/255.;mat3x4 m=bm(int(aBW.x),r)*w+bm(int(aBW.y),r)*(1.-w);vec4 h=vec4(aPos,1.);vec3 p=h*m;p.y-=liftAt(p.xz);vec3 n=vec4(aNrm.xyz,0.)*m;vP=p;vN=n;vO=aPos;vAO=aNrm.w;int s=int(aBW.w);vec4 c=texelFetch(uB,ivec2(48+s,r),0);vC=c.rgb*c.rgb;vS=float(s);vX=texelFetch(uB,ivec2(62,r),0);gl_Position=uVP*vec4(p,1.);vW=gl_Position.w;}`;
// vX: x blood/dirt, y white flash, z fade 0..1, w skin blotch
const SKIN_FS = LIGHT_GLSL + `
in vec3 vP;in vec3 vN;in vec3 vO;in vec3 vC;in float vAO;in float vW;flat in vec4 vX;flat in float vS;layout(location=0) out vec4 o;
void main(){if(vX.z>0.&&vX.z>bayer(gl_FragCoord.xy))discard;if(!gl_FrontFacing)discard;vec3 N=normalize(vN);vec3 alb=vC;float rough=.72;vec2 q=vec2(vO.x+vO.z*.7,vO.y+vO.z*.3);
 if(vS<.5){float b=texture(uNoise,q*1.9+vX.w).g;alb*=mix(1.,.62+.7*b,min(1.,vX.w*3.+.15));rough=.55;}else if(vS<5.5||vS>6.5&&vS<8.5){alb*=.88+.24*texture(uNoise,q*2.7).r;alb*=.94+.12*texture(uNoise,q*vec2(19.,17.)).a;}
 if(vS>8.5&&vS<9.5){float e=vX.x>0.?1.:0.;alb=mix(alb,vec3(.9,.78,.35),e*.8);}
 float bn=texture(uNoise,q*1.9+vX.w*3.7).b*.72+texture(uNoise,q*5.3+vX.w).r*.28;float bl=smoothstep(.93-vX.x*.52,1.02-vX.x*.52,bn);if(vS<8.){alb=mix(alb,vec3(.105,.012,.010),bl*.9);rough=mix(rough,.28,bl);}
 float met=vS>5.5&&vS<6.5?.7:0.;if(met>0.)rough=.35;vec3 c=shadeAll(alb,N,N,vP,rough,met,clamp(vAO,0.,1.),0.);vec3 V=normalize(uCam-vP);float rim=pow(clamp(1.-dot(N,V),0.,1.),2.6);c+=rim*(uSky*.55+uSunC*.12*max(dot(N,uSun)+.4,0.))*(.35+alb);
 if(vS>8.5&&vS<9.5&&vX.x>0.)c+=vec3(1.,.72,.25)*uNight*1.1;float fl=min(vX.y,1.);c=c*(1.+1.6*fl)+vec3(.20,.17,.14)*fl*(1.-.75*uNight);o=vec4(haze(c,vP),1.);}`;
const LEAF_VS = LIGHT_GLSL.split('float shadowAt')[0] + LIFT_GLSL + STAT_VS_IN + `
out vec3 vP;out vec3 vN;out vec2 vUV;out vec3 vC;out float vAO;out float vW;flat out float vH;uniform vec4 uWind;
void main(){vec3 p=aPos,n=aNrm.xyz,c=aCol.rgb*aCol.rgb;float sw=aCol.a;vH=0.;
#ifdef INST
 p=qr(iQ,p*iP.w)+iP.xyz;p.y-=liftAt(iP.xz);n=qr(iQ,n);c*=iC.rgb;vH=1.;
#else
 p+=uOrg;p.y-=uLf.x;
#endif
 vec2 w=p.xz+uRO.xz;float g=sin(uT*1.7+w.x*.21+w.y*.13)*.5+sin(uT*2.9+w.x*.55-w.y*.4)*.25;p.xz+=uWind.xy*(.35+g)*sw*uWind.z;p.y-=abs(g)*sw*.05*uWind.z;
 float fl=sin(uT*7.+w.x*3.1+w.y*2.3+p.y*4.)*.025*sw*uWind.z;p.x+=fl;p.z-=fl;
 vP=p;vN=n;vUV=aUV;vC=c;vAO=aNrm.w;gl_Position=uVP*vec4(p,1.);vW=gl_Position.w;}`;
const LEAF_FS = LIGHT_GLSL + `uniform sampler2D uLeaf;in vec3 vP;in vec3 vN;in vec2 vUV;in vec3 vC;in float vAO;in float vW;flat in float vH;layout(location=0) out vec4 o;
void main(){vec4 t=texture(uLeaf,vUV);float a=t.a;
#ifdef A2C
 a=clamp((a-.42)/max(fwidth(a),.02)+.5,0.,1.);if(a<.06)discard;
#else
 if(a<.45)discard;a=1.;
#endif
 if(vH>.5&&cutFocus(vP,vW-3.4,1.35))discard;
 vec3 N=normalize(vN);vec3 alb=t.rgb*vC;float n=texture(uNoise,(vP.xz+uRO.xz)*.05).r;alb*=.78+.44*n;float ao=clamp(vAO,0.,1.);float sh=shadowAt(vP,N*.5);float nl=max(dot(N,uSun)*.66+.34,0.);vec3 V=normalize(uCam-vP);float tr=pow(max(dot(-V,uSun),0.),2.)*.5+.16;
 vec2 lp=(vP.xz-uLR.xy)*uLR.z+.5;vec3 la=texture(uLA,lp).rgb*smoothstep(9.,2.,vP.y);vec3 c=alb*(uSunC*(nl*sh+tr*sh*.6)+mix(uGnd,uSky,N.y*.5+.5)*ao*1.1+la*.85);c+=uSunC*sh*pow(max(dot(N,normalize(V+uSun)),0.),18.)*.05;if(uWet>.01)c*=1.-.2*uWet;o=vec4(haze(c,vP),a);}`;
const DEPTH_STAT_VS = 'uniform mat4 uSM;' + LIFT_GLSL + STAT_VS_IN + `out vec3 vP;flat out uvec2 vI;void main(){vec3 p=aPos;
#ifdef INST
 p=qr(iQ,p*iP.w)+iP.xyz;p.y-=liftAt(iP.xz);
#else
 p+=uOrg;if(uLf.x>0.&&aId.x!=uint(uLf.w))p.y-=uLf.x;
#endif
 vP=p;vI=aId;gl_Position=uSM*vec4(p,1.);}`;
const DEPTH_STAT_FS = 'uniform uvec2 uCutId;uniform vec2 uCutY;in vec3 vP;flat in uvec2 vI;void main(){if(vI.x!=0u){if(vI.x==uCutId.x&&vP.y>max(uCutY.x,1.9))discard;if(vI.x==uCutId.y&&vP.y>max(uCutY.y,1.9))discard;}}';
const DEPTH_SKIN_VS = 'uniform mat4 uSM;' + LIFT_GLSL + SKIN_IN + 'flat out float vF;void main(){int r=int(iCh);float w=float(aBW.z)/255.;mat3x4 m=bm(int(aBW.x),r)*w+bm(int(aBW.y),r)*(1.-w);vF=texelFetch(uB,ivec2(62,r),0).z;vec3 p=vec4(aPos,1.)*m;p.y-=liftAt(p.xz);gl_Position=uSM*vec4(p,1.);}';
const XRAY_FS = 'uniform vec4 uCol;in vec3 vP;in vec3 vN;flat in float vS;layout(location=0) out vec4 o;void main(){float r=1.-clamp(dot(normalize(vN),vec3(0.,.84,.54)),0.,1.);o=vec4(uCol.rgb*(.36+.62*r),clamp(uCol.a*(.42+.8*r),0.,.85));}';
const DEPTH_SKIN_FS = 'flat in float vF;void main(){if(vF>.5)discard;}';
const DEPTH_LEAF_VS = LEAF_VS.replace('uVP*vec4(p,1.)', 'uSM*vec4(p,1.)');
const DEPTH_LEAF_FS = 'uniform sampler2D uLeaf;in vec2 vUV;in vec3 vP;in vec3 vN;in vec3 vC;in float vAO;in float vW;flat in float vH;void main(){if(texture(uLeaf,vUV).a<.4)discard;}';
// 2-D light buffer: every lamp, fire, muzzle flash and the torch beam, with shadows cast by walls, cars and bodies
const LITE_VS = 'layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;layout(location=2) in vec4 aD;uniform vec4 uLR;out vec2 vQ;flat out vec4 vP;flat out vec4 vC;flat out vec4 vD;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vec2 w=aP.xy+c*aP.z;vQ=c*aP.z;vP=aP;vC=aC;vD=aD;gl_Position=vec4(((w-uLR.xy)*uLR.z)*2.,0.,1.);}';
const LITE_FS = `in vec2 vQ;flat in vec4 vP;flat in vec4 vC;flat in vec4 vD;uniform sampler2D uOcc;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
float occ(float a,int row,float d){float u=(a/6.2831853+.5)*512.-.5;float i=floor(u),f=u-i;float s0=texelFetch(uOcc,ivec2((int(i)+512)&511,row),0).r,s1=texelFetch(uOcc,ivec2((int(i)+513)&511,row),0).r;return mix(step(d,s0),step(d,s1),f);}
void main(){float d=length(vQ);if(d>=vP.z)discard;float k=d/vP.z;float at=pow(1.-k*k,2.)/(1.+5.*k*k);vec2 dir=vQ/max(d,.001);float an=atan(dir.y,dir.x);
 if(vD.z>0.){float c=dot(dir,vD.xy);float e=smoothstep(vD.z,mix(vD.z,1.,.42),c);at*=e*(1.+1.4*smoothstep(.0,.25,k));at+=pow(max(1.-d/2.6,0.),2.)*.22;}
 float s=1.;if(vD.w>=0.){int r=int(vD.w);float w=.010+.02/max(d,1.);s=0.;for(int i=-2;i<=2;i++)s+=occ(an+float(i)*w*.6,r,d-.12);s*=.2;}
 vec3 c=vC.rgb*at*s;float l=dot(c,vec3(.33));o0=vec4(c,1.);o1=vec4(vec3(-dir.x*d,vP.w,-dir.y*d)/max(length(vec3(d,vP.w,0.)),.01)*l,1.);}`;
const DEC_VS = LIGHT_GLSL.split('float shadowAt')[0] + LIFT_GLSL + 'layout(location=0) in vec4 aP;layout(location=1) in vec4 aS;layout(location=2) in vec4 aC;out vec2 vUV;out vec3 vP;flat out vec4 vC;flat out float vK;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;float s=sin(aS.x),k=cos(aS.x);vec2 q=c*aS.yz;vec3 p=vec3(aP.x+q.x*k+q.y*s,aP.y-liftAt(aP.xz),aP.z-q.x*s+q.y*k);vP=p;vC=aC;vK=aP.w;float f=aS.w;vUV=(vec2(mod(f,4.),floor(f/4.))+(c*.485+.5))/4.;gl_Position=uVP*vec4(p,1.);}';
const DEC_FS = LIGHT_GLSL + 'uniform sampler2D uFX;in vec2 vUV;in vec3 vP;flat in vec4 vC;flat in float vK;layout(location=0) out vec4 o;void main(){vec4 t=texture(uFX,vUV);float a=t.a*vC.a;if(a<.01)discard;if(vK>.5){o=vec4(vC.rgb*t.rgb*a*vK,0.);return;}vec3 alb=vC.rgb*vC.rgb*t.rgb;vec3 c=shadeAll(alb,vec3(0.,1.,0.),vec3(0.,1.,0.),vP,vK<-.5?.22:.9,0.,1.,0.);o=vec4(c*a,a);}';
const PART_VS = LIGHT_GLSL.split('float shadowAt')[0] + LIFT_GLSL + 'uniform vec3 uRt,uUp;layout(location=0) in vec4 aP;layout(location=1) in vec4 aS;layout(location=2) in vec4 aC;out vec2 vUV;out vec3 vP;flat out vec4 vC;flat out float vA;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;float s=sin(aS.x),k=cos(aS.x);vec2 q=vec2(c.x*k-c.y*s,c.x*s+c.y*k);vec2 r=q*aP.w;if(aS.y!=0.){vec2 v=vec2(aS.y,aS.z);float l=length(v);vec2 d=v/l;r=d*c.x*l+vec2(-d.y,d.x)*c.y*aP.w;}vec3 p=aP.xyz+uRt*r.x+uUp*r.y;p.y-=liftAt(aP.xz);vP=p;vC=aC;float f=floor(aS.w);vA=fract(aS.w)*1.01;vUV=(vec2(mod(f,4.),floor(f/4.))+(c*vec2(1.,-1.)*.485+.5))/4.;gl_Position=uVP*vec4(p,1.);}';
const PART_FS = LIGHT_GLSL + 'uniform sampler2D uFX;in vec2 vUV;in vec3 vP;flat in vec4 vC;flat in float vA;layout(location=0) out vec4 o;void main(){vec4 t=texture(uFX,vUV);float a=t.a*vC.a;if(a<.004)discard;if(vA>.5){o=vec4(vC.rgb*t.rgb*a,0.);return;}vec2 lp=(vP.xz-uLR.xy)*uLR.z+.5;vec3 li=uSunC*.55+uSky*.9+uGnd*.3+texture(uLA,lp).rgb*.8;o=vec4(vC.rgb*vC.rgb*t.rgb*li*a,a);}';
const BLUR_FS = 'in vec2 vUV;uniform sampler2D uS;uniform vec4 uP;layout(location=0) out vec4 o;void main(){vec2 t=uP.xy;vec3 c;if(uP.z>1.5){c=texture(uS,vUV).rgb*4.;c+=texture(uS,vUV-t).rgb+texture(uS,vUV+t).rgb+texture(uS,vUV+vec2(t.x,-t.y)).rgb+texture(uS,vUV+vec2(-t.x,t.y)).rgb;c/=8.;}else if(uP.z>.5){c=texture(uS,vUV).rgb*4.;c+=texture(uS,vUV-t).rgb+texture(uS,vUV+t).rgb+texture(uS,vUV+vec2(t.x,-t.y)).rgb+texture(uS,vUV+vec2(-t.x,t.y)).rgb;c/=8.;c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(uP.w,uP.w*2.2,l);}else{c=texture(uS,vUV+vec2(-2.*t.x,0.)).rgb+texture(uS,vUV+vec2(2.*t.x,0.)).rgb+texture(uS,vUV+vec2(0.,2.*t.y)).rgb+texture(uS,vUV+vec2(0.,-2.*t.y)).rgb;c+=2.*(texture(uS,vUV+vec2(-t.x,t.y)).rgb+texture(uS,vUV+t).rgb+texture(uS,vUV+vec2(t.x,-t.y)).rgb+texture(uS,vUV-t).rgb);c/=12.;}o=vec4(c,1.);}';
const POST_FS = `in vec2 vUV;uniform sampler2D uS,uBl;uniform vec4 uG;uniform vec4 uTint;uniform vec2 uPx;uniform float uHurt,uUp;layout(location=0) out vec4 o;
vec3 aces(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uS,vUV).rgb;
#ifdef SHARP
 vec3 n=texture(uS,vUV+vec2(0.,uPx.y)).rgb,s=texture(uS,vUV-vec2(0.,uPx.y)).rgb,e=texture(uS,vUV+vec2(uPx.x,0.)).rgb,w=texture(uS,vUV-vec2(uPx.x,0.)).rgb;vec3 mn=min(c,min(min(n,s),min(e,w))),mx=max(c,max(max(n,s),max(e,w)));if(uUp>1.01){vec3 L=vec3(.3,.59,.11);vec2 g=vec2(dot(e-w,L),dot(n-s,L));float m=length(g);if(m>1e-4){vec2 t=vec2(-g.y,g.x)/m*uPx*.85;vec3 al=(texture(uS,vUV+t).rgb+texture(uS,vUV-t).rgb)*.5;c=mix(c,al,.75*clamp(m*2.5/(dot(c,L)+.12)-.1,0.,1.));}c=clamp(c+(c-(n+s+e+w)*.25)*min(1.6,.45+uUp*.6),mn,mx);}else{vec3 am=sqrt(clamp(min(mn,2.-mx)/max(mx,1e-3),0.,1.));vec3 wt=-am*.13;c=max((c+(n+s+e+w)*wt)/(1.+4.*wt),0.);}
#endif
 c+=texture(uBl,vUV).rgb*uG.x;c*=uG.y*uTint.rgb;c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uG.z);c=mix(c,c*c*(3.-2.*c),uG.w);
 vec2 q=vUV-.5;float v=dot(q,q);c*=1.-v*uTint.a;c=mix(c,vec3(.45,.02,.02),clamp(uHurt*smoothstep(.08,.5,v)*1.3,0.,.8));o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
// ---------- renderer ----------
const R = {
  scale: 1, dpr: 1, q: { shadow: 2048, msaa: 4, tex: 512, ntex: 512, bloom: 1 }, vis: [], focus: [0, 0], ro: [0, 0], cam: { dist: 34, pitch: 57 * Math.PI / 180, fov: 36 * Math.PI / 180, x: 0, z: 0, yaw: 0, shake: 0, sx: 0, sy: 0 }, stats: { dc: 0, tri: 0 },
  env: { sun: [.4, .8, .4], sunC: [3, 2.8, 2.4], sky: [.5, .6, .8], gnd: [.3, .25, .2], haze: [.7, .75, .8], exp: 1, sat: 1.06, con: .22, tint: [1, 1, 1], vig: .55, wet: 0, night: 0, bloom: .55, bth: 1.4 }, wind: [1, .3, .1, 0], hurt: 0, cutId: [0, 0], cutY: [99, 99], lift: 0, liftB: null, focR: 0, lights: [], lightN: 0, decals: [], P: {}
};
R.init = function (canvas) {
  R.canvas = canvas; if (!initGL(canvas)) return false; const P = R.P, a2c = R.q.msaa > 1 ? '#define A2C' : '';
  P.stat = program('stat', STAT_VS, STAT_FS); P.inst = program('inst', STAT_VS, STAT_FS, '#define INST'); P.skin = program('skin', SKIN_VS, SKIN_FS); P.leaf = program('leaf', LEAF_VS, LEAF_FS, a2c); P.leafI = program('leafI', LEAF_VS, LEAF_FS, a2c + '\n#define INST');
  P.dStat = program('dStat', DEPTH_STAT_VS, DEPTH_STAT_FS); P.dInst = program('dInst', DEPTH_STAT_VS, DEPTH_STAT_FS, '#define INST'); P.dSkin = program('dSkin', DEPTH_SKIN_VS, DEPTH_SKIN_FS); P.xray = program('xray', SKIN_VS, XRAY_FS); P.dLeaf = program('dLeaf', DEPTH_LEAF_VS, DEPTH_LEAF_FS, '#define INST');
  P.lite = program('lite', LITE_VS, LITE_FS); P.dec = program('dec', DEC_VS, DEC_FS); P.part = program('part', PART_VS, PART_FS); P.blur = program('blur', FSQ_VS, BLUR_FS); P.post = program('post', FSQ_VS, POST_FS, '#define SHARP');
  // shadow map
  const S = R.q.shadow; R.shTex = Tex.make(gl.TEXTURE_2D, S, S, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, { min: gl.LINEAR, mag: gl.LINEAR }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); R.shF = fbo(null, R.shTex);
  R.liteS = 512; R.la = Tex.hdr(512, 512); R.lb = Tex.hdr(512, 512); R.liteF = fbo([R.la, R.lb]); R.occTex = Tex.make(gl.TEXTURE_2D, 512, 24, gl.R32F, gl.RED, gl.FLOAT, null, { min: gl.NEAREST, mag: gl.NEAREST }); R.occ = new Float32Array(512 * 24);
  const quadI = (n, cap) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, cap * n * 16, gl.DYNAMIC_DRAW); for (let i = 0; i < n; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, n * 16, i * 16); gl.vertexAttribDivisor(i, 1); } return { v, b, cap, d: new Float32Array(cap * n * 4), n: 0 }; };
  R.liteB = quadI(3, 160); R.decB = quadI(3, 700); R.partB = quadI(3, 1600);
  R.maxCh = 176; R.boneD = new Float32Array(64 * R.maxCh * 4); R.boneTex = Tex.make(gl.TEXTURE_2D, 64, R.maxCh, gl.RGBA32F, gl.RGBA, gl.FLOAT, R.boneD, { min: gl.NEAREST, mag: gl.NEAREST });
  R.vp = M4.make(); R.view = M4.make(); R.proj = M4.make(); R.ivp = M4.make(); R.sm = M4.make(); R.sv = M4.make(); R.sp = M4.make(); R.t = 0; return true;
};
// the canvas keeps the screen's own pixels; the scene is drawn at ik * scale of that and sharpened on the way up
R.resize = function (w, h, dpr, ik = 1) {
  R.cw = w; R.ch = h; R.dpr = dpr; R.ik = ik; const X = Math.max(64, Math.round(w * dpr)), Y = Math.max(64, Math.round(h * dpr)), W = Math.max(64, Math.round(w * dpr * ik * R.scale)), H = Math.max(64, Math.round(h * dpr * ik * R.scale)); if (R.canvas.width !== X || R.canvas.height !== Y) { R.canvas.width = X; R.canvas.height = Y; } R.X = X; R.Y = Y; if (R.W === W && R.H === H) return; R.W = W; R.H = H;
  const D = o => o && (o.t && gl.deleteTexture(o.t), o.f && gl.deleteFramebuffer(o.f)); D(R.sc); (R.bl || []).forEach(D); if (R.ms) { gl.deleteFramebuffer(R.ms.f); gl.deleteRenderbuffer(R.ms.c); gl.deleteRenderbuffer(R.ms.d); R.ms = null; } if (R.scD) gl.deleteTexture(R.scD); R.scD = null;
  const t = Tex.hdr(W, H); const S = Math.min(R.q.msaa, GLX.maxS); R.sc = { t, f: null };
  if (S > 1) { const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, GLX.hdr ? gl.RGBA16F : gl.RGBA8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.DEPTH24_STENCIL8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, d); R.ms = { f, c, d }; if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteFramebuffer(f); gl.deleteRenderbuffer(c); gl.deleteRenderbuffer(d); R.ms = null; R.q.msaa = 1; } }
  if (R.ms) R.sc.f = fbo(t); else { R.scD = Tex.make(gl.TEXTURE_2D, W, H, gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8, null, { min: gl.NEAREST, mag: gl.NEAREST }); R.sc.f = fbo(t, R.scD, true); }
  R.bl = []; let a = W, b = H; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const q = Tex.hdr(a, b); R.bl.push({ t: q, f: fbo(q), w: a, h: b }); }
};
// camera: looks north and down; everything is drawn relative to a moving origin so floats stay sharp
R.setCamera = function (x, z) {
  const c = R.cam; c.x = x; c.z = z; R.ro[0] = Math.round(x / 16) * 16; R.ro[1] = Math.round(z / 16) * 16; const fx = x - R.ro[0] + c.sx, fz = z - R.ro[1] + c.sy, h = Math.sin(c.pitch) * c.dist, b = Math.cos(c.pitch) * c.dist, sy = Math.sin(c.yaw), cy = Math.cos(c.yaw);
  const ty = c.ty || 0, eye = [fx + sy * b, h + ty, fz + cy * b]; R.eye = eye; R.look = [fx, 0, fz]; M4.look(R.view, eye, [fx, .6 + ty, fz], [0, 1, 0]); M4.persp(R.proj, c.fov, R.W / R.H, 1.2, 230); M4.mul(R.vp, R.proj, R.view); M4.inv(R.ivp, R.vp);
  const m = R.vp, P = R.pl || (R.pl = [[], [], [], [], [], []]); for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const k = s ? -1 : 1, q = P[i * 2 + s]; for (let j = 0; j < 4; j++) q[j] = m[j * 4 + 3] + k * m[j * 4 + i]; const l = Math.hypot(q[0], q[1], q[2]); for (let j = 0; j < 4; j++) q[j] /= l; }
};
R.seen = (x0, z0, x1, z1, y1) => { const rx = R.ro[0], rz = R.ro[1]; x0 -= rx; x1 -= rx; z0 -= rz; z1 -= rz; for (const p of R.pl) if (p[0] * (p[0] > 0 ? x1 : x0) + p[1] * (p[1] > 0 ? y1 : -R.lift) + p[2] * (p[2] > 0 ? z1 : z0) + p[3] < 0) return false; return true; };
R.toScreen = (x, y, z) => { const a = x - R.ro[0], c = z - R.ro[1], m = R.vp, w = m[3] * a + m[7] * y + m[11] * c + m[15]; return [(m[0] * a + m[4] * y + m[8] * c + m[12]) / w * .5 + .5, .5 - (m[1] * a + m[5] * y + m[9] * c + m[13]) / w * .5, w]; };
R.toGround = (u, v, y = 0) => { const m = R.ivp, X = u * 2 - 1, Y = 1 - v * 2, f = d => { const w = m[3] * X + m[7] * Y + m[11] * d + m[15]; return [(m[0] * X + m[4] * Y + m[8] * d + m[12]) / w, (m[1] * X + m[5] * Y + m[9] * d + m[13]) / w, (m[2] * X + m[6] * Y + m[10] * d + m[14]) / w]; }, a = f(-1), b = f(1), t = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t + R.ro[0], a[2] + (b[2] - a[2]) * t + R.ro[1]]; };
const liftU = u => { if (!u.uLf) return; const B = R.liftB; if (!R.lift || !B) { gl.uniform4f(u.uLf, 0, 0, 0, 0); return; } gl.uniform4f(u.uLf, R.lift, B.bw / 2 + .5, B.bd / 2 + .5, B.id & 65535); if (u.uLb) gl.uniform4f(u.uLb, B.x - R.ro[0], B.z - R.ro[1], B.c, B.s); };
function setLightU(p) {
  const u = p.u, e = R.env; gl.uniformMatrix4fv(u.uVP, false, R.vp); gl.uniform3fv(u.uCam, R.eye); gl.uniform3fv(u.uSun, e.sun); gl.uniform3fv(u.uSunC, e.sunC); gl.uniform3fv(u.uSky, e.sky); gl.uniform3fv(u.uGnd, e.gnd); gl.uniform3fv(u.uHaze, e.haze); gl.uniform3f(u.uRO, R.ro[0], 0, R.ro[1]);
  gl.uniformMatrix4fv(u.uSM, false, R.sm); gl.uniform2f(u.uShP, R.shW / R.q.shadow, 1 / R.q.shadow); gl.uniform4f(u.uLR, R.lx - R.ro[0], R.lz - R.ro[1], 1 / R.lsz, 0); gl.uniform1f(u.uT, R.t); gl.uniform1f(u.uWet, e.wet); gl.uniform1f(u.uNight, e.night); if (u.uFoc) gl.uniform4f(u.uFoc, R.fpx, R.fpy, R.focR, R.fw); if (u.uWind) gl.uniform4fv(u.uWind, R.wind);
  Tex.bind(p, 'uSh', gl.TEXTURE_2D, R.shTex); Tex.bind(p, 'uLA', gl.TEXTURE_2D, R.la); Tex.bind(p, 'uLB', gl.TEXTURE_2D, R.lb); Tex.bind(p, 'uNoise', gl.TEXTURE_2D, MatTex.noise); Tex.bind(p, 'uAlb', gl.TEXTURE_2D_ARRAY, MatTex.alb); Tex.bind(p, 'uNrm', gl.TEXTURE_2D_ARRAY, MatTex.nrm); Tex.bind(p, 'uLeaf', gl.TEXTURE_2D, MatTex.leaf); Tex.bind(p, 'uFX', gl.TEXTURE_2D, MatTex.fx); Tex.bind(p, 'uB', gl.TEXTURE_2D, R.boneTex); if (window.SIGN && SIGN.tex) Tex.bind(p, 'uSign', gl.TEXTURE_2D, SIGN.tex); if (window.NTEX && NTEX.tex) Tex.bind(p, 'uName', gl.TEXTURE_2D, NTEX.tex);
  if (u.uCutId) { gl.uniform2ui(u.uCutId, R.cutId[0] & 65535, R.cutId[1] & 65535); gl.uniform2f(u.uCutY, R.cutY[0], R.cutY[1]); } if (u.uGhost) gl.uniform1f(u.uGhost, 0); if (u.uLit) gl.uniform1f(u.uLit, R.lit || 0); liftU(u);
}
const drawM = (m, a = 0, n) => { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, n === undefined ? m.n : n, m.type, a * (m.type === gl.UNSIGNED_INT ? 4 : 2)); R.stats.dc++; R.stats.tri += (n === undefined ? m.n : n) / 3; };
const drawI = l => { const m = l.mesh; if (!m || !l.n) return; gl.bindVertexArray(m.vao); gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.type, 0, l.n); R.stats.dc++; R.stats.tri += m.n / 3 * l.n; };
// scene = {chunks:[{x,z,ground:{m,r:[[start,n]..]},solid,leaf,inner:[]}], inst:[InstList], leafInst:[InstList], skin:[{mesh,list}], ...}
R.render = function (S, dt) {
  R.t += dt; R.stats.dc = R.stats.tri = 0; const e = R.env, P = R.P, foc = S.focus; gl.disable(gl.CULL_FACE);
  // focus circle in pixels
  const q = R.toScreen(foc[0], 1, foc[1]); R.fpx = q[0] * R.W; R.fpy = (1 - q[1]) * R.H; R.fw = q[2] - (R.focSkip || 0);
  for (const l of S.inst) l.flush(); for (const l of S.leafInst) l.flush(); gl.bindTexture(gl.TEXTURE_2D, R.boneTex); if (S.nch) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, S.nch, gl.RGBA, gl.FLOAT, R.boneD);
  for (const s of S.skin) if (s.n) { gl.bindBuffer(gl.ARRAY_BUFFER, s.mesh.inst); gl.bufferData(gl.ARRAY_BUFFER, s.d.subarray(0, s.n), gl.DYNAMIC_DRAW); }
  // ---- sun / moon shadow map
  const c = R.cam, vw = c.dist * Math.tan(c.fov / 2) * Math.max(1, R.W / R.H) * 1.32 + 5, half = R.lift ? 62 : clamp(vw, 20, 58); R.shW = half * 2; { const s = e.sun, L = R.look, cx = L[0], cz = L[2] - half * .08; M4.look(R.sv, [cx + s[0] * 90, s[1] * 90, cz + s[2] * 90], [cx, 0, cz], Math.abs(s[1]) > .98 ? [0, 0, -1] : [0, 1, 0]); const tx = R.shW / R.q.shadow; const wx = R.sv[0] * R.ro[0] + R.sv[8] * R.ro[1], wy = R.sv[1] * R.ro[0] + R.sv[9] * R.ro[1]; const fr = v => v - Math.floor(v / tx) * tx; const ox = fr(R.sv[12] - wx), oy = fr(R.sv[13] - wy); M4.ortho(R.sp, -half + ox, half + ox, -half + oy, half + oy, 10, 190); M4.mul(R.sm, R.sp, R.sv); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.shF); gl.viewport(0, 0, R.q.shadow, R.q.shadow); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
  let p = P.dStat; gl.useProgram(p.p); liftU(p.u); gl.uniformMatrix4fv(p.u.uSM, false, R.sm); gl.uniform2ui(p.u.uCutId, R.cutId[0] & 65535, R.cutId[1] & 65535); gl.uniform2f(p.u.uCutY, R.cutY[0], R.cutY[1]); const sr0 = half + 26;
  for (const k of S.chunks) { const sr = sr0 + Math.max(0, (k.pad || 14) - 14); if (Math.abs(k.x + CH / 2 - R.ro[0] - R.look[0]) >= sr + CH / 2 || Math.abs(k.z + CH / 2 - R.ro[1] - R.look[2]) >= sr + CH / 2) continue; gl.uniform3f(p.u.uOrg, k.x - R.ro[0], 0, k.z - R.ro[1]); if (k.solid) drawM(k.solid); for (const i of k.inner) if (i.on) drawM(i.mesh); }
  for (const t of S.tall || []) { gl.uniform3f(p.u.uOrg, t.x - R.ro[0], 0, t.z - R.ro[1]); drawM(t.m); }
  p = P.dInst; gl.useProgram(p.p); liftU(p.u); gl.uniformMatrix4fv(p.u.uSM, false, R.sm); gl.uniform2ui(p.u.uCutId, 0, 0); for (const l of S.inst) if (!l.noShadow) drawI(l);
  p = P.dSkin; gl.useProgram(p.p); liftU(p.u); gl.uniformMatrix4fv(p.u.uSM, false, R.sm); Tex.bind(p, 'uB', gl.TEXTURE_2D, R.boneTex); for (const s of S.skin) if (s.n) { gl.bindVertexArray(s.mesh.vao); gl.drawElementsInstanced(gl.TRIANGLES, s.mesh.n, gl.UNSIGNED_SHORT, 0, s.n); R.stats.dc++; }
  p = P.dLeaf; gl.useProgram(p.p); liftU(p.u); gl.uniformMatrix4fv(p.u.uSM, false, R.sm); gl.uniform3f(p.u.uRO, R.ro[0], 0, R.ro[1]); gl.uniform1f(p.u.uT, R.t); gl.uniform4fv(p.u.uWind, R.wind); Tex.bind(p, 'uLeaf', gl.TEXTURE_2D, MatTex.leaf); for (const l of S.leafInst) drawI(l);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // ---- light buffer
  R.lsz = clamp(half * 2.1, 48, 110); R.lx = c.x; R.lz = c.z - half * .1; gl.bindFramebuffer(gl.FRAMEBUFFER, R.liteF); gl.viewport(0, 0, 512, 512); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  if (R.lightN) { p = P.lite; gl.useProgram(p.p); gl.uniform4f(p.u.uLR, R.lx, R.lz, 1 / R.lsz, 0); gl.bindTexture(gl.TEXTURE_2D, R.occTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 24, gl.RED, gl.FLOAT, R.occ); Tex.bind(p, 'uOcc', gl.TEXTURE_2D, R.occTex); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(R.liteB.v); gl.bindBuffer(gl.ARRAY_BUFFER, R.liteB.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, R.liteB.d, 0, R.lightN * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, R.lightN); gl.disable(gl.BLEND); }
  // ---- main pass
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.ms ? R.ms.f : R.sc.f); gl.viewport(0, 0, R.W, R.H); gl.clearColor(e.haze[0], e.haze[1], e.haze[2], 1); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearStencil(0); gl.stencilMask(255); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  const vis = S.chunks.filter(k => R.seen(k.x - (k.pad || 14), k.z - (k.pad || 14), k.x + CH + (k.pad || 14), k.z + CH + (k.pad || 14), 16)); p = P.stat; gl.useProgram(p.p); setLightU(p); gl.depthFunc(gl.ALWAYS);
  for (let L = 0; L < 12; L++) for (const k of vis) if (k.ground && k.ground.r[L] && k.ground.r[L][1]) { gl.uniform3f(p.u.uOrg, k.x - R.ro[0], 0, k.z - R.ro[1]); drawM(k.ground.m, k.ground.r[L][0], k.ground.r[L][1]); }
  gl.depthFunc(gl.LEQUAL); for (const k of vis) { gl.uniform3f(p.u.uOrg, k.x - R.ro[0], 0, k.z - R.ro[1]); if (k.solid) drawM(k.solid); for (const i of k.inner) if (i.on) drawM(i.mesh); }
  p = P.inst; gl.useProgram(p.p); setLightU(p); gl.uniform2ui(p.u.uCutId, 0, 0); for (const l of S.inst) { if (l.ghost) gl.uniform1f(p.u.uGhost, 1); drawI(l); if (l.ghost) gl.uniform1f(p.u.uGhost, 0); }
  if (S.xray && S.xray.length) { p = P.xray; gl.useProgram(p.p); liftU(p.u); gl.uniformMatrix4fv(p.u.uVP, false, R.vp); Tex.bind(p, 'uB', gl.TEXTURE_2D, R.boneTex); gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); for (const x of S.xray) { gl.uniform4f(p.u.uCol, x.c[0], x.c[1], x.c[2], x.c[3]); gl.bindVertexArray(x.mesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, x.mesh.inst); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x.row]), gl.DYNAMIC_DRAW); gl.drawElementsInstanced(gl.TRIANGLES, x.mesh.n, gl.UNSIGNED_SHORT, 0, 1); gl.bufferData(gl.ARRAY_BUFFER, x.L.d.subarray(0, x.L.n), gl.DYNAMIC_DRAW); R.stats.dc++; } gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); }
  if (R.ms) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); p = P.leaf; gl.useProgram(p.p); setLightU(p); for (const k of vis) if (k.leaf) { gl.uniform3f(p.u.uOrg, k.x - R.ro[0], 0, k.z - R.ro[1]); drawM(k.leaf); }
  p = P.leafI; gl.useProgram(p.p); setLightU(p); for (const l of S.leafInst) drawI(l); if (R.ms) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  // people you care about stay readable behind cars, trees and roofs
  p = P.skin; gl.useProgram(p.p); setLightU(p); for (const s of S.skin) if (s.n) { gl.bindVertexArray(s.mesh.vao); gl.drawElementsInstanced(gl.TRIANGLES, s.mesh.n, gl.UNSIGNED_SHORT, 0, s.n); R.stats.dc++; R.stats.tri += s.mesh.n / 3 * s.n; }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  const qd = (pr, B) => { if (!B.n) return; gl.useProgram(pr.p); setLightU(pr); if (pr.u.uRt) { gl.uniform3f(pr.u.uRt, R.view[0], R.view[4], R.view[8]); gl.uniform3f(pr.u.uUp, R.view[1], R.view[5], R.view[9]); } gl.bindVertexArray(B.v); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.d, 0, B.n * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, B.n); R.stats.dc++; };
  qd(P.dec, R.decB); qd(P.part, R.partB); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  if (R.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.sc.f); gl.blitFramebuffer(0, 0, R.W, R.H, 0, 0, R.W, R.H, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_STENCIL_ATTACHMENT]); }
  // ---- bloom
  p = P.blur; gl.useProgram(p.p); const B = R.bl; for (let i = 0; i < B.length; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, B[i].f); gl.viewport(0, 0, B[i].w, B[i].h); Tex.bind(p, 'uS', gl.TEXTURE_2D, i ? B[i - 1].t : R.sc.t); gl.uniform4f(p.u.uP, .5 / B[i].w, .5 / B[i].h, i ? 2 : 1, e.bth); fsq(); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = B.length - 1; i > 0; i--) { gl.bindFramebuffer(gl.FRAMEBUFFER, B[i - 1].f); gl.viewport(0, 0, B[i - 1].w, B[i - 1].h); Tex.bind(p, 'uS', gl.TEXTURE_2D, B[i].t); gl.uniform4f(p.u.uP, .5 / B[i].w, .5 / B[i].h, 0, 0); fsq(); } gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.X, R.Y); p = P.post; gl.useProgram(p.p); Tex.bind(p, 'uS', gl.TEXTURE_2D, R.sc.t); Tex.bind(p, 'uBl', gl.TEXTURE_2D, B[0].t); gl.uniform4f(p.u.uG, e.bloom * .3, e.exp * (R.bri || 1), e.sat, e.con); gl.uniform4f(p.u.uTint, e.tint[0], e.tint[1], e.tint[2], e.vig); gl.uniform2f(p.u.uPx, 1 / R.W, 1 / R.H); if (p.u.uUp) gl.uniform1f(p.u.uUp, R.X / R.W); gl.uniform1f(p.u.uHurt, R.hurt); fsq();
};
// ---- light helpers: call begin, then add for each light, before render
const Lights = {
  begin() { R.lightN = 0; this.rows = 0; },
  // cone: cos of half-angle (0 = round light). occ: function(cb) feeding blocking segments
  add(x, z, rad, r, g, b, h = 1.5, dx = 0, dz = 0, cone = 0, occ = null) {
    if (R.lightN >= 160) return; const o = R.lightN++ * 12, D = R.liteB.d; D[o] = x; D[o + 1] = z; D[o + 2] = rad; D[o + 3] = h; D[o + 4] = r; D[o + 5] = g; D[o + 6] = b; D[o + 7] = 0; D[o + 8] = dx; D[o + 9] = dz; D[o + 10] = cone; D[o + 11] = -1;
    if (occ && this.rows < 24) { const row = this.rows++, O = R.occ, st = row * 512; O.fill(rad * 1.2, st, st + 512); D[o + 11] = row; occ((ax, az, bx, bz) => this.seg(O, st, ax - x, az - z, bx - x, bz - z)); }
  },
  seg(O, st, ax, az, bx, bz) {     // nearest hit distance for each of 512 directions
    let a0 = Math.atan2(az, ax), a1 = Math.atan2(bz, bx), d = a1 - a0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (d < 0) { const t = ax, u = az; ax = bx; az = bz; bx = t; bz = u; a0 = a1; d = -d; }
    const k = 512 / TAU, i0 = Math.ceil((a0 + Math.PI) * k - .5 - .5), n = Math.floor((a0 + d + Math.PI) * k - .5 + .5), ex = bx - ax, ez = bz - az, cr = ax * ez - az * ex;
    for (let i = i0; i <= n; i++) { const a = (i + .5) / k - Math.PI, c = Math.cos(a), s = Math.sin(a), q = c * ez - s * ex; if (Math.abs(q) < 1e-6) continue; const t = cr / q; if (t > 0) { const j = st + (i & 511); if (t < O[j]) O[j] = t; } }
  }
};
