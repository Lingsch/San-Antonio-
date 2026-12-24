// ao.c: how much of the open air each corner sees (rays against a tree of boxes). gcc -O3 -march=native -ffast-math -shared -fPIC -o ao.so ao.c -lm -fopenmp
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float lo[3], hi[3]; int a, n; } Node;   // n>0: leaf with triangles a..a+n; n==0: children a and a+1
static Node *N; static int nn; static int *T; static const float *V; static const int *F;
static float *cx;
static int cmpax; static int cmp(const void *p,const void *q){ float a=cx[*(int*)p*3+cmpax], b=cx[*(int*)q*3+cmpax]; return a<b?-1:a>b; }
static void box(Node *k,int a,int n){ for(int c=0;c<3;c++){k->lo[c]=1e30f;k->hi[c]=-1e30f;} for(int i=a;i<a+n;i++) for(int j=0;j<3;j++){ const float*p=V+F[T[i]*3+j]*3; for(int c=0;c<3;c++){ if(p[c]<k->lo[c])k->lo[c]=p[c]; if(p[c]>k->hi[c])k->hi[c]=p[c]; } } }
static void build(int k,int a,int n){ box(&N[k],a,n); if(n<=4){N[k].a=a;N[k].n=n;return;} int ax=0; float e=-1; for(int c=0;c<3;c++){ float q=N[k].hi[c]-N[k].lo[c]; if(q>e){e=q;ax=c;} } cmpax=ax; qsort(T+a,n,sizeof(int),cmp); int m=n/2, l=nn; nn+=2; N[k].a=l; N[k].n=0; build(l,a,m); build(l+1,a+m,n-m); }
static float ray(const float*o,const float*d,float tmax){      // nearest hit, or -1
  float inv[3]; for(int c=0;c<3;c++) inv[c]=1.f/(fabsf(d[c])<1e-9f?(d[c]<0?-1e-9f:1e-9f):d[c]); int st[64],sp=0; st[sp++]=0; float best=tmax; int hit=0;
  while(sp){ Node*k=&N[st[--sp]]; float t0=0,t1=best; for(int c=0;c<3;c++){ float a=(k->lo[c]-o[c])*inv[c],b=(k->hi[c]-o[c])*inv[c]; if(a>b){float q=a;a=b;b=q;} if(a>t0)t0=a; if(b<t1)t1=b; } if(t0>t1) continue;
    if(!k->n){ st[sp++]=k->a; st[sp++]=k->a+1; continue; }
    for(int i=k->a;i<k->a+k->n;i++){ const int*f=F+T[i]*3; const float*p=V+f[0]*3,*q=V+f[1]*3,*r=V+f[2]*3; float e1[3]={q[0]-p[0],q[1]-p[1],q[2]-p[2]},e2[3]={r[0]-p[0],r[1]-p[1],r[2]-p[2]};
      float h[3]={d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]}; float a=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2]; if(fabsf(a)<1e-12f) continue; float g=1.f/a; float s[3]={o[0]-p[0],o[1]-p[1],o[2]-p[2]}; float u=g*(s[0]*h[0]+s[1]*h[1]+s[2]*h[2]); if(u<0||u>1) continue;
      float z[3]={s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]}; float w=g*(d[0]*z[0]+d[1]*z[1]+d[2]*z[2]); if(w<0||u+w>1) continue; float t=g*(e2[0]*z[0]+e2[1]*z[1]+e2[2]*z[2]); if(t>1e-5f&&t<best){best=t;hit=1;} } }
  return hit?best:-1.f; }
// P, Nn: np points and how they face; out: 1 open .. 0 shut in. floor: y of a ground plane (or -1e9), reach in metres
void ao(const float*v,int nv,const int*f,int nf,const float*P,const float*Nn,int np,int rays,float reach,float eps,float floory,float*out){
  V=v;F=f; N=malloc(sizeof(Node)*(2*nf+2)); T=malloc(sizeof(int)*(nf+1)); cx=malloc(sizeof(float)*3*(nf+1)); for(int i=0;i<nf;i++){T[i]=i; for(int c=0;c<3;c++) cx[i*3+c]=(v[f[i*3]*3+c]+v[f[i*3+1]*3+c]+v[f[i*3+2]*3+c])/3;} nn=1; if(nf) build(0,0,nf); else { N[0].n=0; }
  float *D=malloc(sizeof(float)*3*rays); for(int i=0;i<rays;i++){ float z=1-2*(i+.5f)/rays,a=i*2.399963f,q=sqrtf(1-z*z); D[i*3]=q*cosf(a);D[i*3+1]=z;D[i*3+2]=q*sinf(a);} 
  #pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<np;i++){ const float*n=Nn+i*3; float o[3]={P[i*3]+n[0]*eps,P[i*3+1]+n[1]*eps,P[i*3+2]+n[2]*eps}; float h=0,w=0; for(int k=0;k<rays;k++){ const float*d=D+k*3; float c=d[0]*n[0]+d[1]*n[1]+d[2]*n[2]; if(c<=.04f) continue; w+=c; float t=nf?ray(o,d,reach):-1; if(floory>-1e8f&&d[1]<-1e-4f){ float tf=(floory-o[1])/d[1]; if(tf>0&&tf<reach&&(t<0||tf<t)) t=tf; } if(t>=0) h+=c*powf(1-t/reach,.7f); } out[i]=1-h/(w>1e-6f?w:1); }
  free(N);free(T);free(cx);free(D); }
