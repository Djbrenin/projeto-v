/* Motor 3D do avatar: esqueleto, cinemática inversa e desenho em WebGL2, sem bibliotecas. */
(function(){
'use strict';
const D2R=Math.PI/180;
const v3={
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len:a=>Math.hypot(a[0],a[1],a[2]),
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
  lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
};
const slerp=(a,b,t)=>{a=v3.norm(a);b=v3.norm(b);let c=Math.max(-1,Math.min(1,v3.dot(a,b)));
  if(c>.9995)return v3.norm(v3.lerp(a,b,t));const o=Math.acos(c),s=Math.sin(o);
  return v3.add(v3.mul(a,Math.sin((1-t)*o)/s),v3.mul(b,Math.sin(t*o)/s))};
/* matriz 3x3 = [colX,colY,colZ] */
const m3={
  mul:(A,B)=>B.map(c=>m3.app(A,c)), app:(A,v)=>[A[0][0]*v[0]+A[1][0]*v[1]+A[2][0]*v[2],A[0][1]*v[0]+A[1][1]*v[1]+A[2][1]*v[2],A[0][2]*v[0]+A[1][2]*v[1]+A[2][2]*v[2]],
  tr:A=>[[A[0][0],A[1][0],A[2][0]],[A[0][1],A[1][1],A[2][1]],[A[0][2],A[1][2],A[2][2]]],
  id:()=>[[1,0,0],[0,1,0],[0,0,1]],
  rx:d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return[[1,0,0],[0,c,s],[0,-s,c]]},
  ry:d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return[[c,0,-s],[0,1,0],[s,0,c]]},
  rz:d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return[[c,s,0],[-s,c,0],[0,0,1]]},
  axis:(k,a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=k;return[[t*x*x+c,t*x*y+s*z,t*x*z-s*y],[t*x*y-s*z,t*y*y+c,t*y*z+s*x],[t*x*z+s*y,t*y*z-s*x,t*z*z+c]]},
  /* base a partir de um eixo principal e uma referência */
  fr:(ax,ref)=>{const y=v3.norm(ax),x=v3.norm(v3.mad(ref,y,-v3.dot(ref,y)));return[x,y,v3.cross(x,y)]}
};
const J=window.BODY.J, mir=p=>[-p[0],p[1],p[2]];
const L1=.285,L2=.255,GR=.092,PALM=.030;
const T1=v3.len(v3.sub(J.KNE,J.HIP)),T2=v3.len(v3.sub(J.ANK,J.KNE));
const P0=[0,.95,0],SP0=[0,1.05,0],CH0=[0,1.21,0],NK0=[0,1.475,-.018],HD0=[0,1.57,.002],CL0=[.025,1.43,-.01];
function ik(a,t,l1,l2,pole){
  let d=v3.sub(t,a),L=v3.len(d);const mx=(l1+l2)*.9995;if(L>mx)L=mx;if(L<.08)L=.08;
  const n=v3.norm(d);let p=v3.mad(pole,n,-v3.dot(pole,n));if(v3.len(p)<1e-4)p=v3.cross(n,[1,0,0]);p=v3.norm(p);
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  return v3.add(a,v3.add(v3.mul(n,x),v3.mul(p,h)));
}
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---- resolve uma pose (parâmetros) em matrizes de osso + pontos no mundo ---- */
function solve(q){
  const out={B:{},J:{},F:{}};
  const put=(n,o0,B0,o1,B1)=>{const R=m3.mul(B1,m3.tr(B0));const t=v3.sub(o1,m3.app(R,o0));out.B[n]=[R,t]};
  const I=m3.id();
  const Rp=m3.mul(m3.ry(q.yaw||0),m3.mul(m3.rx(q.pitch||0),m3.rz(q.roll||0)));
  const P=q.P||P0;
  const Rs=m3.mul(Rp,m3.mul(m3.rx(q.lum||0),m3.mul(m3.ry((q.tw||0)*.4),m3.rz((q.side||0)*.5))));
  const Rc=m3.mul(Rs,m3.mul(m3.rx(q.tho||0),m3.mul(m3.ry((q.tw||0)*.6),m3.rz((q.side||0)*.5))));
  const Rn=m3.mul(Rc,m3.rx((q.nk||0)*.5)), Rh=m3.mul(Rn,m3.mul(m3.rx((q.nk||0)*.5),m3.ry(q.look||0)));
  const at=(o,R,o0,p0)=>v3.add(o,m3.app(R,v3.sub(p0,o0)));
  const sp=at(P,Rp,P0,SP0),ch=at(sp,Rs,SP0,CH0),nk=at(ch,Rc,CH0,NK0),hd=at(nk,Rn,NK0,HD0);
  put('pelvis',P0,I,P,Rp);put('spine',SP0,I,sp,Rs);put('chest',CH0,I,ch,Rc);put('neck',NK0,I,nk,Rn);put('head',HD0,I,hd,Rh);
  const cp=p=>at(ch,Rc,CH0,p), pp=p=>at(P,Rp,P0,p);
  out.F={chest:cp,pelvis:pp,Rc,Rp,Rh,head:p=>at(hd,Rh,HD0,p)};
  for(const sd of['L','R']){
    const s=sd==='L'?1:-1,mm=sd==='L'?(p=>p):mir;
    /* --- braço --- */
    let A=(sd==='R'&&q.AR)||q.A||{u:[.12,-1,0],f:[.10,-1,.12],g:[0,0,1]};const own=sd==='R'&&q.AR;const mA=own?(p=>p):mm;
    const inC=A.sp==='chest', dir=d=>{d=mA(d);return inC?m3.app(Rc,d):d}, pt=p=>{p=mA(p);return inC?cp(p):A.sp==='pelvis'?pp(p):p};
    const S0=mm(J.S),C0=mm(CL0);const g=v3.norm(dir(A.g||[0,0,1]));
    let u,f,h_=null,S1=S0,E1,W1;const pr=A.pr||0,el=A.el||0;
    for(let it=0;it<4;it++){
      if(it){const uc=m3.app(m3.tr(Rc),u),th=Math.acos(Math.max(-1,Math.min(1,-uc[1])))/D2R,k=smooth(35,175,th);
        S1=v3.add(S0,[-s*.020*k,.060*k+el,.012*Math.max(0,uc[2])+pr]);}
      const Sw=cp(S1);
      if(A.u){u=v3.norm(dir(A.u));f=v3.norm(dir(A.f));E1=v3.mad(Sw,u,L1);W1=v3.mad(E1,f,L2);h_=A.h?v3.norm(dir(A.h)):f;}
      else{const G=pt(A.p),pole=dir(A.e||[0,-1,-.3]);
        if(A.palm){W1=G;E1=ik(Sw,W1,L1,L2,pole);h_=v3.norm(dir(A.h||[0,0,1]));}
        else{h_=h_||v3.norm(v3.sub(G,Sw));let ga=v3.norm(v3.mad(g,h_,-v3.dot(g,h_)));const m=v3.mul(v3.cross(h_,ga),s);
          const T=v3.mad(G,m,-PALM);E1=ik(Sw,T,L1,L2+GR,pole);f=v3.norm(v3.sub(T,E1));W1=v3.mad(E1,f,L2);h_=f;}
        u=v3.norm(v3.sub(E1,Sw));f=v3.norm(v3.sub(W1,E1));}
    }
    const Sw=cp(S1);
    put('clav'+sd,C0,m3.fr(v3.sub(S0,C0),[0,0,1]),cp(C0),m3.fr(v3.sub(Sw,cp(C0)),m3.app(Rc,[0,0,1])));
    let hx=v3.cross(u,f);if(v3.len(hx)<.06){const pl=v3.mul(dir(A.e||[0,0,-1]),-1);hx=v3.add(v3.mul(hx,1),v3.mul(v3.cross(u,v3.norm(pl)),.06))}hx=v3.norm(hx);
    const Ub=mm(J.U),Hb=v3.cross(Ub,[0,0,1]);
    const ga=v3.norm(v3.mad(g,h_,-v3.dot(g,h_))),mh=v3.cross(h_,ga);
    { /* torção do braço dividida com o ombro: evita dobrar a malha com o braço acima da cabeça */
      const uc=m3.app(m3.tr(Rc),u),ax=v3.cross(Ub,uc),sn=v3.len(ax),R=sn<1e-4?I:m3.axis(v3.mul(ax,1/sn),Math.atan2(sn,v3.dot(Ub,uc)));
      const sw=m3.app(Rc,m3.app(R,Hb));let rf=v3.add(v3.mul(sw,.58),v3.mul(hx,.42));if(v3.len(rf)<.25)rf=sw;
      put('uarm'+sd,S0,m3.fr(Ub,Hb),Sw,m3.fr(u,rf));}
    const mix=v3.norm(v3.add(v3.mul(hx,.55),v3.mul(v3.norm(v3.mad(mh,f,-v3.dot(mh,f))),.6)));
    put('farm'+sd,mm(J.E),m3.fr(Ub,Hb),E1,m3.fr(f,mix));
    const Bh0=m3.fr(Ub,Hb),Bh1=m3.fr(h_,mh);put('hand'+sd,mm(J.W),Bh0,W1,Bh1);
    const curl=A.curl==null?1:A.curl;const k1=mm(v3.mad(J.W,J.U,.092)),k2=mm(v3.mad(J.W,J.U,.134));
    const R1=m3.axis(ga,-s*curl*82*D2R),R2=m3.axis(ga,-s*curl*(82+92)*D2R);
    const w1=v3.mad(W1,h_,.092),Bf1=m3.mul(R1,Bh1),Bf2=m3.mul(R2,Bh1);const w2=v3.mad(w1,Bf1[1],.042);
    put('fing1'+sd,k1,Bh0,w1,Bf1);put('fing2'+sd,k2,Bh0,w2,Bf2);
    out.J['S'+sd]=Sw;out.J['E'+sd]=E1;out.J['W'+sd]=W1;out.J['G'+sd]=v3.add(v3.mad(W1,h_,GR),v3.mul(mh,s*PALM));out.J['g'+sd]=ga;out.J['m'+sd]=v3.mul(mh,s);out.J['h'+sd]=h_;
    /* --- perna --- */
    const Lg=(sd==='R'&&q.LR)||q.L||{a:[J.ANK[0],J.ANK[1],J.ANK[2]]};const ownL=sd==='R'&&q.LR;const mL=ownL?(p=>p):mm;
    const H=pp(mm(J.HIP));let K1,A1,t,sh;
    if(Lg.t){t=v3.norm(mL(Lg.t));sh=v3.norm(mL(Lg.s));K1=v3.mad(H,t,T1);A1=v3.mad(K1,sh,T2);}
    else{const a=Lg.sp==='pelvis'?pp(mL(Lg.a)):mL(Lg.a);K1=ik(H,a,T1,T2,mL(Lg.k||[.12,0,1]));t=v3.norm(v3.sub(K1,H));A1=v3.mad(K1,v3.norm(v3.sub(a,K1)),Math.min(T2,v3.len(v3.sub(a,K1))));sh=v3.norm(v3.sub(A1,K1));}
    let kx=v3.cross(t,sh);const px=m3.app(Rp,[1,0,0]);if(v3.len(kx)<.08)kx=v3.add(kx,v3.mul(px,.08));kx=v3.norm(kx);
    const tb=v3.norm(v3.sub(mm(J.KNE),mm(J.HIP))),sb=v3.norm(v3.sub(mm(J.ANK),mm(J.KNE)));
    put('thigh'+sd,mm(J.HIP),m3.fr(tb,[1,0,0]),H,m3.fr(t,v3.dot(kx,px)<0?v3.mul(kx,-1):kx));
    put('shank'+sd,mm(J.KNE),m3.fr(sb,[1,0,0]),K1,m3.fr(sh,v3.dot(kx,px)<0?v3.mul(kx,-1):kx));
    let Bf;
    if(Lg.free!=null){const x=v3.dot(kx,px)<0?v3.mul(kx,-1):kx;const up=v3.mul(sh,-1);const fw=v3.norm(v3.cross(x,up));const R=m3.axis(x,(Lg.free)*D2R);
      Bf=[x,m3.app(R,up),m3.app(R,fw)];}
    else Bf=m3.mul(m3.ry((ownL?1:s)*(Lg.out==null?8:Lg.out)+(Lg.fy||0)),m3.rx(Lg.tip||0));
    put('foot'+sd,mm(J.ANK),I,A1,Bf);
    out.J['H'+sd]=H;out.J['K'+sd]=K1;out.J['A'+sd]=A1;out.F['foot'+sd]=p=>v3.add(A1,m3.app(Bf,v3.sub(p,mm(J.ANK))));out.J['kx'+sd]=kx;
  }
  out.J.P=P;out.J.C=ch;out.J.N=nk;out.J.H=hd;
  return out;
}
/* ---- interpolação entre duas poses ---- */
const DIRS={u:1,f:1,g:1,e:1,k:1,t:1,s:1,h:1};
function mix(a,b,t){
  if(b===undefined&&typeof a!=='number')return a;if(a===undefined&&typeof b!=='number')return b;
  if(typeof a==='number'||typeof b==='number')return(a||0)+((b||0)-(a||0))*t;
  if(Array.isArray(a))return a.map((x,i)=>x+(b[i]-x)*t);
  if(a&&typeof a==='object'){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))
    o[k]=(DIRS[k]&&Array.isArray(a[k])&&Array.isArray(b[k]))?slerp(a[k],b[k],t):mix(a[k],b[k],t);return o}
  return a;
}
/* ================= WebGL ================= */
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 mr;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;
uniform mat4 VP;uniform mat4 B[23];uniform float H[18];uniform float H2[18];uniform mat4 SH;uniform vec3 lo,hi;
out vec3 vn,vp,bp;out float vh,vh2,rg;
void main(){vec4 q=vec4(lo+p*(hi-lo),1.);mat4 m=B[bi.x]*bw.x+B[bi.y]*bw.y+B[bi.z]*bw.z+B[bi.w]*bw.w;
 vec4 w=SH*(m*q);vp=w.xyz;vn=mat3(m)*n;int id=int(mr.x*255.+.5);vh=H[id]*mr.y;vh2=H2[id]*mr.y;rg=mr.z;bp=q.xyz;
 gl_Position=VP*w;}`;
const FS=`#version 300 es
precision highp float;in vec3 vn,vp,bp;in float vh,vh2,rg;uniform vec3 eye;uniform vec3 hot,warm,rim;uniform float flat_,time;out vec4 o;
void main(){if(flat_>.5){o=vec4(0.,.03,.04,.42);return;}
 vec3 n=normalize(vn),v=normalize(eye-vp);vec3 l=normalize(vec3(.45,.8,.55)),l2=normalize(vec3(-.7,.25,-.4));
 float d=clamp(dot(n,l)*.62+.38,0.,1.);d=d*d*(1.25);float a=.34+.26*n.y;float b=max(dot(n,l2),0.)*.28;
 float pulse=.86+.14*sin(time*3.);vec3 vc=vec3(.43,.52,.555);float e_=.0018,y=bp.y;
 if(y>1.55)vc=mix(vc,vec3(.055,.080,.095),smoothstep(.42,.58,rg));
 else if(rg<.5){float leg=smoothstep(.742-e_,.742+e_,y-.05*abs(bp.x))*(1.-smoothstep(1.004-e_,1.004+e_,y));vc=mix(vc,vec3(.12,.30,.34),leg);
  float band=smoothstep(.980-e_,.980+e_,y)*leg;vc=mix(vc,vec3(.66,.80,.78),band*.75);float st=leg*(1.-smoothstep(.006,.009,abs(bp.z+.004)))*step(.10,abs(bp.x));vc=mix(vc,vec3(.66,.80,.78),st*.75);
  float sh=1.-smoothstep(.110-e_,.110+e_,y);vc=mix(vc,vec3(.74,.80,.80),sh);vc=mix(vc,vec3(.92,.33,.20),1.-smoothstep(.018,.021,y));}
 vec3 c=mix(vc,warm,clamp(vh2,0.,1.)*.62);c=mix(c,hot,clamp(vh,0.,1.)*.92);
 vec3 h=normalize(l+v);float s=pow(max(dot(n,h),0.),34.)*.22;float f=pow(1.-max(dot(n,v),0.),3.2);
 vec3 col=c*(d*.98+a*.78+b)+s*.8+rim*f*.50+hot*clamp(vh,0.,1.)*.20*pulse;
 col=col/(1.+max(max(col.r,max(col.g,col.b))-.72,0.)*.55);o=vec4(col,1.);}`;
const VP_=`#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat4 VP,M,SH;out vec3 vn,vp;
void main(){vec4 w=SH*(M*vec4(p,1.));vp=w.xyz;mat3 m=mat3(M);vec3 s=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));vn=m*(n/s);gl_Position=VP*w;}`;
const FP_=`#version 300 es
precision highp float;in vec3 vn,vp;uniform vec3 eye,col,rim;uniform float flat_,alpha;out vec4 o;
void main(){if(flat_>.5){o=vec4(0.,.03,.04,.42);return;}vec3 n=normalize(vn),v=normalize(eye-vp);vec3 l=normalize(vec3(.45,.8,.55));
 float d=clamp(dot(n,l)*.62+.38,0.,1.);d=d*d*1.2;float a=.36+.22*n.y;float s=pow(max(dot(n,normalize(l+v)),0.),28.)*.25;float f=pow(1.-max(dot(n,v),0.),3.);
 o=vec4(col*(d+a)+s+rim*f*.28,alpha);}`;
const VF=`#version 300 es
precision highp float;layout(location=0) in vec3 p;uniform mat4 VP;uniform vec3 cen;uniform float R;out vec2 q;void main(){q=p.xz;gl_Position=VP*vec4(p.x*R+cen.x,0.,p.z*R+cen.z,1.);}`;
const FF=`#version 300 es
precision highp float;in vec2 q;uniform vec3 rim;uniform float time,ring;out vec4 o;
float ln(float r,float c,float w){return smoothstep(w,0.,abs(r-c));}
void main(){float r=length(q),a=atan(q.y,q.x);float g=smoothstep(1.,.15,r)*.30;float x=0.;
 x+=ln(r,.80,.006);x+=ln(r,.845,.0035)*.7;float tk=step(.5,fract((a+time*.05)*36./6.28318));x+=ln(r,.822,.014)*tk*.35;
 float sq=max(abs(q.x*cos(time*.04)-q.y*sin(time*.04)),abs(q.x*sin(time*.04)+q.y*cos(time*.04)));x+=ln(sq,.565,.004)*step(r,.80)*.55;
 vec2 q2=vec2(q.x+q.y,q.x-q.y)*.7071;float s2=max(abs(q2.x*cos(time*.04)-q2.y*sin(time*.04)),abs(q2.x*sin(time*.04)+q2.y*cos(time*.04)));x+=ln(s2,.565,.004)*step(r,.80)*.55;
 float al=g+x*ring;o=vec4(rim*(.55+.45*x),clamp(al,0.,.85));}`;
function mat(R,t){return[R[0][0],R[0][1],R[0][2],0,R[1][0],R[1][1],R[1][2],0,R[2][0],R[2][1],R[2][2],0,t[0],t[1],t[2],1]}
function mul4(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(f,as,n,fa){const t=1/Math.tan(f/2);return[t/as,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]}
function look(e,c){const z=v3.norm(v3.sub(e,c)),x=v3.norm(v3.cross([0,1,0],z)),y=v3.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-v3.dot(x,e),-v3.dot(y,e),-v3.dot(z,e),1]}
const ID4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const LDIR=v3.norm([.45,.9,.35]);
const SHM=new Float32Array([1,0,0,0,-LDIR[0]/LDIR[1],0,-LDIR[2]/LDIR[1],0,0,0,1,0,0,.004,0,1]);
let bytes=null;
function data(){if(bytes)return bytes;const s=atob(window.BODY.b64);const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return bytes=a.buffer}

class Avatar{
  constructor(canvas){
    this.c=canvas;this.ok=false;this.t0=performance.now();this.time=0;this.phase=0;this.playing=true;this.speed=1;
    this.cam={az:55,el:10,d:3.4,c:[0,.95,0]};this.H=new Float32Array(18);this.H2=new Float32Array(18);this.ex=null;this.drag=null;this.spin=0;this.ring=1;
    this.rim=[.50,.86,.82];this.hot=[1.,.34,.18];this.warm=[1.,.72,.42];
    this.init();this.input();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false});
    canvas.addEventListener('webglcontextrestored',()=>this.init());
    this.loop=this.loop.bind(this);this.raf=0;
    this.vis=new IntersectionObserver(es=>{this.on=es[0].isIntersecting;this.on?this.start():this.stop()});this.vis.observe(canvas);
    document.addEventListener('visibilitychange',()=>{document.hidden?this.stop():this.on&&this.start()});
  }
  start(){if(!this.raf){this.last=performance.now();this.raf=requestAnimationFrame(this.loop)}}
  stop(){cancelAnimationFrame(this.raf);this.raf=0}
  init(){
    const gl=this.gl=this.c.getContext('webgl2',{alpha:true,antialias:true,stencil:true,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl){this.ok=false;return}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(x));return x};
    const pg=(a,b)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,b));gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}};
    this.pb=pg(VS,FS);this.pp=pg(VP_,FP_);this.pf=pg(VF,FF);
    const M=window.BODY,buf=data(),n=M.n;
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,0,M.fo),gl.STATIC_DRAW);
    let o=0;gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,6,o);o+=n*6;
    gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,3,o);o+=n*3;
    /* músculo, intensidade e região vêm em blocos separados: reúne num buffer só */
    const m=new Uint8Array(buf,o,n*3),mr=new Uint8Array(n*4);for(let i=0;i<n;i++){mr[i*4]=m[i];mr[i*4+1]=m[n+i];mr[i*4+2]=m[2*n+i]}o+=n*3;
    const vb2=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb2);gl.bufferData(gl.ARRAY_BUFFER,mr,gl.STATIC_DRAW);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,4,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(3);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,4,o);o+=n*4;gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,4,o);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(buf,M.fo),gl.STATIC_DRAW);this.ni=M.t*3;
    const geo=(P,N,Ix)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);[[P,0],[N,1]].forEach(([a,l])=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(Ix),gl.STATIC_DRAW);return{va,n:Ix.length}};
    { /* caixa com cantos chanfrados */
      const P=[],N=[],X=[],b=.5;const face=(n,u,w)=>{const k=P.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(let i=0;i<3;i++)P.push(n[i]*b+u[i]*s*b+w[i]*t*b);N.push(...n)}X.push(k,k+1,k+2,k,k+2,k+3)};
      face([0,0,1],[1,0,0],[0,1,0]);face([0,0,-1],[-1,0,0],[0,1,0]);face([1,0,0],[0,0,-1],[0,1,0]);face([-1,0,0],[0,0,1],[0,1,0]);face([0,1,0],[1,0,0],[0,0,-1]);face([0,-1,0],[1,0,0],[0,0,1]);this.gBox=geo(P,N,X)}
    { const P=[],N=[],X=[],S=28;for(let i=0;i<=S;i++){const a=i/S*6.283185,c=Math.cos(a),s=Math.sin(a);P.push(c,0,s,c,1,s);N.push(c,0,s,c,0,s)}for(let i=0;i<S;i++){const k=i*2;X.push(k,k+1,k+2,k+1,k+3,k+2)}
      for(const y of[0,1]){const k=P.length/3;P.push(0,y,0);N.push(0,y*2-1,0);for(let i=0;i<=S;i++){const a=i/S*6.283185;P.push(Math.cos(a),y,Math.sin(a));N.push(0,y*2-1,0)}for(let i=0;i<S;i++)X.push(k,k+1+i,k+2+i)}this.gCyl=geo(P,N,X)}
    { const P=[],N=[],X=[],A=14,Bn=20;for(let i=0;i<=A;i++)for(let j=0;j<=Bn;j++){const t=i/A*Math.PI,f=j/Bn*6.283185,x=Math.sin(t)*Math.cos(f),y=Math.cos(t),z=Math.sin(t)*Math.sin(f);P.push(x,y,z);N.push(x,y,z)}for(let i=0;i<A;i++)for(let j=0;j<Bn;j++){const k=i*(Bn+1)+j;X.push(k,k+1,k+Bn+1,k+1,k+Bn+2,k+Bn+1)}this.gSph=geo(P,N,X)}
    { const P=[-1,0,-1,1,0,-1,1,0,1,-1,0,1];this.gFloor=geo(P,[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3])}
    gl.bindVertexArray(null);this.ok=true;
  }
  input(){
    const c=this.c;let px,py,mv;
    c.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;mv=0;this.drag=e.pointerId;c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(this.drag!==e.pointerId)return;const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);this.cam.az-=dx*.6;this.cam.el=Math.max(-4,Math.min(55,this.cam.el+dy*.3));this.goal=null});
    const up=e=>{if(this.drag===e.pointerId){this.drag=null;if(mv<6&&this.onTap)this.onTap()}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{this.drag=null});
    c.addEventListener('keydown',e=>{const k={ArrowLeft:-12,ArrowRight:12}[e.key];if(k){this.cam.az+=k;this.goal=null;e.preventDefault()}});
  }
  /* exercício: {a,b,(c),t:[desc,pausa,sobe,pausa],cam,eq} */
  setExercise(p,instant){this.ex=p;this.phase=0;if(p&&p.cam){const c=p.cam;this.home={az:c.az,el:c.el==null?9:c.el,d:c.d||3.3,c:c.c||[0,.9,0]};if(instant||!this.goalOnce){this.cam={...this.home,c:[...this.home.c]};this.goalOnce=1}else this.goal=this.home}}
  view(az){this.goal={...this.home,az}}
  setMuscles(prim,sec){this.H.fill(0);this.H2.fill(0);const N=window.BODY.mus;const put=(A,l,v)=>(l||[]).forEach(x=>{const i=N.indexOf(x);if(i>=0)A[i]=v});put(this.H2,sec,1);put(this.H,prim,1);(prim||[]).forEach(x=>this.H2[N.indexOf(x)]=0)}
  setHeat(map){this.H.fill(0);this.H2.fill(0);const N=window.BODY.mus;for(const k in map){const i=N.indexOf(k);if(i<0)continue;const v=Math.max(0,Math.min(1,map[k]));this.H[i]=v>.5?(v-.5)*2*.85:0;this.H2[i]=Math.min(1,v*2)}}
  poseAt(ph){ /* ph 0..1 ao longo da repetição */
    const e=this.ex;if(!e)return{q:{},lab:0};
    if(e.fn)return{q:e.fn(ph,this.time),lab:0};
    const T=e.t||[2,.3,1.2,.3],S=T.reduce((a,b)=>a+b,0);let x=ph*S,i=0;while(i<3&&x>T[i]){x-=T[i];i++}
    const k=T[i]?x/T[i]:1,ez=k*k*(3-2*k);const w=i===0?ez:i===1?1:i===2?1-ez:0;let q;
    if(e.m)q=w<.5?mix(e.a,e.m,w*2):mix(e.m,e.b,w*2-1);else q=mix(e.a,e.b,w);
    return{q,lab:i,w};
  }
  loop(now){this.raf=requestAnimationFrame(this.loop);const dt=Math.min(.05,(now-this.last)/1000);this.last=now;this.time+=dt;
    if(this.ex&&this.playing&&!this.still){const T=this.ex.per||(this.ex.t||[2,.3,1.2,.3]).reduce((a,b)=>a+b,0);this.phase=(this.phase+dt*this.speed/T)%1}
    if(this.goal){const g=this.goal,k=1-Math.exp(-dt*7);let da=((g.az-this.cam.az+540)%360)-180;this.cam.az+=da*k;this.cam.el+=(g.el-this.cam.el)*k;this.cam.d+=(g.d-this.cam.d)*k;this.cam.c=v3.lerp(this.cam.c,g.c,k);if(Math.abs(da)<.2&&Math.abs(g.d-this.cam.d)<.004)this.goal=null}
    this.draw()}
  draw(){
    const gl=this.gl;if(!this.ok||!gl)return;const c=this.c,dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);if(!w||!h)return;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
    const st=this.poseAt(this.phase),P=solve(st.q);this.lab=st.lab;this.w=st.w;if(this.onPhase)this.onPhase(st.lab);
    const cm=this.cam,a=cm.az*D2R,e=cm.el*D2R,asp=w/h,fov=30*D2R;const dd=this.fit?Math.max(this.fit,1.9/asp):cm.d*(asp<1.05?Math.min(1.55,1.05/asp):1);
    const eye=v3.add(cm.c,[Math.sin(a)*Math.cos(e)*dd,Math.sin(e)*dd,Math.cos(a)*Math.cos(e)*dd]);
    const VPm=mul4(persp(fov,asp,.1,20),look(eye,cm.c));this.VPm=VPm;
    const prims=[];if(this.ex&&this.ex.eq)this.ex.eq(kit(prims),P,st);
    const Bm=new Float32Array(23*16);window.BODY.bones.forEach((n,i)=>{const b=P.B[n];Bm.set(mat(b[0],b[1]),i*16)});
    /* piso */
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(!this.noFloor){gl.depthMask(false);gl.useProgram(this.pf.p);const u=this.pf.u;gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniform3fv(u.cen,(this.ex&&this.ex.floor)||[0,0,0]);gl.uniform1f(u.R,(this.ex&&this.ex.R)||1.15);gl.uniform3fv(u.rim,this.rim);gl.uniform1f(u.time,this.time);gl.uniform1f(u.ring,this.ring);gl.bindVertexArray(this.gFloor.va);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0)}
    const body=(S,fl)=>{const u=this.pb.u;gl.useProgram(this.pb.p);gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniformMatrix4fv(u.B,false,Bm);gl.uniform1fv(u.H,this.H);gl.uniform1fv(u.H2,this.H2);gl.uniformMatrix4fv(u.SH,false,S);gl.uniform3fv(u.lo,window.BODY.lo);gl.uniform3fv(u.hi,window.BODY.hi);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.hot,this.hot);gl.uniform3fv(u.warm,this.warm);gl.uniform3fv(u.rim,this.rim);gl.uniform1f(u.flat_,fl);gl.uniform1f(u.time,this.time);gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0)};
    const props=(S,fl)=>{const u=this.pp.u;gl.useProgram(this.pp.p);gl.uniformMatrix4fv(u.VP,false,VPm);gl.uniformMatrix4fv(u.SH,false,S);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.rim,this.rim);gl.uniform1f(u.flat_,fl);gl.uniform1f(u.alpha,1);for(const p of prims){if(fl&&p.ns)continue;const g=p.k==='b'?this.gBox:p.k==='c'?this.gCyl:this.gSph;gl.uniformMatrix4fv(u.M,false,p.m);gl.uniform3fv(u.col,p.c);gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0)}};
    /* sombra plana */
    gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.disable(gl.DEPTH_TEST);body(SHM,1);props(SHM,1);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);gl.disable(gl.BLEND);body(ID4,0);props(ID4,0);gl.bindVertexArray(null);
  }
}
/* ---- peças dos equipamentos ---- */
const COL={steel:[.62,.68,.70],dark:[.13,.17,.19],pad:[.17,.27,.30],plate:[.20,.25,.27],red:[.86,.29,.20],frame:[.30,.38,.40],wood:[.42,.36,.30],cable:[.75,.80,.80]};
function kit(out){
  const K={v:v3,m3,COL,
    box(c,s,B,col,ns){B=B||m3.id();out.push({k:'b',c:col||COL.pad,ns,m:new Float32Array(mat([v3.mul(B[0],s[0]),v3.mul(B[1],s[1]),v3.mul(B[2],s[2])],c))})},
    cyl(a,b,r,col,ns){const d=v3.sub(b,a),L=v3.len(d);if(L<1e-5)return;const y=v3.mul(d,1/L),x=v3.norm(v3.cross(Math.abs(y[1])>.9?[1,0,0]:[0,1,0],y)),z=v3.cross(x,y);out.push({k:'c',c:col||COL.steel,ns,m:new Float32Array(mat([v3.mul(x,r),d,v3.mul(z,r)],a))})},
    sph(c,r,col){out.push({k:'s',c:col||COL.steel,m:new Float32Array(mat([[r,0,0],[0,r,0],[0,0,r]],c))})},
    barbell(c,ax,o){o=o||{};ax=v3.norm(ax);const h=o.h||.92,r=o.r||.19;const p=s=>v3.mad(c,ax,s);K.cyl(p(-h),p(h),.0135,COL.steel);for(const s of[-1,1]){K.cyl(p(s*(h-.30)),p(s*(h-.255)),r,COL.plate);K.cyl(p(s*(h-.252)),p(s*(h-.222)),r*.74,COL.red);K.cyl(p(s*(h-.31)),p(s*(h-.30)),.03,COL.steel);K.cyl(p(s*(h-.29)),p(s*h),.022,COL.steel)}},
    dumbbell(c,ax,k){k=k||1;ax=v3.norm(ax);const p=s=>v3.mad(c,ax,s*k);K.cyl(p(-.13),p(.13),.0135,COL.steel);for(const s of[-1,1]){K.cyl(p(s*.062),p(s*.108),.056*k,COL.plate);K.cyl(p(s*.108),p(s*.128),.042*k,COL.red)}},
    dbs(P,k){K.dumbbell(P.J.GL,P.J.gL,k);K.dumbbell(P.J.GR,P.J.gR,k)},
    bench(z0,z1,y,inc,hinge){ /* banco: assento + encosto opcionalmente inclinado */
      const w=.27;if(!inc){K.box([0,y-.035,(z0+z1)/2],[w,.07,Math.abs(z1-z0)],null,COL.pad)}
      K.box([0,(y-.07)/2,z0*.85],[.05,y-.07,.05],null,COL.frame);K.box([0,(y-.07)/2,z1*.85],[.05,y-.07,.05],null,COL.frame);K.box([0,.02,z0*.85],[.42,.04,.06],null,COL.frame);K.box([0,.02,z1*.85],[.42,.04,.06],null,COL.frame)},
    pad(a,b,w,t,col){ /* almofada entre dois pontos (faces para a normal no plano yz) */
      const d=v3.sub(b,a),L=v3.len(d),y=v3.mul(d,1/L),x=[1,0,0],z=v3.cross(x,y);K.box(v3.lerp(a,b,.5),[w,L,t],[x,y,z],col||COL.pad)}
  };return K}
window.Motor={Avatar,solve,mix,v3,m3,slerp};
})();
