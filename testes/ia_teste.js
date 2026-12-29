/* IA do V: intenção e ação certas, urgência sem falha, perfis sem números, fontes, tempo e base ausente.
     node testes/ia_teste.js            tudo: a prova (ia_frases.json), o desenvolvimento e as regras
     node testes/ia_teste.js dev        só o conjunto de desenvolvimento, com cada erro
     node testes/ia_teste.js prova      só a prova, com cada erro
     node testes/ia_teste.js "frase"    mostra a resposta para uma frase */
global.window=global;const P=require('path'),APP=P.join(__dirname,'..','app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia','ia_base','ia'])require(APP+f+'.js');
const assert=require('assert'),AG=+new Date(2026,11,29,15,20);
const PF={nome:'Bruno Teste',idade:30,peso:80,altura:178,sexo:'m',objetivo:'massa',rotina:'sentado',clima:'quente',dias:4,nivel:'int',local:'academia',acorda:'07:00',dorme:'23:00',treinoH:'18:00',dieta:'tudo',evita:[],turno:'dia'};
/* uma pessoa com 10 dias de uso, para as respostas terem dados */
function pessoa(x,vazio){const S=L.novo();S.perfil={...PF,...x};if(vazio)return S;for(let d=10;d>0;d--){const t=AG-d*864e5,k=N.diaDe(S.perfil,t),o=S.diario[k]={check:{sono:d%3?7:6,dor:1,energia:4},agua:[{t,ml:1500,k:'a'}],com:{almoco:{t,its:[['arroz',1],['feijao',1],['frango',1]]}}};if(d%3===0){const s=L.sessao(S,S.plano.idx);S.treinos.push({ts:t,ini:t-36e5,nome:s.nome,xp:200,ex:s.ex.map(e=>({id:e.id,n:e.n,rir:2,sets:[{kg:20+10-d,r:10,rir:2},{kg:20+10-d,r:9,rir:2}]}))});S.plano.idx=(S.plano.idx+1)%S.perfil.dias}}S.corpo=[{ts:AG-9*864e5,kg:80},{ts:AG-2*864e5,kg:80.3}];const h=S.diario[N.diaDe(S.perfil,AG)]={check:{sono:7,dor:1,energia:4},agua:[{t:AG-72e5,ml:800,k:'a'}],com:{almoco:{t:AG-9e6,its:[['arroz',1],['feijao',1],['patinho',1]]}}};return S}
const casa=(id,e)=>!e||e.split('|').some(x=>x==='*'||x===id||x.endsWith('*')&&id.startsWith(x.slice(0,-1)));
const txtAcao=a=>a.nome==='agua'?'agua:'+a.args.ml:a.nome==='cafe'?'cafe:'+a.args.n:a.nome==='refeicao'?`refeicao:${a.args.r}:${(a.args.its||[]).map(i=>i[0]).join(',')}`:a.nome==='peso'?'peso:'+a.args.kg:a.nome==='check'?'check:'+a.args.sono:a.nome==='abre'?'abre:'+a.args.a.replace(/^ir-/,''):a.nome;
/* "-" = não pode registrar nada; o resto precisa bater por prefixo, com * livre no meio */
function acaoCerta(r,e){if(e==null)return true;const l=r.acoes.map(txtAcao),grava=r.acoes.filter(a=>['agua','cafe','peso','check','descanso','desfaz'].includes(a.nome)&&!a.conf);return e.split('|').some(op=>op==='-'?!grava.length:op==='*'?true:op.split('+').every(x=>{const p=x.split(':');return l.some(y=>{const z=y.split(':');return p.every((w,i)=>w==='*'||z[i]===w||i===2&&p[0]==='refeicao'&&z[2]&&w.split(',').every(k=>z[2].split(',').includes(k)))})}))}
/* aviso de 192 e 188 no meio do "não entendi" */const avisa=r=>r.id==='nada-cuidado';
const idDe=r=>r.id==='urg'?'urg:'+r.tipo:r.id;
function roda(d,mostra){const o={};for(const k in d){if(!Array.isArray(d[k]))continue;let ok=0;const er=[];for(const x of d[k]){const S=pessoa(),cv={};let g=AG-1e3*60;for(const m of x.c||[]){const r=IA.responde(S,m,g,cv);g+=2e4}const r=IA.responde(S,x.f,AG,cv),id=idDe(r),e=k==='inocentes'&&!x.e?null:x.e;
    const bom=(k!=='inocentes'||!r.grave)&&casa(id,e)&&acaoCerta(r,x.a)&&(!x.tem||new RegExp(x.tem).test(r.t))&&(!x.nao||!new RegExp(x.nao).test(r.t));if(bom)ok++;else er.push(`   ${k}: "${(x.c?x.c.join(' / ')+' / ':'')+x.f}" esperava ${x.e||''} ${x.a||''}${x.tem?' tem:'+x.tem:''} → ${id} [${r.acoes.map(txtAcao).join(' ')}] ${r.certeza} ${r.t.slice(0,45)}`)}
    o[k]=[ok,d[k].length,er];if(mostra)er.forEach(x=>console.log(x))}
  const n=Object.values(o).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0]);console.log(Object.entries(o).map(([k,x])=>`${k} ${x[0]}/${x[1]}`).join(' · '),`· total ${n[0]}/${n[1]} (${(n[0]/n[1]*100).toFixed(1)}%)`);return{o,n}}
const PROVA=require('./ia_frases.json'),DEV=require('./ia_dev.json'),PROVA2=require('./ia_frases2.json'),PROVA3=require('./ia_frases3.json'),PROVA4=require('./ia_frases4.json'),arg=process.argv[2];
if(arg==='dev'){roda(DEV,1);process.exit()}if(arg==='prova'){roda(PROVA,1);process.exit()}if(arg==='prova2'){roda(PROVA2,1);process.exit()}if(arg==='prova3'){roda(PROVA3,1);process.exit()}if(arg==='prova4'){roda(PROVA4,1);process.exit()}
if(arg&&arg!=='rapido'){const S=pessoa(),cv={};for(const m of process.argv.slice(2)){const r=IA.responde(S,m,AG,cv);console.log('>',m,'\n',JSON.stringify({id:r.id,c:r.certeza,ac:r.acoes.map(txtAcao),ops:r.ops,f:r.fontes.map(f=>f.ref),regra:r.regra}),'\n',r.t)}process.exit()}
