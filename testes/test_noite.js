/* Três semanas de quem trabalha à noite e segue o que o V diz, de meia em meia hora.
   node testes/test_noite.js            todas as escalas (uns 2,5 min)
   node testes/test_noite.js rapido     uma amostra: cada escala com duas pessoas (uns 30 s)
   node testes/test_noite.js 12x36 dia  o diário de uma escala */
global.window=global;const APP=require('path').join(__dirname,'..','app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia'])require(APP+f+'.js');const assert=require('assert');
const base={nome:'Ana Lima',idade:30,peso:70,altura:170,sexo:'f',objetivo:'massa',rotina:'pe',clima:'quente',dias:3,nivel:'int',local:'academia',acorda:'07:00',dorme:'23:00',treinoH:'18:00',dieta:'tudo',evita:[],turno:'noite'};
const hh=G.hh,ESC=[['12x36','19:00','07:00'],['5x2','22:00','06:00'],['6x1','23:00','07:00'],['4x2','18:00','06:00'],['24x48','07:00','07:00'],['24x72','07:00','07:00'],['livre','19:00','07:00'],['6x2','00:00','06:00']];let passos=0;
function roda(tipo,ini,fim,folga,extra,log){
  const p={...base,...extra,escala:{tipo,ini,fim,traj:30,folga,ref:'2026-12-01',exc:tipo==='livre'?{'2026-12-03':1,'2026-12-04':1,'2026-12-08':1}:{}}};const S=L.novo();S.perfil=p;let ult='',kAnt='';
  for(let t=+new Date(2026,11,1,6,0);t<+new Date(2026,11,22);t+=30*6e4){
    const o=G.proximo(S,t),r=G.rota(S,t),c=G.ctx(S,t),x=c.esc,a=c.ag,id=`${tipo} ${folga} ${new Date(t).toString().slice(4,21)} ${x.tipo} min ${hh(c.min)}`,d=S.diario[c.k]=S.diario[c.k]||{};passos++;
    assert(o.length&&o[0].f&&!/undefined|NaN|null|\[object/.test(JSON.stringify([o.map(q=>[q.t,q.f,q.pq,q.bt]),r.map(q=>[q.t,q.s,q.h])])),id+JSON.stringify(o));assert.equal(r.filter(q=>q.vez).length,1,id);
    for(const q of o){if(q.act==='along-antes')assert(!x.hj||c.min<a.sai-60,id+' treino no plantão');if(q.id==='cafe')assert(a.dorme-c.min>=528,id+' café tarde');if(q.id==='ref'&&x.hj&&c.min>x.T.ini+60&&c.min<x.T.fim-60)assert(['noite'].includes(q.v)||x.T.dur>=1200,id+' refeição grande no plantão '+q.v)}
    if(log&&o[0].t!==ult){console.log(`${new Date(t).toString().slice(4,10)} ${hh(c.min)} [${x.tipo}] ${o[0].pri|0} ${o[0].t}: ${o[0].f}`);ult=o[0].t}
    if(log&&c.k!==kAnt){console.log('   ROTA',c.k,TN.NOME[x.tipo][0],'|',r.map(q=>`${q.h} ${q.t}${q.nt?'*':''}`).join(' · '));kAnt=c.k}
    if(t%(6*36e5)<18e5)for(const i of G.INT){const q=G.pergunta(S,i.q,t);assert(q.t&&!/undefined|NaN|null/.test(q.t),i.id+q.t);assert.equal(q.id,i.id,i.q+' → '+q.id)}
    /* a pessoa segue o que o V diz */
    const q=o[0];if(q.act==='checkin')d.check={sono:x.tipo==='S'?5:7,dor:1,energia:3};else if(q.act==='nt')(d.nt=d.nt||{})[q.v]=1;else if(q.act==='bebi')(d.agua=d.agua||[]).push({t,ml:+q.v});else if(q.act==='bebi-cafe')(d.agua=d.agua||[]).push({t,ml:200,k:'c'});else if(q.act==='agua-folha')(d.agua=d.agua||[]).push({t,ml:300});else if(q.act==='refeicao'){const m=c.md.num?N.metaRef(S,p,d,q.v,0,c.k):null;(d.com=d.com||{})[q.v]=m?{t,its:N.sugere(p,q.v,m.k,m.p,1,3)[0].its}:{t,pr:['prot','carb']}}else if(q.act==='descanso')d.descanso=true;else if(q.act==='along-antes'||q.act==='comeca'){const s=L.sessao(S,S.plano.idx);S.treinos.push({ts:t+36e5,ini:t,nome:s.nome,xp:100,ex:s.ex.map(e=>({id:e.id,n:e.n,rir:2,sets:[{kg:20,r:10,rir:2}]}))});S.plano.idx=(S.plano.idx+1)%p.dias}else if(q.act==='peso')S.corpo.push({ts:t,kg:p.peso});else if(q.act==='along-flex'||q.act==='along-depois')S.along.push({ts:t,rot:'flex',min:10,mus:{}});else if(q.act==='revisao')S.guia.rev=L.dkey(G.passada(t)[1]);else if(q.act==='av-sono')S.guia.avSono=t;
  }
  const sem=[0,1,2].map(i=>{const d=+new Date(2026,11,1+(i*7)-1);return S.treinos.filter(q=>q.ts>=d&&q.ts<d+7*864e5).length});const dk=Object.keys(S.diario).slice(2,-1),kc=N.comida(p,0),tot=dk.map(k=>N.totalDia(S,S.diario[k])),ml=dk.map(k=>N.ml(S.diario[k])),md=x=>Math.round(x.reduce((q,w)=>q+w,0)/x.length);
  return{tipo,folga,treinos:sem.join('/'),kcal:md(tot.map(q=>q.k))+' de '+kc.kcal,prot:md(tot.map(q=>q.p))+' de '+kc.prot,agua:md(ml)+' de '+N.agua(p).meta,tiposTreino:S.treinos.map(q=>TN.plano(p,N.diaDe(p,q.ts)).tipo).join(',')}
}
const RAP=process.argv[2]==='rapido';if(process.argv[2]&&!RAP){const e=ESC.find(q=>q[0]===process.argv[2]);console.log(roda(...e,process.argv[3]||'dia',{},1))}
else{const o=[],P=[{},{dias:5},{idade:16},{clin:true},{objetivo:'gordura',sexo:'m',peso:95,acorda:'05:30',dorme:'21:30'}];let j=0;for(const e of ESC)for(const f of['dia','meio'])for(const x of RAP?[P[j++%5]]:P)o.push({...roda(...e,f,x),x:JSON.stringify(x).slice(0,18)});console.table(o);console.log(passos,'momentos simulados')}
