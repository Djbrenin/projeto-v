/* Regras de treino, progressão e pontuação. Funções puras, sem tela. */
(function(){
'use strict';
const DIA=864e5;
const pad=n=>String(n).padStart(2,'0');
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
/* o dia do diário de um horário: quem dorme tarde ou trabalha à noite não vira o dia à meia-noite */
const dk=(S,t)=>window.N&&S.perfil?N.diaDe(S.perfil,t):dkey(t);
const novo=()=>({v:1,perfil:null,plano:{ciclo:1,semana:1,idx:0},treinos:[],cardio:[],diario:{},corpo:[],fcr:[],trocas:{},atual:null,cardioAtual:null,prefs:{som:true,voz:false,iaNuvem:false},along:[],meus:[],mem:[],guia:{kcalAj:0,rev:null,foco:null}});
/* ---- plano ---- */
const NIVEL={ini:{nome:'Iniciante',sub:'até 6 meses de treino constante',rir:[3,3,2,2,2,4]},int:{nome:'Intermediário',sub:'de 6 meses a 3 anos',rir:[3,2,2,1,1,4]},ava:{nome:'Avançado',sub:'mais de 3 anos',rir:[2,2,1,1,1,4]}};
const SEMANAS=6;
const leve=s=>s===SEMANAS;
function nSeries(nivel,semana,e){
  const comp=e.tipo==='comp';let n=nivel==='ini'?(semana>=3?3:2):nivel==='int'?(comp&&semana>=3?4:3):(semana>=(comp?2:4)?4:3);
  if(leve(semana))n=2;return n;
}
const rirAlvo=(nivel,semana)=>NIVEL[nivel].rir[semana-1];
/* trocas "usar sempre". Um exercício trocado pode ser trocado de novo: segue até o último. Para em exercício que já é do plano, porque a troca dele é de outro lugar */
const doPlano=(p,x)=>p.nivel==='ini'&&p.local==='academia'?(TROCA_INI[x]||x):x,nativos=p=>new Set(ROTINAS[p.local][p.dias].flatMap(r=>r[1]).map(x=>doPlano(p,x)));
function trocado(S,y,nat){const t=S.trocas,v=new Set([y]);nat=nat||nativos(S.perfil);let k=y;while(t[k]&&EXI[t[k]]&&!v.has(t[k])&&(k===y||!nat.has(k))){k=t[k];v.add(k)}return k}
function trocaSempre(S,de,para){const t=S.trocas,nat=nativos(S.perfil),l=Object.keys(t).filter(k=>trocado(S,k,nat)===de);if(!l.length||nat.has(de))l.push(de);for(const k of l)if(k===para)delete t[k];else t[k]=para}
function idsDaSessao(S,k){
  const p=S.perfil,[nome,xs]=ROTINAS[p.local][p.dias][k%p.dias],nat=nativos(p);
  return{nome,ids:xs.map(x=>trocado(S,doPlano(p,x),nat)).filter((x,i,a)=>a.indexOf(x)===i)};
}
function sessao(S,k,opt){if(opt&&opt.casa)S={...S,perfil:{...S.perfil,local:'casa'}};/* só hoje, em casa */
  const p=S.perfil,sem=S.plano.semana,{nome,ids}=idsDaSessao(S,k),rec=opt&&opt.recupera;
  const ex=ids.map(id=>{const e=EXI[id];
    let n=nSeries(p.nivel,sem,e),rir=rirAlvo(p.nivel,sem);if(rec){n=Math.max(1,n-1);rir=Math.min(4,rir+1)}
    return{id,n,lo:e.r[0],hi:e.r[1],rir,d:e.d}});
  return{nome,semana:sem,ciclo:S.plano.ciclo,leve:leve(sem),recupera:!!rec,ex:opt&&opt.min>0?cabe(ex,opt.min):ex};
}
/* quanto falta de uma lista de exercícios, em minutos: 40 s por série, o descanso e 1 minuto para trocar (regra prática) */
const feitas=x=>x.sets?x.sets.length:0,minutos=l=>Math.round(l.reduce((a,x)=>{const f=x.n-feitas(x);return f>0?a+f*(40+x.d)+60:a},0)/60);
/* treino com hora para acabar: tira séries dos isolados, depois os isolados, e só então mexe nos compostos. Não apaga série feita, e sobra pelo menos um exercício */
function cabe(l,min){const o=l.map(x=>({...x})),comp=x=>EXI[x.id].tipo==='comp'||x.id==='barra_fixa'||x.id==='flexao',tira=(f,ate)=>{for(let i=o.length-1;i>=0&&minutos(o)>min;i--){const x=o[i];if(comp(x)!==f)continue;while(minutos(o)>min&&x.n>Math.max(ate,feitas(x)))x.n--;if(!x.n)o.splice(i,1)}};
  tira(false,2);tira(false,0);tira(true,2);for(let i=o.length-1;i>0&&minutos(o)>min;i--){const x=o[i];if(feitas(x))x.n=feitas(x);else o.splice(i,1)}tira(true,1);return o.length?o:[{...l[0],n:Math.max(1,feitas(l[0]))}]}
/* ---- histórico por exercício ---- */
function hist(S,id,semLeve){const o=[];for(const t of S.treinos){if(semLeve&&(t.leve||t.recupera))continue;for(const x of t.ex)if(x.id===id&&x.sets.length)o.push({ts:t.ts,sets:x.sets,rir:x.rir})}return o.sort((a,b)=>a.ts-b.ts)}
const e1rm=(e,s,peso)=>{ if(e.tipo==='tempo')return s.r;const c=e.tipo==='corpo'?(peso||70)*(e.id==='barra_fixa'?1:.65)+(s.kg||0):s.kg;return c*(1+Math.min(s.r+Math.min(s.rir==null?2:s.rir,4),30)/30)};
const melhor=(e,sets,peso)=>sets.reduce((m,s)=>Math.max(m,e1rm(e,s,peso)),0);
const arred=(x,inc)=>inc?Math.max(inc,Math.round(x/inc)*inc):0;
const incDe=(e,kg)=>e.inc===1&&kg>=10?2:e.inc; /* halteres: de 1 em 1 até 10 kg, depois de 2 em 2 */
/* carga menor de verdade: se o arredondamento devolve o mesmo número, desce um passo. Peso do corpo pode chegar a zero de carga extra */
const menos=(kg,e,f)=>{if(!e.inc||!(kg>0))return 0;const i=incDe(e,kg-.01),v=arred(kg*(f||.9),i);return v<kg?v:Math.max(e.tipo==='corpo'?0:e.inc,kg-i)};
/* ---- sugestão de carga (dupla progressão) ---- */
function sugere(S,x){
  const e=EXI[x.id],h=hist(S,x.id,true),u=h[h.length-1];
  const un=e.tipo==='tempo'?'segundos':'repetições';
  if(!u)return e.tipo==='tempo'||e.tipo==='corpo'?{kg:0,r:x.lo,tipo:'novo',txt:`Primeira vez. Faça até ${x.lo}–${x.hi} ${un} com boa técnica.`}
    :{kg:null,r:x.lo,tipo:'novo',txt:`Primeira vez. Comece com uma carga que você conseguiria levantar ${x.hi+3} vezes e ajuste na segunda série.`};
  const kg=Math.max(...u.sets.map(s=>s.kg||0)),top=u.sets.filter(s=>(s.kg||0)>=kg-.01),minR=Math.min(...top.map(s=>s.r)),maxR=Math.max(...top.map(s=>s.r));
  const alvo=u.rir==null?2:u.rir,medRir=top.reduce((a,s)=>a+(s.rir==null?alvo:s.rir),0)/top.length;
  const mk=menos(kg,e);if(x.leveSem)return{kg:mk,r:x.lo,tipo:'leve',txt:`Semana leve: metade das séries${mk<kg?', com um pouco menos de carga':''}.`};
  if(minR>=x.hi&&medRir>=alvo-1){
    if(e.inc){const nk=arred(kg+Math.max(incDe(e,kg),kg*.025),incDe(e,kg));return{kg:nk,r:x.lo,tipo:'sobe',txt:`Você fechou ${x.hi} em todas as séries. Suba para ${fmt(nk)} kg e volte para ${x.lo} repetições.`}}
    return{kg,r:x.hi,tipo:'sobe',txt:e.tipo==='tempo'?`Você segurou ${x.hi} s. Agora some 5 a 10 s por série.`:`Você fechou ${x.hi} em todas as séries. Passe para a versão mais difícil ou some repetições.`}}
  const p=h[h.length-2];
  if(maxR<x.lo&&p&&Math.max(...p.sets.map(s=>s.r))<x.lo&&e.inc){if(mk<kg)return{kg:mk,r:x.lo,tipo:'desce',txt:`Duas sessões abaixo de ${x.lo} repetições. ${mk?`Volte para ${fmt(mk)} kg`:'Volte a fazer sem carga extra'} e reconstrua.`};
    return{kg,r:Math.min(x.hi,minR+1),tipo:'mantem',txt:`Ainda abaixo de ${x.lo} repetições. ${e.tipo==='corpo'?'Continue sem carga extra e use elástico, graviton ou só a descida, bem lenta.':'Essa já é a menor carga: use uma versão mais fácil em Trocar exercício.'}`}}
  return{kg,r:Math.min(x.hi,minR+1),tipo:'mantem',txt:e.tipo==='tempo'?`Tente alguns segundos a mais que ${minR} s.`:`${kg?`Mantenha ${fmt(kg)} kg e tente`:'Tente'} 1 repetição a mais que da última vez.`};
}
/* ajuste dentro da própria sessão */
function ajuste(x,s){const e=EXI[x.id];if(e.tipo==='tempo'||!e.inc||x.leveSem||!s.kg)return null;
  if(s.r>=x.hi&&s.rir>=Math.min(4,x.rir+2)||s.r>x.hi+2)return{kg:arred(s.kg+Math.max(incDe(e,s.kg),s.kg*.05),incDe(e,s.kg)),txt:'Ficou leve: suba na próxima série.'};
  if(s.r<x.lo&&s.rir<=x.rir){const m=menos(s.kg,e,.92);if(m<s.kg)return{kg:m,txt:m?'Ficou pesado: reduza na próxima série.':'Ficou pesado: faça a próxima sem carga extra.'}}return null}
const aquece=(kg,e)=>!kg||e.tipo!=='comp'?[]:[[.5,8],[.7,4]].map(([f,r])=>[arred(kg*f,e.inc||1),r]).filter(a=>a[0]<kg);
/* ---- volume ---- */
function volume(S,de,ate){const v={};for(const t of S.treinos)if(t.ts>=de&&t.ts<ate)for(const x of t.ex){const e=EXI[x.id];if(!e)continue;const n=x.sets.length;e.prim.forEach(m=>v[m]=(v[m]||0)+n);e.sec.forEach(m=>v[m]=(v[m]||0)+n*.5)}return v}
function volumePlano(S){const v={};for(let k=0;k<S.perfil.dias;k++)for(const x of sessao(S,k).ex){const e=EXI[x.id];e.prim.forEach(m=>v[m]=(v[m]||0)+x.n);e.sec.forEach(m=>v[m]=(v[m]||0)+x.n*.5)}return v}
/* ---- pontuação ---- */
const xpDia=d=>(d.check&&d.check.sono>=7?20:0)+(d.prot?15:0)+(d.descanso?20:0)+(d.aguaOk?10:0)+(d.fvOk?10:0)+Math.min(20,5*Object.values(d.nt||{}).filter(Boolean).length);
const xpAlong=r=>Math.min(20,Math.round((r.min||0)*2));
function xpTreino(t,prs){const plan=t.ex.reduce((a,x)=>a+(x.n||x.sets.length),0),fei=t.ex.reduce((a,x)=>a+Math.min(x.sets.length,x.n||99),0);return fei?Math.round(100*Math.min(1,fei/Math.max(1,plan))+4*fei+25*Math.min(3,prs)):0}
const xpCardio=c=>Math.min(60,Math.round((c.mod||0)+(c.vig||0)*2+(c.lev||0)*.5));
const xpTotal=(S,ate=Infinity)=>S.treinos.reduce((a,t)=>a+(t.ts<ate?t.xp||0:0),0)+S.cardio.reduce((a,c)=>a+(c.ts<ate?xpCardio(c):0),0)+Object.entries(S.diario).reduce((a,[k,d])=>a+(+new Date(k+'T12:00')<ate?xpDia(d):0),0)+(S.along||[]).reduce((a,r)=>a+(r.ts<ate?xpAlong(r):0),0);
const custo=n=>160+60*(n-1);
function nivelDe(xp){let n=1;while(xp>=custo(n)&&n<99){xp-=custo(n);n++}return{n,xp,de:custo(n)}}
const TIT=[[1,'Novato'],[5,'Aprendiz'],[10,'Guerreiro'],[18,'Veterano'],[28,'Guardião'],[40,'Campeão'],[55,'Lenda']];
const titulo=n=>TIT.filter(t=>n>=t[0]).pop()[1];const proxTit=n=>TIT.find(t=>t[0]>n);
/* recordes: compara com tudo que veio antes */
function recordes(S,t){const o=[];const p=S.perfil&&S.perfil.peso;for(const x of t.ex){const e=EXI[x.id];if(!x.sets.length)continue;const ant=hist(S,x.id).filter(h=>h.ts<t.ts);if(!ant.length)continue;const a=Math.max(...ant.map(h=>melhor(e,h.sets,p))),b=melhor(e,x.sets,p);if(b>a*1.004)o.push({id:x.id,de:a,para:b})}return o}
function semanasCheias(S,ate){const m={};for(const t of S.treinos)if(t.ts<ate){const d=new Date(t.ts);d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));const k=dkey(d);m[k]=(m[k]||0)+1}const a=S.perfil?S.perfil.dias:3;return Object.values(m).filter(n=>n>=a).length}
function atributos(S,ate=Infinity){
  const p=S.perfil&&S.perfil.peso;let g=[];for(const e of EX){const h=hist(S,e.id).filter(x=>x.ts<ate);if(h.length>1){const a=melhor(e,h[0].sets,p),b=Math.max(...h.map(x=>melhor(e,x.sets,p)));if(a>0)g.push((b/a-1)*100*(e.tipo==='tempo'?.25:1))}}
  const med=g.length?g.reduce((a,b)=>a+b,0)/g.length:0;const ser=S.treinos.filter(t=>t.ts<ate).reduce((a,t)=>a+t.ex.reduce((b,x)=>b+x.sets.length,0),0);
  const min=S.cardio.filter(c=>c.ts<ate).reduce((a,c)=>a+(c.mod||0)+(c.vig||0)*2+(c.lev||0)*.5,0);
  const f=S.fcr.filter(x=>x.ts<ate).sort((a,b)=>a.ts-b.ts);let q=0;if(f.length>=4){const av=x=>x.reduce((a,b)=>a+b.bpm,0)/x.length;q=Math.max(0,Math.round(av(f.slice(0,2))-av(f.slice(-2))))}
  const ds=Object.entries(S.diario).filter(([k])=>+new Date(k+'T12:00')<ate);const noi=ds.filter(([,d])=>d.check&&d.check.sono>=7).length,des=ds.filter(([,d])=>d.descanso).length;
  return{forca:10+Math.floor(med/2.5),resist:10+Math.floor(ser/25),vital:10+Math.floor(min/60)+q,recup:10+Math.floor((noi+des)/3),const_:10+semanasCheias(S,ate)*2+Math.floor(S.treinos.filter(t=>t.ts<ate).length/4)};
}
/* prontidão do dia (regra prática, não diagnóstico) */
function fcrBase(S,ate){const f=S.fcr.filter(x=>x.ts<ate).slice(-14);return f.length>=5?f.reduce((a,b)=>a+b.bpm,0)/f.length:null}
function vida(S,hoje){const d=S.diario[hoje];if(!d||!d.check)return null;const c=d.check;const s=c.sono>=7?100:c.sono>=6?80:c.sono>=5?60:40,dor=[100,85,60,30][c.dor],en=[0,35,55,75,92,100][c.energia];let v=s*.4+dor*.3+en*.3;
  const h=S.fcr.filter(x=>dk(S,x.ts)===hoje).pop(),b=fcrBase(S,+new Date(hoje+'T00:00'));let alta=false;if(h&&b&&h.bpm>=b+7){v-=15;alta=true}return{v:Math.max(5,Math.round(v)),alta}}
/* descanso sugerido */
function descansar(S,agora){const ts=S.treinos.map(t=>t.ts).sort((a,b)=>b-a);if(!ts.length)return null;const h=(agora-ts[0])/36e5;if(dk(S,ts[0])===dk(S,agora))return'hoje';
  if(S.perfil.dias<=3)return h<34?'intervalo':null;const dias=new Set(ts.map(t=>dk(S,t))),k0=+new Date(dk(S,agora)+'T12:00');let c=0;for(let i=1;i<=3;i++)if(dias.has(dkey(k0-i*DIA)))c++;return c>=3?'seguidos':null}
/* ---- batimentos ---- */
const fcmax=i=>Math.round(208-.7*i);
const ZONAS=[[.50,.60,'Muito leve','Aquecer e soltar'],[.60,.70,'Leve','Base: dá para conversar'],[.70,.80,'Moderada','Frases curtas'],[.80,.90,'Forte','Poucas palavras'],[.90,1.01,'Máxima','Só em tiros curtos']];
const zona=(bpm,max)=>{const p=bpm/max;return p<.5?0:p<.6?1:p<.7?2:p<.8?3:p<.9?4:5};
const intens=(bpm,max)=>{const p=bpm/max;return p>=.77?'vig':p>=.64?'mod':'lev'};
const cardioSemana=(S,agora)=>S.cardio.filter(c=>c.ts>agora-7*DIA).reduce((a,c)=>a+(c.mod||0)+(c.vig||0)*2,0);
/* lê o texto copiado pelo Atalho do iPhone: "data | valor" por linha, ou só números */
function leFC(txt){const o=[];for(const l of String(txt).split(/[\n;]+/)){const m=l.match(/(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})?)\D+?(\d{2,3})(?:[.,]\d+)?\s*(?:bpm|\S*\/min)?\s*$/i);if(m){const t=Date.parse(m[1].replace(' ','T'));const b=+m[2];if(t&&b>=30&&b<=230)o.push({ts:t,bpm:b});continue}
    const br=l.match(/(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})\D+?(\d{2,3})(?:[.,]\d+)?\s*(?:bpm|\S*\/min)?\s*$/i);if(br){const t=+new Date(+br[3],br[2]-1,+br[1],+br[4],+br[5]);const b=+br[6];if(b>=30&&b<=230)o.push({ts:t,bpm:b});continue}
    const n=l.trim().match(/^(\d{2,3})(?:[.,]\d+)?\s*(?:bpm)?$/i);if(n&&+n[1]>=30&&+n[1]<=230)o.push({ts:null,bpm:+n[1]})}return o}
const fmt=n=>n==null?'–':(Math.round(n*100)/100).toString().replace('.',',');
window.L={trocado,trocaSempre,DIA,dkey,novo,NIVEL,SEMANAS,leve,nSeries,rirAlvo,idsDaSessao,sessao,minutos,cabe,hist,e1rm,melhor,sugere,ajuste,aquece,volume,volumePlano,xpDia,xpTreino,xpCardio,xpAlong,xpTotal,nivelDe,titulo,proxTit,recordes,atributos,vida,fcrBase,descansar,fcmax,ZONAS,zona,intens,cardioSemana,leFC,fmt,arred,incDe,semanasCheias};
})();
