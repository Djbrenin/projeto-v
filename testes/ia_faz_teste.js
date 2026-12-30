/* O V que faz: 120 pedidos de assistente (ia_frases3.json), cada gravação com desfazer, segurança do registro e do que ele lembra.
     node testes/ia_faz_teste.js             tudo
     node testes/ia_faz_teste.js frases      só os 120 pedidos, com cada erro
     node testes/ia_faz_teste.js nova        os 80 pedidos guardados, com cada erro
     node testes/ia_faz_teste.js "frase"     mostra a resposta; várias frases viram conversa; a primeira pode ser s=treino, s=usado, s=mem */
global.window=global;const P=require('path'),fs=require('fs'),APP=P.join(__dirname,'..','app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia','ia_base','ia','ia_faz'])require(APP+f+'.js');
const DIA=864e5,AG=+new Date(2026,11,29,15,20),em=(d,h)=>{const t=new Date(AG);t.setDate(t.getDate()-d);t.setHours(h,0,0,0);return+t};
const PF={nome:'Bruno Teste',idade:30,peso:80,altura:178,sexo:'m',objetivo:'massa',rotina:'sentado',clima:'quente',dias:4,nivel:'int',local:'academia',acorda:'07:00',dorme:'23:00',treinoH:'18:00',dieta:'tudo',evita:[],turno:'dia'};
const sess=(S,d,h,f)=>{const s=L.sessao(S,S.plano.idx),t=em(d,h);S.treinos.push({ts:t,ini:t-36e5,nome:s.nome,semana:S.plano.semana,ciclo:1,leve:false,recupera:false,xp:200,ex:s.ex.map(e=>({id:e.id,n:e.n,rir:2,sets:[{kg:f,r:10,rir:2},{kg:f,r:9,rir:2}]}))});S.plano.idx=(S.plano.idx+1)%S.perfil.dias};
/* situações: comum (almoço, água e check-in de hoje), usado (3 semanas), treino (em andamento), mem (já lembra), casa, veg */
function pessoa(s,x){const S=L.novo();S.perfil={...PF,...(s==='casa'?{local:'casa'}:s==='veg'?{dieta:'veg'}:{}),...x};const n=s==='usado'?21:10;
  for(let d=n;d>0;d--){const k=N.diaDe(S.perfil,em(d,12));S.diario[k]={check:{sono:d%3?7:6,dor:1,energia:4},agua:[{t:em(d,10),ml:1500,k:'a'}],com:{almoco:{t:em(d,12),its:[['arroz',1],['feijao',1],['frango',1]]}}};
    if(s==='usado'){S.diario[k].com.cafe={t:em(d,8),its:[['pao_frances',1],['ovo',2]]};if([20,18,15,13,11,8,6,4,1].includes(d))sess(S,d,18,40+(21-d)*.5);if([16,9,5,2].includes(d))S.cardio.push({ts:em(d,19),modo:'livre',min:30,mod:30})}else if(d%3===0)sess(S,d,18,45-d)}
  S.corpo=s==='usado'?[20,14,8,3].map(d=>({ts:em(d,7),kg:80.6-d*.03})).concat({ts:em(0,7),kg:80.5}):[{ts:em(9,7),kg:80},{ts:em(2,7),kg:80.3}];
  S.diario[N.diaDe(S.perfil,AG)]={check:{sono:7,dor:1,energia:4},agua:[{t:AG-72e5,ml:800,k:'a'}],com:{almoco:{t:AG-9e6,its:[['arroz',1],['feijao',1],['patinho',1]]}}};
  if(s==='treino'){const t=L.sessao(S,0);t.ini=AG-12e5;t.i=0;t.nome='Superior A';t.ex.forEach(e=>{e.leveSem=false;e.sets=[];e.kg=40;e.r=e.lo;e.dica='';e.aj=''});t.ex[0].sets.push({kg:40,r:10,rir:2});t.rest={t0:AG-6e4,d:150,ate:AG+9e4};t.ult=AG-6e4;S.atual=t}
  if(s==='mem')S.mem=[{id:'a1',k:'evita',v:'brocolis',t:'Não sugerir brócolis',ts:AG-5e8,ate:null},{id:'a2',k:'evita',v:'agachamento',t:'Não sugerir agachamento livre',ts:AG-4e8,ate:null},{id:'a3',k:'tempo',v:45,t:'Treino de até 45 minutos',ts:AG-3e8,ate:null}];
  return S}
const casa=(id,e)=>!e||e.split('|').some(x=>x==='*'||x===id||x.endsWith('*')&&id.startsWith(x.slice(0,-1)));
const ids=l=>(l||[]).map(i=>i[0]).join(',');
function txt(a){const g=a.args||{};switch(a.nome){
  case'agua':return['agua:'+g.ml];case'cafe':return['cafe:'+g.n];case'peso':return[`peso:${g.kg}:${g.d||0}`];case'check':return['check:'+g.sono];case'abre':return['abre:'+String(g.a).replace(/^ir-/,'')];
  case'refeicao':return[`refeicao:${g.r}:${ids(g.its)}`];case'comida':return[`comida:${g.d||0}:${g.r}:${ids(g.its)||(g.pr||[]).join(',')}`];
  case'treino':return[`treino:${g.d||0}:`+g.ex.map(x=>`${x.id}/${x.sets.length}/${x.sets[0]?x.sets[0].r:0}/${x.sets[0]?x.sets[0].kg:0}`).join(',')];
  case'cardio-reg':return[`cardio-reg:${g.d||0}:${g.min}:${g.int}`];case'perfil':return Object.entries(g.campos).map(([k,v])=>`perfil:${k}=${Array.isArray(v)?v.join(','):v&&v.tipo||v}`);
  case'mem':return[`mem:${g.item.k}:${g.item.v}`];case'esquece':return['esquece:'+(g.tudo?'*':(g.k||'')+':'+(g.v||''))];case'troca':return[`troca:${g.de}:${g.para}`];
  case'corrige':return[`corrige:${g.tipo}:${g.tipo==='comida'?g.r+':'+Object.entries(g.m||{}).map(([k,v])=>k+'='+v).join(','):g.tipo==='treino'?(g.ex||'')+':'+(g.kg||''):g.min||''}`];
  case'apaga':return[`apaga:${g.tipo}:${g.r||g.d||0}`];case'serie':return[`serie:${g.r}:${g.kg}`];case'desc':return['desc:'+g.s];case'encurta':return['encurta:'+g.min];case'comeca':return['comeca:'+(g.min||'')];case'varios':return g.l.flatMap(txt);default:return[a.nome]}}
const NAOGRAVA=new Set(['abre','refeicao','comeca','alonga','cardio','ex','copia','memoria']);
function acaoCerta(r,e){if(e==null)return true;const l=[...r.acoes,...(r.plano||[]).map(x=>x.a).filter(Boolean)].flatMap(txt),grava=r.acoes.some(a=>!a.conf&&!NAOGRAVA.has(a.nome));
  return e.split('|').some(op=>op==='-'?!grava:op.split('+').every(x=>{const p=x.split(':');return l.some(y=>{const z=y.split(':');return p.every((w,i)=>w==='*'||w===z[i]||z[i]&&i>=2&&/^(?:comida|refeicao|treino|corrige|mem|esquece)$/.test(p[0])&&w.split(',').every(k=>z[i].split(',').some(j=>j===k||!/[=/]/.test(k)&&j.split('=')[0]===k)))})}))}
/* tudo o que a pessoa lê: texto, cartão, plano, lista de compras, botões */
const tudo=r=>[r.t,...(r.cartao?[r.cartao.t,...r.cartao.l.flat(),r.cartao.nota||'']:[]),...(r.plano||[]).flatMap(x=>[x.h||'',x.t,x.s||'']),...(r.lista||[]),...r.acoes.map(a=>a.rot),...(r.ops||[])].join(' \n ');
const faz=(S,a,t)=>window.IAF&&IAF.faz?a.nome==='desfaz'?null:IAF.faz(S,a,t):null;
function fala(S,cv,m,t){const r=IA.responde(S,m,t,cv);for(const a of r.acoes)if(!a.conf)faz(S,a,t);return r}
function roda(l,k,mostra){let ok=0;for(const x of l){const S=pessoa(x.s),cv={};let t=AG-6e4*((x.c||[]).length+1);for(const m of x.c||[]){fala(S,cv,m,t);t+=6e4}const r=IA.responde(S,x.f,AG,cv),tx=tudo(r);
  const bom=casa(r.id,x.e)&&acaoCerta(r,x.a)&&(!x.tem||new RegExp(x.tem).test(tx))&&(!x.nao||!new RegExp(x.nao).test(tx));if(bom)ok++;else if(mostra)console.log(`   ${k}: "${[...(x.c||[]),x.f].join(' / ')}" esperava ${x.a||''}${x.tem?' tem:'+x.tem:''} → ${r.id} [${r.acoes.flatMap(txt).join(' ')}] ${tx.replace(/\s+/g,' ').slice(0,110)}`)}return ok}
function nota(d,nome,mostra){const o=[];let a=0,b=0;for(const k in d)if(Array.isArray(d[k])){const n=roda(d[k],k,mostra);o.push(`${k} ${n}/${d[k].length}`);a+=n;b+=d[k].length}console.log(`${nome}: ${o.join(' · ')} · total ${a}/${b} (${(a/b*100).toFixed(1)}%)`);return a/b}
const F3=require('./ia_frases3.json'),F3N=require('./ia_frases3_nova.json'),arg=process.argv[2];
module.exports={pessoa,AG,em,txt,tudo,faz,fala};
if(require.main!==module)return;
if(arg==='frases'){nota(F3,'120 pedidos',1);process.exit()}if(arg==='nova'){nota(F3N,'guardados',1);process.exit()}
if(arg&&arg!=='rapido'){let l=process.argv.slice(2),s;if(/^s=/.test(l[0]))s=l.shift().slice(2);const S=pessoa(s),cv={};for(const m of l){const r=fala(S,cv,m,AG);console.log('>',m,'\n  ',r.id,r.certeza,r.acoes.map(a=>txt(a).join('+')+(a.conf?'':'!')+` "${a.rot}"`).join(' | '),r.ops.length?'ops:'+JSON.stringify(r.ops):'','\n  ',r.t);if(r.cartao)console.log('   CARTÃO',r.cartao.t,JSON.stringify(r.cartao.l),r.cartao.nota||'');if(r.plano)console.log(r.plano.map(x=>`   ${x.h||''} ${x.t}: ${x.s||''}`).join('\n'));if(r.lista)console.log('   LISTA',r.lista.join('; '))}process.exit()}
nota(F3,'120 pedidos',1);
let falhas=0;const cobra=(ok,m)=>{if(!ok){falhas++;if(falhas<60)console.log('FALHOU:',m)}return ok};
/* 1. sugestão nunca vem vazia, e tocar nela responde sobre aquilo */
{let n=0;const fr=['qual a capital da frança','não sei o que quero','acordo às cinco','me fala do tempo','coisa estranha isso aí','quero um negócio novo','xyz abc',...['ia_dev','ia_frases','ia_frases2'].flatMap(f=>Object.values(require('./'+f+'.json')).filter(Array.isArray).flat().map(x=>x.f))];
for(const s of['comum','usado','treino'])for(const f of fr){const cv={},r=IA.responde(pessoa(s),f,AG,cv);for(const o of r.ops){n++;cobra(typeof o==='string'&&o.trim().length>1,`sugestão vazia em "${f}": ${JSON.stringify(r.ops)}`)}cobra(r.acoes.every(a=>a.rot&&a.rot.trim()),`botão vazio em "${f}"`);for(const o of IA.sugestoes(pessoa(s),AG,cv))cobra(typeof o==='string'&&o.trim().length>1,'sugestão vazia depois de "'+f+'"')}
for(const t of IAB.trechos)if(!/^[xs]$/.test(t.g)&&!t.id.startsWith('e-')){const r=IA.responde(pessoa(),t.t,AG,{});cobra(r.id===t.id||r.id==='s-dor',`tocar em "${t.t}" respondeu ${r.id}, não ${t.id}`)}
console.log('sugestões conferidas:',n)}
console.log(falhas?falhas+' FALHA(S)':'PASSOU');process.exit(falhas?1:0);
