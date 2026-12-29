/* Poses de mobilidade e alongamento. Mesmos eixos de poses.js: x = esquerda do avatar, y = cima, z = frente.
   Cada pose mostra o lado esquerdo; o lado direito é o espelho dela (sufixo ~d). m = 1 ou -1 na cena espelhada. */
(function(){
'use strict';
const {v3}=Motor,S=Math.sin,C=Math.cos,PI=Math.PI,P=window.POSES;
const flip=o=>{if(!o)return o;const r={};for(const k in o)r[k]=Array.isArray(o[k])?[-o[k][0],o[k][1],o[k][2]]:o[k];return r};
const flipL=o=>{const r=flip(o);r.out=-(o.out==null?8:o.out);if(o.rl)r.rl=-o.rl;if(o.fy)r.fy=-o.fy;return r};
const espelha=q=>{const r={...q};for(const k of['yaw','roll','tw','side','look'])if(q[k])r[k]=-q[k];if(q.P)r.P=[-q.P[0],q.P[1],q.P[2]];
  if(q.AR){r.A=flip(q.AR);r.AR=flip(q.A)}if(q.LR){r.L=flipL(q.LR);r.LR=flipL(q.L)}return r};
const mat=(K,m,c,w,l)=>K.box([0,.006,c||0],[w||.72,.012,l||1.75],null,K.COL.pad,1);
const poste=(K,x,z,h)=>{K.cyl([x,.02,z],[x,h||1.12,z],.024,K.COL.frame);K.cyl([x,.0,z],[x,.025,z],.16,K.COL.frame);K.cyl([x,h||1.12,z],[x,(h||1.12)+.03,z],.036,K.COL.steel)};
const ar=ph=>S(ph*2*PI); /* respiração */
const fixo=(o,f)=>({per:5.2,hold:1,lbf:()=>'Segure e respire',...o,fn:ph=>f(ar(ph))});
const chao=(x,z,h)=>({p:[x,.035,z],palm:1,h:h||[.05,0,1],g:[-1,0,0],e:[1,.2,-1],curl:.03});
const cab={sp:'chest',p:[.125,1.60,-.01],g:[0,-1,.2],e:[1,.1,-.1],curl:.35};
const quatro={t:[.02,-1,0],s:[.02,-.02,-1],free:62};
const N={};

/* ---------- dinâmicos ---------- */
N.gato={t:[1.8,.4,1.8,.4],lb:['Arredonde as costas','','Afunde e olhe à frente',''],cam:{az:74,el:12,d:3.5,c:[0,.34,.0]},R:1.15,
  a:{P:[0,.505,-.24],pitch:96,lum:-14,tho:-10,nk:-34,A:chao(.19,.27),L:quatro},b:{P:[0,.500,-.25],pitch:60,lum:26,tho:30,nk:34,A:chao(.19,.27),L:quatro},eq:K=>mat(K)};
{const base={P:[0,.505,-.24],pitch:84,lum:2,tho:2,nk:-10,A:cab,AR:flip(chao(.16,.29)),L:quatro};
N.giro_torax={t:[1.7,.5,1.5,.3],lb:['Abra o cotovelo','','Volte',''],cam:{az:38,el:14,d:3.5,c:[0,.40,.02]},R:1.15,a:{...base,tw:-26},b:{...base,tw:52,look:18},eq:K=>mat(K)};}
N.balanco={per:2.1,lbf:()=>'Balance sem pressa',cam:{az:74,el:7,d:4.2,c:[0,.90,0]},R:1.2,
  fn(ph){const w=S(ph*2*PI),g=(w*36+8)*PI/180;return{P:[0,.945,0],pitch:3-w*3,lum:w*3,L:{t:[.03,-C(g),S(g)],s:[0,-1,w>0?S(g)*.9:S(g)*1.05-.30*Math.max(0,-w)],free:0},LR:{a:[-.10,.09,-.02],k:[-.1,0,1],out:-8},
    AR:{p:[-.42,1.14,.10],g:[0,.2,1],e:[-.6,-1,-.6],curl:.8},A:{u:[.55,-1,-.18*w],f:[.35,-1,.25],g:[0,0,1],curl:.3}}},
  eq(K,s,st,m){poste(K,-.45*(m||1),.10)}};
N.circulo={per:2.6,lbf:()=>'Círculos grandes',cam:{az:34,el:7,d:4.4,c:[0,1.02,0]},
  fn(ph){const g=ph*2*PI,u=[.42+.10*C(g),-C(g),S(g)*.92-.08];return{P:[0,.945,0],pitch:1,tho:-2-3*(-C(g)),nk:0,L:{a:[.14,.09,0],k:[.2,0,1],out:12},A:{u,f:u,g:[0,.1,1],curl:.12,solto:1}}}};
{const maos={sp:'chest',p:[.025,1.30,.26],g:[-.2,1,0],e:[1,-.7,.1],curl:.6},maosR=flip(maos),LR={a:[-.10,.13,-.36],k:[-.05,-.6,1],tip:42,out:-2};
N.avanco_giro={t:[1.6,.9,1.3,.5],lb:['Passo longo e gire','','Volte',''],cam:{az:62,el:9,d:4.2,c:[0,.80,.10]},R:1.35,
  a:{P:[0,.94,0],pitch:3,A:maos,AR:maosR,L:{a:[.10,.09,0],k:[.1,0,1],out:6},LR:{a:[-.10,.09,-.02],k:[-.1,0,1],out:-6}},
  m:{P:[0,.87,.10],pitch:5,tw:10,A:maos,AR:maosR,L:{a:[.11,.19,.36],k:[.1,0,1],tip:-12,out:5},LR:{a:[-.10,.10,-.20],k:[-.1,0,1],tip:16,out:-5}},
  b:{P:[0,.56,.12],pitch:4,tw:44,look:16,A:maos,AR:maosR,L:{a:[.12,.09,.52],k:[.12,0,1],out:3},LR}};}
{const m={sp:'chest',p:[.022,1.27,.22],g:[0,.25,1],e:[1,-.8,.2],curl:.05,h:[-.1,1,.2]};
N.agacho_fundo={t:[2,1.2,1.5,.4],lb:['Desça fundo','Abra os joelhos','Suba',''],cam:{az:36,el:9,d:4.0,c:[0,.78,0]},R:1.2,
  a:{P:[0,.915,0],pitch:3,A:m,L:{a:[.23,.09,-.01],k:[.55,0,1],out:26}},b:{P:[0,.345,-.13],pitch:24,lum:4,nk:-16,A:m,L:{a:[.23,.09,-.01],k:[.80,0,1],out:26}}};}

/* ---------- estáticos ---------- */
N.posterior_pe=fixo({cam:{az:68,el:9,d:4.0,c:[0,.74,.24]},R:1.3,eq(K,s,st,m){const x=.10*(m||1);K.box([x,.385,.80],[.42,.05,.30],null,K.COL.pad);for(const k of[-.17,.17])K.box([x+k,.18,.80],[.04,.36,.26],null,K.COL.frame)}},
  b=>({P:[0,.938,-.05],pitch:50+b*1.2,lum:3,tho:3,nk:-14,L:{a:[.10,.49,.695],k:[.03,1,.1],tip:-68,out:3},LR:{a:[-.10,.09,-.03],k:[-.1,0,1],out:-6},A:{p:[.12,.70,.46],g:[-1,0,0],e:[1,0,-.6],curl:.3},AR:{p:[-.12,.72,.14],g:[1,0,0],e:[-1,0,-.8],curl:.3}}));
N.quadriceps_pe=fixo({cam:{az:104,el:6,d:4.1,c:[0,.92,0]},eq(K,s,st,m){poste(K,-.44*(m||1),.08)}},
  b=>({P:[0,.945,.0],pitch:-3-b*.4,L:{t:[.0,-1,-.10],s:[.02,.90,-.44],free:52},LR:{a:[-.10,.09,-.01],k:[-.1,0,1],out:-6},A:{p:[.135,.90,-.245],g:[-.2,-.2,-1],e:[.5,-.2,-1],curl:.7},AR:{p:[-.41,1.14,.08],g:[0,.2,1],e:[-.6,-1,-.6],curl:.8}}));
N.flexor=fixo({cam:{az:66,el:9,d:3.7,c:[0,.62,.05]},R:1.2,eq:(K,s,st,m)=>K.box([0,.006,-.02],[.60,.012,1.55],null,K.COL.pad,1)},
  b=>({P:[0,.445,.10+b*.004],pitch:-7,lum:3,tho:-4-b,nk:3,L:{t:[.0,-.86,-.50],s:[0,-.01,-1],free:64},LR:{a:[-.11,.09,.50],k:[-.08,1,1],out:-3},A:{sp:'pelvis',p:[.10,.92,.24],g:[-1,0,0],e:[1,-.2,-.5],curl:.35},AR:{p:[-.12,.60,.40],g:[1,0,0],e:[-1,0,-.5],curl:.35}}));
N.panturrilha_parede=fixo({cam:{az:98,el:6,d:4.1,c:[0,.84,.10]},R:1.2,floor:[0,0,.05],eq(K){K.box([0,.92,.665],[1.05,1.84,.05],null,K.COL.frame)}},
  b=>({P:[0,.840,.05],pitch:14+b*.5,nk:-10,L:{a:[.10,.09,-.325],k:[.02,0,1],out:0},LR:{a:[-.10,.09,.25],k:[-.05,0,1],out:0},A:{p:[.20,1.36,.625],palm:1,h:[0,1,.0],g:[-1,0,0],e:[.5,-1,-.2],curl:.03}}));
N.gluteo4=fixo({cam:{az:58,el:22,d:3.3,c:[0,.30,-.10]},R:1.2,floor:[0,0,-.1],eq:(K)=>mat(K,1,-.12)},
  b=>({P:[0,.118,0],pitch:-90,nk:10,LR:{t:[-.02,.90,-.42-b*.02],s:[0,.18,1],free:0},L:{a:[-.10,.565,-.055],k:[1,.55,.55],free:0},A:{p:[-.03,.36,-.115],g:[-1,.1,0],e:[1,-.2,-.3],curl:.75},AR:{p:[-.20,.36,-.115],g:[1,.1,0],e:[-1,-.2,-.3],curl:.75}}));
N.borboleta=fixo({cam:{az:28,el:14,d:3.2,c:[0,.36,.08]},R:1.1,eq:(K)=>K.box([0,.006,.10],[1.05,.012,1.0],null,K.COL.pad,1)},
  b=>({P:[0,.128,-.10],pitch:16+b*1.2,lum:4,tho:4,nk:-14,L:{a:[.088,.058,.30],k:[1,.16+b*.01,.15],rl:-80,out:4},A:{p:[.06,.125,.36],g:[-1,0,0],e:[1,.1,-.2],curl:.6}}));
N.peito_porta=fixo({cam:{az:-24,el:6,d:4.1,c:[.08,1.0,0]},eq(K,s,st,m){m=m||1;K.box([.50*m,1.02,-.205],[.09,2.04,.14],null,K.COL.frame);K.box([.50*m,1.02,-.133],[.095,2.04,.006],null,K.COL.steel)}},
  b=>({P:[-.02,.925,.04],yaw:-20-b*.6,pitch:4,look:-8,A:{u:[1,.04,-.30],f:[.04,1,-.10],g:[-1,0,0],h:[0,1,0],curl:.05,pr:-.02},AR:{u:[-.18,-1,.0],f:[-.05,-1,.2],g:[0,0,1],curl:.4},L:{a:[.12,.09,-.20],k:[.1,0,1],out:0},LR:{a:[-.12,.09,.26],k:[-.1,0,1],out:-14}}));
N.crianca=fixo({cam:{az:72,el:14,d:3.3,c:[0,.22,.10]},R:1.2,floor:[0,0,.05],eq:(K)=>mat(K,1,.08)},
  b=>({P:[0,.262,-.33],pitch:92,lum:9+b,tho:8+b,nk:-2,L:{t:[.30,-.36,.88],s:[-.12,-.16,-1],free:76},A:{p:[.17,.035,.62],palm:1,h:[0,0,1],g:[-1,0,0],e:[1,.55,0],curl:.03}}));
N.triceps_cab=fixo({cam:{az:158,el:7,d:3.6,c:[0,1.22,0]}},
  b=>({P:[0,.945,0],pitch:0,side:-3,nk:6,L:{a:[.13,.09,0],k:[.2,0,1],out:10},A:{sp:'chest',u:[-.05,1,-.10],f:[-.42,-1,-.26],g:[-1,0,0],curl:.25,e:[0,0,-1]},AR:{sp:'chest',p:[.115,1.735,-.045],g:[1,0,-.2],e:[-1,.8,-.2],curl:.55}}));
N.ombro_cruz=fixo({cam:{az:14,el:6,d:3.5,c:[0,1.20,0]}},
  b=>({P:[0,.945,0],pitch:0,tw:-4,L:{a:[.13,.09,0],k:[.2,0,1],out:10},A:{sp:'chest',u:[-.66,-.06,.76],f:[-1,-.02,.18],g:[0,0,1],curl:.25,pr:.03},AR:{sp:'chest',p:[.055,1.40,.335],g:[0,1,.1],e:[-.7,-1,.3],curl:.55}}));
N.cobra=fixo({cam:{az:68,el:11,d:3.6,c:[0,.26,-.06]},R:1.3,floor:[0,0,-.1],eq:(K)=>mat(K,1,-.12,.72,1.85)},
  b=>({P:[0,.125,-.08],pitch:76,lum:-17,tho:-15-b,nk:-10,A:{u:[.06,-1,.08],f:[-.12,-.02,1],g:[-1,0,0],h:[-.08,0,1],curl:.05},L:{t:[.05,-.06,-1],s:[0,-.02,-1],free:82}}));

const LADOS=['giro_torax','balanco','avanco_giro','posterior_pe','quadriceps_pe','flexor','panturrilha_parede','gluteo4','peito_porta','triceps_cab','ombro_cruz'];
for(const k in N){const p=P['al_'+k]=N[k];if(LADOS.includes(k)){const e={...p,cam:{...p.cam,az:-p.cam.az,c:[-p.cam.c[0],p.cam.c[1],p.cam.c[2]]}};if(p.fn)e.fn=(ph,t)=>espelha(p.fn(ph,t));for(const s of['a','b','m'])if(p[s])e[s]=espelha(p[s]);if(p.eq)e.eq=(K,s,st)=>p.eq(K,s,st,-1);P['al_'+k+'~d']=e}}
Motor.espelha=espelha;
})();
