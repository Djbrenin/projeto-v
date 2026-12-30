/* Motor 3D do avatar: esqueleto, cinemática inversa e desenho em WebGL2, sem bibliotecas. */
(function(){
'use strict';
const D2R=Math.PI/180;
/* Tanque de arrays: durante um desenho, as contas reaproveitam arrays em vez de criar milhares por segundo.
   São dois tanques, um por quadro, porque a pose do quadro anterior ainda é lida. Fora do desenho (T nulo) cada conta
   cria arrays novos, que podem ser guardados. O que passar de um quadro para outro precisa ser copiado. */
let T=null;const tanque=()=>({v:[],nv:0,m:[],nm:0,q:[],nq:0,d:[],nd:0,o:[],no:0,l:[],nl:0});
const V=(x,y,z)=>{if(T===null)return[x,y,z];if(T.nv===T.v.length)T.v.push([.5,.5,.5]);const o=T.v[T.nv++];o[0]=x;o[1]=y;o[2]=z;return o};
const M3=(x,y,z)=>{if(T===null)return[x,y,z];if(T.nm===T.m.length)T.m.push([x,y,z]);const o=T.m[T.nm++];o[0]=x;o[1]=y;o[2]=z;return o};
const Q4=(x,y,z,w)=>{if(T===null)return[x,y,z,w];if(T.nq===T.q.length)T.q.push([.5,.5,.5,.5]);const o=T.q[T.nq++];o[0]=x;o[1]=y;o[2]=z;o[3]=w;return o};
const DU=(x,y)=>{if(T===null)return[x,y];if(T.nd===T.d.length)T.d.push([x,y]);const o=T.d[T.nd++];o[0]=x;o[1]=y;return o};
const saida=()=>{if(T===null)return{B:{},J:{},F:{},O:{}};if(T.no===T.o.length)T.o.push({B:{},J:{},F:{},O:{}});return T.o[T.no++]};
const lista=()=>{if(T===null)return{};if(T.nl===T.l.length)T.l.push({});return T.l[T.nl++]};
const semTanque=f=>{const t=T;T=null;try{return f()}finally{T=t}};
const v3={
  add:(a,b)=>V(a[0]+b[0],a[1]+b[1],a[2]+b[2]), sub:(a,b)=>V(a[0]-b[0],a[1]-b[1],a[2]-b[2]),
  mul:(a,s)=>V(a[0]*s,a[1]*s,a[2]*s), mad:(a,b,s)=>V(a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s),
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len:a=>Math.hypot(a[0],a[1],a[2]),
  cross:(a,b)=>V(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return V(a[0]/l,a[1]/l,a[2]/l)},
  lerp:(a,b,t)=>V(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t)
};
const slerp=(a,b,t)=>{a=v3.norm(a);b=v3.norm(b);let c=Math.max(-1,Math.min(1,v3.dot(a,b)));
  if(c>.9995)return v3.norm(v3.lerp(a,b,t));const o=Math.acos(c),s=Math.sin(o);
  return v3.add(v3.mul(a,Math.sin((1-t)*o)/s),v3.mul(b,Math.sin(t*o)/s))};
/* matriz 3x3 = [colX,colY,colZ] */
const m3={
  mul:(A,B)=>M3(m3.app(A,B[0]),m3.app(A,B[1]),m3.app(A,B[2])), app:(A,v)=>V(A[0][0]*v[0]+A[1][0]*v[1]+A[2][0]*v[2],A[0][1]*v[0]+A[1][1]*v[1]+A[2][1]*v[2],A[0][2]*v[0]+A[1][2]*v[1]+A[2][2]*v[2]),
  tr:A=>M3(V(A[0][0],A[1][0],A[2][0]),V(A[0][1],A[1][1],A[2][1]),V(A[0][2],A[1][2],A[2][2])),
  id:()=>M3(V(1,0,0),V(0,1,0),V(0,0,1)),
  rx:d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return M3(V(1,0,0),V(0,c,s),V(0,-s,c))},
  ry:d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return M3(V(c,0,-s),V(0,1,0),V(s,0,c))},
  rz:d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return M3(V(c,s,0),V(-s,c,0),V(0,0,1))},
  axis:(k,a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c,x=k[0],y=k[1],z=k[2];return M3(V(t*x*x+c,t*x*y+s*z,t*x*z-s*y),V(t*x*y-s*z,t*y*y+c,t*y*z+s*x),V(t*x*z+s*y,t*y*z-s*x,t*z*z+c))},
  /* base a partir de um eixo principal e uma referência */
  fr:(ax,ref)=>{const y=v3.norm(ax),x=v3.norm(v3.mad(ref,y,-v3.dot(ref,y)));return M3(x,y,v3.cross(x,y))}
};
const J=window.BODY.J, mir=p=>V(-p[0],p[1],p[2]);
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
  const out=saida();
  const put=(n,o0,B0,o1,B1)=>{const R=m3.mul(B1,m3.tr(B0));const t=v3.sub(o1,m3.app(R,o0));out.B[n]=DU(R,t);out.O[n]=DU(o0,o1)};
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
  const oF=out.F;oF.chest=cp;oF.pelvis=pp;oF.Rc=Rc;oF.Rp=Rp;oF.Rh=Rh;oF.head=p=>at(hd,Rh,HD0,p);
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
        for(let j=0;j<3;j++){const R=m3.mul(m3.axis(ga,-s*D2R*((SOLTO[j]*x*(1-kb)+BARRA[i][j]*kb)*(1-kp)+PUNHO[j]*kp)),RH),k=mm(J.DED[i][j]),n='f'+(i+2)+(j+1)+sd;out.B[n]=DU(R,v3.sub(w,m3.app(R,k)));out.O[n]=DU(k,w);if(j<2)w=v3.add(w,m3.app(R,v3.sub(mm(J.DED[i][j+1]),k)))}}}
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
      Bf=M3(x,m3.app(R,up),m3.app(R,fw));}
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
  if(Array.isArray(a))return a.length===3?v3.lerp(a,b,t):a.map((x,i)=>x+(b[i]-x)*t);
  if(a&&typeof a==='object'){const o={};for(const k in a)o[k]=(DIRS[k]&&Array.isArray(a[k])&&Array.isArray(b[k]))?slerp(a[k],b[k],t):mix(a[k],b[k],t);for(const k in b)if(!(k in a))o[k]=mix(undefined,b[k],t);return o}
  return a;
}
/* ---- passagem suave entre duas poses resolvidas: gira cada osso em relação ao pai, sem encolher membros ---- */
const PAI={pelvis:null,spine:'pelvis',chest:'spine',neck:'chest',head:'neck'};for(const s of['L','R']){PAI['clav'+s]='chest';PAI['uarm'+s]='chest';PAI['farm'+s]='uarm'+s;PAI['hand'+s]='farm'+s;for(const i of[2,3,4,5]){PAI['f'+i+1+s]='hand'+s;PAI['f'+i+2+s]='f'+i+1+s;PAI['f'+i+3+s]='f'+i+2+s}PAI['thumb'+s]='hand'+s;PAI['thigh'+s]='pelvis';PAI['shank'+s]='thigh'+s;PAI['foot'+s]='shank'+s}
const ORD=Object.keys(PAI);
function qde(m){const a=m[0],b=m[1],c=m[2],t=a[0]+b[1]+c[2];if(t>0){const s=Math.sqrt(t+1)*2;return Q4((b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4)}if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;return Q4(s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s)}if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;return Q4((b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s)}const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;return Q4((c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s)}
function mde(q){const l=Math.hypot(q[0],q[1],q[2],q[3])||1,x=q[0]/l,y=q[1]/l,z=q[2]/l,w=q[3]/l;return M3(V(1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)),V(2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)),V(2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)))}
function qsl(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],e=1;if(d<0){e=-1;d=-d}const b0=b[0]*e,b1=b[1]*e,b2=b[2]*e,b3=b[3]*e;if(d>.9995)return Q4(a[0]+(b0-a[0])*t,a[1]+(b1-a[1])*t,a[2]+(b2-a[2])*t,a[3]+(b3-a[3])*t);const o=Math.acos(d),s=Math.sin(o),x=Math.sin((1-t)*o)/s,y=Math.sin(t*o)/s;return Q4(a[0]*x+b0*y,a[1]*x+b1*y,a[2]*x+b2*y,a[3]*x+b3*y)}
function local(P){const L=lista();for(const n of ORD){const p=PAI[n],R=P.B[n][0],O=P.O[n];if(!p)L[n]=M3(qde(R),O[1],O[0]);else{const t=m3.tr(P.B[p][0]);L[n]=M3(qde(m3.mul(t,R)),m3.app(t,v3.sub(O[1],P.O[p][1])),O[0])}}return L}
/* braço que sai de uma pose e chega em outra: mistura ombro, cotovelo e punho na articulação, pelo caminho mais curto.
   Misturar só a direção do antebraço fazia ele rodar sobre si mesmo quando o destino é quase oposto ao começo. */
const ORDB=ORD.filter(n=>/^(clav|uarm|farm|hand|thumb|f\d\d)/.test(n)),PONTA={};for(const n of ORDB)PONTA[n]=/^(hand|thumb|f\d)/.test(n);
function solve(q){
  const z=q.bm;if(!z)return resolve1(q);if(!(z.k>0))return resolve1({...q,...z.a});const Pb=resolve1({...q,...z.b});if(z.k>=1)return Pb;
  const P=resolve1({...q,...z.a}),a=local(P),b=local(Pb),km=Math.pow(z.k,1.4),H={};for(const s of['L','R'])H[s]=m3.tr(P.B['hand'+s][0]);
  for(const n of ORDB){const p=PAI[n],k=PONTA[n]?km:z.k,Rp=P.B[p][0],R=m3.mul(Rp,mde(qsl(a[n][0],b[n][0],k))),o=v3.add(P.O[p][1],m3.app(Rp,v3.lerp(a[n][1],b[n][1],k)));P.B[n]=DU(R,v3.sub(o,m3.app(R,a[n][2])));P.O[n]=DU(a[n][2],o)}
  for(const s of['L','R']){const R=m3.mul(P.B['hand'+s][0],H[s]),G=v3.sub(P.J['G'+s],P.J['W'+s]);P.J['S'+s]=P.O['uarm'+s][1];P.J['E'+s]=P.O['farm'+s][1];P.J['W'+s]=P.O['hand'+s][1];P.J['G'+s]=v3.add(P.J['W'+s],m3.app(R,G));for(const k of['g','m','h'])P.J[k+s]=m3.app(R,P.J[k+s])}
  return P}
const ATR={spine:.05,chest:.10,neck:.16,head:.22,clav:.10,uarm:.14,farm:.22,hand:.28,thumb:.32};
const suave=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
const ATRN={};for(const n of ORD)ATRN[n]=ATR[n]||ATR[n.slice(0,-1)]||(n[0]==='f'&&n.length===4?.34:0);
function entre(A,B,k){const o=saida(),W=lista();for(const n of ORD){const t=suave(k*1.34-ATRN[n]),p=PAI[n],a=A[n],b=B[n],Rl=mde(qsl(a[0],b[0],t)),off=v3.lerp(a[1],b[1],t),R=p?m3.mul(W[p][0],Rl):Rl,o1=p?v3.add(W[p][1],m3.app(W[p][0],off)):off;W[n]=DU(R,o1);o.B[n]=DU(R,v3.sub(o1,m3.app(R,a[2])))}return o}
/* ================= WebGL =================
   Por quadro: sombra (mapa de profundidade) -> brilho (1/3 da resolução, desfocado) -> reflexo no piso, piso, corpo e equipamento -> brilho por cima. */
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 p;layout(location=1) in vec2 t;layout(location=2) in uvec4 ex;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec3 nn;
uniform mat4 VP;uniform mat4 B[NBONES];uniform float AC[18];uniform float resp;uniform vec3 lo,hi;out vec3 c0,c1,c2,vp,bp,ns;out vec2 uv;out float kd,dh;
void main(){vec3 b=lo+p*(hi-lo);
 /* volume: o músculo que trabalha engrossa no meio; o peito e a barriga respiram */
 float tr=1.-smoothstep(.165,.215,abs(b.x));float e1=(b.y-1.29)/.115,e2=(b.y-1.09)/.095;
 dh=float(ex.z)/255.*AC[ex.y]+resp*tr*(exp(-e1*e1)*(.35+.65*smoothstep(-.05,.07,b.z))*.0085+exp(-e2*e2)*smoothstep(.0,.08,b.z)*.0050);
 vec4 q=vec4(b+nn*dh,1.);mat4 m=B[bi.x]*bw.x+B[bi.y]*bw.y+B[bi.z]*bw.z+B[bi.w]*bw.w;vec4 w=m*q;vp=w.xyz;bp=b;ns=nn;uv=t;kd=float(ex.x)/255.;c0=m[0].xyz;c1=m[1].xyz;c2=m[2].xyz;gl_Position=VP*w;}`.replace('NBONES',window.BODY.bones.length);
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
precision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in mat4 M;layout(location=6) in vec4 cf;layout(location=7) in vec3 em;uniform mat4 VP;out vec3 vn,vp;flat out vec4 vc;flat out vec3 ve;
void main(){vc=cf;ve=em;vec4 w=M*vec4(p,1.);vp=w.xyz;mat3 m=mat3(M);vec3 s=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));vn=m*(n/s);gl_Position=VP*w;}`;
const FP_=`#version 300 es
precision highp float;in vec3 vn,vp;flat in vec4 vc;flat in vec3 ve;uniform vec3 eye;uniform float bri,espelho;out vec4 o;`+LUZ+`
void main(){vec3 col=vc.rgb,emi=ve;float fosco=vc.a;if(bri>.5){o=vec4(emi,1.);return;}vec3 n=normalize(vn),v=normalize(eye-vp);if(dot(n,v)<0.)n=-n;float nl=dot(n,KL),s=som(vp,n,.0018),nv=max(dot(n,v),0.),fr=pow(1.-nv,3.);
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
function mat(R,t,o,k){const x=R[0],y=R[1],z=R[2];o[k]=x[0];o[k+1]=x[1];o[k+2]=x[2];o[k+3]=0;o[k+4]=y[0];o[k+5]=y[1];o[k+6]=y[2];o[k+7]=0;o[k+8]=z[0];o[k+9]=z[1];o[k+10]=z[2];o[k+11]=0;o[k+12]=t[0];o[k+13]=t[1];o[k+14]=t[2];o[k+15]=1}
function mul4(a,b,o){for(let c=0;c<16;c+=4)for(let r=0;r<4;r++)o[c+r]=a[r]*b[c]+a[4+r]*b[c+1]+a[8+r]*b[c+2]+a[12+r]*b[c+3];return o}
const PM=new Float64Array(16),LK=new Float64Array(16),OM=new Float64Array(16);
function persp(f,as,n,fa){const t=1/Math.tan(f/2),o=PM;o[0]=t/as;o[5]=t;o[10]=(fa+n)/(n-fa);o[11]=-1;o[14]=2*fa*n/(n-fa);return o}
const orto=(r,n,f)=>{const o=OM;o[0]=o[5]=1/r;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);o[15]=1;return o};
function look(e,c){const z=v3.norm(v3.sub(e,c)),x=v3.norm(v3.cross(CIMA,z)),y=v3.cross(z,x),o=LK;o[0]=x[0];o[1]=y[0];o[2]=z[0];o[4]=x[1];o[5]=y[1];o[6]=z[1];o[8]=x[2];o[9]=y[2];o[10]=z[2];o[12]=-v3.dot(x,e);o[13]=-v3.dot(y,e);o[14]=-v3.dot(z,e);o[15]=1;return o}
const CIMA=[0,1,0];
const ESP=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);
/* quanto cada músculo engrossa na contração, em metros */
const VOL={peitoral:.0085,ombro:.0070,ombro_post:.0055,trapezio:.0060,dorsal:.0070,costas_medias:.0055,lombar:.0045,abdomen:.0030,obliquos:.0035,biceps:.0120,triceps:.0085,antebraco:.0050,gluteos:.0085,quadriceps:.0095,posterior:.0085,adutores:.0060,panturrilha:.0085};
const VOLA=window.BODY.mus.map(m=>VOL[m]||0);
const TS=1024;
/* ---- malha compactada (ferramentas/avatar/mh_malha.py faz o contrário) ---- */
function infla(s,tam){ /* deflate puro (RFC 1951) */
  const o=new Uint8Array(tam);let p=0,b=0,nb=0,k=0,fim=0;
  const bits=n=>{while(nb<n){b|=s[p++]<<nb;nb+=8}const v=b&((1<<n)-1);b>>>=n;nb-=n;return v};
  const tab=L=>{let mx=1;for(const l of L)if(l>mx)mx=l;const q=new Uint16Array(17),px=new Uint16Array(17),t=new Uint16Array(1<<mx);for(const l of L)q[l]++;q[0]=0;for(let i=1,c=0;i<=mx;i++){c=c+q[i-1]<<1;px[i]=c}
    for(let i=0;i<L.length;i++){const l=L[i];if(!l)continue;let c=px[l]++,r=0;for(let j=0;j<l;j++){r=r<<1|c&1;c>>=1}for(;r<t.length;r+=1<<l)t[r]=i<<4|l}t.mx=mx;return t};
  const le=t=>{while(nb<t.mx){b|=s[p++]<<nb;nb+=8}const e=t[b&(1<<t.mx)-1];b>>>=e&15;nb-=e&15;return e>>4};
  const BL=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],XL=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],BD=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  while(!fim){fim=bits(1);const tp=bits(2);let a,d;
    if(tp===0){b=0;nb=0;const n=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+n),k);p+=n;k+=n;continue}
    if(tp===1){const L=new Uint8Array(288).fill(8);L.fill(9,144,256);L.fill(7,256,280);a=tab(L);d=tab(new Uint8Array(30).fill(5))}
    else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,C=new Uint8Array(19);for(let i=0;i<nc;i++)C[OR[i]]=bits(3);const tc=tab(C),L=new Uint8Array(nl+nd);for(let i=0;i<nl+nd;){const c=le(tc);if(c<16)L[i++]=c;else{const v=c===16?L[i-1]:0,n=c===16?3+bits(2):c===17?3+bits(3):11+bits(7);L.fill(v,i,i+n);i+=n}}a=tab(L.subarray(0,nl));d=tab(L.subarray(nl))}
    for(;;){const c=le(a);if(c<256)o[k++]=c;else if(c===256)break;else{let n=BL[c-257]+bits(XL[c-257]);const e=le(d),q=k-BD[e]-(e<4?0:bits((e>>1)-1));for(let j=q;n--;)o[k++]=o[j++]}}}
  return o}
/* devolve {v: 28 bytes por vértice, i: índices}. Em etapas: cada yield devolve a vez ao navegador */
function* abreMalha(){
  const M=window.BODY,s=atob(M.z),z=new Uint8Array(s.length);for(let i=0;i<s.length;i++)z[i]=s.charCodeAt(i);
  const n=M.n,t=M.t,b=infla(z,M.cru);yield;let p=0;const fatia=k=>b.subarray(p,p+=k),ce=fatia(t),cv=fatia(M.cv),el=fatia(M.ex),eh=fatia(M.ex),X=new Uint16Array(t*3),pa=new Uint16Array(n*3);
  let nv=0,ic=0,ix=0;const Vz=[],Ar=[],ref=(a,b,c)=>{const k=cv[ic++];let v;if(!k){v=nv;pa[v*3]=a;pa[v*3+1]=b;pa[v*3+2]=c;nv++}else if(k<15)v=Vz[k-1];else{v=nv-(el[ix]|eh[ix]<<8);ix++}const j=Vz.indexOf(v);if(j>=0)Vz.splice(j,1);Vz.unshift(v);if(Vz.length>14)Vz.length=14;return v},ult=()=>{const u=Math.max(0,nv-1);return ref(u,u,u)};
  for(let i=0;i<t;i++){let x,y,w;if(ce[i]<15){const e=Ar[ce[i]];x=e[1];y=e[0];w=ref(x,y,e[2]);Ar.splice(ce[i],1)}else{x=ult();y=ult();w=ult();Ar.unshift([x,y,w])}Ar.unshift([w,x,y],[y,w,x]);if(Ar.length>15)Ar.length=15;X[i*3]=x;X[i*3+1]=y;X[i*3+2]=w;if(i===t>>1)yield}
  yield;
  const buf=new ArrayBuffer(n*28),U16=new Uint16Array(buf),U8=new Uint8Array(buf);
  const c16=q=>{const l=fatia(n),h=fatia(n);for(let v=0,k=q;v<n;v++,k+=14){const d=l[v]|h[v]<<8,r=v?U16[pa[v*3]*14+q]+U16[pa[v*3+1]*14+q]-U16[pa[v*3+2]*14+q]:0;U16[k]=r+(d>>1^-(d&1))}};
  const c8=(q,par)=>{const l=fatia(n);for(let v=0,k=q;v<n;v++,k+=28){const d=l[v],r=!v?0:par?U8[pa[v*3]*28+q]+U8[pa[v*3+1]*28+q]-U8[pa[v*3+2]*28+q]:U8[pa[v*3+1]*28+q];U8[k]=r+(d>>1^-(d&1))}};
  for(const q of[0,1,2,6,7])c16(q);for(const q of[16,17,18,19])c8(q,0);for(const q of[20,21,22,23])c8(q,1);c8(8,0);c8(9,0);c8(10,1);for(const q of[24,25,26])c8(q,1);return{v:buf,i:X}}
/* maior diferença entre duas listas, para saber se vale redesenhar */
const difere=(a,b,n,e)=>{for(let i=0;i<n;i++){const d=a[i]-b[i];if(!(d<=e&&d>=-e))return true}return false};
/* pontos do corpo usados para medir quanto ele se mexeu */
const PTS=['footL','footR','shankL','shankR','handL','handR','pelvis','chest','head','farmL','farmR','uarmL','uarmR','neck'],CHAO=[[.13,.09],[.13,.09],[.10,.05],[.10,.05],[.08,.04],[.08,.04],[.24,.12],[.24,.12]],NP=PTS.length*3;
const F16=()=>new Float32Array(16),INST=24;

class Avatar{
  /* op.tarde: não mexe no WebGL agora; quem criou chama prepara() depois de mostrar a primeira tela */
  constructor(canvas,op){
    this.c=canvas;this.ok=false;this.sem=false;this.ger=0;this.time=0;this.phase=0;this.playing=true;this.speed=1;
    this.cam={az:55,el:10,d:3.4,c:[0,.95,0]};this.H=new Float32Array(18);this.H2=new Float32Array(18);this.AC=new Float32Array(18);this.ex=null;this.drag=null;this.ring=1;
    this.rim=[.16,.86,1.];this.hot=[1.,.20,.10];this.trim=[.62,.95,1.];this.modo=2;this.pronto=0;this.agua=0;this.aguaAlvo=0;this.mt=1;
    this.resp=0;this.rf=0;this.ato=.8;this.pis=0;this.pt=2;this.olho=[0,0];this.va=0;this.ve=0;this.q=2;this.ms=0;this.nq=0;this.bom=0;this.espera=20;this.subiu=-1e9;this.calmo=false;
    /* memória reaproveitada a cada quadro */
    this.Bm=new Float32Array(NB*16);this.vB=0;this.VP=F16();this.VE=F16();this.LM=F16();this.LMn=F16();this.CT=new Float32Array(32);this.pn=new Float64Array(NP).fill(NaN);this.pu=new Float64Array(NP).fill(NaN);this.tq=[tanque(),tanque()];this.nt=0;
    this.sh={p:new Float64Array(NP).fill(NaN),B:new Float32Array(NB*16),A:new Float32Array(19),n:0};this.br={p:new Float64Array(NP).fill(NaN),VP:F16(),n:0};this.rap=0;this.teto=true;this.pz=new Set();this.kit=kit(this);
    this.input();this.macio=!!(op&&op.tarde);if(!this.macio)this.init();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false;this.ger++;this.stop()});
    canvas.addEventListener('webglcontextrestored',()=>{this.macio?this.prepara():this.init()});
    this.loop=this.loop.bind(this);this.raf=0;
    this.vis=new IntersectionObserver(es=>{this.on=es[es.length-1].isIntersecting;this.on?this.start():this.stop()});this.vis.observe(canvas);
    document.addEventListener('visibilitychange',()=>{document.hidden?this.stop():this.on&&this.start()});
  }
  start(){if(!this.raf&&this.ok&&!this.pz.size&&!document.hidden){this.last=performance.now();this.raf=requestAnimationFrame(this.loop)}}
  stop(){cancelAnimationFrame(this.raf);this.raf=0}
  /* coberto por uma tela ou folha: nenhum quadro até todo mundo que pediu pausa liberar */
  pausa(m){this.pz.add(m);this.stop()}
  retoma(m){this.pz.delete(m);if(this.on)this.start()}
  /* monta tudo de uma vez (usado fora do app) */
  init(){this.ger++;for(const _ of this.passos());this.acabou()}
  /* monta em etapas curtas, devolvendo a vez ao navegador entre elas: o toque e a rolagem não travam */
  prepara(){const g=++this.ger,it=this.passos();return new Promise(res=>{const vai=()=>{if(g!==this.ger)return res(true);let r;try{r=it.next()}catch(e){console.warn(e);this.sem=true;return res(false)}if(!r.done)return setTimeout(vai,r.value||0);if(this.sem)return res(false);this.acabou();res(true)};vai()})}
  acabou(){if(this.sem)return;this.ok=true;if(!this.macio&&this.on)this.start()}
  *passos(){
    const gl=this.gl=this.c.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl){this.ok=false;this.sem=true;return}
    this.pa=this.vb=null;this.ligadas=false;this.bl=null;this.sh.n=this.br.n=0;this.vB++;this.texturas(gl);
    yield;
    /* pede todas as compilações antes de perguntar por qualquer uma: o navegador pode fazer em paralelo */
    const par=gl.getExtension('KHR_parallel_shader_compile'),sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},pg=(a,b)=>{const p=gl.createProgram(),o={p,u:{},c:{},vB:-1,s:[sh(gl.VERTEX_SHADER,a),sh(gl.FRAGMENT_SHADER,b)]};for(const x of o.s)gl.attachShader(p,x);gl.linkProgram(p);return o};
    const ps=[this.pb=pg(VS,FS),this.pp=pg(VP_,FP_),this.pf=pg(VF,FF),this.pe=pg(VE,FE),this.sb=pg(VS,FN),this.sp=pg(VP_,FN),this.pq=pg(VQ,FQ)];
    yield;
    const m=yield* abreMalha();
    yield;
    this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW);
    for(let i=0;i<6;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,28,0);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,true,28,12);gl.vertexAttribIPointer(2,4,gl.UNSIGNED_BYTE,28,8);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,28,16);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,28,20);gl.vertexAttribPointer(5,3,gl.BYTE,true,28,24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);this.ni=m.i.length;
    { /* mapa de sombra */
      const t=this.tS=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,TS,TS,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      this.fS=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fS);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
      this.temS=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
    this.gr={};this.grs=[];
    { /* caixa */
      const P=[],N=[],X=[],b=.5;const face=(n,u,w)=>{const k=P.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){for(let i=0;i<3;i++)P.push(n[i]*b+u[i]*s*b+w[i]*t*b);N.push(...n)}X.push(k,k+1,k+2,k,k+2,k+3)};
      face([0,0,1],[1,0,0],[0,1,0]);face([0,0,-1],[-1,0,0],[0,1,0]);face([1,0,0],[0,0,-1],[0,1,0]);face([-1,0,0],[0,0,1],[0,1,0]);face([0,1,0],[1,0,0],[0,0,-1]);face([0,-1,0],[1,0,0],[0,0,1]);this.grupo('b',P,N,X)}
    { const P=[],N=[],X=[],S=40;for(let i=0;i<=S;i++){const a=i/S*6.283185,c=Math.cos(a),s=Math.sin(a);P.push(c,0,s,c,1,s);N.push(c,0,s,c,0,s)}for(let i=0;i<S;i++){const k=i*2;X.push(k,k+1,k+2,k+1,k+3,k+2)}
      for(const y of[0,1]){const k=P.length/3;P.push(0,y,0);N.push(0,y*2-1,0);for(let i=0;i<=S;i++){const a=i/S*6.283185;P.push(Math.cos(a),y,Math.sin(a));N.push(0,y*2-1,0)}for(let i=0;i<S;i++)X.push(k,k+1+i,k+2+i)}this.grupo('c',P,N,X)}
    { const P=[],N=[],X=[],A=14,Bn=20;for(let i=0;i<=A;i++)for(let j=0;j<=Bn;j++){const t=i/A*Math.PI,f=j/Bn*6.283185,x=Math.sin(t)*Math.cos(f),y=Math.cos(t),z=Math.sin(t)*Math.sin(f);P.push(x,y,z);N.push(x,y,z)}for(let i=0;i<A;i++)for(let j=0;j<Bn;j++){const k=i*(Bn+1)+j;X.push(k,k+1,k+Bn+1,k+1,k+Bn+2,k+Bn+1)}this.grupo('s',P,N,X)}
    this.vF=this.geo([-1,0,-1,1,0,-1,1,0,1,-1,0,1],[0,1,0,0,1,0,0,1,0,0,1,0],[0,1,2,0,2,3]);
    {this.vE=gl.createVertexArray();gl.bindVertexArray(this.vE);const A=[];let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<34;i++)A.push(r()*2-1,r(),r()*2-1,r());const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)}
    gl.bindVertexArray(null);
    for(const o of ps){ /* espera cada programa sem travar, quando o navegador sabe avisar */
      if(this.macio){yield;for(let i=0;par&&i<200&&!gl.getProgramParameter(o.p,par.COMPLETION_STATUS_KHR);i++)yield 16}
      const p=o.p;if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(o.s.map(x=>gl.getShaderInfoLog(x)).join(' ')+gl.getProgramInfoLog(p));
      const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');o.u[k]=gl.getUniformLocation(p,k)}
      for(const x of o.s)gl.deleteShader(x);o.s=null;gl.useProgram(p);for(const[k,i]of[['tc',0],['tn',1],['ta',2],['ti',3],['ts',4],['a',5],['b',6]])if(o.u[k])gl.uniform1i(o.u[k],i)}
  }
  /* texturas: abrem fora da vez e sobem uma por vez; até lá o corpo aparece cinza */
  texturas(gl){
    const g=this.ger,an=gl.getExtension('EXT_texture_filter_anisotropic'),ks=['cor','nor','ao','id'];this.tex={};this.pronto=0;
    for(const k of ks){const t=this.tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(k==='id'?[0,0,0,255]:[128,128,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)}
    const abre=ks.map(k=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=window.BODY.tex[k]})),vale=()=>g===this.ger&&!gl.isContextLost();
    this.carrega=(async()=>{let n=0;for(let i=0;i<4;i++){const k=ks[i],im=await abre[i];if(!vale())return;if(!im)continue;const um=k==='ao'||k==='id',fi=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b);
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tex[k]);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);/* oclusão e músculo usam um canal só: um quarto da memória */um?gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
        if(k==='id'){fi(gl.TEXTURE_MIN_FILTER,gl.NEAREST);fi(gl.TEXTURE_MAG_FILTER,gl.NEAREST)}else{gl.generateMipmap(gl.TEXTURE_2D);fi(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);fi(gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}
        this.ligadas=false;n++;if(this.macio)await new Promise(r=>setTimeout(r,0));if(!vale())return}
      this.pronto=n===4?1:0;const mostra=()=>{if(!vale())return;if(!this.ok)return setTimeout(mostra,30);if(this.on){if(!this.raf)this.draw();this.start()}if(this.aoSurgir)this.aoSurgir()};mostra()})();
  }
  geo(P,N,Ix){const gl=this.gl,va=gl.createVertexArray();gl.bindVertexArray(va);this.vb=null;[[P,0],[N,1]].forEach(([a,l])=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(Ix),gl.STATIC_DRAW);return{va,n:Ix.length}}
  /* um tipo de peça e suas cópias. Cada cópia: matriz (16), cor e fosco (4), luz própria (3) */
  grupo(id,P,N,X){const gl=this.gl,g=this.geo(P,N,X),b=gl.createBuffer(),cap=id.length>1?1:32;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,cap*INST*4,gl.DYNAMIC_DRAW);
    for(let l=2;l<8;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,l===7?3:4,gl.FLOAT,false,INST*4,(l-2)*16);gl.vertexAttribDivisor(l,1)}
    const mem=()=>new Float32Array(cap*INST);Object.assign(g,{b,cap,q:0,z:0,som:0,a:mem(),s:mem(),u:mem(),nu:0,h:mem(),nh:-1});this.gr[id]=g;this.grs.push(g);return g}
  sobMedida(id,f){if(!this.gr[id])this.grupo(id,...semTanque(f))}
  /* guarda uma peça do quadro. ns: não faz sombra; vai para o fim da fila, porque a sombra desenha só o começo */
  peca(id,c,ns,R,t){const g=this.gr[id];if(!g)return;if(g.q+g.z>=g.cap){g.cap*=2;for(const k of['a','s','u','h']){const n=new Float32Array(g.cap*INST);n.set(g[k]);g[k]=n}g.nu=-1}
    const a=ns?g.s:g.a,k=(ns?g.z++:g.q++)*INST,e=c.e;mat(R,t,a,k);a[k+16]=c[0];a[k+17]=c[1];a[k+18]=c[2];a[k+19]=c.f==null?.8:c.f;a[k+20]=e?e[0]:0;a[k+21]=e?e[1]:0;a[k+22]=e?e[2]:0}
  /* última pose mostrada, ponto de partida da próxima passagem */
  guarda(P,Q){if(Q===P)this.fonte=P;else this.fonte={mist:Q};}
  get ult(){const f=this.fonte;if(!f)return null;/* fica guardada por vários quadros: tudo copiado, nada do tanque */return semTanque(()=>{let F=f;if(f.mist){const O={};/* interrompeu no meio: recalcula os pivôs */const B=f.mist.B;for(const n of ORD){const o0=this.o0[n];O[n]=[o0,v3.add(m3.app(B[n][0],o0),B[n][1])]}F={B,O}}const L=local(F);for(const n of ORD)L[n]=[L[n][0],[...L[n][1]],[...L[n][2]]];return L})}
  input(){
    const c=this.c;let px,py,mv,ut;
    c.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;mv=0;ut=e.timeStamp;this.va=this.ve=0;this.drag=e.pointerId;c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(this.drag!==e.pointerId)return;const dx=e.clientX-px,dy=e.clientY-py,dt=Math.max(4,e.timeStamp-ut)/1000;ut=e.timeStamp;px=e.clientX;py=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);this.cam.az-=dx*.6;this.cam.el=Math.max(-4,Math.min(55,this.cam.el+dy*.3));this.va+=(-dx*.6/dt-this.va)*.4;this.ve+=(dy*.3/dt-this.ve)*.4;this.goal=null});
    const up=e=>{if(this.drag===e.pointerId){this.drag=null;if(e.timeStamp-ut>90||this.calmo)this.va=this.ve=0;this.va=Math.max(-420,Math.min(420,this.va));this.ve=Math.max(-120,Math.min(120,this.ve));if(mv<6&&this.onTap)this.onTap()}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{this.drag=null;this.va=this.ve=0});
    c.addEventListener('keydown',e=>{const k={ArrowLeft:-12,ArrowRight:12}[e.key];if(k){this.cam.az+=k;this.goal=null;e.preventDefault()}});
  }
  /* exercício: {a,b,(c),t:[desc,pausa,sobe,pausa],cam,eq} */
  setExercise(p,instant,fica){if(!instant&&!fica&&p&&this.volta===p)return;/* a reação termina sozinha e volta para cá */if(!fica)this.volta=this.fila=null;if(p===this.ex&&!instant)return;if(!instant&&this.ult){this.de=this.ult;this.mt=0}else{this.de=null;this.mt=1;this.dd=null}this.ex=p;this.vol=null;this.phase=0;this.flex=null;if(p&&p.flex){this.flex=new Float32Array(18);for(const k in p.flex)this.flex[window.BODY.mus.indexOf(k)]=p.flex[k]}if(p&&p.cam&&!fica){const c=p.cam;this.home={az:c.az,el:c.el==null?9:c.el,d:c.d||3.3,c:c.c||[0,.9,0]};if(instant||!this.goalOnce){this.cam={...this.home,c:[...this.home.c]};this.goalOnce=1}else{const x=((this.cam.az-this.home.az+540)%360)-180;this.cam.az=this.home.az+x;this.goal=this.home}}}
  /* reação curta (acenar, beber água...): toca uma vez e volta para a pose anterior */
  reage(p){if(!p||this.sem||this.calmo||!this.ex||!this.ex.vivo&&!this.volta||this.ex===p)return false;if(this.volta){this.fila=p;return true}/* uma de cada vez, sem cortar o gesto no meio */const b=this.ex;this.setExercise(p,false,true);this.volta=b;return true}
  view(az){this.goal={...this.home,az}}
  /* volume do exercício: pontos do corpo ao longo da repetição e do equipamento perto dele. Serve para enquadrar.
     Cada ponto: x, y, z e folga em volta */
  mede(){const e=this.ex,L=[],lo=[9,9,9],hi=[-9,-9,-9],E=[];semTanque(()=>{for(const ph of e.t?[0,.25,.45,.7]:[0,.3,.6]){const st=this.poseAt(ph),P=solve(st.q);
      for(const n of PTS){const b=P.B[n],q=v3.add(m3.app(b[0],this.o0[n]),b[1]),r=n==='head'?.20:/^(foot|chest|pelvis)/.test(n)?.15:.09;L.push([...q,r]);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q[i]-r);hi[i]=Math.max(hi[i],q[i]+r)}}
      if(!e.eq)continue;for(const g of this.grs)g.q=g.z=0;this.kit.abre(0,ph,1);e.eq(this.kit,P,st);
      for(const id of['b','c','s']){const g=this.gr[id],p=id==='b'?.5:1;for(const[a,n]of[[g.a,g.q],[g.s,g.z]])for(let k=0;k<n*INST;k+=INST)for(const x of[-p,p])for(const y of id==='c'?[0,1]:[-p,p])for(const z of[-p,p])E.push([0,1,2].map(i=>a[k+i]*x+a[k+4+i]*y+a[k+8+i]*z+a[k+12+i]))}}});
    /* máquina grande não encolhe a pessoa: o que passa de 25 cm em volta do corpo pode sair do quadro */
    for(const q of E)L.push([...q.map((v,i)=>Math.max(lo[i]-.25,Math.min(hi[i]+.25,v))),.02]);for(const g of this.grs)g.q=g.z=0;return L}
  /* menor distância e centro que põem o volume inteiro no quadro, visto do ângulo (a, e) */
  enquadra(a,e,asp){const ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),ty=Math.tan(15*D2R),tx=ty*asp*.90,tv=ty*.84;let A=-9,B=-9,C=-9,D=-9;
    for(const[x,y,z,r]of this.vol){const h=x*ca-z*sa,v=y*ce-(x*sa+z*ca)*se,f=(x*sa+z*ca)*ce+y*se;A=Math.max(A,(h+r)/tx+f);B=Math.max(B,(r-h)/tx+f);C=Math.max(C,(v+r)/tv+f);D=Math.max(D,(r-v)/tv+f)}
    const cx=(A-B)/2*tx,cy=(C-D)/2*tv;return{d:Math.max(2.2,(A+B)/2,(C+D)/2),c:V(ca*cx-sa*se*cy,ce*cy,-sa*cx-ca*se*cy)}}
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
  /* 60 quadros por segundo quando há movimento de verdade; 30 quando o corpo só respira, segura uma posição ou está em pausa */
  rapido(){const e=this.ex;return this.drag!=null||!!(this.va||this.ve)||!!this.goal||this.mt<1||!!this.volta||!!(e&&e.t&&this.playing&&!this.still)||this.rap>0||Math.abs(this.aguaAlvo-this.agua)>.01}
  loop(now){this.raf=requestAnimationFrame(this.loop);const real=now-this.last,alvo=this.teto&&!this.rapido()?1000/30:1000/60;if(this.teto&&real<alvo*.87)return;const dt=Math.min(.05,real/1000);this.last=now;this.dtq=real/1000;this.time+=dt;this.kd=1-Math.exp(-dt*6.5);if(this.mt<1)this.mt=Math.min(1,this.mt+dt/.95);if(this.rap>0)this.rap-=dt;
    if(real<250&&Motor.fixa==null)this.qualidade(real-alvo,alvo,real/1000);
    this.agua+=(this.aguaAlvo-this.agua)*(1-Math.exp(-dt*2.2));if(this.rimAlvo)this.rim=v3.lerp(this.rim,this.rimAlvo,1-Math.exp(-dt*2));
    this.vida(dt);
    if(this.ex&&this.playing&&!this.still){const T=this.ex.per||(this.ex.t||[2,.3,1.2,.3]).reduce((a,b)=>a+b,0),n=this.phase+dt*this.speed/T;if(this.ex.uma&&n>=1){this.phase=.999;const v=this.volta,f=this.fila;if(v){this.volta=this.fila=null;this.setExercise(v,false,true);if(f)this.reage(f)}}else this.phase=n%1}
    if(this.drag==null&&(this.va||this.ve)){this.cam.az+=this.va*dt;this.cam.el=Math.max(-4,Math.min(55,this.cam.el+this.ve*dt));const f=Math.exp(-dt*3.4);this.va*=f;this.ve*=f;if(Math.abs(this.va)<1.5)this.va=this.ve=0}
    if(this.goal){const g=this.goal,k=1-Math.exp(-dt*5.5);let da=((g.az-this.cam.az+540)%360)-180;this.cam.az+=da*k;this.cam.el+=(g.el-this.cam.el)*k;this.cam.d+=(g.d-this.cam.d)*k;this.cam.c=v3.lerp(this.cam.c,g.c,k);if(Math.abs(da)<.2&&Math.abs(g.d-this.cam.d)<.004)this.goal=null}
    this.draw()}
  /* se o aparelho não acompanha, tira os efeitos caros em vez de travar. Depois de um tempo em dia, tenta devolver um degrau;
     se a tentativa não durar, espera o dobro antes da próxima (até 10 min), para não ficar trocando à vista */
  qualidade(atraso,alvo,s){this.ms+=(atraso-this.ms)*.05;this.nq++;this.bom=this.ms<6?this.bom+s:0;
    if(this.nq>90&&this.ms>(alvo<20?21:14)&&this.q>0){this.q--;this.espera=this.time-this.subiu<30?Math.min(600,this.espera*2):20;this.nq=0;this.ms=0;this.bom=0}
    else if(this.q<2&&this.bom>this.espera){this.q++;this.subiu=this.time;this.nq=0;this.ms=0;this.bom=0}}
  /* alvos do brilho: três texturas pequenas */
  brilho(w,h){const gl=this.gl,W=Math.max(8,Math.round(w/3)),H=Math.max(8,Math.round(h/3));if(this.bl&&this.bl.W===W&&this.bl.H===H)return this.bl;
    if(this.bl){for(const f of this.bl.f){gl.deleteFramebuffer(f.f);gl.deleteTexture(f.t)}gl.deleteRenderbuffer(this.bl.d)}
    const alvo=(x,y,d)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,x,y,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(d)gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);return{t,f,x,y}};
    const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);
    const x=Math.max(4,W>>1),y=Math.max(4,H>>1);this.bl={W,H,d,f:[alvo(W,H,d),alvo(W,H),alvo(x,y),alvo(x,y)]};this.br.n=0;return this.bl}
  /* ---- estado do WebGL: só chama quando muda de verdade ---- */
  usa(p){if(this.pa!==p){this.pa=p;this.gl.useProgram(p.p)}}
  liga(v){if(this.vb!==v){this.vb=v;this.gl.bindVertexArray(v)}}
  u1(k,v){const p=this.pa,u=p.u[k];if(u&&p.c[k]!==v){p.c[k]=v;this.gl.uniform1f(u,v)}}
  /* n: tamanho de cada item (1 a 4); 0: matriz 4x4 */
  un(k,a,n){const p=this.pa,u=p.u[k];if(!u)return;const l=a.length;let c=p.c[k],d=false;if(!c){c=p.c[k]=new Float32Array(l);d=true}for(let i=0;i<l;i++){const x=Math.fround(a[i]);if(c[i]!==x){c[i]=x;d=true}}if(!d)return;const gl=this.gl;if(n===3)gl.uniform3fv(u,c);else if(n===0)gl.uniformMatrix4fv(u,false,c);else if(n===1)gl.uniform1fv(u,c);else if(n===2)gl.uniform2fv(u,c);else gl.uniform4fv(u,c)}
  /* ---- as passadas ---- */
  luz(eye,bri,esp){this.un('eye',eye,3);this.un('rim',this.rim,3);this.un('KL',this.KL,3);this.un('LM',this.LM,0);this.u1('sombra',this.temS?1:0);this.u1('bri',bri);this.u1('espelho',esp)}
  ossos(VP){const p=this.pa,gl=this.gl,M=window.BODY;this.un('VP',VP,0);if(p.vB!==this.vB){p.vB=this.vB;gl.uniformMatrix4fv(p.u.B,false,this.Bm)}this.un('AC',this.AC,1);this.u1('resp',this.resp);this.un('lo',M.lo,3);this.un('hi',M.hi,3)}
  corpo(VP,eye,bri,esp){const gl=this.gl;this.usa(this.pb);this.ossos(VP);this.luz(eye,bri,esp);this.un('H',this.H,1);this.un('H2',this.H2,1);this.un('hot',this.hot,3);this.u1('time',this.time);this.u1('pronto',this.pronto);const p=this.pb;if(p.c.modo!==this.modo){p.c.modo=this.modo;gl.uniform1i(p.u.modo,this.modo)}
    this.u1('agua',this.agua);this.u1('pis',this.pis);this.u1('ato',this.modo===2?this.ato:0);this.un('olho',this.olho,2);if(!this.ligadas){this.ligadas=true;['cor','nor','ao','id'].forEach((k,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.tex[k])})}
    this.liga(this.vao);gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0)}
  pecas(so){const gl=this.gl;for(const g of this.grs){const n=so?g.som:g.q;if(n){this.liga(g.va);gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0,n)}}}
  equip(VP,eye,bri,esp){if(!this.np)return;this.usa(this.pp);this.un('VP',VP,0);this.luz(eye,bri,esp);this.pecas(false)}
  quad(){this.liga(this.vF.va);this.gl.drawElements(this.gl.TRIANGLES,6,this.gl.UNSIGNED_SHORT,0)}
  piso(VP,eye,bri){const e=this.ex;this.usa(this.pf);this.un('VP',VP,0);this.luz(eye,bri,0);this.un('cen',(e&&e.floor)||P0Z,3);this.u1('R',(e&&e.R)||1.15);this.un('trim',this.trim,3);this.u1('time',this.time);this.u1('ring',this.ring);this.un('CT',this.CT,4);this.quad()}
  faiscas(VP,hh){const gl=this.gl;this.usa(this.pe);this.un('VP',VP,0);this.u1('time',this.time);this.u1('px',hh/90);this.un('hot',this.rim,3);this.liga(this.vE);gl.drawArrays(gl.POINTS,0,34)}
  passa(de,pa,dx,dy){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,de.t);gl.bindFramebuffer(gl.FRAMEBUFFER,pa.f);gl.viewport(0,0,pa.x,pa.y);gl.uniform2f(this.pq.u.d,dx/de.x,dy/de.y);this.quad()}
  draw(){
    const gl=this.gl;if(!this.ok||!gl)return;const Qd=Motor.fixa==null?this.q:Motor.fixa,c=this.c,dpr=Math.min(Qd>0?2:1.5,window.devicePixelRatio||1),w=Math.round(c.clientWidth*dpr),h=Math.round(c.clientHeight*dpr);if(!w||!h)return;
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    /* tanque deste quadro; o do quadro passado continua valendo até o próximo */
    const t=this.tq[this.nt^=1];t.nv=t.nm=t.nq=t.nd=t.no=t.nl=0;T=t;try{this.pinta(gl,Qd,w,h)}finally{T=null}}
  pinta(gl,Qd,w,h){
    const vivo=!!this.raf;if(!vivo){this.ato=this.ex&&this.ex.vivo?.3:.85}
    const st=this.poseAt(this.phase),P=solve(st.q);let Q=P;if(this.de&&this.mt<1)Q=entre(this.de,local(P),this.mt);else this.de=null;if(!this.o0){this.o0={};for(const n of ORD)this.o0[n]=[...P.O[n][0]]}this.lab=st.lab;this.w=st.w;if(this.onPhase)this.onPhase(st.lab);
    const cm=this.cam,vv=this.ex&&this.ex.vivo&&!this.calmo&&vivo?1:0,a=(cm.az+vv*3.2*Math.sin(this.time*.23))*D2R,e=(cm.el+vv*.8*Math.sin(this.time*.31))*D2R,asp=w/h,fov=30*D2R;/* a câmera abre e vai 10 cm para o lado enquanto o corpo reage: a mão do aceno não passa por cima do nome */
    if(this.enq&&!this.vol)this.vol=this.mede();const qd=this.enq?this.enquadra(a,e,asp):null,cc=qd?this.cq=this.dd==null||!vivo||!this.cq?semTanque(()=>[...qd.c]):semTanque(()=>v3.lerp(this.cq,qd.c,this.kd==null?1:this.kd)):(this.ab=vivo?(this.ab||0)+((this.volta?.1:0)-(this.ab||0))*(this.kd||1):0)>.001?v3.add(cm.c,V(-Math.cos(a)*this.ab,0,Math.sin(a)*this.ab)):cm.c;if(!qd)this.cq=null;
    const da_=qd?qd.d:this.fit?Math.max(this.fit,1.9/asp)*(this.volta?1.2:1):cm.d*(asp<1.05?Math.min(1.55,1.05/asp):1);const dd=this.dd=this.dd==null||!vivo?da_:this.dd+(da_-this.dd)*(this.kd==null?1:this.kd);
    const eye=v3.add(cc,V(Math.sin(a)*Math.cos(e)*dd,Math.sin(e)*dd,Math.cos(a)*Math.cos(e)*dd)),VP=mul4(persp(fov,asp,.1,20),look(eye,cc),this.VP);this.VPm=VP;
    const E=v3.norm(V(eye[0],eye[1]-.9,eye[2])),RT=v3.norm(V(E[2],0,-E[0])),KL=this.KL=v3.norm(V(.231+E[0]*.341+RT[0]*.26,.78+E[1]*.341,.341+E[2]*.341+RT[2]*.26));
    /* equipamento */
    for(const g of this.grs)g.q=g.z=0;if(this.ex&&this.ex.eq&&(!this.de||this.mt>.72)){this.kit.abre(this.resp,this.phase,this.de?this.mt:1);this.ex.eq(this.kit,P,st)}
    this.np=0;for(const g of this.grs){g.som=g.q;if(g.z){g.a.set(g.s.subarray(0,g.z*INST),g.q*INST);g.q+=g.z}this.np+=g.q;const k=g.q*INST;if(!k)continue;if(g.nu<0){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferData(gl.ARRAY_BUFFER,g.a.byteLength,gl.DYNAMIC_DRAW);g.nu=0}
      if(g.nu!==g.q||difere(g.a,g.u,k,0)){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.a,0,k);g.u.set(g.a);g.nu=g.q}}
    const B=window.BODY.bones,Bm=this.Bm;for(let i=0;i<NB;i++){const b=Q.B[B[i]];mat(b[0],b[1],Bm,i*16)}this.vB++;this.guarda(P,Q);
    /* onde estão os pontos do corpo e quanto andaram desde o último quadro */
    const pn=this.pn,pu=this.pu;pu.set(pn);for(let i=0;i<PTS.length;i++){const b=Q.B[PTS[i]],o=this.o0[PTS[i]],r=b[0],s=b[1],k=i*3;pn[k]=r[0][0]*o[0]+r[1][0]*o[1]+r[2][0]*o[2]+s[0];pn[k+1]=r[0][1]*o[0]+r[1][1]*o[1]+r[2][1]*o[2]+s[1];pn[k+2]=r[0][2]*o[0]+r[1][2]*o[1]+r[2][2]*o[2]+s[2]}
    if(vivo&&difere(pn,pu,NP,.12*(this.dtq||.033)))this.rap=.5;/* algum ponto passou de 12 cm/s: 60 quadros por mais meio segundo */
    /* volume dos músculos */
    const fx=vivo?this.fl:this.flex,AC=this.AC;for(let i=1;i<18;i++)AC[i]=VOLA[i]*Math.min(1.1,(this.H[i]+this.H2[i]*.5)*this.ato+(fx?fx[i]:0));
    /* olhos acompanham quem está olhando */
    {const hd=Q.B.head,l=m3.app(m3.tr(hd[0]),v3.norm(V(eye[0]-pn[24],eye[1]-pn[25],eye[2]-pn[26]))),s=this.od||ZZ,ol=this.olho,l2=l[2]>.15,x=l2?lim(l[0]*.0145,.0042)+s[0]:s[0],y=l2?lim(l[1]*.0145,.0026)+s[1]:s[1];if(vivo){ol[0]+=(x-ol[0])*.28;ol[1]+=(y-ol[1])*.28}else{ol[0]=x;ol[1]=y}}
    const cx=pn[18]*.6,cz=pn[20]*.6,ce=V(cx,.72,cz);mul4(orto(1.42,.5,6),look(v3.mad(ce,KL,3.2),ce),this.LMn);
    /* contato com o chão: escurece onde pés, joelhos, quadril e mãos encostam */
    const CT=this.CT;for(let i=0;i<8;i++){const r=CHAO[i][0],k=i*4;CT[k]=pn[i*3];CT[k+1]=pn[i*3+2]+(r===.13?.05:0);CT[k+2]=r;CT[k+3]=.62*Math.exp(-Math.max(0,pn[i*3+1]-CHAO[i][1])*9)}
    gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
    /* 1. sombra: só quando corpo, luz ou equipamento mudaram mais que meio ponto do mapa (1,4 mm) */
    if(this.temS&&(!vivo||this.velhaS())){this.LM.set(this.LMn);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fS);gl.viewport(0,0,TS,TS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);
      this.usa(this.sb);this.ossos(this.LM);this.liga(this.vao);gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0);
      if(this.np){this.usa(this.sp);this.un('VP',this.LM,0);this.pecas(true)}
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.tS)}
    else if(!this.temS)this.LM.set(this.LMn);
    gl.clearColor(0,0,0,0);
    /* 2. brilho: no movimento lento, um desenho serve para dois quadros (é um borrão largo) */
    let bl=null;if(Qd>0&&!this.noFloor){bl=this.brilho(w,h);const br=this.br;if(vivo&&br.n===1&&!difere(pn,br.p,NP,.006)&&!difere(VP,br.VP,16,.006))br.n=2;else{br.n=1;br.p.set(pn);br.VP.set(VP);const f=bl.f;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,f[0].f);gl.viewport(0,0,bl.W,bl.H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.depthMask(false);this.piso(VP,eye,1);gl.depthMask(true);this.corpo(VP,eye,1,0);this.equip(VP,eye,1,0);if(this.embers){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.faiscas(VP,bl.H);gl.depthMask(true);gl.disable(gl.BLEND)}
      gl.disable(gl.DEPTH_TEST);this.usa(this.pq);this.u1('fim',0);gl.activeTexture(gl.TEXTURE5);
      this.passa(f[0],f[1],1,0);this.passa(f[1],f[0],0,1);this.passa(f[0],f[2],2,0);this.passa(f[2],f[3],0,1.6);this.passa(f[3],f[2],2.4,0);this.passa(f[2],f[3],0,2.4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST)}}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    /* 3. reflexo, piso, corpo, equipamento */
    if(!this.noFloor){
      if(Qd>1&&eye[1]>.12){const ve=mul4(VP,ESP,this.VE),ee=V(eye[0],-eye[1],eye[2]);this.corpo(ve,ee,0,1);this.equip(ve,ee,0,1);gl.clear(gl.DEPTH_BUFFER_BIT)}
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.piso(VP,eye,0);gl.depthMask(true);gl.disable(gl.BLEND)}
    this.corpo(VP,eye,0,0);this.equip(VP,eye,0,0);
    gl.enable(gl.BLEND);gl.depthMask(false);
    if(this.embers){gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.faiscas(VP,h)}
    if(bl){gl.disable(gl.DEPTH_TEST);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);this.usa(this.pq);this.u1('fim',1);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,bl.f[0].t);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,bl.f[3].t);this.quad();gl.enable(gl.DEPTH_TEST)}
    gl.depthMask(true);gl.disable(gl.BLEND)
  }
  /* a sombra guardada ainda serve? Se não serve, anota o que vai ser desenhado agora */
  velhaS(){const s=this.sh,A=s.A;let v=!s.n||difere(this.pn,s.p,NP,.0012)||difere(this.LMn,this.LM,16,.0012)||difere(this.Bm,s.B,NB*16,.012)||difere(this.AC,A,18,.0006)||Math.abs(this.resp*.0085-A[18])>.0006;
    if(!v)for(const g of this.grs)if(g.nh!==g.q||g.q&&difere(g.a,g.h,g.q*INST,.0012)){v=true;break}
    if(v){s.n=1;s.p.set(this.pn);s.B.set(this.Bm);A.set(this.AC);A[18]=this.resp*.0085;for(const g of this.grs){g.h.set(g.a);g.nh=g.q}}return v}
}
const P0Z=[0,0,0],ZZ=[0,0],lim=(x,m)=>Math.max(-m,Math.min(m,x));
/* velocidade constante com começo e fim macios (a e b: frações para acelerar e frear) */
function rampa(k,a,b){const v=1/(1-(a+b)/2);return k<a?v*k*k/(2*a):k>1-b?1-v*(1-k)*(1-k)/(2*b):v*(k-a/2)}
const suaveSubida=k=>{const r=rampa(k,.20,.30);return Math.max(0,Math.min(1,r+.042*Math.sin(r*6.28318)))};
/* ---- peças dos equipamentos ---- */
const cor=(c,f,e)=>{c.f=f;if(e)c.e=e;return c};
const COL={steel:cor([.42,.47,.50],.05),dark:cor([.010,.015,.019],.7),pad:cor([.016,.034,.043],.85),plate:cor([.010,.014,.018],.45),red:cor([.012,.17,.23],.35,[.004,.10,.135]),frame:cor([.030,.046,.056],.35),wood:cor([.10,.075,.05],.8),cable:cor([.45,.50,.52],.2)};
/* As peças vão direto para a memória das instâncias (Avatar.peca): todas as caixas saem num desenho só, todos os cilindros em outro. */
function kit(av){
  const K={v:v3,m3,COL,resp:0,some:1,
    /* a cada quadro. some: objeto na mão cresce ao pegar e some ao guardar */
    abre(resp,fase,mt){K.resp=resp;K.some=smooth(.72,1,mt)*(1-smooth(.93,.99,fase))},
    box(c,s,B,col,ns){B=B||m3.id();av.peca('b',col||COL.pad,ns,M3(v3.mul(B[0],s[0]),v3.mul(B[1],s[1]),v3.mul(B[2],s[2])),c)},
    cyl(a,b,r,col,ns){const d=v3.sub(b,a),L=v3.len(d);if(L<1e-5)return;const y=v3.mul(d,1/L),x=v3.norm(v3.cross(Math.abs(y[1])>.9?[1,0,0]:CIMA,y)),z=v3.cross(x,y);av.peca('c',col||COL.steel,ns,M3(v3.mul(x,r),d,v3.mul(z,r)),a)},
    sph(c,r,col){av.peca('s',col||COL.steel,0,M3(V(r,0,0),V(0,r,0),V(0,0,r)),c)},
    /* superfície feita sob medida (ex.: coberta), calculada uma vez */
    malha(id,g,col,m){av.sobMedida(id,g);const e=m||[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];av.peca(id,col,0,M3(V(e[0],e[1],e[2]),V(e[4],e[5],e[6]),V(e[8],e[9],e[10])),V(e[12],e[13],e[14]))},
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
