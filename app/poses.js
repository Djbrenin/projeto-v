/* Poses e equipamentos de cada exercício.
   Eixos: x = esquerda do avatar, y = cima, z = frente. Medidas em metros, ângulos em graus.
   a = posição inicial, b = fim da primeira fase, t = [fase 1, pausa, fase 2, pausa] em segundos, lb = nome das fases. */
(function(){
'use strict';
const {v3}=Motor;
const S=Math.sin,C=Math.cos,PI=Math.PI;
const DOWN={u:[.12,-1,0],f:[.08,-1,.10],g:[0,0,1]};
const DB=(K,P)=>K.dbs(P);
const mid=(a,b)=>v3.lerp(a,b,.5);
const upDown=['Desça','Segure','Suba',''],conc=(x,y)=>[x,'Segure',y||'Volte devagar',''];
const P={};window.POSES=P;

/* ---------- pernas ---------- */
const sqL={a:[.18,.09,-.022],k:[.36,0,1],out:18};
P.agachamento={t:[2.2,.3,1.3,.4],lb:upDown,cam:{az:62,el:9,d:4.0,c:[0,.88,-.05]},
  a:{P:[0,.925,0],pitch:5,L:sqL,A:{sp:'chest',p:[.37,1.452,-.122],g:[-1,0,0],e:[.15,-1,-.45]}},
  b:{P:[0,.485,-.275],pitch:41,lum:-3,tho:-3,nk:-22,L:sqL,A:{sp:'chest',p:[.37,1.452,-.122],g:[-1,0,0],e:[.15,-1,-.45]}},
  eq(K,s){K.barbell(s.F.chest([0,1.452,-.122]),s.F.Rc[0])}};
P.goblet={t:[2.2,.4,1.3,.4],lb:upDown,cam:{az:52,el:9,d:3.9,c:[0,.88,0]},
  a:{P:[0,.925,0],pitch:2,L:sqL,A:{sp:'chest',p:[.055,1.27,.215],g:[0,1,.1],e:[.5,-1,.1]}},
  b:{P:[0,.475,-.225],pitch:27,lum:-2,nk:-14,L:sqL,A:{sp:'chest',p:[.055,1.27,.215],g:[0,1,.1],e:[.5,-1,.1]}},
  eq(K,s){K.dumbbell(mid(s.J.GL,s.J.GR),s.F.Rc[1],1.12)}};
{const d=[0,.7071,.7071],hip=[.15,.40,-.25];const an=l=>v3.mad(hip,d,l);const A={p:[.30,.345,-.20],g:[0,0,1],e:[.3,-.2,-1]};
P.legpress={t:[2.4,.3,1.4,.4],lb:['Desça','Segure','Empurre',''],cam:{az:72,el:12,d:3.9,c:[0,.72,.12]},R:1.3,floor:[0,0,.1],
  a:{P:[0,.425,-.25],pitch:-48,nk:12,A,L:{a:an(.775),k:[.4,.7,-.7],tip:-135,out:0}},
  b:{P:[0,.425,-.25],pitch:-48,nk:12,A,L:{a:an(.40),k:[.42,.7,-.7],tip:-135,out:0}},
  eq(K,s){const f=mid(s.J.AL,s.J.AR),c=v3.mad(v3.add(f,[0,.04,-.04]),d,.115),up=[0,.7071,-.7071];
    K.box(c,[.62,.46,.035],[[1,0,0],up,d],K.COL.frame);
    for(const x of[-.27,.27]){K.cyl([x,.37,-.10],[x,1.36,.89],.024,K.COL.frame);K.cyl([x,1.36,.89],[x,.02,.89],.022,K.COL.frame);K.cyl([x,.37,-.10],[x,.02,-.10],.022,K.COL.frame);K.box([x,.02,.38],[.05,.04,1.08],null,K.COL.frame);K.cyl(v3.add(c,[x,-.02,.02]),v3.add(c,[x,-.17,.17]),.022,K.COL.steel);const q=v3.mad([x*1.24,c[1],c[2]],d,.07);K.cyl(v3.add(q,[Math.sign(x)*.02,0,0]),v3.add(q,[Math.sign(x)*.12,0,0]),.17,K.COL.plate);K.cyl(v3.add(q,[Math.sign(x)*.12,0,0]),v3.add(q,[Math.sign(x)*.15,0,0]),.12,K.COL.red)}
    K.cyl([-.27,1.36,.89],[.27,1.36,.89],.022,K.COL.frame);
    K.pad(s.F.pelvis([0,.92,-.155]),s.F.pelvis([0,1.70,-.155]),.40,.07);K.pad(s.F.pelvis([0,.835,-.14]),s.F.pelvis([0,.835,.14]),.42,.06);
    K.box([0,.12,-.42],[.10,.24,.5],null,K.COL.frame);K.cyl([0,.2,-.6],[0,.62,-.72],.03,K.COL.frame);
    for(const x of[-.30,.30])K.cyl([x,.345,-.30],[x,.345,-.10],.014,K.COL.steel)}};}
{const A={u:[.10,-1,0],f:[.06,-1,.06],g:[0,0,1]},LR={a:[-.10,.485,-.62],k:[0,-1,.25],tip:165,out:0};
P.bulgaro={t:[2.2,.3,1.3,.3],lb:upDown,cam:{az:68,el:9,d:3.9,c:[0,.82,-.12]},R:1.25,floor:[0,0,-.1],
  a:{P:[0,.895,-.02],pitch:8,A,L:{a:[.10,.09,.20],k:[.08,0,1],out:3},LR},
  b:{P:[0,.545,-.10],pitch:20,nk:-10,A,L:{a:[.10,.09,.20],k:[.12,0,1],out:3},LR},
  eq(K,s){DB(K,s);K.box([0,.405,-.70],[.72,.07,.28],null,K.COL.pad);for(const x of[-.28,.28]){K.box([x,.19,-.70],[.05,.37,.05],null,K.COL.frame);K.box([x,.02,-.70],[.05,.04,.32],null,K.COL.frame)}}};}
const seat=(K,s,back,h)=>{K.pad(s.F.pelvis([0,.835,-.16]),s.F.pelvis([0,.835,.20]),.40,.07);if(back)K.pad(s.F.pelvis([0,.93,-.155]),s.F.pelvis([0,.93+back,-.155]),.34,.065);const y=s.J.P[1]-.15,z=s.J.P[2];K.box([0,y/2,z],[.08,y,.10],null,K.COL.frame);K.box([0,.02,z],[.46,.04,.5],null,K.COL.frame);if(back)K.cyl([0,.06,z-.2],s.F.pelvis([0,.93+back*.7,-.20]),.022,K.COL.frame)};
{const A={sp:'pelvis',p:[.265,.88,-.02],g:[0,.1,1],e:[.3,0,-1]};
P.extensora={t:[1.2,.5,2.4,.2],lb:conc('Estenda','Desça devagar'),cam:{az:66,el:8,d:3.6,c:[0,.72,.12]},
  a:{P:[0,.64,-.12],pitch:-12,A,L:{t:[.06,.06,1],s:[0,-1,-.16],free:5}},b:{P:[0,.64,-.12],pitch:-14,A,L:{t:[.06,.06,1],s:[0,-.06,1],free:-8}},
  eq(K,s){seat(K,s,.62);for(const d of['L','R']){}const k=mid(s.J.KL,s.J.KR),an=mid(s.J.AL,s.J.AR),sh=v3.norm(v3.sub(an,k)),n=v3.cross([1,0,0],v3.mul(sh,-1));const r=v3.mad(v3.mad(an,sh,-.05),n,.088);K.cyl(v3.add(r,[-.22,0,0]),v3.add(r,[.22,0,0]),.045,K.COL.pad);
    K.cyl(v3.add(r,[.25,0,0]),v3.add(k,[.25,0,0]),.018,K.COL.frame);K.cyl(v3.add(r,[.20,0,0]),v3.add(r,[.26,0,0]),.014);K.cyl(v3.add(k,[.225,0,0]),v3.add(k,[.275,0,0]),.045,K.COL.frame);
    for(const x of[-.265,.265])K.cyl(s.F.pelvis([x,.88,-.09]),s.F.pelvis([x,.88,.05]),.014);K.cyl(v3.add(k,[.25,0,0]),[.25,.04,k[2]-.05],.022,K.COL.frame);K.box([0.1,.02,.18],[.36,.04,.5],null,K.COL.frame)}};
P.flexora={t:[1.3,.5,2.6,.2],lb:conc('Flexione','Volte devagar'),cam:{az:66,el:8,d:3.6,c:[0,.72,.16]},
  a:{P:[0,.66,-.16],pitch:-16,A,L:{t:[.05,.05,1],s:[0,-.12,1],free:-5}},b:{P:[0,.66,-.16],pitch:-13,A,L:{t:[.05,.05,1],s:[0,-1,-.42],free:-8}},
  eq(K,s){seat(K,s,.62);const k=mid(s.J.KL,s.J.KR),an=mid(s.J.AL,s.J.AR),sh=v3.norm(v3.sub(an,k)),n=v3.cross([1,0,0],v3.mul(sh,-1));const r=v3.mad(v3.mad(an,sh,-.05),n,-.092);K.cyl(v3.add(r,[-.22,0,0]),v3.add(r,[.22,0,0]),.045,K.COL.pad);K.cyl(v3.add(r,[.25,0,0]),v3.add(k,[.25,0,0]),.018,K.COL.frame);K.cyl(v3.add(r,[.2,0,0]),v3.add(r,[.26,0,0]),.014);
    const tp=v3.add(k,[0,.105,-.09]);K.cyl(v3.add(tp,[-.22,0,0]),v3.add(tp,[.22,0,0]),.045,K.COL.pad);K.cyl(v3.add(tp,[.24,0,0]),v3.add(k,[.25,0,0]),.018,K.COL.frame);K.cyl(v3.add(k,[.225,0,0]),v3.add(k,[.275,0,0]),.045,K.COL.frame);
    for(const x of[-.265,.265])K.cyl(s.F.pelvis([x,.88,-.09]),s.F.pelvis([x,.88,.05]),.014);K.cyl(v3.add(k,[.25,0,0]),[.25,.04,k[2]-.05],.022,K.COL.frame);K.box([.1,.02,.14],[.36,.04,.5],null,K.COL.frame)}};}
const hinge=(x,eq,g)=>({t:[2.4,.3,1.3,.4],lb:upDown,cam:{az:46,el:9,d:4.0,c:[0,.86,.02]},
  a:{P:[0,.948,0],pitch:2,L:{a:[.115,.09,-.022],k:[.12,0,1],out:7},A:{p:[x,.795,.115],g,e:[.3,0,-1]}},
  b:{P:[0,.875,-.225],pitch:70,lum:-2,tho:-2,nk:-16,L:{a:[.115,.09,-.022],k:[.12,0,1],out:7},A:{p:[x,.425,.115],g,e:[.3,0,-1]}},eq});
P.rdl=hinge(.25,(K,s)=>K.barbell(mid(s.J.GL,s.J.GR),[1,0,0],{r:.2}),[-1,0,0]);
P.rdl_halteres=hinge(.17,DB,[-1,0,0]);
{const L={a:[.15,.09,.50],k:[.10,1,.15],out:10},A={sp:'pelvis',p:[.33,.935,.165],g:[-1,0,0],e:[1,-.3,-.3]};
P.hipthrust={t:[1.2,.7,2,.2],lb:conc('Suba o quadril','Desça'),cam:{az:44,el:14,d:3.6,c:[0,.46,.02]},R:1.2,
  a:{P:[0,.215,-.055],pitch:-46,nk:16,L,A},b:{P:[0,.482,.065],pitch:-89,lum:2,nk:26,L,A},
  eq(K,s){K.barbell(s.F.pelvis([0,.935,.165]),[1,0,0],{r:.2});const c=s.F.pelvis([0,.935,.158]);K.cyl(v3.add(c,[-.17,0,0]),v3.add(c,[.17,0,0]),.04,K.COL.pad);K.box([0,.355,-.50],[1.0,.09,.30],null,K.COL.pad);for(const x of[-.38,.38]){K.box([x,.16,-.50],[.05,.31,.05],null,K.COL.frame);K.box([x,.02,-.50],[.05,.04,.34],null,K.COL.frame)}}};}
{const L={a:[.14,.09,.40],k:[.08,1,.1],out:6},A={u:[.30,-.06,1],f:[.10,-.05,1],g:[-1,0,0],curl:.05,h:[.05,0,1]};
const mat=K=>K.box([0,.006,-.12],[.72,.012,1.75],null,[.12,.22,.25],1);
P.ponte={t:[1.2,.7,2,.2],lb:conc('Suba o quadril','Desça'),cam:{az:74,el:13,d:3.3,c:[0,.30,-.08]},R:1.2,floor:[0,0,-.1],
  a:{P:[0,.118,-.01],pitch:-90,L,A},b:{P:[0,.345,-.055],pitch:-119,nk:29,L,A},eq:mat};
P.crunch={t:[1.2,.6,2,.2],lb:conc('Suba o tronco','Desça devagar'),cam:{az:70,el:13,d:3.2,c:[0,.30,-.12]},R:1.2,floor:[0,0,-.1],
  a:{P:[0,.118,0],pitch:-90,nk:6,L,A:{sp:'chest',p:[.125,1.60,.02],g:[0,-1,.2],e:[1,.1,-.1],curl:.35}},
  b:{P:[0,.118,0],pitch:-88,lum:24,tho:30,nk:12,L,A:{sp:'chest',p:[.125,1.60,.04],g:[0,-1,.2],e:[1,.1,-.1],curl:.35}},eq:mat};
const up={u:[.02,1,.02],f:[0,1,0],g:[0,0,-1],curl:.1},ov={u:[.10,.16,-1],f:[.02,.16,-1],g:[0,-1,0],curl:.1},LU={t:[.02,1,.04],s:[0,.04,1],free:0},LD={t:[.02,.17,1],s:[0,.10,1],free:15};
const mR=o=>{const r={};for(const k in o)r[k]=Array.isArray(o[k])?[-o[k][0],o[k][1],o[k][2]]:o[k];return r};
const base={P:[0,.118,0],pitch:-90,nk:8,A:up,AR:mR(up),L:LU,LR:mR(LU)},d1={...base,A:ov,LR:mR(LD)},d2={...base,AR:mR(ov),L:LD};
P.deadbug={per:7,cam:{az:62,el:16,d:3.7,c:[0,.38,.02]},R:1.3,lbf:ph=>{const x=(ph*2)%1;return x<.45?'Estenda':x<.55?'Segure':'Volte'},
  fn(ph){const h=ph<.5,x=(ph*2)%1;let w=x<.42?x/.42:x<.55?1:x<.95?1-(x-.55)/.40:0;w=w*w*(3-2*w);return Motor.mix(base,h?d1:d2,w)},eq:mat};
P.prancha={per:4,hold:1,cam:{az:70,el:11,d:3.9,c:[0,.26,-.02]},R:1.3,floor:[0,0,-.1],lbf:()=>'Segure',
  fn(ph){const b=S(ph*2*PI);return{P:[0,.262+b*.002,.020],pitch:82.5,tho:b*.6,nk:-6,A:{u:[.03,-1,.02],f:[-.22,-.01,1],g:[0,1,0],h:[-.12,0,1]},L:{a:[.075,.145,-.80],k:[0,-1,.1],tip:78,out:0}}},eq:mat};
P.flexao={t:[2,.3,1.1,.3],lb:upDown,cam:{az:66,el:12,d:3.9,c:[0,.30,-.02]},R:1.35,floor:[0,0,-.1],
  a:{P:[0,.424,-.018],pitch:70,nk:-14,A:{p:[.27,.035,.44],palm:1,h:[.05,0,1],g:[-1,0,0],e:[1,.2,-1],curl:.03},L:{a:[.075,.145,-.80],k:[0,-1,0],tip:80,out:0}},
  b:{P:[0,.185,.034],pitch:86.5,nk:-14,A:{p:[.27,.035,.44],palm:1,h:[.05,0,1],g:[-1,0,0],e:[1,.35,-1],curl:.03},L:{a:[.075,.145,-.80],k:[0,-1,0],tip:80,out:0}},eq:mat};}
P.panturrilha={t:[1.1,.8,2.2,.6],lb:['Suba','Segure','Desça e alongue',''],cam:{az:60,el:8,d:4.0,c:[0,.98,.08]},
  a:{P:[0,1.025,-.045],pitch:3,A:{p:[.21,1.24,.36],g:[-1,0,0],e:[.4,-1,0]},L:{a:[.10,.172,-.07],k:[.05,0,1],tip:-18,out:3}},
  b:{P:[0,1.115,.005],pitch:2,A:{p:[.21,1.24,.36],g:[-1,0,0],e:[.5,-1,-.1]},L:{a:[.10,.258,.024],k:[.05,0,1],tip:36,out:3}},
  eq(K,s){K.box([0,.06,.13],[.52,.12,.20],null,K.COL.frame);K.cyl([-.34,1.24,.36],[.34,1.24,.36],.016);for(const x of[-.34,.34]){K.cyl([x,.02,.36],[x,1.24,.36],.02,K.COL.frame);K.box([x,.02,.26],[.06,.04,.46],null,K.COL.frame)}}};

/* ---------- empurrar ---------- */
const flat=K=>{K.box([0,.395,-.30],[.29,.075,1.16],null,K.COL.pad);for(const z of[-.72,.12]){K.box([0,.19,z],[.06,.34,.06],null,K.COL.frame);K.box([0,.02,z],[.44,.04,.07],null,K.COL.frame)}K.box([0,.10,-.30],[.05,.05,.84],null,K.COL.frame)};
const bL={a:[.27,.09,.40],k:[.35,1,.8],out:16};
{const top=x=>({p:[x,1.135,-.36],g:[-1,0,0],e:[1,-.4,.5],pr:-.01}),bot=x=>({p:[x,.70,-.255],g:[-1,0,0],e:[1,-.8,.45],pr:-.02});
const mk=(x0,x1,eq)=>({t:[2.1,.3,1.2,.3],lb:['Desça','Segure','Empurre',''],cam:{az:52,el:17,d:3.7,c:[0,.66,-.12]},R:1.3,floor:[0,0,-.12],
  a:{P:[0,.538,.09],pitch:-90,lum:-6,tho:-4,nk:8,L:bL,A:top(x0)},b:{P:[0,.538,.09],pitch:-90,lum:-7,tho:-6,nk:8,L:bL,A:bot(x1)},eq});
P.supino=mk(.40,.40,(K,s)=>{flat(K);K.barbell(mid(s.J.GL,s.J.GR),[1,0,0],{r:.2});for(const x of[-.56,.56]){K.box([x,.52,-.66],[.05,1.04,.06],null,K.COL.frame);K.box([x,.02,-.60],[.06,.04,.42],null,K.COL.frame);K.box([x,.98,-.62],[.05,.04,.10],null,K.COL.steel)}});
P.supino_halteres=mk(.20,.37,(K,s)=>{flat(K);DB(K,s)});}
{const L={a:[.25,.09,.44],k:[.3,1,.6],out:14};
P.supino_inclinado={t:[2.1,.3,1.2,.3],lb:['Desça','Segure','Empurre',''],cam:{az:54,el:14,d:3.6,c:[0,.78,-.10]},R:1.2,floor:[0,0,-.05],
  a:{P:[0,.545,.06],pitch:-58,lum:-3,nk:8,L,A:{p:[.19,1.40,-.27],g:[-1,0,0],e:[1,-.5,.3]}},b:{P:[0,.545,.06],pitch:-58,lum:-4,tho:-3,nk:8,L,A:{p:[.37,.935,-.17],g:[-1,0,.15],e:[1,-.9,.15]}},
  eq(K,s){DB(K,s);K.pad(s.F.pelvis([0,.93,-.15]),s.F.pelvis([0,1.72,-.15]),.30,.07);K.box([0,.425,.13],[.30,.07,.30],null,K.COL.pad);K.box([0,.20,.12],[.06,.38,.06],null,K.COL.frame);K.cyl([0,.05,-.42],s.F.pelvis([0,1.45,-.19]),.025,K.COL.frame);K.box([0,.03,-.14],[.06,.05,.72],null,K.COL.frame);for(const z of[-.46,.2])K.box([0,.02,z],[.44,.04,.07],null,K.COL.frame)}};}
{const L={a:[.21,.09,.32],k:[.2,.3,1],out:12};
P.desenvolvimento={t:[1.2,.3,2.1,.3],lb:conc('Empurre','Desça'),cam:{az:42,el:8,d:4.0,c:[0,.95,0]},
  a:{P:[0,.60,-.08],pitch:-7,L,A:{p:[.35,1.20,.03],g:[-1,0,-.1],e:[.8,-1,.35]}},b:{P:[0,.60,-.08],pitch:-7,L,A:{p:[.17,1.715,-.05],g:[-1,0,0],e:[1,-.2,.3]}},
  eq(K,s){DB(K,s);seat(K,s,.66)}};
P.crucifixo={t:[1.3,.5,2.2,.3],lb:conc('Feche','Abra devagar'),cam:{az:38,el:12,d:4.0,c:[0,.90,.0]},
  a:{P:[0,.60,-.08],pitch:-3,L,A:{sp:'chest',u:[.96,-.18,-.10],f:[.90,-.06,.42],g:[0,1,0],pr:-.02}},b:{P:[0,.60,-.08],pitch:-3,L,A:{sp:'chest',u:[.20,-.20,.97],f:[-.36,-.02,.93],g:[0,1,0],pr:.015}},
  eq(K,s){seat(K,s,.66);for(const d of['L','R']){const x=d==='L'?1:-1,G=s.J['G'+d];K.cyl(v3.add(G,[0,-.10,0]),v3.add(G,[0,.12,0]),.016,K.COL.dark);const piv=[x*.20,1.72,-.10],el=[G[0]*1.04,1.72,G[2]*1.02];K.cyl(v3.add(G,[0,.12,0]),el,.017,K.COL.frame);K.cyl(el,piv,.020,K.COL.frame);K.cyl(v3.add(piv,[0,-.05,0]),v3.add(piv,[0,.05,0]),.035,K.COL.frame)}K.box([0,1.74,-.24],[.52,.07,.30],null,K.COL.frame);K.box([0,.88,-.36],[.10,1.76,.09],null,K.COL.frame)}};
const Lp={a:[.17,.09,.30],k:[.15,.3,1],out:10};
const tower=(K,z,h)=>{for(const x of[-.09,.09])K.cyl([x,.03,z+.10],[x,h,z+.10],.017,K.COL.frame);K.box([0,h,z+.06],[.26,.06,.20],null,K.COL.frame);for(let i=0;i<7;i++)K.box([0,.12+i*.055,z+.10],[.27,.048,.13],null,i<4?K.COL.plate:K.COL.dark);K.box([0,.02,z+.05],[.46,.04,.42],null,K.COL.frame);K.cyl([-.02,h-.07,z],[.02,h-.07,z],.05,K.COL.steel)};
P.puxada={t:[1.3,.4,2.2,.3],lb:conc('Puxe','Volte devagar'),cam:{az:140,el:8,d:4.6,c:[0,1.10,.08]},R:1.25,
  a:{P:[0,.56,0],pitch:-4,nk:-6,L:Lp,A:{p:[.42,1.69,.05],g:[-1,0,0],e:[.7,-.6,.2],el:.012}},b:{P:[0,.56,0],pitch:-14,nk:2,L:Lp,A:{p:[.42,1.125,.115],g:[-1,0,0],e:[.55,-1,-.35],el:-.02,pr:-.02}},
  eq(K,s){tower(K,.34,2.28);const m=mid(s.J.GL,s.J.GR);K.cyl(v3.add(m,[-.46,0,0]),v3.add(m,[.46,0,0]),.014);for(const x of[-1,1])K.cyl(v3.add(m,[x*.46,0,0]),v3.add(m,[x*.60,-.06,0]),.014);K.cyl(m,[0,2.21,.34],.005,K.COL.cable,1);
    K.box([0,.445,0],[.36,.07,.34],null,K.COL.pad);K.box([0,.21,0],[.07,.42,.08],null,K.COL.frame);K.box([0,.02,.1],[.40,.04,.60],null,K.COL.frame);const k=mid(s.J.KL,s.J.KR);K.cyl([-.24,k[1]+.115,k[2]-.12],[.24,k[1]+.115,k[2]-.12],.045,K.COL.pad);K.cyl([0,k[1]+.115,k[2]-.12],[0,.95,.42],.02,K.COL.frame)}};}
{const L={a:[.12,.09,-.022],k:[.12,0,1],out:9};
P.elevacao_lateral={t:[1.2,.4,2.2,.3],lb:conc('Eleve','Desça devagar'),cam:{az:24,el:7,d:4.0,c:[0,.92,0]},
  a:{P:[0,.945,-.01],pitch:7,L,A:{u:[.15,-1,.06],f:[.08,-1,.18],g:[0,0,1]}},b:{P:[0,.945,-.01],pitch:7,L,A:{u:[1,-.10,.24],f:[.95,-.10,.38],g:[0,0,1]}},eq:DB};
P.triceps_polia={t:[1.1,.5,2.1,.2],lb:conc('Estenda','Volte devagar'),cam:{az:66,el:7,d:4.3,c:[0,1.04,.18]},
  a:{P:[0,.945,-.02],pitch:10,L,A:{u:[.10,-1,.02],f:[-.10,.42,1],g:[-1,0,0]}},b:{P:[0,.945,-.02],pitch:11,L,A:{u:[.10,-1,.02],f:[-.06,-1,.16],g:[-1,0,0]}},
  eq(K,s){for(const x of[-.09,.09])K.cyl([x,.03,.72],[x,2.12,.72],.017,K.COL.frame);K.box([0,2.12,.66],[.26,.06,.26],null,K.COL.frame);for(let i=0;i<8;i++)K.box([0,.12+i*.055,.72],[.27,.048,.13],null,i<5?K.COL.plate:K.COL.dark);K.box([0,.02,.70],[.46,.04,.36],null,K.COL.frame);const m=mid(s.J.GL,s.J.GR);K.cyl(v3.add(m,[-.24,0,0]),v3.add(m,[.24,0,0]),.014);K.cyl(m,[0,2.06,.56],.005,K.COL.cable,1);K.cyl([-.02,2.06,.56],[.02,2.06,.56],.05)}};
P.triceps_frances={t:[2.2,.4,1.3,.3],lb:['Desça atrás','Segure','Estenda',''],cam:{az:118,el:8,d:4.5,c:[0,1.10,0]},
  a:{P:[0,.945,0],pitch:-1,lum:-2,L,A:{p:[.05,2.075,.02],g:[.1,0,-1],e:[.5,.3,1],curl:.8}},b:{P:[0,.945,0],pitch:-1,lum:-2,nk:6,L,A:{p:[.05,1.565,-.235],g:[0,-.77,.64],e:[.30,1,.42],curl:.8}},
  eq(K,s){const h=v3.norm(v3.add(s.J.hL,s.J.hR));K.dumbbell(v3.mad(mid(s.J.GL,s.J.GR),h,-.02),h,1.15)}};
P.rosca_direta={t:[1.2,.3,2.2,.2],lb:conc('Suba','Desça devagar'),cam:{az:48,el:7,d:4.0,c:[0,.92,.03]},
  a:{P:[0,.945,0],pitch:2,L,A:{u:[.10,-1,-.02],f:[.10,-1,.16],g:[1,0,0]}},b:{P:[0,.945,0],pitch:1,L,A:{u:[.10,-1,.14],f:[.08,.86,.56],g:[1,0,0]}},
  eq(K,s){K.barbell(mid(s.J.GL,s.J.GR),[1,0,0],{h:.62,r:.13})}};
P.rosca_martelo={t:[1.2,.3,2.2,.2],lb:conc('Suba','Desça devagar'),cam:{az:48,el:7,d:4.0,c:[0,.92,.03]},
  a:{P:[0,.945,0],pitch:2,L,A:{u:[.12,-1,-.02],f:[.10,-1,.14],g:[0,.1,1]}},b:{P:[0,.945,0],pitch:1,L,A:{u:[.10,-1,.12],f:[.04,.84,.58],g:[0,.6,-.8]}},eq:DB};}

/* ---------- puxar ---------- */
const barra=(K)=>{K.cyl([-.62,2.30,0],[.62,2.30,0],.016);for(const x of[-.62,.62]){K.cyl([x,.03,0],[x,2.32,0],.026,K.COL.frame);K.box([x,.02,0],[.07,.04,.70],null,K.COL.frame)}};
P.barra_fixa={t:[1.4,.3,2.3,.3],lb:conc('Suba','Desça devagar'),cam:{az:150,el:3,d:5.1,c:[0,1.22,0]},
  a:{P:[0,1.165,0],pitch:-2,L:{t:[.04,-1,.10],s:[0,-1,-.30],free:28},A:{p:[.33,2.30,0],g:[-1,0,0],e:[.7,-.4,.2],el:.015}},
  b:{P:[0,1.665,-.10],pitch:-13,nk:-4,L:{t:[.04,-1,.26],s:[0,-1,-.42],free:28},A:{p:[.33,2.30,0],g:[-1,0,0],e:[.6,-1,-.2],el:-.02,pr:-.015}},eq:barra};
P.elevacao_pernas={t:[1.4,.4,2.4,.4],lb:conc('Suba os joelhos','Desça devagar'),cam:{az:62,el:4,d:5.0,c:[0,1.22,0]},
  a:{P:[0,1.165,0],pitch:-1,L:{t:[.04,-1,.06],s:[0,-1,-.08],free:22},A:{p:[.27,2.30,0],g:[-1,0,0],e:[.7,-.4,.2]}},
  b:{P:[0,1.175,.03],pitch:-22,lum:16,tho:10,nk:4,L:{t:[.06,.34,1],s:[0,-1,.02],free:20},A:{p:[.27,2.30,0],g:[-1,0,0],e:[.7,-.4,.2]}},eq:barra};
P.remada_baixa={t:[1.3,.5,2.2,.3],lb:conc('Puxe','Volte devagar'),cam:{az:72,el:10,d:3.9,c:[0,.66,.28]},R:1.4,floor:[0,0,.3],
  a:{P:[0,.44,-.10],pitch:13,tho:4,nk:-8,L:{a:[.13,.33,.60],k:[.12,1,.2],tip:-76,out:0},A:{p:[.055,.86,.60],g:[0,1,.1],e:[.4,-1,-.2],pr:.03}},
  b:{P:[0,.44,-.10],pitch:-5,tho:-5,nk:0,L:{a:[.13,.33,.60],k:[.12,1,.2],tip:-76,out:0},A:{p:[.055,.72,.165],g:[0,1,.1],e:[.35,-.35,-1],pr:-.035}},
  eq(K,s){K.box([0,.325,-.02],[.34,.07,.62],null,K.COL.pad);for(const z of[-.25,.2])K.box([0,.15,z],[.06,.29,.06],null,K.COL.frame);K.box([0,.02,.35],[.09,.04,1.4],null,K.COL.frame);const R=[[1,0,0],[0,.97,.24],[0,-.24,.97]];K.box([0,.36,.70],[.50,.30,.03],R,K.COL.frame);K.cyl([0,.04,.74],[0,.34,.71],.025,K.COL.frame);
    for(const x of[-.09,.09])K.cyl([x,.03,1.10],[x,1.35,1.10],.017,K.COL.frame);K.box([0,1.35,1.10],[.28,.06,.14],null,K.COL.frame);for(let i=0;i<8;i++)K.box([0,.12+i*.055,1.10],[.27,.048,.13],null,i<5?K.COL.plate:K.COL.dark);K.cyl([-.02,.74,1.0],[.02,.74,1.0],.05);
    const m=v3.mad(mid(s.J.GL,s.J.GR),[0,0,1],.10);for(const d of['L','R']){const G=s.J['G'+d];K.cyl(v3.mad(G,s.J['g'+d],-.06),v3.mad(G,s.J['g'+d],.06),.014,K.COL.dark);K.cyl(v3.mad(G,s.J['g'+d],-.06),m,.008);K.cyl(v3.mad(G,s.J['g'+d],.06),m,.008)}K.cyl(m,[0,.74,1.0],.005,K.COL.cable,1)}};
P.remada_curvada={t:[1.2,.4,2.1,.3],lb:conc('Puxe','Desça'),cam:{az:64,el:9,d:3.6,c:[0,.84,.04]},
  a:{P:[0,.875,-.20],pitch:56,lum:-3,nk:-20,L:{a:[.14,.09,-.022],k:[.18,0,1],out:9},A:{p:[.30,.545,.175],g:[-1,0,0],e:[.5,0,-1],pr:.02}},
  b:{P:[0,.875,-.20],pitch:54,lum:-3,tho:-4,nk:-20,L:{a:[.14,.09,-.022],k:[.18,0,1],out:9},A:{p:[.30,.905,.045],g:[-1,0,0],e:[.45,.55,-1],pr:-.03}},
  eq(K,s){K.barbell(mid(s.J.GL,s.J.GR),[1,0,0],{r:.2})}};
P.serrote={t:[1.2,.4,2.1,.3],lb:conc('Puxe','Desça'),cam:{az:58,el:11,d:3.9,c:[0,.68,.10]},R:1.3,floor:[0,0,.1],
  a:{P:[0,.83,-.28],pitch:73,lum:-2,tw:-4,nk:-20,L:{a:[.15,.09,-.36],k:[.15,0,1],out:8},LR:{a:[-.14,.09,-.02],k:[-.10,0,1],out:-6},A:{p:[.225,.36,.20],g:[0,0,1],e:[.2,0,-1],pr:.02},AR:{p:[-.19,.462,.27],palm:1,h:[0,0,1],g:[1,0,0],e:[-.4,0,-1],curl:.05}},
  b:{P:[0,.83,-.28],pitch:73,lum:-2,tw:6,nk:-20,L:{a:[.15,.09,-.36],k:[.15,0,1],out:8},LR:{a:[-.14,.09,-.02],k:[-.10,0,1],out:-6},A:{p:[.225,.81,-.06],g:[0,0,1],e:[.18,.6,-1],pr:-.03},AR:{p:[-.19,.462,.27],palm:1,h:[0,0,1],g:[1,0,0],e:[-.4,0,-1],curl:.05}},
  eq(K,s){K.dumbbell(s.J.GL,s.J.gL);K.box([-.19,.40,.70],[.28,.075,1.10],null,K.COL.pad);for(const z of[.30,1.10]){K.box([-.19,.19,z],[.06,.36,.06],null,K.COL.frame);K.box([-.19,.02,z],[.42,.04,.07],null,K.COL.frame)}}};
P.crucifixo_inverso={t:[1.2,.4,2.1,.3],lb:conc('Abra','Volte devagar'),cam:{az:28,el:12,d:3.5,c:[0,.84,.05]},
  a:{P:[0,.87,-.20],pitch:66,nk:-22,L:{a:[.13,.09,-.022],k:[.15,0,1],out:8},A:{u:[.10,-1,.02],f:[-.04,-1,.10],g:[0,0,1],pr:.02}},
  b:{P:[0,.87,-.20],pitch:66,nk:-22,L:{a:[.13,.09,-.022],k:[.15,0,1],out:8},A:{u:[1,.10,.06],f:[.96,-.06,.22],g:[0,0,1],pr:-.025}},eq:DB};

/* ---------- cardio e poses do sistema ---------- */
const step=p=>{ /* p 0..1: ciclo do pé; apoio 0-.6, balanço .6-1 */
  if(p<.6){const k=p/.6;return{z:.27-.54*k,y:.09+(k>.72?(k-.72)*.20:0),tip:k<.14?-16*(1-k/.14):k>.72?(k-.72)*115:0}}
  const k=(p-.6)/.4;return{z:-.27+.54*(k*k*(3-2*k)),y:.146+S(k*PI)*.075-.056*k,tip:32*(1-k)*(1-k)-16*k*k}};
P.caminhada={per:1.15,cam:{az:72,el:8,d:4.2,c:[0,.95,0]},R:1.25,lbf:()=>'Ritmo de conversa',
  fn(ph){const l=step(ph),r=step((ph+.5)%1),w=C(ph*2*PI);return{P:[0,.928+.012*C(ph*4*PI),.0],pitch:5,yaw:-w*4,tw:w*9,L:{a:[.085,l.y+.09,l.z],k:[.05,0,1],tip:l.tip,out:4},LR:{a:[-.085,r.y+.09,r.z],k:[-.05,0,1],tip:r.tip,out:-4},
    A:{u:[.12,-1,-.42*w],f:[.0,-.62,.70-.42*w],g:[0,.5,.8],curl:.75},AR:{u:[-.12,-1,.42*w],f:[0,-.62,.70+.42*w],g:[0,.5,.8],curl:.75}}},
  eq(K){K.box([0,.045,0],[.60,.09,1.45],null,K.COL.frame);K.box([0,.088,0],[.46,.006,1.40],null,K.COL.dark);for(const x of[-.31,.31]){K.cyl([x,.05,.66],[x,1.10,.60],.022,K.COL.frame);K.cyl([x,1.0,.60],[x,.98,.22],.016,K.COL.steel)}K.box([0,1.16,.60],[.66,.22,.05],[[1,0,0],[0,.94,.34],[0,-.34,.94]],K.COL.dark)}};
{const f0=P.caminhada.fn;P.caminhada.fn=(p)=>{const q=f0(p);q.P=[q.P[0],q.P[1]+.09,q.P[2]];return q}}
P.idle={per:5,cam:{az:18,el:5,d:4.0,c:[0,.90,0]},lbf:()=>'',
  fn(ph,t){const b=S(t*1.35),w=S(t*.45);return{P:[.012*w,.945+.002*b,0],pitch:1,roll:-.8*w,side:1.2*w,tho:-1.2-b*1.0,nk:-1+b*.5,look:6*S(t*.31),L:{a:[.135,.09,.01],k:[.2,0,1],out:14},LR:{a:[-.13,.09,-.05],k:[-.2,0,1],out:-18},A:{u:[.30,-1,-.05-.01*b],f:[.10,-1,.24],g:[-.35,0,1],curl:.55,el:.003*b}}}};
P.vitoria={per:4,cam:{az:12,el:3,d:4.3,c:[0,1.0,0]},lbf:()=>'',
  fn(ph,t){const b=S(t*2);return{P:[0,.94,0],pitch:-2,tho:-5-b,nk:-6,L:{a:[.18,.09,0],k:[.2,0,1],out:16},A:{u:[1,.12+.02*b,.05],f:[-.10,1,.06],g:[-.2,0,-1]}}}};
})();
