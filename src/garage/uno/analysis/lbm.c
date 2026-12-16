// D3Q19 lattice-Boltzmann LES (BGK + Smagorinsky) around Santanero Uno (no props), momentum-exchange drag.
// usage: lbm <pitch_deg_nose_down> <yaw_deg> <steps> <outprefix>
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define H 0.015
#define NX 200
#define NY 108
#define NZ 108
static const int cx[19]={0,1,-1,0,0,0,0,1,-1,1,-1,1,-1,1,-1,0,0,0,0};
static const int cy[19]={0,0,0,1,-1,0,0,1,-1,-1,1,0,0,0,0,1,-1,1,-1};
static const int cz[19]={0,0,0,0,0,1,-1,0,0,0,0,1,-1,-1,1,1,-1,-1,1};
static const float w[19]={1.f/3,1.f/18,1.f/18,1.f/18,1.f/18,1.f/18,1.f/18,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36,1.f/36};
static int opp[19];
#define IDX(x,y,z) ((size_t)(z)*NX*NY+(size_t)(y)*NX+(x))
static double th, ps; // pitch, yaw
static int inbox(double x,double y,double z,double x0,double x1,double y0,double y1,double z0,double z1){return x>=x0&&x<=x1&&y>=y0&&y<=y1&&z>=z0&&z<=z1;}
static int incylseg(double px,double py,double pz,double ax,double ay,double az,double bx,double by,double bz,double r){
  double dx=bx-ax,dy=by-ay,dz=bz-az,L2=dx*dx+dy*dy+dz*dz; double t=((px-ax)*dx+(py-ay)*dy+(pz-az)*dz)/L2; if(t<0||t>1)return 0;
  double qx=ax+t*dx-px,qy=ay+t*dy-py,qz=az+t*dz-pz; return qx*qx+qy*qy+qz*qz<=r*r;}
// body frame: X fwd, Y left, Z up, origin bottom-plate centre; ground at z=-0.345
static int CUBE=0;
static int solid_body(double x,double y,double z){
  if(CUBE) return inbox(x,y,z,-.2,.2,-.2,.2,-.2,.2);
  if(inbox(x,y,z,-.15,.15,-.15,.15,-.001,.003))return 1;          // bottom plate (2mm, thickened to 1 voxel by sampling)
  if(inbox(x,y,z,-.15,.15,-.15,.15,.044,.048))return 1;           // top plate
  if(inbox(x,y,z,-.1015,.1015,-.112,.112,.047,.132))return 1;     // 2 battery packs side by side + straps
  if(inbox(x,y,z,-.20,.20,-.15,.15,-.28,-.03))return 1;           // box 400x300x250
  if(inbox(x,y,z,-.05,.05,-.06,.06,.003,.044))return 1;           // avionics stack between plates (FC, PDB, Pi, ESC leads)
  double r=.0125; for(int k=0;k<4;k++){double sx=(k==0||k==3)?1:-1, sy=(k<2)?1:-1; double mx=.279*sx,my=.279*sy;
    if(incylseg(x,y,z,.078*sx,.078*sy,.024,mx,my,.024,r))return 1;            // arm
    if(incylseg(x,y,z,mx,my,.03,mx,my,.10,.036))return 1;}                    // motor + mount
  for(int s=-1;s<=1;s+=2){ if(incylseg(x,y,z,0,.24*s,0,0,.24*s,-.337,.0125))return 1;  // downtube
    if(incylseg(x,y,z,-.24,.24*s,-.337,.24,.24*s,-.337,.008))return 1;}               // skid
  if(incylseg(x,y,z,-.12,0,.048,-.12,0,.17,.006))return 1; if(incylseg(x,y,z,-.12,0,.17,-.12,0,.18,.03))return 1; // GPS mast+puck
  return 0;}
static int solid_world(double X,double Y,double Z){ // world: flow +X. drone pitched nose-down by th (nose towards -Z when facing -X? drone faces -X i.e. into the wind)
  // drone nose points upstream (-X). body x_b = -X rotated. apply inverse rotations.
  double c=cos(th),s=sin(th); // nose-down pitch: rotate about Y
  double xb=-X, zb=Z; double x1=xb*c - zb*s, z1=xb*s + zb*c;  // undo pitch
  double cy_=cos(ps),sy=sin(ps); double x2=x1*cy_ + Y*sy, y2=-x1*sy + Y*cy_;
  return solid_body(x2,y2,z1);}
int main(int argc,char**argv){
  CUBE=getenv("CUBE")!=NULL; th=atof(argv[1])*M_PI/180; ps=atof(argv[2])*M_PI/180; int steps=atoi(argv[3]); const char*pre=argv[4];
  for(int i=0;i<19;i++)for(int j=0;j<19;j++)if(cx[i]==-cx[j]&&cy[i]==-cy[j]&&cz[i]==-cz[j])opp[i]=j;
  size_t N=(size_t)NX*NY*NZ; float*f=malloc(19*N*4),*g=malloc(19*N*4); unsigned char*sol=calloc(N,1);
  double X0=-1.0, Y0=-(NY*H)/2, Z0=-(NZ*H)/2+0.05;
  long ns=0; for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){ // 2x2x2 supersample voxelisation (any hit = solid)
    int hit=0; for(int a=0;a<2&&!hit;a++)for(int b=0;b<2&&!hit;b++)for(int c=0;c<2&&!hit;c++) hit=solid_world(X0+(x+.25+.5*a)*H,Y0+(y+.25+.5*b)*H,Z0+(z+.25+.5*c)*H);
    sol[IDX(x,y,z)]=hit; ns+=hit;}
  // projected frontal area (count solid columns along x)
  long fa=0; for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++){int h=0;for(int x=0;x<NX;x++)if(sol[IDX(x,y,z)]){h=1;break;} fa+=h;}
  const float U=0.06f, nu=5e-5f, tau0=3*nu+.5f, Cs=0.16f;
  fprintf(stderr,"solid %ld frontal %.4f m2 tau0 %.5f\n",ns,fa*H*H,tau0);
  for(size_t n=0;n<N;n++)for(int i=0;i<19;i++){float cu=3*U*cx[i]; f[i*N+n]=w[i]*(1+cu+.5f*cu*cu-1.5f*U*U);}
  double Fx=0,Fy=0,Fz=0; int nav=0; FILE*hist=fopen("hist.txt","a");
  for(int t=0;t<steps;t++){ double fx=0,fy=0,fz=0;
    #pragma omp parallel for reduction(+:fx,fy,fz) schedule(static)
    for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){ size_t n=IDX(x,y,z); if(sol[n])continue;
      float fl[19];
      if(x==0||x==NX-1||y==0||y==NY-1||z==0||z==NZ-1){
        if(x==NX-1){ size_t m=IDX(x-1,y,z); for(int i=0;i<19;i++)g[i*N+n]=g[i*N+m]=f[i*N+m]; continue; } // outflow copy (approx)
        for(int i=0;i<19;i++){float cu=3*U*cx[i]; g[i*N+n]=w[i]*(1+cu+.5f*cu*cu-1.5f*U*U);} continue; }
      for(int i=0;i<19;i++){ int xs=x-cx[i],ys=y-cy[i],zs=z-cz[i]; size_t m=IDX(xs,ys,zs);
        if(sol[m]){ float v=f[opp[i]*N+n]; fl[i]=v; fx+=2*v*cx[opp[i]]; fy+=2*v*cy[opp[i]]; fz+=2*v*cz[opp[i]]; } else fl[i]=f[i*N+m]; }
      float r=0,ux=0,uy=0,uz=0; for(int i=0;i<19;i++){r+=fl[i];ux+=fl[i]*cx[i];uy+=fl[i]*cy[i];uz+=fl[i]*cz[i];} ux/=r;uy/=r;uz/=r;
      float feq[19],P[6]={0}; float u2=ux*ux+uy*uy+uz*uz;
      for(int i=0;i<19;i++){float cu=3*(cx[i]*ux+cy[i]*uy+cz[i]*uz); feq[i]=w[i]*r*(1+cu+.5f*cu*cu-1.5f*u2); float d=fl[i]-feq[i];
        P[0]+=cx[i]*cx[i]*d;P[1]+=cy[i]*cy[i]*d;P[2]+=cz[i]*cz[i]*d;P[3]+=cx[i]*cy[i]*d;P[4]+=cx[i]*cz[i]*d;P[5]+=cy[i]*cz[i]*d;}
      float Q=sqrtf(P[0]*P[0]+P[1]*P[1]+P[2]*P[2]+2*(P[3]*P[3]+P[4]*P[4]+P[5]*P[5]));
      float tau=.5f*(tau0+sqrtf(tau0*tau0+18*1.41421356f*Cs*Cs*Q/r)); float om=1/tau;
      for(int i=0;i<19;i++) g[i*N+n]=fl[i]-om*(fl[i]-feq[i]); }
    // note: momentum exchange used pre-collision reflected pops; acceptable approximation for mean drag
    float*tmp=f;f=g;g=tmp;
    if(t>steps*0.55){Fx+=fx;Fy+=fy;Fz+=fz;nav++;}
    if(t%200==0){fprintf(hist,"%s %d %g %g %g\n",pre,t,fx,fy,fz);fflush(hist);}
  }
  double q=0.5*1.0*U*U; // lattice dynamic pressure
  double CdA=(Fx/nav)/q*H*H, ClA=(Fz/nav)/q*H*H, CyA=(Fy/nav)/q*H*H;
  char fn[256]; sprintf(fn,"%s.json",pre); FILE*o=fopen(fn,"w");
  fprintf(o,"{\"pitch_deg\":%g,\"yaw_deg\":%g,\"steps\":%d,\"h_m\":%g,\"frontal_m2\":%.5f,\"CdA_m2\":%.5f,\"ClA_m2\":%.5f,\"CyA_m2\":%.5f,\"Re_lattice_box\":%.0f}\n",
    atof(argv[1]),atof(argv[2]),steps,H,fa*H*H,CdA,ClA,CyA,U*(0.4/H)/nu); fclose(o);
  // slices: side view y=mid (|u|/U) and top view at box mid-height
  sprintf(fn,"%s_side.f32",pre); o=fopen(fn,"wb");
  for(int z=0;z<NZ;z++)for(int x=0;x<NX;x++){size_t n=IDX(x,NY/2,z); float v=-1; if(!sol[n]){float r=0,ux=0,uz=0;for(int i=0;i<19;i++){r+=f[i*N+n];ux+=f[i*N+n]*cx[i];uz+=f[i*N+n]*cz[i];} v=sqrtf(ux*ux+uz*uz)/r/U;} fwrite(&v,4,1,o);} fclose(o);
  int zk=(int)((-0.155-Z0)/H); sprintf(fn,"%s_top.f32",pre); o=fopen(fn,"wb");
  for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){size_t n=IDX(x,y,zk); float v=-1; if(!sol[n]){float r=0,ux=0,uy=0;for(int i=0;i<19;i++){r+=f[i*N+n];ux+=f[i*N+n]*cx[i];uy+=f[i*N+n]*cy[i];} v=sqrtf(ux*ux+uy*uy)/r/U;} fwrite(&v,4,1,o);} fclose(o);
  fprintf(stderr,"done CdA %.4f ClA %.4f\n",CdA,ClA); return 0;}
