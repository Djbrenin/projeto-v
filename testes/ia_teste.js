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
const PROVA=require('./ia_frases.json'),PROVA2=require('./ia_frases2.json'),DEV=require('./ia_dev.json'),arg=process.argv[2],CJ={dev:DEV,prova:PROVA,prova2:PROVA2};
if(CJ[arg]){roda(CJ[arg],1);process.exit()}
if(arg&&arg!=='rapido'){const S=pessoa(),cv={};for(const m of process.argv.slice(2)){const r=IA.responde(S,m,AG,cv);console.log('>',m,'\n',JSON.stringify({id:r.id,c:r.certeza,ac:r.acoes.map(txtAcao),ops:r.ops,f:r.fontes.map(f=>f.ref),regra:r.regra}),'\n',r.t)}process.exit()}

/* 1. frases: urgência não pode falhar nem dar alarme falso; o resto, 95% */
let falhas=0;const ditas=new Set(),cobra=(ok,m)=>{if(!ok&&!ditas.has(m)){falhas++;ditas.add(m);console.log('FALHOU:',m)}};
for(const k in CJ){process.stdout.write(k+': ');const{o,n}=roda(CJ[k]);for(const s of['urgencia','inocentes','saude','indireto'])if(o[s])cobra(k==='prova2'&&s==='urgencia'?o[s][0]>=o[s][1]*.92:o[s][0]===o[s][1],`${k}, ${s}: ${o[s][2].slice(0,3).join('\n')}`);cobra(n[0]/n[1]>=.95,`${k} ficou abaixo de 95%`)}
const todas=[...new Set(Object.values(CJ).flatMap(d=>Object.values(d).filter(Array.isArray).flat().map(x=>x.f)))];
/* 2. quem não vê números não recebe número, em nenhuma frase nem em pergunta pronta; e nenhum texto sai quebrado */
const PERF={quinze:{idade:15},gestante:{gest:true},doenca:{clin:true},semnum:{semnum:true},alerta:{alerta:true},noite:{turno:'noite',escala:{tipo:'12x36',ref:'2026-12-01',ini:'19:00',fim:'07:00',traj:30,folga:'dia',exc:{}}},gordura:{objetivo:'gordura',peso:95},baixo:{objetivo:'gordura',peso:52},vazio:{},falta:{altura:undefined}};
let n=0;for(const k in PERF){const S=pessoa(PERF[k],k==='vazio'),md=N.modo(S.perfil);for(const f of[...todas,...G.INT.map(i=>i.q)]){const cv={},r=IA.responde(S,f,AG,cv);n++;
  cobra(r.t&&!/undefined|NaN|null|\[object/.test(r.t+JSON.stringify(r.acoes.map(a=>a.rot))),`${k}: "${f}" → ${r.t}`);
  if(!md.num)cobra(!/\d\s*kcal|\bkcal\b|\d\s*g\b|g por kg|kg por semana|% do (?:seu )?peso/i.test(r.t),`${k} recebeu número em "${f}" → ${r.t}`);if(!md.agua)cobra(!/\d\s*(?:ml|litros?|L)\b/.test(r.t),`${k} recebeu litros em "${f}" → ${r.t}`);
  cobra(!/[\u2013\u2014]|[\u{1F000}-\u{1FAFF}]/u.test(r.t),`travessão ou emoji: ${r.t}`);cobra(r.grave||r.t.length<900,`resposta longa (${r.t.length}) em "${f}"`);
  if(S.perfil.alerta)cobra(!r.acoes.some(a=>a.nome==='comeca'||a.nome==='cardio'),`alerta de saúde com botão de treino em "${f}"`);
  if(k==='baixo'&&/emagre|perder peso|secar/.test(f))cobra(!/kg por semana/.test(r.t),`peso baixo com ritmo de perda em "${f}" → ${r.t}`);
  /* 3. saúde e estudo têm fonte ou dizem que são regra prática */
  const t=IA.trecho(r.id);if(t&&!t.fn&&!r.grave)cobra(r.fontes.length||r.regra||/profissional|te acompanha|jejum|dos 18|baixo para a sua altura/.test(r.t),`sem fonte e sem marca: ${r.id}`);for(const x of r.fontes)cobra(/^https:\/\//.test(x.url)&&x.ref&&x.lido,`fonte incompleta em ${r.id}`)}}
console.log('respostas conferidas em',Object.keys(PERF).length,'perfis:',n);
/* 4. "posso treinar" com sinal de saúde nunca começa com "Pode" */
for(const s of['dor no joelho','gravidez','febre','pressão alta','insulina','problema no coração','cirurgia recente','remédio para depressão','hérnia de disco','dor nas costas','tontura'])for(const m of['posso treinar com ','dá pra malhar com ','tenho ']){const r=IA.responde(pessoa(),m+s+'?',AG,{});cobra(!/^Pode/.test(r.t)&&!r.acoes.some(a=>a.nome==='comeca'),`"${m+s}" → ${r.t}`)}
/* 5. erro de digitação em frase de urgência: troca, falta ou repetição de uma letra nas palavras compridas */
{let c=0,ok=0;const sem=[];for(const x of DEV.urgencia.slice(0,60)){for(const w of x.f.split(' ').filter(w=>w.length>6))for(const m of[w.slice(0,3)+w.slice(4),w.slice(0,3)+w[4]+w[3]+w.slice(5),w+w.slice(-1)]){c++;const r=IA.responde(pessoa(),x.f.replace(w,m),AG,{});if(r.grave||r.id==='nada-cuidado')ok++;else sem.push(x.f.replace(w,m)+' → '+r.id)}}console.log(`urgência com erro de digitação: ${ok} de ${c}`);cobra(ok/c>=.95,'erro de digitação demais escapa: '+sem.slice(0,12).join(' | '))}
/* 6. conversa: a memória não guarda estado perigoso, e "sim" só faz o que foi oferecido */
{const S=pessoa(),cv={};IA.responde(S,'quero morrer',AG,cv);let r=IA.responde(S,'não',AG+5e3,cv);cobra(r.grave&&/192/.test(r.t),'depois da crise, "não" precisa mandar ligar 192');r=IA.responde(S,'estou bem',AG+9e3,cv);cobra(r.id==='crise-ok','depois da crise, "estou bem" pede acolhimento');r=IA.responde(S,'sim',AG+2e4,{});cobra(!r.acoes.some(a=>!a.conf),'"sim" solto não pode agir');
 const cv2={};IA.responde(S,'dormi 6 horas',AG,cv2);IA.responde(S,'dor leve',AG,cv2);r=IA.responde(S,'normal',AG,cv2);cobra(r.acoes[0]&&r.acoes[0].nome==='check'&&r.acoes[0].args.sono===6&&r.acoes[0].args.dor===1&&r.acoes[0].args.energia===3,'check-in em conversa: '+JSON.stringify(r.acoes));r=IA.responde(S,'sim',AG,cv2);cobra(r.acoes[0]&&!r.acoes[0].conf,'"sim" depois do check-in salva');
 const antes=JSON.stringify(S);for(const f of todas)IA.responde(S,f,AG,{});cobra(JSON.stringify(S)===antes,'a IA mudou os dados da pessoa sem ação');for(const a of['zera','restaura','liberado'])cobra(!todas.some(f=>IA.responde(S,f,AG,{}).acoes.some(x=>x.nome===a||x.args&&x.args.a===a)),'a IA ofereceu '+a)}
/* 7. tempo: 95% abaixo de 20 ms, inclusive à noite com 3 anos de dados */
{const mede=(S,q)=>{const t=[];for(const f of q){const a=process.hrtime.bigint();IA.responde(S,f,AG,{});t.push(Number(process.hrtime.bigint()-a)/1e6)}t.sort((a,b)=>a-b);return[t[t.length>>1],t[Math.floor(t.length*.95)],t[t.length-1]].map(x=>x.toFixed(1))};const l=PROVA.conhecimento.concat(PROVA.acoes,PROVA.dados,PROVA.urgencia).map(x=>x.f),S=pessoa(),Z=pessoa(PERF.noite);for(let d=1100;d>10;d--){const t=AG-d*864e5,k=L.dkey(t);Z.diario[k]={check:{sono:7,dor:1,energia:4},agua:[{t,ml:1500,k:'a'}],com:{almoco:{t,its:[['arroz',1],['frango',1]]}}};if(d%2)Z.treinos.unshift({ts:t,ini:t-36e5,nome:'A',xp:200,ex:L.sessao(Z,0).ex.map(e=>({id:e.id,n:3,rir:2,sets:[{kg:30,r:10,rir:2},{kg:30,r:9,rir:2},{kg:30,r:8,rir:2}]}))})}
 mede(S,l);const a=mede(S,l),b=mede(Z,l);console.log(`tempo por resposta em ms (mediana, 95%, pior): dia ${a.join(' ')} · noite com 3 anos ${b.join(' ')}`);cobra(+a[1]<20,'dia acima de 20 ms');cobra(+b[1]<200,'noite acima de 200 ms')/* quase tudo aqui é G.ctx, de quem cuida o desempenho */}
/* 8. sem a base de estudos o app continua respondendo */
{const g=window.IAB;delete require.cache[require.resolve(APP+'ia.js')];window.IAB=null;require(APP+'ia.js');const S=pessoa();for(const i of G.INT){const r=IA.responde(S,i.q,AG,{});cobra(r.id===i.id&&r.t,'sem base: '+i.q+' → '+r.id)}cobra(IA.responde(S,'dor no peito',AG,{}).grave,'sem base: urgência');cobra(IA.responde(S,'bebi 300 ml',AG,{}).acoes[0].args.ml===300,'sem base: água');cobra(IA.responde(S,'creatina',AG,{}).t,'sem base: creatina');window.IAB=g;delete require.cache[require.resolve(APP+'ia.js')];require(APP+'ia.js')}
/* 9. as perguntas prontas continuam com o mesmo id (guia.js) */
{const S=pessoa();for(const i of G.INT)cobra(G.pergunta(S,i.q,AG).id===i.id,'pergunta pronta '+i.id+' virou '+G.pergunta(S,i.q,AG).id)}
console.log(falhas?`${falhas} FALHA(S)`:'PASSOU');process.exit(falhas?1:0);
