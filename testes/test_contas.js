/* Confere as contas do app com outra conta, escrita aqui a partir das fórmulas publicadas (não do código do app).
   Água: Yamada 2022, equação 1. Energia: Mifflin-St Jeor + nível de atividade. 1RM: Epley com repetições na reserva. Alimentos: TACO 4ª edição.
   node testes/test_contas.js */
global.window=global;const path=require('path'),fs=require('fs'),RZ=path.join(__dirname,'..'),APP=path.join(RZ,'app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia'])require(APP+f+'.js');
let n=0,ruim=0;const ok=(c,m)=>{n++;if(!c&&++ruim<=20)console.log('FALHOU:',m)},perto=(a,b,t,m)=>ok(Math.abs(a-b)<=t,`${m}: app ${a}, conferência ${b}`);
/* sorteio com semente fixa: o mesmo resultado em toda máquina */
let sem=20261229;const ale=()=>{sem=(sem*1103515245+12345)%2147483648;return sem/2147483648},ent=(a,b)=>a+Math.floor(ale()*(b-a+1)),um=l=>l[ent(0,l.length-1)];
const pessoa=()=>({nome:'T',idade:ent(18,95),altura:ent(120,230),peso:ent(300,2000)/10,sexo:um(['m','f','x']),objetivo:um(['massa','manter','gordura']),nivel:um(['ini','int','ava']),dias:ent(2,5),local:um(['academia','casa']),treinoH:'18:00',acorda:'07:00',dorme:'23:00',rotina:um(['sentado','pe','pesado']),clima:um(['ameno','quente','muito']),dieta:um(['tudo','veg','vegan']),evita:Object.keys(N.EVITA).filter(()=>ale()<.2),turno:'dia'});
/* ---- água ---- */
const PAL={sentado:1.4,pe:1.55,pesado:1.75},AR={ameno:[18,65],quente:[26,70],muito:[32,70]};
function aguaMinha(p){const giro=giroMeu(p);return Math.min(4000,Math.max(1600+400*(p.sexo==='m'?1:p.sexo==='f'?0:.5),giro*.68))}
function giroMeu(p){const h=p.sexo==='m'?1:p.sexo==='f'?0:.5,pal=Math.min(2,Math.max(1.4,PAL[p.rotina]+p.dias*4/168)),[t,u]=AR[p.clima];
  return 1076*pal+14.34*p.peso+374.9*h+5.823*u-.3529*p.idade**2+24.78*p.idade+1.865*t**2-19.66*t-713.1}
/* ---- energia ---- */
function comidaMinha(p){const s={m:5,f:-161,x:-78}[p.sexo],repouso=10*p.peso+6.25*p.altura-5*p.idade+s,pal=Math.min(2,Math.max(1.4,PAL[p.rotina]+p.dias*4/168)),gasto=repouso*pal,m=p.altura/100,imc=p.peso/m/m;
  let alvo=gasto,g=1.6;if(p.objetivo==='massa'&&imc<30)alvo=gasto*(p.nivel==='ava'?1.05:1.1);if(p.objetivo==='gordura'&&imc>=22){alvo=gasto-Math.min(500,gasto*.15);g=2}
  return{repouso,gasto,alvo,g,prot:Math.min(p.peso,27*m*m)*g,minimo:Math.max(repouso*1.25,{m:1600,f:1400,x:1500}[p.sexo])}}
for(let i=0;i<3000;i++){const p=pessoa(),id=JSON.stringify([p.idade,p.altura,p.peso,p.sexo,p.objetivo,p.nivel,p.dias,p.rotina,p.clima]);
  perto(N.agua(p).meta,aguaMinha(p),52,'água, arredondada a 100 ml '+id);ok(N.agua(p).meta%100===0,'água sem arredondar '+id);perto(N.agua(p).wt,giroMeu(p),2,'giro de água '+id);
  const c=N.comida(p,0),m=comidaMinha(p);perto(c.tmb,m.repouso,1,'gasto em repouso '+id);perto(c.gasto,m.gasto,30,'gasto '+id);
  if(m.alvo>=m.minimo)perto(c.kcal,m.alvo,30,'calorias '+id);else ok(c.kcal>=Math.min(m.minimo,m.gasto)-30&&c.kcal<=Math.max(m.minimo,m.gasto*1.1)+30,`piso de calorias ${id}: app ${c.kcal}, mínimo ${m.minimo|0}, gasto ${m.gasto|0}`);
  perto(c.prot,m.prot,2.6,'proteína '+id);ok(c.carb>=0&&c.gord>0,'macro negativo '+id);if(c.carb>0)perto(c.prot*4+c.carb*4+c.gord*9,c.kcal,45,'os macros não somam as calorias '+id);
  /* ajuste semanal: nunca derruba abaixo do mínimo nem corta mais de 500 do gasto */
  for(const aj of[-200,-100,100,300,-9999,9999]){const k=N.comida(p,aj).kcal;ok(k>=Math.min(m.minimo,m.gasto)-30,`ajuste ${aj} ${id}: ${k} abaixo do mínimo ${m.minimo|0}`);if(p.objetivo==='gordura'&&m.alvo<m.gasto)ok(k>=m.gasto-530,`ajuste ${aj} ${id}: corte maior que 500 (${k} de ${m.gasto|0})`)}
  /* sugestões respeitam dieta e restrições */
  for(const[r]of N.REF){const q=N.metaRef({meus:[]},p,{},r,0);ok(q.k>0&&q.p>0,'meta da refeição '+id);for(const s of N.sugere(p,r,q.k,q.p,3,i)){let k=0,pr=0;for(const[a,x]of s.its){const f=ALIM.find(z=>z.id===a);k+=f.k*x;pr+=f.p*x;ok(!f.tem.some(t=>p.evita.includes(t))&&!(p.dieta==='vegan'&&f.an)&&!(p.dieta==='veg'&&f.an==='c'),`sugestão proibida: ${s.nome} tem ${a}, ${p.dieta} ${p.evita}`)}perto(s.s.k,k,.01,'soma das calorias '+s.nome);perto(s.s.p,pr,.01,'soma da proteína '+s.nome)}}
  const soma=N.REF.reduce((a,[r])=>{const q=N.metaRef({meus:[]},p,{},r,0);return[a[0]+q.k,a[1]+q.p]},[0,0]);perto(soma[0],c.kcal,25,'as metas das refeições não somam o dia '+id);perto(soma[1],c.prot,4,'proteína das refeições '+id)}
/* antes dos 18: valor de referência europeu (EFSA) para bebidas */
for(const[i,s,v]of[[13,'m',1600],[13,'f',1500],[14,'m',2000],[17,'f',1600]])perto(N.agua({...pessoa(),idade:i,sexo:s}).meta,v,0,`água aos ${i}, ${s}`);
/* exemplo feito à mão: mulher, 30 anos, 170 cm, 70 kg, em pé, 3 treinos, clima quente.
   PAL 1,55+0,0714=1,6214. Giro = 1744,6+1003,8+0+407,6-317,6+743,4+1260,7-511,2-713,1 = 3618; ×0,68 = 2460 → 2,5 L.
   Repouso = 700+1062,5-150-161 = 1451,5; gasto = 2353; massa ×1,1 = 2589 → 2600. Proteína 70×1,6 = 112 → 110. */
{const p={nome:'A',idade:30,altura:170,peso:70,sexo:'f',objetivo:'massa',nivel:'int',dias:3,rotina:'pe',clima:'quente'},a=N.agua(p),c=N.comida(p,0);perto(a.meta,2500,0,'exemplo à mão, água');perto(a.wt,3618,8,'exemplo à mão, giro');perto(c.tmb,1451.5,1,'exemplo à mão, repouso');perto(c.kcal,2600,0,'exemplo à mão, calorias');perto(c.prot,110,0,'exemplo à mão, proteína')}
/* ---- alimentos contra a tabela original ---- */
const csv=fs.readFileSync(path.join(RZ,'dados/taco/nutrients.csv'),'utf8').trim().split(/\r?\n/).map(l=>l.split(',')),cab=csv[0],T=Object.fromEntries(csv.slice(1).map(l=>[l[0],Object.fromEntries(cab.map((c,i)=>[c,+l[i]||0]))]));let naT=0;
for(const a of ALIM){if(!a.t)continue;naT++;const t=T[a.t],g=a.id==='leite'?26:a.g;ok(t,'número da TACO '+a.id);for(const[k,c,tol]of[['k','kcal',.51],['p','protein',.051],['c','carbohydrates',.051],['l','lipids',.051],['f','dietaryFiber',.051]])perto(a[k],a.id==='leite'&&k==='f'?0:t[c]*g/100,tol,`${a.id} ${c}`);
  const k4=a.p*4+a.c*4+a.l*9+(a.id==='cerveja'?95:0);if(a.k>30)ok(Math.abs(k4-a.k)<=Math.max(25,a.k*.25),`${a.id}: ${a.k} kcal não combina com os macros (${k4.toFixed(0)})`)}
/* ---- 1RM (Epley, com até 4 repetições na reserva e teto de 30) ---- */
const epley=(kg,r,rir)=>kg*(1+Math.min(30,r+Math.min(4,rir==null?2:rir))/30);
for(let i=0;i<400;i++){const e=um(EX.filter(e=>e.tipo==='comp'||e.tipo==='iso')),kg=ent(1,80)*e.inc,r=ent(1,40),rir=um([0,1,2,3,4,null]);perto(L.e1rm(e,{kg,r,rir},70),epley(kg,r,rir),1e-9,`1RM ${e.id} ${kg}x${r}`)}
perto(L.e1rm(EXI.supino,{kg:100,r:8,rir:2}),133.333,.001,'1RM de 100 kg × 8 com 2 na reserva');perto(L.e1rm(EXI.barra_fixa,{kg:10,r:5,rir:1},80),90*1.2,1e-9,'1RM da barra fixa com 80 kg de corpo e 10 de carga');
/* ---- progressão dupla: simula 60 sessões com a regra escrita de novo aqui ---- */
for(const id of['supino','agachamento','legpress','supino_halteres','extensora','rosca_direta']){const e=EXI[id],[lo,hi]=e.r,S={treinos:[],perfil:{peso:70}};let kg=e.inc>=5?60:e.inc===1?14:40;
  for(let i=0;i<60;i++){const rs=[0,1,2].map(()=>Math.max(1,ent(lo-3,hi+1))),rir=um([1,2,3]);S.treinos.push({ts:i*864e5+1,ex:[{id,n:3,rir:2,sets:rs.map(r=>({kg,r,rir}))}]});const s=L.sugere(S,{id,lo,hi}),h=S.treinos,ant=i?h[i-1].ex[0].sets.map(q=>q.r):null;
    const quer=Math.min(...rs)>=hi&&rir>=1?'sobe':Math.max(...rs)<lo&&ant&&Math.max(...ant)<lo?'desce':'mantem';ok(s.tipo===quer,`${id} ${rs} (antes ${ant}) rir ${rir}: app ${s.tipo}, regra ${quer}`);
    if(quer==='sobe'){ok(s.kg>kg&&s.kg<=kg*1.25+e.inc&&s.r===lo,`${id} sobe de ${kg} para ${s.kg}`);const p=e.inc===1&&kg>=10?2:e.inc;ok(Math.abs(s.kg/p-Math.round(s.kg/p))<1e-9,`${id} sobe para ${s.kg}, que não existe em passos de ${p}`)}if(quer==='mantem')ok(s.kg===kg&&s.r===Math.min(hi,Math.min(...rs)+1),`${id} mantém ${kg}: app ${s.kg}×${s.r}`);if(quer==='desce'&&kg>e.inc*5)ok(s.kg<kg&&s.kg>=kg*.8,`${id} desce de ${kg} para ${s.kg}`);kg=s.kg}}
/* ---- semana leve e ciclo ---- */
for(const nivel of['ini','int','ava'])for(const local of['academia','casa'])for(const dias of[2,3,4,5]){const S=L.novo();S.perfil={...pessoa(),nivel,local,dias};let vol=[];
  for(let s=1;s<=6;s++){S.plano.semana=s;let v=0,m=1e9;for(let k=0;k<dias;k++){const x=L.sessao(S,k);ok(x.leve===(s===6),'só a semana 6 é leve');ok(x.ex.every(e=>e.n>=2&&e.n<=4&&e.rir>=1&&e.rir<=4),'séries e reserva fora da faixa');ok(new Set(x.ex.map(e=>e.id)).size===x.ex.length,'exercício repetido na sessão');v+=x.ex.reduce((a,e)=>a+e.n,0);const r=L.sessao(S,k,{recupera:true});ok(r.ex.every((e,i)=>e.n<x.ex[i].n||x.ex[i].n===1),'recuperação não tirou série')}vol.push(v)}
  ok(vol[5]<Math.max(...vol)&&vol.slice(0,5).every((v,i)=>!i||v>=vol[i-1]),`${nivel} ${local} ${dias}: volume por semana ${vol}`);
  S.plano.semana=4;const meu={};for(let k=0;k<dias;k++)for(const x of L.sessao(S,k).ex){for(const q of EXI[x.id].prim)meu[q]=(meu[q]||0)+x.n;for(const q of EXI[x.id].sec)meu[q]=(meu[q]||0)+x.n/2}const v=L.volumePlano(S);for(const q in meu)perto(v[q],meu[q],1e-9,'séries de '+q)}
/* ---- séries feitas por músculo: direta vale 1, indireta vale meia; só o período pedido ---- */
{const S={treinos:[{ts:5,ex:[{id:'supino',sets:[{},{},{}]},{id:'triceps_polia',sets:[{},{}]}]},{ts:50,ex:[{id:'supino',sets:[{}]}]}]},v=L.volume(S,0,10);perto(v.peitoral,3,0,'séries de peito');perto(v.triceps,3.5,0,'séries de tríceps');perto(v.ombro,1.5,0,'séries de ombro');ok(L.volume(S,6,50).peitoral===undefined,'o fim do período não entra')}
/* ---- experiência ---- */
{const S=L.novo();S.perfil=pessoa();let t=0;for(let i=0;i<50;i++){const c={ts:i,lev:ent(0,40),mod:ent(0,40),vig:ent(0,20)};S.cardio.push(c);t+=Math.min(60,Math.round(c.lev/2+c.mod+2*c.vig));S.along.push({ts:i,min:i});t+=Math.min(20,i*2);const d={check:{sono:ent(4,8),dor:0,energia:3},prot:ale()<.5,descanso:ale()<.5,aguaOk:ale()<.5,fvOk:ale()<.5,nt:{sol:1,sai:ale()<.5?1:0}};S.diario[L.dkey(i*864e5+4e7)]=d;t+=(d.check.sono>=7?20:0)+(d.prot?15:0)+(d.descanso?20:0)+(d.aguaOk?10:0)+(d.fvOk?10:0)+5+(d.nt.sai?5:0);S.treinos.push({ts:i,xp:i,ex:[]});t+=i}perto(L.xpTotal(S),t,0,'experiência total')}
{const tr={ex:[{id:'supino',n:3,sets:[{},{},{},{},{}]},{id:'rdl',n:3,sets:[{}]}]};perto(L.xpTreino(tr,0),Math.round(100*4/6+16),0,'experiência do treino: séries extras não contam');perto(L.xpTreino(tr,9),Math.round(100*4/6+16+75),0,'no máximo 3 recordes');ok(L.xpTreino({ex:[]},0)===0,'treino vazio');let xp=0;for(let k=1;k<30;k++){ok(L.nivelDe(xp).n===k&&L.nivelDe(xp).xp===0&&(!xp||L.nivelDe(xp-1).n===k-1),'nível '+k);xp+=160+60*(k-1)}}
/* cardio: 150 min moderados, o intenso vale dois; Tanaka para a FC máxima */
perto(L.cardioSemana({cardio:[{ts:10,mod:30,vig:10},{ts:-7*864e5,mod:99}]},11),50,0,'cardio da semana');for(const i of[13,30,60,95])perto(L.fcmax(i),208-.7*i,.5,'FC máxima');
console.log(n,'contas conferidas,',ruim,'diferentes;',naT,'alimentos comparados com a TACO');process.exitCode=ruim?1:0;
