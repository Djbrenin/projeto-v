/* Tempo das contas do guia com 3 anos de registros de quem trabalha à noite (e de quem não trabalha), e tamanho do que é gravado.
     node testes/desempenho_contas.js           confere os tetos de testes/desempenho_tetos.json
     node testes/desempenho_contas.js --json    só os números. SRC=/outra/pasta/ compara outra versão */
global.window=global;const path=require('path'),fs=require('fs'),APP=process.env.SRC||path.join(__dirname,'..','app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia'])require(APP+f+'.js');
const DIA=864e5,agora=+new Date(2026,11,29,23,40);
const base={nome:'Ana',idade:31,altura:168,peso:66,sexo:'f',objetivo:'massa',nivel:'int',dias:4,local:'academia',treinoH:'17:00',acorda:'07:00',dorme:'23:00',rotina:'pe',clima:'quente',dieta:'tudo',evita:[],criado:1};
const noite={...base,turno:'noite',escala:{tipo:'12x36',ref:'2023-12-29',ini:'19:00',fim:'07:00',traj:30,folga:'dia',exc:{}}};
function tresAnos(perfil){const S=L.novo();S.perfil={...perfil};S.plano={ciclo:20,semana:2,idx:1};
  for(let i=1095;i>=1;i--){const t=agora-i*DIA,k=L.dkey(t),d=S.diario[k]={};d.check={sono:6+i%3,dor:i%4,energia:1+i%5};d.agua=[1,2,3,4,5,6,7,8].map(j=>({t:t-j*36e5,ml:250+j*10,k:j===1?'c':'a'}));
    d.com={};for(const r of['cafe','almoco','lanche','jantar'])d.com[r]={t,its:[['arroz',2],['feijao',1],['frango',1],['banana',1]]};d.prot=true;d.aguaOk=true;d.nt={sai:1,volta:1,pausa:1};
    if(i%2){const s=L.sessao(S,i%4);S.treinos.push({ts:t,ini:t-36e5,nome:s.nome,xp:120,ex:s.ex.map(x=>({id:x.id,n:x.n,rir:2,sets:[0,1,2].map(()=>({kg:20+(1095-i)/50,r:10,rir:2}))}))})}
    if(i%3===0)S.cardio.push({ts:t,modo:'base',min:35,mod:35});if(i%2===0)S.along.push({ts:t,rot:'flex',min:10,mus:{peitoral:1}});if(i%7===0){S.corpo.push({ts:t,kg:66});S.fcr.push({ts:t,bpm:60})}}
  return S}
const med=(f,n)=>{f();f();const o=[];for(let i=0;i<n;i++){const t=process.hrtime.bigint();f();o.push(Number(process.hrtime.bigint()-t)/1e6)}return+o.sort((a,b)=>a-b)[n>>1].toFixed(3)};
const o={};for(const[nome,p]of[['noite',noite],['dia',base]]){const S=tresAnos(p);const c=G.ctx(S,agora);
  o[nome]={ctx:med(()=>G.ctx(S,agora),25),rota:med(()=>G.rota(S,agora),15),proximo:med(()=>G.proximo(S,agora),15),semana:med(()=>G.semana(S,...G.passada(agora)),9),atributos:med(()=>L.atributos(S),9),xp:med(()=>L.xpTotal(S),9),descansar:med(()=>L.descansar(S,agora),15),pergunta:med(()=>G.pergunta(S,'quanto de água falta?',agora),9),grava:med(()=>JSON.stringify(S),9),mil_letras:Math.round(JSON.stringify(S).length/1000)};
  o[nome].soma_ctx=JSON.stringify({...c,S:0,p:0}).length}
if(process.argv.includes('--json'))console.log(JSON.stringify(o));else{console.table(o);const T=JSON.parse(fs.readFileSync(path.join(__dirname,'desempenho_tetos.json'),'utf8')).contas;let f=0;
  for(const n in T)for(const k in T[n])if(!(o[n][k]<=T[n][k])){f++;console.log(`FALHOU: ${n}: ${k} = ${o[n][k]} ms, teto ${T[n][k]} ms`)}
  /* a conta rápida tem de dar o mesmo resultado que a conta direta, em qualquer hora de três semanas */
  const dir=(S,t)=>{const p=S.perfil,dk=x=>N.diaDe(p,x),k=dk(t);return[S.treinos.some(x=>dk(x.ts)===k),S.along.some(r=>dk(r.ts)===k),S.cardio.filter(c=>dk(c.ts)===k).reduce((a,c)=>a+c.min,0),(S.treinos.filter(x=>dk(x.ts)===k).pop()||{}).ts]};
  let q=0;for(const p of[noite,{...noite,escala:{...noite.escala,folga:'meio'}},{...noite,escala:{...noite.escala,tipo:'24x48',ini:'07:00',fim:'07:00',ref:'2026-11-01'}},base,{...base,dorme:'02:00'}]){const S=tresAnos(p);S.treinos=S.treinos.slice(-40);S.along=S.along.slice(-40);S.cardio=S.cardio.slice(-40);
    for(const l of[S.treinos,S.along,S.cardio])for(const x of l)x.ts+=((x.ts/6e4|0)*7919%1440-720)*6e4;
    for(let h=0;h<21*24;h++){const t=agora-h*36e5-(h*13%60)*6e4,c=G.ctx(S,t),d=dir(S,t);q++;if(c.des!==L.descansar(S,t)&&!['saida','plantao'].includes(c.des)){f++;if(f<6)console.log('FALHOU: descanso difere em',new Date(t).toString(),c.des)}if(JSON.stringify([c.treinou,c.along,c.cardio,(c.ult||{}).ts])!==JSON.stringify(d)){f++;if(f<6)console.log('FALHOU: ctx difere da conta direta em',new Date(t).toString(),JSON.stringify([c.treinou,c.along,c.cardio,(c.ult||{}).ts]),JSON.stringify(d))}}}
  console.log('horas conferidas',q);console.log(f?f+' FALHA(S)':'PASSOU');process.exitCode=f?1:0}
