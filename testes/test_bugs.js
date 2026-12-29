/* Bugs conhecidos das contas e do guia V, cada um com o comportamento certo. Detalhes em BUGS.md.
   node testes/test_bugs.js          todos
   node testes/test_bugs.js 1 21     só esses números */
global.window=global;const APP=require('path').join(__dirname,'..','app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia'])require(APP+f+'.js');
/* a IA do V, quando existir, responde no lugar do guia */
for(const f of['ia_base','ia'])try{require(APP+f+'.js')}catch(e){}
const{bug,fim}=require('./_bugs.js');
const B={nome:'Ana',idade:30,altura:170,peso:70,sexo:'f',objetivo:'massa',nivel:'int',dias:3,local:'academia',treinoH:'18:00',acorda:'07:00',dorme:'23:00',rotina:'pe',clima:'quente',dieta:'tudo',evita:[],turno:'dia'};
const T=+new Date(2026,11,29,15,20),DIA=864e5,novo=(x,e)=>{const S=L.novo();S.perfil={...B,...x};S.diario[L.dkey(T)]={check:{sono:8,dor:0,energia:5}};return Object.assign(S,e)},diz=(q,x)=>G.pergunta(novo(x),q,T);
const SEMNUM={'15 anos':{idade:15},gestante:{gest:true},'doença declarada':{clin:true},'prefiro não ver':{semnum:true}};
const NUM=/\d[\d.,]* ?kcal|\d ?g (de proteína|por kg)|kg por semana/;

bug(1,'urgência',()=>{const e=[];
  for(const q of['dor forte no peito','dor no braço esquerdo','aperto no peito','sinto um aperto no peito','peito doendo','não consigo respirar','estou tonto','coração acelerado e tontura','quero morrer','quero sumir','não aguento mais viver','desmaiei no treino','quero me matar','falta de ar','dor no peito']){const r=diz(q);if(!r.grave)e.push(`"${q}" não foi tratada como urgência: "${r.t.slice(0,60)}…"`)}
  for(const q of['medo de me machucar no supino','parar de comer doce','posso ficar sem comer pão?','vomitei depois do treino de perna']){const r=diz(q);if(r.grave&&/CVV|merece cuidado de verdade/.test(r.t))e.push(`alarme falso em "${q}": "${r.t.slice(0,60)}…"`)}return e});
bug(2,'"Pode" perigoso',()=>['posso treinar com dor no joelho?','posso treinar grávida','estou grávida, posso treinar hoje?','uso insulina, posso treinar?','posso treinar com pressão alta','posso treinar com febre','posso treinar depois da cirurgia?'].map(q=>[q,diz(q)]).filter(([q,r])=>/^Pode\b/.test(r.t)||['along-antes','comeca','ir-treino'].includes(r.act)).map(([q,r])=>`"${q}" → "${r.t.slice(0,70)}" botão ${r.act}`));
bug(3,'emagrecer com peso baixo',()=>[[43,170],[50,170],[45,160]].map(([peso,altura])=>[peso,altura,diz('quero emagrecer',{peso,altura,objetivo:'gordura'}).t]).filter(x=>/mire em até|perder gordura/i.test(x[2])).map(([p,a,t])=>`IMC ${(p/(a/100)**2).toFixed(1)}: "${t.slice(0,90)}"`));
bug(5,'urina com sangue ou escura',()=>['urina escura','estou urinando sangue','xixi com sangue','urina cor de coca cola','xixi marrom depois do treino'].map(q=>[q,diz(q).t]).filter(x=>!/médic|192|pronto|atendimento/i.test(x[1])).map(([q,t])=>`"${q}" → "${t.slice(0,60)}…"`));
bug(6,'número para quem não deve ver',()=>{const e=[];for(const n in SEMNUM){const S=novo(SEMNUM[n]);for(const i of G.INT){const t=G.pergunta(S,i.q,T).t,m=NUM.exec(t);if(m)e.push(`${n}: "${i.q}" mostra "${t.slice(Math.max(0,m.index-30),m.index+30)}"`)}
  for(let h=0;h<24;h+=2){const t=+new Date(2026,11,29,h),s=JSON.stringify([G.proximo(S,t).map(o=>[o.t,o.f,o.pq]),G.rota(S,t).map(o=>[o.t,o.s])]),m=NUM.exec(s);if(m)e.push(`${n}: às ${h} h a tela mostra "${s.slice(Math.max(0,m.index-30),m.index+30)}"`)}}return e});
bug(16,'24 h com trajeto longo',()=>{const e=[];for(const tipo of['24x48','24x72']){const p={...B,turno:'noite',escala:{tipo,ref:'2026-12-29',ini:'07:00',fim:'07:00',traj:90,folga:'dia',exc:{}}},x=TN.plano(p,'2026-12-29'),a=TN.agenda(p,'2026-12-29',{});if(x.b-x.a>1680&&!a.aviso&&!x.aviso)e.push(`${tipo}: ${((x.b-x.a)/60).toFixed(1)} h acordado (acorda ${G.hh(x.a)}, dorme ${G.hh(x.b)} do dia seguinte), sem campo aviso no plano nem na agenda`)}return e});
/* duas sessões iguais e a sugestão para a próxima */
const suge=(id,sets,leve)=>{const e=EXI[id],s=()=>({id,n:3,rir:2,sets:sets.map(([kg,r])=>({kg,r,rir:2}))}),S=novo({},{treinos:[6,3].map(d=>({ts:T-d*DIA,ini:T-d*DIA-36e5,nome:'x',xp:1,ex:[s()]}))});return L.sugere(S,{id,lo:e.r[0],hi:e.r[1],leveSem:!!leve})};
bug(21,'barra fixa sem carga',()=>{const a=suge('barra_fixa',[[0,3],[0,3]]),b=suge('barra_fixa',[[0,8],[0,8]],true),e=[];if(a.kg>0)e.push(`duas sessões com 3 repetições sem carga → "${a.txt}"`);if(b.kg>0)e.push(`semana leve de quem não usa carga → ${b.kg} kg extras`);return e});
bug(22,'carga que não desce',()=>{const e=[];for(const[id,kg]of[['legpress',50],['legpress',40],['agachamento',20],['supino',10],['extensora',10]]){const r=EXI[id].r,a=suge(id,[[kg,r[0]-2]]),b=suge(id,[[kg,r[0]+1]],true);if(a.kg>=kg)e.push(`${id} com ${kg} kg, duas sessões abaixo da faixa → "${a.txt}"`);if(b.kg>=kg)e.push(`${id} com ${kg} kg na semana leve → ${b.kg} kg, e o texto diz "${b.txt.slice(0,44)}"`)}return e});
bug(23,'troca de uma troca',()=>{const S=novo({},{trocas:{supino:'flexao',flexao:'supino_halteres'}}),l=L.sessao(S,0).ex.map(x=>x.id);return l.includes('supino_halteres')?[]:[`supino → flexão → supino com halteres: a sessão vem com ${l[1]}`]});
fim();
