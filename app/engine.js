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
const L1=.285,L2=.255,GR=J.K1-.010,PALM=.027;const NB=window.BODY.bones.length;
const T1=v3.len(v3.sub(J.KNE,J.HIP)),T2=v3.len(v3.sub(J.ANK,J.KNE));
const P0=[0,.95,0],SP0=[0,1.05,0],CH0=[0,1.21,0],NK0=[0,1.475,-.018],HD0=[0,1.57,.002],CL0=[.025,1.43,-.01];
function ik(a,t,l1,l2,pole){
  let d=v3.sub(t,a),L=v3.len(d);const mx=(l1+l2)*.9985,ma=mx-.022;/* chega macio no braço ou na perna esticados, sem o tranco da articulação travando */if(L>ma)L=ma+.022*(1-Math.exp(-(L-ma)/.022));if(L<.08)L=.08;
  const n=v3.norm(d);let p=v3.mad(pole,n,-v3.dot(pole,n));if(v3.len(p)<1e-4)p=v3.cross(n,[1,0,0]);p=v3.norm(p);
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  return v3.add(a,v3.add(v3.mul(n,x),v3.mul(p,h)));
}
/* ângulos das três articulações: mão solta, dedos em volta de uma barra (cada dedo com seu tamanho) e punho fechado */
const SOLTO=[72,168,236],PUNHO=[78,176,242],BARRA=[[50,132,176],[60,144,196],[46,122,176],[26,102,158]];
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

/* ---- resolve uma pose (parâmetros) em matrizes de osso + pontos no mundo ---- */
function resolve1(q){
  const out={B:{},J:{},F:{},O:{}};
  const put=(n,o0,B0,o1,B1)=>{const R=m3.mul(B1,m3.tr(B0));const t=v3.sub(o1,m3.app(R,o0));out.B[n]=[R,t];out.O[n]=[o0,o1]};
  const I=m3.id();
  const Rp=m3.mul(m3.ry(q.yaw||0),m3.mul(m3.rx(q.pitch||0),m3.mul(m3.rz(q.roll||0),m3.ry(q.gir||0))));
  const P=q.P||P0;
  const Rs=m3.mul(Rp,m3.mul(m3.rx(q.lum||0),m3.mul(m3.ry((q.tw||0)*.4),m3.rz((q.side||0)*.5))));
  const Rc=m3.mul(Rs,m3.mul(m3.rx(q.tho||0),m3.mul(m3.ry((q.tw||0)*.6),m3.rz((q.side||0)*.5))));
  const Rn=m3.mul(Rc,m3.rx((q.nk||0)*.5)), Rh=m3.mul(Rn,m3.mul(m3.rx((q.nk||0)*.5),m3.mul(m3.ry(q.look||0),m3.rz(q.hr||0))));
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
    const Ub=mm(J.U),Hb=v3.cross(Ub,[0,0,1]);let ga=v3.norm(v3.mad(g,h_,-v3.dot(g,h_))),mh=v3.cross(h_,ga);
    { /* torção do braço dividida com o ombro: evita dobrar a malha com o braço acima da cabeça */
      const uc=m3.app(m3.tr(Rc),u),ax=v3.cross(Ub,uc),sn=v3.len(ax),R=sn<1e-4?I:m3.axis(v3.mul(ax,1/sn),Math.atan2(sn,v3.dot(Ub,uc)));
      const sw=m3.app(Rc,m3.app(R,Hb));/* braço solto: antebraço e mão seguem o ombro, sem girar sobre si mesmos */if(A.solto){hx=sw;ga=v3.norm(v3.cross(sw,h_));mh=v3.cross(h_,ga)}let rf=v3.add(v3.mul(sw,.58),v3.mul(hx,.42));if(v3.len(rf)<.25)rf=sw;
      put('uarm'+sd,S0,m3.fr(Ub,Hb),Sw,m3.fr(u,rf));}
    const mix=v3.norm(v3.add(v3.mul(hx,.55),v3.mul(v3.norm(v3.mad(mh,f,-v3.dot(mh,f))),.6)));
    put('farm'+sd,mm(J.E),m3.fr(Ub,Hb),E1,m3.fr(f,mix));
    const Bh0=m3.fr(Ub,Hb),Bh1=m3.fr(h_,mh);put('hand'+sd,mm(J.W),Bh0,W1,Bh1);
    const curl=A.curl==null?1:A.curl,pol=A.pol==null?curl:A.pol;const ded=A.ded;
    { /* cada dedo dobra nas próprias articulações; relaxada, a mão fecha mais do indicador para o mínimo */
      const RH=m3.mul(Bh1,m3.tr(Bh0)),Wm=mm(J.W);for(let i=0;i<4;i++){const c=ded?ded[i]:curl,x=c*(c<.12?1:[.84,.97,1.07,1.14][i]),kb=smooth(.80,1,c),kp=smooth(1,1.3,c);let w=v3.add(W1,m3.app(RH,v3.sub(mm(J.DED[i][0]),Wm)));
        for(let j=0;j<3;j++){const R=m3.mul(m3.axis(ga,-s*D2R*((SOLTO[j]*x*(1-kb)+BARRA[i][j]*kb)*(1-kp)+PUNHO[j]*kp)),RH),k=mm(J.DED[i][j]),n='f'+(i+2)+(j+1)+sd;out.B[n]=[R,v3.sub(w,m3.app(R,k))];out.O[n]=[k,w];if(j<2)w=v3.add(w,m3.app(R,v3.sub(mm(J.DED[i][j+1]),k)))}}}
    {const T0=mm(J.TH),Rh_=m3.mul(Bh1,m3.tr(Bh0)),T1_=v3.add(W1,m3.app(Rh_,v3.sub(T0,mm(J.W))));put('thumb'+sd,T0,Bh0,T1_,m3.mul(m3.axis(h_,s*pol*58*D2R),m3.mul(m3.axis(ga,-s*pol*38*D2R),Bh1)))}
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
    else Bf=m3.mul(m3.ry((ownL?1:s)*(Lg.out==null?8:Lg.out)+(Lg.fy||0)),m3.mul(m3.rz((ownL?1:s)*(Lg.rl||0)),m3.rx(Lg.tip||0)));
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
/* ---- passagem suave entre duas poses resolvidas: gira cada osso em relação ao pai, sem encolher membros ---- */
const PAI={pelvis:null,spine:'pelvis',chest:'spine',neck:'chest',head:'neck'};for(const s of['L','R']){PAI['clav'+s]='chest';PAI['uarm'+s]='chest';PAI['farm'+s]='uarm'+s;PAI['hand'+s]='farm'+s;for(const i of[2,3,4,5]){PAI['f'+i+1+s]='hand'+s;PAI['f'+i+2+s]='f'+i+1+s;PAI['f'+i+3+s]='f'+i+2+s}PAI['thumb'+s]='hand'+s;PAI['thigh'+s]='pelvis';PAI['shank'+s]='thigh'+s;PAI['foot'+s]='shank'+s}
const ORD=Object.keys(PAI);
function qde(m){const[a,b,c]=m,t=a[0]+b[1]+c[2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}return q}
function mde(q){const l=Math.hypot(...q)||1,[x,y,z,w]=q.map(v=>v/l);return[[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]]}
function qsl(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(d<0){b=b.map(v=>-v);d=-d}if(d>.9995)return a.map((v,i)=>v+(b[i]-v)*t);const o=Math.acos(d),s=Math.sin(o),x=Math.sin((1-t)*o)/s,y=Math.sin(t*o)/s;return a.map((v,i)=>v*x+b[i]*y)}
function local(P){const L={};for(const n of ORD){const p=PAI[n],R=P.B[n][0],O=P.O[n];if(!p)L[n]=[qde(R),O[1],O[0]];else{const T=m3.tr(P.B[p][0]);L[n]=[qde(m3.mul(T,R)),m3.app(T,v3.sub(O[1],P.O[p][1])),O[0]]}}return L}
/* braço que sai de uma pose e chega em outra: mistura ombro, cotovelo e punho na articulação, pelo caminho mais curto.
   Misturar só a direção do antebraço fazia ele rodar sobre si mesmo quando o destino é quase oposto ao começo. */
const ORDB=ORD.filter(n=>/^(clav|uarm|farm|hand|thumb|f\d\d)/.test(n));
function solve(q){
  const z=q.bm;if(!z)return resolve1(q);if(!(z.k>0))return resolve1({...q,...z.a});const Pb=resolve1({...q,...z.b});if(z.k>=1)return Pb;
  const P=resolve1({...q,...z.a}),a=local(P),b=local(Pb),km=Math.pow(z.k,1.4),H={};for(const s of['L','R'])H[s]=m3.tr(P.B['hand'+s][0]);
  for(const n of ORDB){const p=PAI[n],k=/^(hand|thumb|f\d)/.test(n)?km:z.k,Rp=P.B[p][0],R=m3.mul(Rp,mde(qsl(a[n][0],b[n][0],k))),o=v3.add(P.O[p][1],m3.app(Rp,v3.lerp(a[n][1],b[n][1],k)));P.B[n]=[R,v3.sub(o,m3.app(R,a[n][2]))];P.O[n]=[a[n][2],o]}
  for(const s of['L','R']){const R=m3.mul(P.B['hand'+s][0],H[s]),G=v3.sub(P.J['G'+s],P.J['W'+s]);P.J['S'+s]=P.O['uarm'+s][1];P.J['E'+s]=P.O['farm'+s][1];P.J['W'+s]=P.O['hand'+s][1];P.J['G'+s]=v3.add(P.J['W'+s],m3.app(R,G));for(const k of['g','m','h'])P.J[k+s]=m3.app(R,P.J[k+s])}
  return P}
const ATR={spine:.05,chest:.10,neck:.16,head:.22,clav:.10,uarm:.14,farm:.22,hand:.28,thumb:.32};
const suave=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
function entre(A,B,k){const o={B:{}},W={};for(const n of ORD){const t=suave(k*1.34-(ATR[n]||ATR[n.slice(0,-1)]||(n[0]==='f'&&n.length===4?.34:0))),p=PAI[n],a=A[n],b=B[n],Rl=mde(qsl(a[0],b[0],t)),off=v3.lerp(a[1],b[1],t),R=p?m3.mul(W[p][0],Rl):Rl,o1=p?v3.add(W[p][1],m3.app(W[p][0],off)):off;W[n]=[R,o1];o.B[n]=[R,v3.sub(o1,m3.app(R,a[2]))]}return o}
/* ================= WebGL =================
   Por quadro: sombra (mapa de profundidade) -> brilho (1/3 da resolução, desfocado) -> reflexo no piso, piso, corpo e equipamento -> brilho por cima. */
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 p;layout(location=1) in vec2 t;layout(location=2) in float k;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in uint mi;layout(location=6) in float mw;layout(location=7) in vec3 nn;
uniform mat4 VP;uniform mat4 B[NBONES];uniform float AC[18];uniform float resp;uniform vec3 lo,hi;out vec3 c0,c1,c2,vp,bp,ns;out vec2 uv;out float kd,dh;
void main(){vec3 b=lo+p*(hi-lo);
 /* volume: o músculo que trabalha engrossa no meio; o peito e a barriga respiram */
 float tr=1.-smoothstep(.165,.215,abs(b.x));float e1=(b.y-1.29)/.115,e2=(b.y-1.09)/.095;
 dh=mw*AC[mi]+resp*tr*(exp(-e1*e1)*(.35+.65*smoothstep(-.05,.07,b.z))*.0085+exp(-e2*e2)*smoothstep(.0,.08,b.z)*.0050);
 vec4 q=vec4(b+nn*dh,1.);mat4 m=B[bi.x]*bw.x+B[bi.y]*bw.y+B[bi.z]*bw.z+B[bi.w]*bw.w;vec4 w=m*q;vp=w.xyz;bp=b;ns=nn;uv=t;kd=k;c0=m[0].xyz;c1=m[1].xyz;c2=m[2].xyz;gl_Position=VP*w;}`.replace('NBONES',window.BODY.bones.length);
/* luz de estúdio, sombra suave e ambiente, usados pelo corpo e pelos equipamentos */
const LUZ=`
uniform highp sampler2DShadow ts;uniform mat4 LM;uniform vec3 KL,rim;uniform float sombra;
float som(vec3 P,vec3 n,float r){if(sombra<.5)return 1.;vec4 q=LM*vec4(P+n*.007,1.);vec3 s=q.xyz*.5+.5;s.z-=.0012;if(min(s.x,s.y)<.01||max(s.x,s.y)>.99)return 1.;float a=6.2831*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),k=0.;
 for(int i=0;i<8;i++){float t=sqrt((float(i)+.5)/8.),h=a+float(i)*2.39996;k+=texture(ts,vec3(s.xy+vec2(cos(h),sin(h))*t*r,s.z));}return k*.125;}
const vec3 L2=vec3(-.843,.298,-.447),L3=vec3(.852,.150,-.501);
vec3 estudio(vec3 r,float ro){float u=r.y*.5+.5;vec3 e=mix(vec3(.015,.03,.04),vec3(.20,.27,.31),u*u);float w=.10+.55*ro;
 e+=vec3(1.,.96,.90)*smoothstep(.97-w,.99,dot(r,KL))*(2.6-1.7*ro);e+=rim*smoothstep(.96-w,1.,dot(r,L2))*(1.5-.8*ro);e+=rim*smoothstep(.96-w,1.,dot(r,L3))*(.8-.4*ro);return e;}
vec3 filme(vec3 c){c*=1.06;vec3 x=max(c-.004,0.);x=x*(6.2*x+.5)/(x*(6.2*x+1.7)+.06);return mix(pow(clamp(c,0.,1.),vec3(1./2.2)),x,.62);}
`;
const FS=`#version 300 es
precision highp float;precision highp int;in vec3 c0,c1,c2,vp,bp,ns;in vec2 uv;in float kd,dh;uniform vec3 eye,hot;uniform float H[18],H2[18];uniform sampler2D tc,tn,ta,ti;uniform float time,pronto,agua,pis,ato,bri,espelho;uniform vec2 olho;uniform int modo;out vec4 o;`+LUZ+`
vec2 mk(){vec2 s=uv*1024.-.5;ivec2 i=ivec2(floor(s));vec2 f=fract(s),a=vec2(0.);for(int k=0;k<4;k++){ivec2 d=ivec2(k&1,k>>1);int id=int(texelFetch(ti,clamp(i+d,ivec2(0),ivec2(1023)),0).r*255.+.5);float w=(d.x==1?f.x:1.-f.x)*(d.y==1?f.y:1.-f.y);if(id<18)a+=w*vec2(H[id],H2[id]);}return a;}
void main(){
 vec2 h=mk();float m=modo==3?0.:modo==0?smoothstep(-.0012,.0012,bp.x):modo==1?1.:clamp(max(h.x,h.y*.62)*1.15,0.,1.);m*=pronto;
 float on=clamp(h.x,0.,1.),lv=0.,dl=0.;
 if(modo==3){float w=.010*sin(bp.x*17.+time*2.1)+.007*sin(bp.z*31.-time*1.7+bp.x*9.);lv=agua*1.80+w-bp.y;dl=exp(-abs(lv)*130.)*step(.002,agua);}
 vec3 v=normalize(eye-vp);vec3 nm=texture(tn,uv,mix(2.2,-.4,m)).xyz*2.-1.;vec3 no=mix(mix(normalize(ns),nm,.62),nm,max(m,1.-pronto*1.));vec3 ey=vec3(sign(bp.x)*.030,1.668,.108);
 float palp=0.;if(kd>.5){no=normalize(bp-ey);float yy=bp.y-ey.y;palp=max(smoothstep(-.0006,.0006,yy-mix(.0071,-.0068,pis)),smoothstep(.0006,-.0006,yy-mix(-.0085,-.0058,pis)));}
 if(pronto<.5&&kd<.5)no=normalize(ns);
 vec3 n=normalize(c0*no.x+c1*no.y+c2*no.z);
 { /* o volume novo também entorta a luz */ vec3 px=dFdx(vp),py=dFdy(vp),rx=cross(py,n),ry=cross(n,px);float dt=dot(px,rx);if(abs(dt)>1e-12){vec3 g=(rx*dFdx(dh)+ry*dFdy(dh))/dt;n=normalize(n-clamp(g,-.6,.6)*.8);}}
 float ao=mix(1.,texture(ta,uv).r,kd>.5?0.:1.);vec3 E=normalize(eye-vec3(0.,.9,0.));
 float nv=max(dot(n,v),0.),fr=pow(1.-nv,3.);
 /* pulso de energia que corre pelas fibras quando o músculo contrai */
 vec3 tx=pow(texture(tc,uv,-.5).rgb,vec3(2.2));float fib=dot(tx,vec3(.45,.3,.25)),pul=pow(.5+.5*sin(bp.y*34.+fib*9.-time*5.),6.);
 vec3 ard=modo==2?hot*on*(ato*(.10+.34*fr+.55*pul*fib)+.05):modo==0||modo==1?hot*on*m*.05:vec3(0.);
 if(bri>.5){vec3 g=ard*1.9+rim*(pow(max(dot(n,L2)*.5+.5,0.),3.)+.5*pow(max(dot(n,L3)*.5+.5,0.),3.))*fr*.55*ao+vec3(.35,.90,1.)*dl*1.3;o=vec4(g,1.);return;}
 vec3 mus=tx*(modo==2?1.06:mix(.82,1.22,clamp(h.y+h.x,0.,1.)));mus=mix(mus,mus*mus*1.5+mus*.12,.42);vec3 pele=vec3(.088,.102,.118);
 vec3 c=mix(pele,mus,m);float ro=mix(.62,.34,m),sg=mix(.75,1.,m);vec3 ab=mix(vec3(.18,.20,.23),vec3(.42,.15,.10),m);
 if(kd>.5){vec2 g=(bp-ey).xy-olho;float r=length(g),an=atan(g.y,g.x);vec3 iris=mix(vec3(.05,.12,.15),vec3(.22,.42,.48),smoothstep(.0022,.0052,r)*(.7+.3*sin(an*21.)));
  vec3 q=mix(vec3(.62,.61,.58),iris*.75,1.-smoothstep(.0055,.0063,r));q=mix(q,vec3(.003),1.-smoothstep(.0023,.0029,r));q*=.45+.55*smoothstep(.0110,.0040,abs(bp.y-ey.y+.001));
  c=mix(q,mix(pele,vec3(.30,.05,.04),m)*.85,palp);ro=mix(.03,.5,palp);ab=vec3(.1);m*=palp;}
 float nl=dot(n,KL),s=som(vp,n,.0018);s=mix(s,min(s,smoothstep(-.05,.25,nl)+.35),.5);
 vec3 dif=max((nl+ab)/(1.+ab),0.);dif=dif*dif*(.62+.38*dif)+dif*.10;
 float cav=mix(1.,ao,.85);
 vec3 lit=vec3(1.,.965,.92)*dif*mix(vec3(.10,.12,.14),vec3(1.),s)*2.75*mix(.60,1.,ao)+mix(vec3(.030,.065,.085),vec3(.24,.34,.40),n.y*.5+.5)*.92*cav*cav+pow(max(dot(n,E),0.),2.)*vec3(.075,.095,.11)*cav;
 vec3 R=reflect(-v,n);float F=.04+.96*pow(1.-nv,5.)*(1.-ro*.7);vec3 hv=normalize(KL+v);float a2=ro*ro*ro*ro+.0006,nh=max(dot(n,hv),0.),dn=nh*nh*(a2-1.)+1.;
 vec3 sp=estudio(R,ro)*F*cav*sg*mix(.45,1.,s)*1.15+vec3(1.,.97,.93)*min(a2/(3.1416*dn*dn),30.)*.045*max(nl,0.)*s*cav;
 float r2=pow(max(dot(n,L2)*.5+.5,0.),2.4)*fr,r3=pow(max(dot(n,L3)*.5+.5,0.),2.4)*fr;
 vec3 col=c*lit+sp+rim*(r2*1.05+r3*.55)*mix(.4,1.,ao);
 if(modo==3){float w=smoothstep(-.003,.004,lv),lum=dot(col,vec3(.3,.5,.2)),fu=clamp(lv/.9,0.,1.);float ca=pow(.5+.5*sin(bp.y*26.-time*1.3+3.*sin(bp.x*13.+time*.8)+2.*sin(bp.z*15.)),6.);
  float bo=0.;for(int i=0;i<3;i++){float f=float(i);vec2 z=vec2(bp.x*22.+f*3.7+bp.z*9.,bp.y*22.-time*(1.1+f*.45));vec2 id=floor(z);vec2 q=fract(z)-.5-.28*vec2(sin(id.y*7.1+id.x*3.3+f),cos(id.x*5.7+id.y*2.9));float r=.07+.08*fract(sin(dot(id,vec2(12.9,78.2))+f)*43.);bo+=step(.55,fract(sin(dot(id,vec2(39.3,11.1))+f*9.)*71.))*(smoothstep(r,r-.03,length(q))-.7*smoothstep(r-.02,r-.06,length(q)));}
  vec3 ag=mix(vec3(.09,.70,.94),vec3(.02,.19,.55),fu)*(.30+lum*1.8)+vec3(.20,.75,1.)*(fr*.55+ca*.10*(1.-fu)+bo*.20);
  col=mix(col*vec3(.66,.74,.80),ag+sp*.5,w)+vec3(.45,.95,1.)*dl;}
 col+=ard;col=filme(col);
 if(espelho>.5){float a=.34*exp(-vp.y*2.6);o=vec4(col*a,a);}else o=vec4(col,1.);}`;
const VP_=`#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat4 VP,M;out vec3 vn,vp;
void main(){vec4 w=M*vec4(p,1.);vp=w.xyz;mat3 m=mat3(M);vec3 s=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));vn=m*(n/s);gl_Position=VP*w;}`;
const FP_=`#version 300 es
precision highp float;in vec3 vn,vp;uniform vec3 eye,col,emi;uniform float bri,espelho,fosco;out vec4 o;`+LUZ+`
void main(){if(bri>.5){o=vec4(emi,1.);return;}vec3 n=normalize(vn),v=normalize(eye-vp);if(dot(n,v)<0.)n=-n;float nl=dot(n,KL),s=som(vp,n,.0018),nv=max(dot(n,v),0.),fr=pow(1.-nv,3.);
 float k=max((nl+.16)/1.16,0.);vec3 amb=mix(vec3(.06,.11,.13),vec3(.30,.40,.44),n.y*.5+.5);float ro=mix(.30,.75,fosco),chao=smoothstep(-.02,.30,vp.y)*.35+.65;
 vec3 c=col*(vec3(1.,.95,.88)*k*k*mix(.10,1.,s)*1.9+amb*chao*.7)+estudio(reflect(-v,n),ro)*(.035+.40*pow(1.-nv,5.)+.55*col*(1.-fosco))*mix(.4,1.,s)+rim*fr*pow(max(dot(n,L2)*.5+.5,0.),2.)*.55+emi*.9;
 c=filme(c);if(espelho>.5){float a=.30*exp(-vp.y*2.6);o=vec4(c*a,a);}else o=vec4(c,1.);}`;
const VF=`#version 300 es
precision highp float;layout(location=0) in vec3 p;uniform mat4 VP;uniform vec3 cen;uniform float R;out vec2 q;out vec3 vp;void main(){q=p.xz;vp=vec3(p.x*R+cen.x,0.,p.z*R+cen.z);gl_Position=VP*vec4(vp,1.);}`;
const FF=`#version 300 es
precision highp float;in vec2 q;in vec3 vp;uniform vec3 trim;uniform float time,ring,bri;uniform vec4 CT[8];out vec4 o;`+LUZ+`
float ln(float d,float w){float a=fwidth(d)*1.1;return (1.-smoothstep(w,w+a,abs(d)))*min(1.,w*2.2/max(a,1e-5)+.30);}
void main(){float r=length(q),a=atan(q.y,q.x);float g=smoothstep(.98,.05,r);float x=0.,y=0.;
 x+=ln(r-.93,.0022)*.8;x+=ln(r-.70,.0018)*.55;x+=ln(r-.47,.0018)*.45;x+=ln(r-.24,.0018)*.35;
 float t1=fract((a+time*.10)/6.28318*3.);y+=(1.-smoothstep(.0075,.0085+fwidth(r),abs(r-.865)))*smoothstep(.0,.004,t1)*(1.-smoothstep(.30,.304,t1));
 float t2=fract((a-time*.16)/6.28318*2.);y+=(1.-smoothstep(.004,.005+fwidth(r),abs(r-.585)))*smoothstep(.0,.004,t2)*(1.-smoothstep(.17,.174,t2))*.9;
 float tk=abs(fract(a*72./6.28318)-.5);x+=step(.905,r)*step(r,.93)*smoothstep(.40,.46,tk)*.7;float tm=abs(fract(a*12./6.28318)-.5);x+=step(.665,r)*step(r,.70)*smoothstep(.465,.485,tm)*.8;
 float cr=min(abs(q.x),abs(q.y));x+=ln(cr,.0014)*step(.24,r)*step(r,.99)*.45;
 float sw=fract((a+time*.35)/6.28318);g*=.55+.9*pow(sw,6.);float bd=smoothstep(1.,.94,r);
 if(bri>.5){o=vec4((rim*x*.45+trim*y*.8)*ring*bd,1.);return;}
 float oc=0.;for(int i=0;i<8;i++){vec2 d=vp.xz-CT[i].xy;oc+=CT[i].w*exp(-dot(d,d)/(CT[i].z*CT[i].z));}oc=clamp(oc,0.,.85);
 float s=som(vp,vec3(0.,1.,0.),.0070);float dk=1.-(1.-oc)*mix(.42,1.,s);dk*=smoothstep(1.02,.60,r);
 vec3 col=rim*(g*.5+x*(1.-dk*.7))+trim*y*(1.-dk*.5);float al=clamp(g*.30*(1.-dk)+(x*.75*(1.-dk*.6)+y)*ring,0.,.95)*bd;
 col=col/max(max(col.r,max(col.g,col.b)),1.);
 /* escurece por baixo e acende por cima, já multiplicado pela opacidade */
 float ta=clamp(dk*.80,0.,1.);vec3 pm=vec3(.0,.008,.012)*ta;o=vec4(pm*(1.-al)+col*al,ta*(1.-al)+al);}`;
const VE=`#version 300 es
precision highp float;layout(location=0) in vec4 s;uniform mat4 VP;uniform float time,px;out float al;
void main(){float t=fract(s.w+time*(.030+.04*s.y));vec3 p=vec3(s.x*1.25+.10*sin(time*.6+s.w*40.),t*2.35,s.z*1.05+.08*cos(time*.5+s.y*30.));gl_Position=VP*vec4(p,1.);gl_PointSize=px*(3.+9.*s.y*s.y)/gl_Position.w;al=smoothstep(0.,.12,t)*(1.-smoothstep(.55,1.,t))*(.65+.35*sin(time*3.+s.w*60.));}`;
const FE=`#version 300 es
precision highp float;in float al;uniform vec3 hot;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;float g=max(0.,1.-r);float a=min(1.,g*g*1.5)*al;o=vec4(mix(hot,vec3(.85,1.,1.),g*g)*a,a);}`;
const VQ=`#version 300 es
precision highp float;layout(location=0) in vec3 p;out vec2 u;void main(){u=p.xz*.5+.5;gl_Position=vec4(p.xz,0.,1.);}`;
/* desfoque em uma direção e, no fim, soma dos dois tamanhos de brilho */
const FQ=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D a,b;uniform vec2 d;uniform float fim;out vec4 o;
void main(){if(fim>.5){vec3 c=texture(a,u).rgb*.85+texture(b,u).rgb*1.05;float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5;c=max(c+n*.004*step(.004,c.r+c.g+c.b),0.);c=1.-exp(-c*1.25);o=vec4(c,max(c.r,max(c.g,c.b)));return;}
 vec3 c=texture(a,u).rgb*.2270;c+=(texture(a,u+d*1.3846).rgb+texture(a,u-d*1.3846).rgb)*.3162;c+=(texture(a,u+d*3.2308).rgb+texture(a,u-d*3.2308).rgb)*.0703;o=vec4(c,1.);}`;
const FN=`#version 300 es
precision mediump float;void main(){}`;
function mat(R,t){return[R[0][0],R[0][1],R[0][2],0,R[1][0],R[1][1],R[1][2],0,R[2][0],R[2][1],R[2][2],0,t[0],t[1],t[2],1]}
function mul4(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function persp(f,as,n,fa){const t=1/Math.tan(f/2);return[t/as,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]}
const orto=(r,n,f)=>[1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];
function look(e,c){const z=v3.norm(v3.sub(e,c)),x=v3.norm(v3.cross([0,1,0],z)),y=v3.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-v3.dot(x,e),-v3.dot(y,e),-v3.dot(z,e),1]}
const ESP=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);
/* quanto cada músculo engrossa na contração, em metros */
const VOL={peitoral:.0085,ombro:.0070,ombro_post:.0055,trapezio:.0060,dorsal:.0070,costas_medias:.0055,lombar:.0045,abdomen:.0030,obliquos:.0035,biceps:.0120,triceps:.0085,antebraco:.0050,gluteos:.0085,quadriceps:.0095,posterior:.0085,adutores:.0060,panturrilha:.0085};
const VOLA=window.BODY.mus.map(m=>VOL[m]||0);
const TS=1024;
let bytes=null;
function data(){if(bytes)return bytes;const s=atob(window.BODY.b64);const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return bytes=a.buffer}

class Avatar{
  constructor(canvas){
    this.c=canvas;this.ok=false;this.t0=performance.now();this.time=0;this.phase=0;this.playing=true;this.speed=1;
    this.cam={az:55,el:10,d:3.4,c:[0,.95,0]};this.H=new Float32Array(18);this.H2=new Float32Array(18);this.AC=new Float32Array(18);this.ex=null;this.drag=null;this.ring=1;
    this.rim=[.16,.86,1.];this.hot=[1.,.20,.10];this.trim=[.62,.95,1.];this.modo=2;this.pronto=0;this.agua=0;this.aguaAlvo=0;this.mt=1;
    this.resp=0;this.rf=0;this.ato=.8;this.pis=0;this.pt=2;this.olho=[0,0];this.va=0;this.ve=0;this.q=2;this.ms=0;this.nq=0;this.calmo=false;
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
    const gl=this.gl=this.c.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl){this.ok=false;return}
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(x));return x};
    const pg=(a,b)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,b));gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}
      gl.useProgram(p);for(const[k,i]of[['tc',0],['tn',1],['ta',2],['ti',3],['ts',4],['a',5],['b',6]])if(u[k])gl.uniform1i(u[k],i);return{p,u}};
    this.pb=pg(VS,FS);this.pp=pg(VP_,FP_);this.pf=pg(VF,FF);this.pe=pg(VE,FE);this.sb=pg(VS,FN);this.sp=pg(VP_,FN);this.pq=pg(VQ,FQ);
    { /* mapa de sombra */
      const t=this.tS=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,TS,TS,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      this.fS=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fS);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
      this.temS=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);this.bl=null}
    const M=window.BODY,buf=data(),n=M.n;
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,0,M.fo),gl.STATIC_DRAW);
    for(let i=0;i<8;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,6,0);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,4,n*6);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,4,n*10);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,4,n*14);gl.vertexAttribPointer(2,1,gl.UNSIGNED_BYTE,true,1,n*18);
    gl.vertexAttribIPointer(5,1,gl.UNSIGNED_BYTE,1,n*19);gl.vertexAttribPointer(6,1,gl.UNSIGNED_BYTE,true,1,n*20);gl.vertexAttribPointer(7,3,gl.BYTE,true,3,n*21);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(buf,M.fo),gl.STATIC_DRAW);this.ni=M.t*3;
    this.gx={};
    /* texturas: entram quando terminam de abrir; até lá o corpo aparece cinza */
    this.tex={};let falta=4;const an=gl.getExtension('EXT_texture_filter_anisotropic');this.pronto=0;
    this.carrega=Promise.all(['cor','nor','ao','id'].map(k=>new Promise(res=>{const t=this.tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(k==='id'?[0,0,0,255]:[128,128,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      const im=new Image();im.onload=()=>{if(gl.isContextLost())return res();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);const max=gl.getParameter(gl.MAX_TEXTURE_SIZE);void max;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
        if(k==='id'){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)}else{gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}
        if(!--falta){this.pronto=1;if(!this.raf&&this.on)this.draw()}res()};im.onerror=()=>res();im.src=M.tex[k]})));
    const geo=this.geo=(P,N,Ix)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);[[P,0],[N,1]].forEach(([a,l])=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(Ix),gl.STATIC_DRAW);return{va,n:Ix.length}};
    { /* caixa */
      const P=[],N=[],X=[],b=.5;const face=(n,u,w)=>{const k=P.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(let i=0;i<3;i++)P.push(n[i]*b+u[i]*s*b+w[i]*t*b);N.push(...n)}X.push(k,k+1,k+2,k,k+2,k+3)};
      face([0,0,1],[1,0,0],[0,1,0]);face([0,0,-1],[-1,0,0],[0,1,0]);face([1,0,0],[0,0,-1],[0,1,0]);face([-1,0,0],[0,0,1],[0,1,0]);face([0,1,0],[1,0,0],[0,0,-1]);face([0,-1,0],[1,0,0],[0,0,1]);this.gBox=geo(P,N,X)}
    { const P=[],N=[],X=[],S=40;for(let i=0;i<=S;i++){const a=i/S*6.283185,c=Math.cos(a),s=Math.sin(a);P.push(c,0,s,c,1,s);N.push(c,0,s,c,0,s)}for(let i=0;i<S;i++){const k=i*2;X.push(k,k+1,k+2,k+1,k+3,k+2)}
      for(const y of[0,1]){const k=P.length/3;P.push(0,y,0);N.push(0,y*2-1,0);for(let i=0;i<=S;i++){const a=i/S*6.283185;P.push(Math.cos(a),y,Math.sin(a));N.push(0,y*2-1,0)}for(let i=0;i<S;i++)X.push(k,k+1+i,k+2+i)}this.gCyl=geo(P,N,X)}
    { const P=[],N=[],X=[],A=14,Bn=20;for(let i=0;i<=A;i++)for(let j=0;j<=Bn;j++){const t=i/A*Math.PI,f=j/Bn*6.283185,x=Math.sin(t)*Math.cos(f),y=Math.cos(t),z=Math.sin(t)*Math.sin(f);P.push(x,y,z);N.push(x,y,z)}for(let i=0;i<A;i++)for(let j=0;j<Bn;j++){const k=i*(Bn+1)+j;X.push(k,k+1,k+Bn+1,k+1,k+Bn+2,k+Bn+1)}this.gSph=geo(P,N,X)}
    { const P=[-1,0,-1,1,0,-1,1,0,1,-1,0,1];this.gFloor=geo(P,[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3])}
    {this.vE=gl.createVertexArray();gl.bindVertexArray(this.vE);const A=[];let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<34;i++)A.push(r()*2-1,r(),r()*2-1,r());const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)}
    gl.bindVertexArray(null);this.ok=true;
  }
  /* última pose mostrada, ponto de partida da próxima passagem */
  guarda(P,Q){if(Q===P)this.fonte=P;else this.fonte={mist:Q};}
  get ult(){const f=this.fonte;if(!f)return null;if(!f.mist)return local(f);const O={};/* interrompeu no meio: recalcula os pivôs */const B=f.mist.B;for(const n of ORD){const o0=this.o0[n];O[n]=[o0,v3.add(m3.app(B[n][0],o0),B[n][1])]}return local({B,O})}
  input(){
    const c=this.c;let px,py,mv,ut;
    c.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;mv=0;ut=e.timeStamp;this.va=this.ve=0;this.drag=e.pointerId;c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(this.drag!==e.pointerId)return;const dx=e.clientX-px,dy=e.clientY-py,dt=Math.max(4,e.timeStamp-ut)/1000;ut=e.timeStamp;px=e.clientX;py=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);this.cam.az-=dx*.6;this.cam.el=Math.max(-4,Math.min(55,this.cam.el+dy*.3));this.va+=(-dx*.6/dt-this.va)*.4;this.ve+=(dy*.3/dt-this.ve)*.4;this.goal=null});
    const up=e=>{if(this.drag===e.pointerId){this.drag=null;if(e.timeStamp-ut>90||this.calmo)this.va=this.ve=0;this.va=Math.max(-420,Math.min(420,this.va));this.ve=Math.max(-120,Math.min(120,this.ve));if(mv<6&&this.onTap)this.onTap()}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{this.drag=null;this.va=this.ve=0});
    c.addEventListener('keydown',e=>{const k={ArrowLeft:-12,ArrowRight:12}[e.key];if(k){this.cam.az+=k;this.goal=null;e.preventDefault()}});
  }
  /* exercício: {a,b,(c),t:[desc,pausa,sobe,pausa],cam,eq} */
  setExercise(p,instant,fica){if(!instant&&!fica&&p&&this.volta===p)return;/* a reação termina sozinha e volta para cá */if(!fica)this.volta=this.fila=null;if(p===this.ex&&!instant)return;if(!instant&&this.ult){this.de=this.ult;this.mt=0}else{this.de=null;this.mt=1;this.dd=null}this.ex=p;this.phase=0;this.flex=null;if(p&&p.flex){this.flex=new Float32Array(18);for(const k in p.flex)this.flex[window.BODY.mus.indexOf(k)]=p.flex[k]}if(p&&p.cam&&!fica){const c=p.cam;this.home={az:c.az,el:c.el==null?9:c.el,d:c.d||3.3,c:c.c||[0,.9,0]};if(instant||!this.goalOnce){this.cam={...this.home,c:[...this.home.c]};this.goalOnce=1}else{const x=((this.cam.az-this.home.az+540)%360)-180;this.cam.az=this.home.az+x;this.goal=this.home}}}
  /* reação curta (acenar, beber água...): toca uma vez e volta para a pose anterior */
  reage(p){if(!p||!this.ok||this.calmo||!this.ex||!this.ex.vivo&&!this.volta||this.ex===p)return false;if(this.volta){this.fila=p;return true}/* uma de cada vez, sem cortar o gesto no meio */const b=this.ex;this.setExercise(p,false,true);this.volta=b;return true}
  view(az){this.goal={...this.home,az}}
  setMuscles(prim,sec){this.H.fill(0);this.H2.fill(0);const N=window.BODY.mus;const put=(A,l,v)=>(l||[]).forEach(x=>{const i=N.indexOf(x);if(i>=0)A[i]=v});put(this.H2,sec,1);put(this.H,prim,1);(prim||[]).forEach(x=>this.H2[N.indexOf(x)]=0)}
  setHeat(map){this.H.fill(0);this.H2.fill(0);const N=window.BODY.mus;for(const k in map){const i=N.indexOf(k);if(i<0)continue;const v=Math.max(0,Math.min(1,map[k]));this.H[i]=v>.5?(v-.5)*2*.85:0;this.H2[i]=Math.min(1,v*2)}}
  poseAt(ph){ /* ph 0..1 ao longo da repetição */
    const e=this.ex;if(!e)return{q:{},lab:0};
    if(e.fn)return{q:e.fn(ph,this.time,this),lab:0};
    const T=e.t||[2,.3,1.2,.3],S=T.reduce((a,b)=>a+b,0);let x=ph*S,i=0;while(i<3&&x>T[i]){x-=T[i];i++}
    /* desce em velocidade constante, sem despencar; sobe forte e perde um pouco de velocidade no meio, como numa série de verdade */
    const k=T[i]?x/T[i]:1,w=i===0?rampa(k,.24,.30):i===1?1:i===2?1-suaveSubida(k):0;let q;
    if(e.m)q=w<.5?mix(e.a,e.m,w*2):mix(e.m,e.b,w*2-1);else q=mix(e.a,e.b,w);
    return{q,lab:i,w};
  }
  /* respiração, piscadas, olhar e esforço do músculo */
  vida(dt){
    const e=this.ex||{},t=this.time;let alvo,k=dt*6;
    if(e.t){alvo=this.w==null?0:this.w*2-1}else{this.rf+=dt*(e.resp||.24);const f=this.rf%1;alvo=f<.42?-Math.cos(f/.42*Math.PI):Math.cos((f-.42)/.58*Math.PI);alvo*=e.fundo||.8;k=1}
    this.resp+=(alvo-this.resp)*Math.min(1,k);
    const at=e.t?[.55,.72,1,.32][this.lab||0]:e.vivo?.3:.5+.18*Math.sin(t*2.2);this.ato+=(at-this.ato)*(1-Math.exp(-dt*6));
    /* a pose de força enche e solta o músculo aos poucos */
    const fl=this.fl||(this.fl=new Float32Array(18)),fm=1-Math.exp(-dt*(this.flex?4:6)),fo=this.ex&&this.ex.uma?smooth(.08,.40,this.phase)*(1-smooth(.62,.92,this.phase)):1;for(let i=0;i<18;i++)fl[i]+=((this.flex?this.flex[i]*fo:0)-fl[i])*fm;
    this.pt-=dt;if(this.pt<-.17)this.pt=1.6+Math.random()*3.8;const b=this.pt<0?Math.sin(Math.min(1,-this.pt/.17)*Math.PI):0,base=typeof e.pis==='function'?e.pis(this.phase,t):e.pis||0;this.pis+=(Math.max(base,b)-this.pis)*(b?1:1-Math.exp(-dt*7));
    if((this.os=(this.os||0)-dt)<0){this.os=.7+Math.random()*2.2;this.od=[(Math.random()-.5)*.0022,(Math.random()-.5)*.0012]}
  }
  loop(now){this.raf=requestAnimationFrame(this.loop);const real=now-this.last,dt=Math.min(.05,real/1000);this.last=now;this.time+=dt;this.kd=1-Math.exp(-dt*6.5);if(this.mt<1)this.mt=Math.min(1,this.mt+dt/.95);
    /* se o aparelho não acompanha, tira os efeitos caros em vez de travar */
    if(real<250&&!Motor.fixa){this.ms+=(real-this.ms)*.05;if(++this.nq>90&&this.ms>38&&this.q>0){this.q--;this.nq=0;this.ms=16}}
    this.agua+=(this.aguaAlvo-this.agua)*(1-Math.exp(-dt*2.2));if(this.rimAlvo)this.rim=v3.lerp(this.rim,this.rimAlvo,1-Math.exp(-dt*2));
    this.vida(dt);
    if(this.ex&&this.playing&&!this.still){const T=this.ex.per||(this.ex.t||[2,.3,1.2,.3]).reduce((a,b)=>a+b,0),n=this.phase+dt*this.speed/T;if(this.ex.uma&&n>=1){this.phase=.999;const v=this.volta,f=this.fila;if(v){this.volta=this.fila=null;this.setExercise(v,false,true);if(f)this.reage(f)}}else this.phase=n%1}
    if(this.drag==null&&(this.va||this.ve)){this.cam.az+=this.va*dt;this.cam.el=Math.max(-4,Math.min(55,this.cam.el+this.ve*dt));const f=Math.exp(-dt*3.4);this.va*=f;this.ve*=f;if(Math.abs(this.va)<1.5)this.va=this.ve=0}
    if(this.goal){const g=this.goal,k=1-Math.exp(-dt*5.5);let da=((g.az-this.cam.az+540)%360)-180;this.cam.az+=da*k;this.cam.el+=(g.el-this.cam.el)*k;this.cam.d+=(g.d-this.cam.d)*k;this.cam.c=v3.lerp(this.cam.c,g.c,k);if(Math.abs(da)<.2&&Math.abs(g.d-this.cam.d)<.004)this.goal=null}
    this.draw()}
  /* alvos do brilho: três texturas pequenas */
  brilho(w,h){const gl=this.gl,W=Math.max(8,Math.round(w/3)),H=Math.max(8,Math.round(h/3));if(this.bl&&this.bl.W===W&&this.bl.H===H)return this.bl;
    if(this.bl){for(const f of this.bl.f){gl.deleteFramebuffer(f.f);gl.deleteTexture(f.t)}gl.deleteRenderbuffer(this.bl.d)}
    const alvo=(x,y,d)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,x,y,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(d)gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);return{t,f,x,y}};
    const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);
    const x=Math.max(4,W>>1),y=Math.max(4,H>>1);this.bl={W,H,d,f:[alvo(W,H,d),alvo(W,H),alvo(x,y),alvo(x,y)]};return this.bl}
  draw(){
    const gl=this.gl;if(!this.ok||!gl)return;const Qd=Motor.fixa==null?this.q:Motor.fixa,c=this.c,dpr=Math.min(Qd>0?2:1.5,window.devicePixelRatio||1),w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);if(!w||!h)return;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    if(!this.raf){this.ato=this.ex&&this.ex.vivo?.3:.85}
    const st=this.poseAt(this.phase),P=solve(st.q);let Q=P;if(this.de&&this.mt<1)Q=entre(this.de,local(P),this.mt);else this.de=null;if(!this.o0){this.o0={};for(const n of ORD)this.o0[n]=P.O[n][0]}this.lab=st.lab;this.w=st.w;if(this.onPhase)this.onPhase(st.lab);
    const cm=this.cam,vv=this.ex&&this.ex.vivo&&!this.calmo&&this.raf?1:0,a=(cm.az+vv*3.2*Math.sin(this.time*.23))*D2R,e=(cm.el+vv*.8*Math.sin(this.time*.31))*D2R,asp=w/h,fov=30*D2R;const da_=this.fit?Math.max(this.fit,1.9/asp):cm.d*(asp<1.05?Math.min(1.55,1.05/asp):1);const dd=this.dd=this.dd==null||!this.raf?da_:this.dd+(da_-this.dd)*(this.kd==null?1:this.kd);
    const eye=v3.add(cm.c,[Math.sin(a)*Math.cos(e)*dd,Math.sin(e)*dd,Math.cos(a)*Math.cos(e)*dd]);
    const VPm=mul4(persp(fov,asp,.1,20),look(eye,cm.c));this.VPm=VPm;
    const E=v3.norm(v3.sub(eye,[0,.9,0])),RT=v3.norm([E[2],0,-E[0]]),KL=v3.norm([.231+E[0]*.341+RT[0]*.26,.78+E[1]*.341,.341+E[2]*.341+RT[2]*.26]);
    const prims=[];if(this.ex&&this.ex.eq&&(!this.de||this.mt>.72))this.ex.eq(kit(prims,this.resp,this.phase,this.de?this.mt:1),P,st);
    const Bm=new Float32Array(NB*16);window.BODY.bones.forEach((n,i)=>{const b=Q.B[n];Bm.set(mat(b[0],b[1]),i*16)});this.guarda(P,Q);
    const pv=n=>{const b=Q.B[n];return v3.add(m3.app(b[0],this.o0[n]),b[1])};
    /* volume dos músculos */
    const fx=this.raf?this.fl:this.flex,AC=this.AC;for(let i=1;i<18;i++)AC[i]=VOLA[i]*Math.min(1.1,(this.H[i]+this.H2[i]*.5)*this.ato+(fx?fx[i]:0));
    /* olhos acompanham quem está olhando */
    {const hd=Q.B.head,l=m3.app(m3.tr(hd[0]),v3.norm(v3.sub(eye,pv('head')))),s=this.od||[0,0],lim=(x,m)=>Math.max(-m,Math.min(m,x)),al=l[2]>.15?[lim(l[0]*.0145,.0042)+s[0],lim(l[1]*.0145,.0026)+s[1]]:s;this.olho=this.raf?v3.lerp([...this.olho,0],[...al,0],.28).slice(0,2):al}
    const pe=pv('pelvis');const LMv=mul4(orto(1.42,.5,6),look(v3.mad([pe[0]*.6,.72,pe[2]*.6],KL,3.2),[pe[0]*.6,.72,pe[2]*.6]));
    const ap=(o,u)=>{gl.uniform3fv(u.eye,o.eye);gl.uniform3fv(u.rim,this.rim);gl.uniform3fv(u.KL,KL);gl.uniformMatrix4fv(u.LM,false,LMv);gl.uniform1f(u.sombra,this.temS?1:0);gl.uniform1f(u.bri,o.bri||0);gl.uniform1f(u.espelho,o.esp||0)};
    const vert=(u,VPx)=>{gl.uniformMatrix4fv(u.VP,false,VPx);gl.uniformMatrix4fv(u.B,false,Bm);gl.uniform1fv(u.AC,AC);gl.uniform1f(u.resp,this.resp);gl.uniform3fv(u.lo,window.BODY.lo);gl.uniform3fv(u.hi,window.BODY.hi)};
    const body=o=>{const u=this.pb.u;gl.useProgram(this.pb.p);vert(u,o.VP);ap(o,u);gl.uniform1fv(u.H,this.H);gl.uniform1fv(u.H2,this.H2);gl.uniform3fv(u.hot,this.hot);gl.uniform1f(u.time,this.time);gl.uniform1f(u.pronto,this.pronto);gl.uniform1i(u.modo,this.modo);gl.uniform1f(u.agua,this.agua);gl.uniform1f(u.pis,this.pis);gl.uniform1f(u.ato,this.modo===2?this.ato:0);gl.uniform2fv(u.olho,this.olho);['cor','nor','ao','id'].forEach((k,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tex[k])});gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0)};
    const geoP=(u,fl)=>{for(const p of prims){if(fl&&p.ns)continue;const g=p.k==='b'?this.gBox:p.k==='c'?this.gCyl:p.k==='s'?this.gSph:this.gx[p.id]||(this.gx[p.id]=this.geo(...p.g()));gl.uniformMatrix4fv(u.M,false,p.m);if(!fl){gl.uniform3fv(u.col,p.c);gl.uniform1f(u.fosco,p.c.f==null?.8:p.c.f);gl.uniform3fv(u.emi,p.c.e||[0,0,0])}gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0)}};
    const props=o=>{if(!prims.length)return;const u=this.pp.u;gl.useProgram(this.pp.p);gl.uniformMatrix4fv(u.VP,false,o.VP);ap(o,u);geoP(u,0)};
    const piso=o=>{const u=this.pf.u;gl.useProgram(this.pf.p);gl.uniformMatrix4fv(u.VP,false,o.VP);ap(o,u);gl.uniform3fv(u.cen,(this.ex&&this.ex.floor)||[0,0,0]);gl.uniform1f(u.R,(this.ex&&this.ex.R)||1.15);gl.uniform3fv(u.trim,this.trim);gl.uniform1f(u.time,this.time);gl.uniform1f(u.ring,this.ring);gl.uniform4fv(u.CT,CT);gl.bindVertexArray(this.gFloor.va);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0)};
    const po=(VPx,hh)=>{const u=this.pe.u;gl.useProgram(this.pe.p);gl.uniformMatrix4fv(u.VP,false,VPx);gl.uniform1f(u.time,this.time);gl.uniform1f(u.px,hh/90);gl.uniform3fv(u.hot,this.rim);gl.bindVertexArray(this.vE);gl.drawArrays(gl.POINTS,0,34)};
    /* contato com o chão: escurece onde pés, joelhos, quadril e mãos encostam */
    const CT=new Float32Array(32);[['footL',.13,.09],['footR',.13,.09],['shankL',.10,.05],['shankR',.10,.05],['handL',.08,.04],['handR',.08,.04],['pelvis',.24,.12],['chest',.24,.12]].forEach(([n,rr,y0],i)=>{const p=pv(n);CT.set([p[0],p[2]+(rr===.13?.05:0),rr,.62*Math.exp(-Math.max(0,p[1]-y0)*9)],i*4)});
    gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
    /* 1. sombra */
    if(this.temS){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fS);gl.viewport(0,0,TS,TS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);
      gl.useProgram(this.sb.p);vert(this.sb.u,LMv);gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0);
      if(prims.length){gl.useProgram(this.sp.p);gl.uniformMatrix4fv(this.sp.u.VP,false,LMv);geoP(this.sp.u,1)}
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.tS)}
    const nor={VP:VPm,eye};gl.clearColor(0,0,0,0);
    /* 2. brilho */
    let bl=null;if(Qd>0&&!this.noFloor){bl=this.brilho(w,h);const f=bl.f;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,f[0].f);gl.viewport(0,0,bl.W,bl.H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const g={...nor,bri:1};
      gl.depthMask(false);piso(g);gl.depthMask(true);body(g);props(g);if(this.embers){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);po(VPm,bl.H);gl.depthMask(true);gl.disable(gl.BLEND)}
      gl.disable(gl.DEPTH_TEST);const u=this.pq.u;gl.useProgram(this.pq.p);gl.uniform1f(u.fim,0);gl.bindVertexArray(this.gFloor.va);gl.activeTexture(gl.TEXTURE5);
      const pass=(de,pa,dx,dy)=>{gl.bindTexture(gl.TEXTURE_2D,de.t);gl.bindFramebuffer(gl.FRAMEBUFFER,pa.f);gl.viewport(0,0,pa.x,pa.y);gl.uniform2f(u.d,dx/de.x,dy/de.y);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0)};
      pass(f[0],f[1],1,0);pass(f[1],f[0],0,1);pass(f[0],f[2],2,0);pass(f[2],f[3],0,1.6);pass(f[3],f[2],2.4,0);pass(f[2],f[3],0,2.4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST)}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    /* 3. reflexo, piso, corpo, equipamento */
    if(!this.noFloor){
      if(Qd>1&&eye[1]>.12){const o={VP:mul4(VPm,ESP),eye:[eye[0],-eye[1],eye[2]],esp:1};body(o);props(o);gl.clear(gl.DEPTH_BUFFER_BIT)}
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);piso(nor);gl.depthMask(true);gl.disable(gl.BLEND)}
    body(nor);props(nor);
    gl.enable(gl.BLEND);gl.depthMask(false);
    if(this.embers){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);po(VPm,h)}
    if(bl){gl.disable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);const u=this.pq.u;gl.useProgram(this.pq.p);gl.uniform1f(u.fim,1);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,bl.f[0].t);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,bl.f[3].t);gl.bindVertexArray(this.gFloor.va);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);gl.enable(gl.DEPTH_TEST)}
    gl.depthMask(true);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);
  }
}
/* velocidade constante com começo e fim macios (a e b: frações para acelerar e frear) */
function rampa(k,a,b){const v=1/(1-(a+b)/2);return k<a?v*k*k/(2*a):k>1-b?1-v*(1-k)*(1-k)/(2*b):v*(k-a/2)}
const suaveSubida=k=>{const r=rampa(k,.20,.30);return Math.max(0,Math.min(1,r+.042*Math.sin(r*6.28318)))};
/* ---- peças dos equipamentos ---- */
const cor=(c,f,e)=>{c.f=f;if(e)c.e=e;return c};
const COL={steel:cor([.42,.47,.50],.05),dark:cor([.010,.015,.019],.7),pad:cor([.016,.034,.043],.85),plate:cor([.010,.014,.018],.45),red:cor([.012,.17,.23],.35,[.004,.10,.135]),frame:cor([.030,.046,.056],.35),wood:cor([.10,.075,.05],.8),cable:cor([.45,.50,.52],.2)};
function kit(out,resp,fase,mt){
  const K={v:v3,m3,COL,resp,/* objeto na mão: cresce ao pegar e some ao guardar */some:smooth(.72,1,mt)*(1-smooth(.93,.99,fase)),
    box(c,s,B,col,ns){B=B||m3.id();out.push({k:'b',c:col||COL.pad,ns,m:new Float32Array(mat([v3.mul(B[0],s[0]),v3.mul(B[1],s[1]),v3.mul(B[2],s[2])],c))})},
    cyl(a,b,r,col,ns){const d=v3.sub(b,a),L=v3.len(d);if(L<1e-5)return;const y=v3.mul(d,1/L),x=v3.norm(v3.cross(Math.abs(y[1])>.9?[1,0,0]:[0,1,0],y)),z=v3.cross(x,y);out.push({k:'c',c:col||COL.steel,ns,m:new Float32Array(mat([v3.mul(x,r),d,v3.mul(z,r)],a))})},
    sph(c,r,col){out.push({k:'s',c:col||COL.steel,m:new Float32Array(mat([[r,0,0],[0,r,0],[0,0,r]],c))})},
    /* superfície feita sob medida (ex.: coberta), calculada uma vez */
    malha(id,g,col,m){out.push({k:'g',id,g,c:col,m:new Float32Array(m||mat(m3.id(),[0,0,0]))})},
    barbell(c,ax,o){o=o||{};ax=v3.norm(ax);const h=o.h||.92,r=o.r||.19;const p=s=>v3.mad(c,ax,s);K.cyl(p(-h),p(h),.0135,COL.steel);for(const s of[-1,1]){K.cyl(p(s*(h-.30)),p(s*(h-.255)),r,COL.plate);K.cyl(p(s*(h-.252)),p(s*(h-.222)),r*.74,COL.red);K.cyl(p(s*(h-.31)),p(s*(h-.30)),.03,COL.steel);K.cyl(p(s*(h-.29)),p(s*h),.022,COL.steel)}},
    dumbbell(c,ax,k){k=k||1;ax=v3.norm(ax);const p=s=>v3.mad(c,ax,s*k);K.cyl(p(-.13),p(.13),.0135,COL.steel);for(const s of[-1,1]){K.cyl(p(s*.062),p(s*.108),.056*k,COL.plate);K.cyl(p(s*.108),p(s*.128),.042*k,COL.red)}},
    dbs(P,k){K.dumbbell(P.J.GL,P.J.gL,k);K.dumbbell(P.J.GR,P.J.gR,k)},
    bench(z0,z1,y,inc,hinge){ /* banco: assento + encosto opcionalmente inclinado */
      const w=.27;if(!inc){K.box([0,y-.035,(z0+z1)/2],[w,.07,Math.abs(z1-z0)],null,COL.pad)}
      K.box([0,(y-.07)/2,z0*.85],[.05,y-.07,.05],null,COL.frame);K.box([0,(y-.07)/2,z1*.85],[.05,y-.07,.05],null,COL.frame);K.box([0,.02,z0*.85],[.42,.04,.06],null,COL.frame);K.box([0,.02,z1*.85],[.42,.04,.06],null,COL.frame)},
    pad(a,b,w,t,col){ /* almofada entre dois pontos (faces para a normal no plano yz) */
      const d=v3.sub(b,a),L=v3.len(d),y=v3.mul(d,1/L),x=[1,0,0],z=v3.cross(x,y);K.box(v3.lerp(a,b,.5),[w,L,t],[x,y,z],col||COL.pad)}
  };return K}
const Motor=window.Motor={Avatar,solve,mix,v3,m3,slerp,cor,fixa:null};
})();
