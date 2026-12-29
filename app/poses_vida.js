/* Avatar vivo: postura de descanso com gestos soltos e reações curtas a cada coisa registrada. */
(function(){
'use strict';
const P=window.POSES,{mix,v3,cor}=Motor,PI=Math.PI,S=Math.sin,C=Math.cos;
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const D=a=>{const o={...a};for(const k of['u','f','g','p','e','h'])if(o[k])o[k]=[-o[k][0],o[k][1],o[k][2]];return o}; /* espelha um braço */
const rel=(b,c)=>({u:[.27,-1,-.05],f:[.10,-1,.25],g:[-.35,0,1],curl:.55,...b});
/* leva o corpo de q até a pose z: tronco e cabeça nos parâmetros, braços pela articulação, pés onde já estavam */
function ate(q,z,k){const{A,AR,...c}=q,{A:B,AR:BR,...d}=z,o=mix(c,d,k);o.bm={a:{A,AR},b:{A:B||A,AR:BR||AR},k};return o}
/* em pé, trocando o apoio de uma perna para a outra */
function base(t,av){
  const w=Math.tanh(S(t*.21)*3)/.995,a=S(t*.21-.5),b=av?av.resp:S(t*1.4),az=av?av.cam.az*PI/180:.3,b1=S(t*.8-.6),b2=S(t*.8-1.1);
  return{P:[.026*w,.941+.0015*b,.004*S(t*.37)],pitch:1,yaw:2*w,roll:1.8*w,side:-2.7*w,tw:-1.5*a,tho:-1.4-b*.8,nk:-1+b*.5,look:22*S(az)*(.6+.4*C(az))+4*S(t*.31),hr:1.4*a,
    L:{a:[.135,.09,.015],k:[.2,0,1],out:14},LR:{a:[-.13,.09,-.045],k:[-.2,0,1],out:-18},
    A:rel({u:[.27+.02*a,-1,-.05+.016*b1],f:[.10,-1,.25+.02*b2],curl:.55+.06*S(t*.6),el:.003*b}),AR:D(rel({u:[.27-.02*a,-1,-.05-.016*b1],f:[.10,-1,.25-.02*b2],curl:.55+.06*S(t*.53+1),el:.003*b}))}}
/* gestos: q é a postura atual, k vai de 0 a 1 */
const GESTO=[
  {d:3.8,f:(q,k)=>({...q,nk:13,look:8,hr:0,A:{u:[.30,-.86,.42],f:[-.80,.16,.58],g:[.1,.35,-1],curl:.75,el:.006}})},              /* olha a pulseira */
  {d:3.6,f:(q,k)=>{const a=k*PI*2,e={el:.014+.012*S(a),pr:.012*C(a)};return{...q,A:{...q.A,...e},AR:{...q.AR,...e},tho:-3}}},      /* gira os ombros, uma volta */
  {d:4.4,f:(q,k)=>({...q,look:26*S(k*PI*2),nk:-1})},                                                                              /* olha em volta */
  {d:4.2,f:(q,k)=>({...q,tho:-6,nk:-5,A:{...q.A,u:[.36,-1,-.14],f:[.18,-1,.10],el:.014,curl:.40},AR:{...q.AR,u:[-.36,-1,-.14],f:[-.18,-1,.10],el:.014,curl:.40}})} /* respira fundo e abre o peito */
];
P.idle={vivo:1,per:5,resp:.24,fundo:.9,cam:{az:18,el:5,d:4.0,c:[0,.90,0]},lbf:()=>'',
  fn(ph,t,av){const q=base(t,av),c=15,n=Math.floor(t/c),x=t-n*c-7;if(!n)return q;const g=GESTO[(n*3+1)%GESTO.length];if(x<0||x>g.d)return q;const k=x/g.d;return ate(q,g.f(q,k),sm(0,.30,k)*(1-sm(.70,1,k)))}};
/* cansado: ombros caídos, pálpebras pesadas e um bocejo */
P.cansado={vivo:1,per:8,resp:.20,fundo:1.1,cam:P.idle.cam,lbf:()=>'',pis:(k)=>.42+.5*sm(.45,.52,k)*(1-sm(.70,.78,k)),
  fn(ph,t,av){const q=base(t*.7,av),y=sm(.40,.54,ph)*(1-sm(.70,.86,ph));Object.assign(q,{tho:7+S(t*.7),nk:13-24*y,side:q.side*1.2,look:q.look*.4*(1-y),P:[q.P[0],.932,.0]});q.A.u=[.20,-1,.10];q.A.f=[.02,-1,.22];q.AR.u=[-.20,-1,.10];q.AR.f=[-.02,-1,.22];q.A.el=q.AR.el=-.010;
    return y>0?ate(q,{...q,AR:{u:[-.42,-.44,.76],f:[.50,.88,-.14],g:[.35,.1,-.9],h:[.74,.62,-.22],curl:.30,el:.010}},y):q}};
/* ---- reações: tocam uma vez ---- */
P.aceno={uma:1,per:3.0,fn(ph,t,av){const e=sm(0,.27,ph)*(1-sm(.72,1,ph)),w=S((ph-.22)*3*PI*2*.95)*sm(.18,.32,ph)*(1-sm(.62,.76,ph)),q=base(t,av);return ate(q,{...q,side:q.side-2,hr:-4,nk:-3,AR:{u:[-.86,-.26,.32],f:[-.30-.24*w,1,.26],g:[1,.1,.12],curl:.08,pol:.08,el:.01}},e)}};
P.joia={uma:1,per:2.8,fn(ph,t,av){const e=sm(0,.30,ph)*(1-sm(.70,1,ph)),b=sm(.30,.40,ph)*(1-sm(.42,.56,ph)),q=base(t,av);return ate(q,{...q,nk:3+4*b,hr:3,AR:{u:[-.40,-.82,.42],f:[.02,.26+.06*b,.96],g:[.05,1,-.2],h:[.08,.16+.05*b,1],curl:1.3,pol:-.42,el:.004}},e)}};
const garrafa={c:cor([.02,.20,.30],.15,[.01,.10,.15]),t:cor([.50,.58,.62],.2),a:cor([.04,.28,.42],.1,[.01,.12,.18])},caneca={c:cor([.50,.52,.52],.35),b:cor([.03,.012,.006],.2)},fruta={c:cor([.42,.030,.022],.25),f:cor([.05,.20,.04],.6)};
/* leva a mão direita até a boca; y0 e z0: onde o objeto encosta */
function boca(ph,t,av,gs,ge,dist,a,b,rep,dy){const q=base(t,av);let s=sm(a,a+.21,ph)*(1-sm(b,b+.21,ph));if(rep)s*=1-.28*sm(.38,.47,ph)*(1-sm(.47,.57,ph));
  const g=Motor.slerp(gs,ge,s),nk=-10*s,m=[.012*q.P[0]/.026,1.578+(dy||0)+.006*s,.138-.018*s],alvo=v3.mad(m,g,-dist),des=[-.235,1.09,.27],p=v3.lerp(des,alvo,s);p[2]+=.10*S(s*PI);p[0]-=.05*S(s*PI);
  q.nk=nk;q.look*=1-s;q.hr*=1-s;q.side*=1-.6*s;q.roll*=1-.6*s;q.tho=-1.4-2*s;q.AR={p,g,e:[-.50,-1,-.20],curl:.86,pol:.9,el:.008*s};return q}
P.beber={uma:1,per:4.6,fn:(ph,t,av)=>boca(ph,t,av,[.05,1,.18],[.08,-.42,-.90],.150,.10,.70),eq(K,s){const G=s.J.GR,g=s.J.gR,a=x=>v3.mad(G,g,x);K.cyl(a(-.105),a(.085),.034*K.some,garrafa.c);K.cyl(a(-.100),a(-.02),.0346*K.some,garrafa.a);K.cyl(a(.085),a(.112),.022*K.some,garrafa.c);K.cyl(a(.110),a(.142),.0155*K.some,garrafa.t)}};
P.cafe={uma:1,per:4.6,fn:(ph,t,av)=>boca(ph,t,av,[.05,1,.1],[.05,.78,-.62],.066,.10,.66,0,.028),eq(K,s){const G=s.J.GR,g=s.J.gR,a=x=>v3.mad(G,g,x);K.cyl(a(-.050),a(.055),.040*K.some,caneca.c);K.cyl(a(.0545),a(.0565),.034*K.some,caneca.b)}};
P.comer={uma:1,per:4.8,fn:(ph,t,av)=>boca(ph,t,av,[.1,.9,.3],[.1,.45,-.88],.045,.08,.66,1,.026),eq(K,s){const G=s.J.GR,g=s.J.gR;K.sph(v3.mad(G,g,.012),.036*K.some,fruta.c);K.cyl(v3.mad(G,g,.044),v3.mad(G,g,.062),.0035*K.some,fruta.f)}};
P.espreguica={uma:1,per:4.4,pis:k=>.75*sm(.14,.35,k)*(1-sm(.62,.80,k)),fn(ph,t,av){const e=sm(.02,.40,ph)*(1-sm(.62,.98,ph)),q=base(t,av),pe=l=>({...l,a:[l.a[0],.112,l.a[2]],tip:13});return ate(q,{...q,P:[q.P[0]*.4,.962,0],roll:0,yaw:0,side:3*S(ph*PI*2),tho:-9,nk:-11,look:0,hr:0,L:pe(q.L),LR:pe(q.LR),A:{u:[.50,1,.04],f:[-.12,1,-.04],g:[0,.2,-1],curl:.30,el:.022},AR:{u:[-.50,1,.04],f:[.12,1,-.04],g:[0,.2,-1],curl:.30,el:.022}},e)}};
/* pulo de comemoração: altura do quadril em curva contínua (agacha, sobe, cai, amortece); os pés saem e voltam ao mesmo lugar */
const PULO=[[0,0,0],[.20,-.105,0],[.30,-.008,1.02],[.42,.100,0],[.54,-.008,-1.02],[.68,-.080,0],[.92,0,0],[1,0,0]];
const curva=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const[a,p,m]=K[i],[b,q,n]=K[i+1],h=b-a,u=Math.max(0,Math.min(1,(x-a)/h)),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*p+(u3-2*u2+u)*h*m+(3*u2-2*u3)*q+(u3-u2)*h*n};
P.comemora={uma:1,per:2.6,flex:{biceps:.5},fn(ph,t,av){const q=base(t,av),y=curva(PULO,ph),ar=Math.max(0,y),ag=Math.max(0,-y)/.105,b=sm(.17,.36,ph)*(1-sm(.70,1,ph)),e=sm(0,.12,ph)*(1-sm(.84,1,ph)),pt=30*sm(.004,.085,ar),pe=l=>({...l,a:[l.a[0],l.a[1]+ar*1.14,l.a[2]],tip:pt}),tr=sm(0,.18,ph)*(1-sm(.20,.32,ph));
  const c=mix(q,{...q,P:[q.P[0],q.P[1]+y,q.P[2]-.03*ag],roll:0,yaw:0,side:0,pitch:3+10*ag-3*b,tho:-4*b+3*ag,nk:-7*b-5*ag,look:0,hr:0,L:pe(q.L),LR:pe(q.LR)},e),bx=a=>{const o={...a,u:[a.u[0],a.u[1],a.u[2]-.45*tr],f:[a.f[0],a.f[1],a.f[2]+.20*tr]};return o};delete c.A;delete c.AR;
  c.bm={a:{A:bx(q.A),AR:bx(q.AR)},b:{A:{u:[.66,.78,.16],f:[.02,1,.12],g:[-.3,0,-1],curl:1.3,el:.018},AR:D({u:[.66,.78,.16],f:[.02,1,.12],g:[-.3,0,-1],curl:1.3,el:.018})},k:b};return c}};
P.vitoria={per:4,resp:.3,flex:{biceps:1,peitoral:.7,ombro:.8,dorsal:.8,antebraco:.8,quadriceps:.6,panturrilha:.5,abdomen:.8},cam:{az:12,el:3,d:4.3,c:[0,1.0,0]},lbf:()=>'',
  fn(ph,t,av){const b=S(t*2),r=av?av.resp:b,p=S(t*.5);return{P:[.012*p,.938,0],pitch:-1,roll:1.2*p,side:-2*p,tho:-6-r,nk:-4,look:14*S(t*.35),L:{a:[.17,.09,.03],k:[.25,0,1],out:18},LR:{a:[-.17,.09,-.03],k:[-.25,0,1],out:-18},A:{u:[1,.13+.03*b,.10],f:[-.62-.05*b,.86,.10],h:[-.86,.52,.05],g:[-.1,-.2,-1],curl:1.3,el:.006}}}};
P.flexiona={uma:1,per:3.4,flex:P.vitoria.flex,lbf:()=>'',fn(ph,t,av){const e=sm(0,.32,ph)*(1-sm(.68,1,ph)),q=base(t,av),z=P.vitoria.fn(0,t,av);return ate(q,{...q,pitch:-1,side:0,tho:z.tho,nk:-4,look:q.look*.4,A:z.A,AR:D(z.A)},e)}};
P.relogio={uma:1,per:3.8,fn(ph,t,av){const q=base(t,av);return ate(q,GESTO[0].f(q,ph),sm(0,.30,ph)*(1-sm(.70,1,ph)))}};
/* ---- noite ---- */
const cama={c:cor([.030,.040,.075],.95),t:cor([.20,.24,.36],.95),p:cor([.020,.028,.045],.6),m:cor([.085,.115,.21],1)};
/* coberta: tecido que cai por cima do corpo deitado (alturas calculadas a partir das pernas, do quadril e do tronco) */
function coberta(s){
  const Y=.402,J=s.J,pt=(a,b,k)=>v3.lerp(a,b,k),pe=(l)=>s.F['foot'+l]([l==='L'?.12:-.12,.03,.15]),c=[[pt(J.HL,J.HR,.5),J.C,.170],[J.HR,J.C,.150],[J.HL,J.KL,.098],[J.HR,J.KR,.100],[J.KL,J.AL,.074],[J.KR,J.AR,.074],[J.AL,pe('L'),.062],[J.AR,pe('R'),.062]];
  const nx=44,nz=60,x0=-.56,x1=.56,z0=-.30,z1=1.02,H=[];const X=i=>x0+(x1-x0)*i/nx,Z=j=>z0+(z1-z0)*j/nz;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X(i),z=Z(j);let h=Y+.012;for(const[a,b,r]of c){const dx=b[0]-a[0],dz=b[2]-a[2],k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz+1e-6))),d=Math.hypot(x-a[0]-dx*k,z-a[2]-dz*k),y=a[1]+(b[1]-a[1])*k,R=r+.030;const q=d<R*.8?y+Math.sqrt(R*R-d*d):y+R*.6-(d-R*.8)*1.35;h=Math.max(h,q)}H.push(h)}
  for(let n=0;n<7;n++){const G=H.slice();for(let j=1;j<nz;j++)for(let i=1;i<nx;i++){const k=j*(nx+1)+i;G[k]=Math.max(H[k]*.35+(H[k-1]+H[k+1]+H[k-nx-1]+H[k+nx+1])*.1625,Y+.010)}for(let k=0;k<H.length;k++)H[k]=G[k]}
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,x=X(i),z=Z(j),e=(H[k]-Y);H[k]+=(.0045*S(x*31+z*17+2*S(z*9))+.003*S(z*43-x*21))*Math.min(1,.4+e*4)}
  const V=[],N=[],T=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,l=H[i?k-1:k],r=H[i<nx?k+1:k],u=H[j?k-nx-1:k],d=H[j<nz?k+nx+1:k],n=v3.norm([(l-r)/((x1-x0)/nx*2),1,(u-d)/((z1-z0)/nz*2)]);V.push(X(i),H[k],Z(j));N.push(...n)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;T.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}
  /* barra dobrada na altura do peito e laterais que descem do colchão */
  const faixa=(p,n)=>{const b=V.length/3;for(const[a,c]of p){V.push(...a,...c);N.push(...n,...n)}for(let i=0;i<p.length-1;i++){const k=b+i*2;T.push(k,k+1,k+2,k+2,k+1,k+3)}};
  const el=[],er=[],ef=[],et=[];for(let j=0;j<=nz;j++){const a=j*(nx+1),b=a+nx;el.push([[X(0),H[a],Z(j)],[X(0)-.012,.255+.012*S(j*.7),Z(j)]]);er.push([[X(nx),H[b],Z(j)],[X(nx)+.012,.255+.012*S(j*.6+1),Z(j)]])}
  for(let i=0;i<=nx;i++){const a=nz*(nx+1)+i;ef.push([[X(i),H[a],Z(nz)],[X(i),.255+.012*S(i*.8),Z(nz)+.012]]);et.push([[X(i),H[i],Z(0)],[X(i),H[i]-.030,Z(0)+.004]])}
  faixa(el,[-1,0,0]);faixa(er,[1,0,0]);faixa(ef,[0,0,1]);faixa(et,[0,.3,-1]);return[V,N,T]}
P.dorme={vivo:1,per:10,resp:.17,fundo:1.3,pis:()=>1,R:1.45,cam:{az:58,el:22,d:3.5,c:[.02,.48,-.04]},lbf:()=>'',
  fn(ph,t,av){const b=av?av.resp:0;return{P:[0,.572,.045],pitch:-90,gir:90,side:-1.5,lum:4,tho:5-b*.6,nk:9,look:0,hr:-4,
    LR:{t:[.68,-.10,.70],s:[-.56,-.13,.82],free:30},L:{t:[.50,-.02,.86],s:[-.50,.0,.86],free:30},
    AR:{u:[.70,-.52,.40],f:[.10,-.50,-.86],g:[.55,-.55,.3],h:[.10,-.20,-1],curl:.30,el:-.004+.003*b},A:{u:[.90,-.10,-.42],f:[-.62,.10,-.78],g:[.6,.2,-.6],h:[-.75,.05,-.60],curl:.22,el:0}}},
  eq(K,s){K.box([0,.12,0],[1.12,.12,2.12],null,cama.p);for(const x of[-.48,.48])for(const z of[-.95,.95])K.box([x,.03,z],[.07,.06,.07],null,cama.p);K.box([0,.29,0],[1.06,.22,2.04],null,cama.c);K.malha('travesseiro',()=>almofada(.68,.40),cama.t,[1,0,0,0,0,1,0,0,0,0,1,0,.10,.452,-.76,1]);{const y=1+.014*(K.resp||0);K.malha('coberta',()=>coberta(s),cama.m,[1,0,0,0,0,y,0,0,0,0,1,0,0,.4*(1-y),0,1])};K.box([0,.42,-1.06],[1.12,.56,.05],null,cama.p)}};
function almofada(w,d){const V=[],N=[],T=[],a=18,b=28,f=(u,v)=>{const x=C(v)*Math.pow(Math.abs(S(u)),.35),z=S(v)*Math.pow(Math.abs(S(u)),.35),q=1/Math.pow(Math.pow(Math.abs(C(v)),5)+Math.pow(Math.abs(S(v)),5)+1e-6,.2);return[x*q*w/2,C(u)*.062-(C(u)>0?.030*Math.exp(-(x*x*3+z*z*3)):0),z*q*d/2]};
  for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const u=.02+i/a*(PI-.04),v=j/b*2*PI,p=f(u,v),n=v3.norm(v3.cross(v3.sub(f(u,v+.02),p),v3.sub(f(Math.min(PI-.01,u+.02),v),p)));V.push(...p);N.push(...(v3.dot(n,p)<0&&Math.abs(p[1])>.01?v3.mul(n,-1):n))}
  for(let i=0;i<a;i++)for(let j=0;j<b;j++){const k=i*(b+1)+j;T.push(k,k+1,k+b+1,k+1,k+b+2,k+b+1)}return[V,N,T]}
const oc={l:cor([.004,.006,.008],.0),a:cor([.02,.03,.035],.2)};
const oculos=(K,s)=>{const B=s.F.Rh,h=s.F.head;for(const x of[-1,1]){K.box(h([x*.033,1.667,.131]),[.054,.040,.006],B,oc.l);K.box(h([x*.0655,1.674,.078]),[.004,.007,.108],B,oc.a)}K.box(h([0,1.674,.132]),[.022,.006,.005],B,oc.a)};
{const f=P.caminhada.fn;P.volta={vivo:1,per:1.2,resp:.32,cam:{az:42,el:6,d:4.1,c:[0,.90,0]},R:1.15,lbf:()=>'',eq:oculos,
  fn(ph){const q=f(ph);q.P=[0,q.P[1]-.09,0];q.L={...q.L,a:[q.L.a[0],q.L.a[1]-.09,q.L.a[2]]};q.LR={...q.LR,a:[q.LR.a[0],q.LR.a[1]-.09,q.LR.a[2]]};q.pitch=3;q.nk=2;return q}}}
P.toque=['aceno','joia','flexiona','relogio'];
})();
