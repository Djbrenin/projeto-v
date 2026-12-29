/* Caminho da noite: escala de plantões, sono de dia, comida, cafeína e treino em volta do trabalho noturno.
   Horários em minutos a partir da meia-noite do dia do diário (passam de 1440 quando viram a madrugada).
   Base: consenso de Shriane 2023 (sono de quem trabalha em turnos), horário de meio-termo de Smith e Eastman 2008,
   refeições de Gupta 2021 e Chellappa 2021, cafeína de Gardiner 2023. O encaixe dos horários é regra prática. */
(function(){
'use strict';
const DIA=864e5,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),hm=N.hm;
const TIPOS={'12x36':['12 × 36','uma noite sim, outra não',[1,0]],'5x2':['5 × 2','cinco noites, duas folgas',[1,1,1,1,1,0,0]],'6x1':['6 × 1','seis noites, uma folga',[1,1,1,1,1,1,0]],'4x2':['4 × 2','quatro noites, duas folgas',[1,1,1,1,0,0]],'6x2':['6 × 2','seis noites, duas folgas',[1,1,1,1,1,1,0,0]],'24x48':['24 × 48','plantão de 24 horas',[1,0,0]],'24x72':['24 × 72','plantão de 24 horas',[1,0,0,0]],livre:['Varia','eu marco no calendário',null]};
const FOLGA={dia:['Voltar para o dia','durmo à noite na folga: melhor para família e compromissos'],meio:['Ficar no meio-termo','durmo de umas 3 h ao meio-dia na folga: mais disposição no plantão']};
const d12=k=>+new Date(k+'T12:00'),d0=k=>+new Date(k+'T00:00'),mais=(k,n)=>L.dkey(d12(k)+n*DIA),dif=(a,b)=>Math.round((d12(a)-d12(b))/DIA);
const dataOk=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&isFinite(d12(k));
const ativa=p=>!!(p&&p.turno==='noite'&&p.escala&&TIPOS[p.escala.tipo]&&hm(p.escala.ini)!=null&&hm(p.escala.fim)!=null&&(p.escala.tipo==='livre'||dataOk(p.escala.ref)));
/* trabalha na noite que começa neste dia? */
function noite(p,k){if(!ativa(p))return false;const e=p.escala,x=e.exc||{};if(Object.prototype.hasOwnProperty.call(x,k))return!!x[k];const c=TIPOS[e.tipo][2];if(!c)return false;const n=c.length;return!!c[((dif(k,e.ref)%n)+n)%n]}
function turno(p){const e=p.escala;let i=hm(e.ini),f=hm(e.fim);if(i<300)i+=1440;while(f<=i)f+=1440;const t=cl(+e.traj||0,0,180);return{ini:i,fim:f,dur:f-i,sai:i-t,chega:f+t,traj:t,cama:f+t+60}}
/* turno que cruza a madrugada; fora disso o caminho comum já serve */
const valido=p=>{const T=turno(p);return T.dur>=240&&T.dur<=1440&&T.fim>=1440+180};
const estr=(p,T)=>p.escala.folga==='meio'&&T.ini>=840&&T.dur<1200?'meio':'dia';
const usual=p=>{const a=hm(p.acorda)==null?420:hm(p.acorda);let b=hm(p.dorme)==null?1380:hm(p.dorme);if(b<=a)b+=1440;if(b-a<480||b-a>1320)b=a+960;return[a,b]};
/* a que horas começa o sono principal que fecha o dia k */
function deita(p,k,T,f){const[,D]=usual(p);if(noite(p,k))return T.cama;const s=noite(p,mais(k,-1));return f==='meio'?1620:s?Math.max(D-60,1230):D}
/* o retrato do dia k: que tipo de dia é, quando acorda, quando dorme */
function plano(p,k){
  const T=turno(p),f=estr(p,T),ant=noite(p,mais(k,-1)),hj=noite(p,k),[A]=usual(p),s0=deita(p,mais(k,-1),T,f)-1440;let a,tipo;
  if(ant&&hj){tipo='N';const lim=T.sai-75,q=T.sai-(s0+450)>=240?450:420;a=s0+cl(lim-s0,180,q)}
  else if(ant){tipo='S';a=s0+(f==='meio'?300:270)}
  else{tipo=hj?'N1':'F';a=f==='meio'?720:A;if(hj)a=Math.min(Math.max(a,T.cama-1560),T.sai-75)}/* antes do plantão, vale dormir até mais tarde */
  const b=deita(p,k,T,f);
  /* plantão de 24 h com trajeto: não há encaixe que evite passar de 27 h acordado, então avisa (regra prática) */
  const aviso=hj&&b-a>1620?`Neste plantão você fica umas ${Math.round((b-a)/60)} horas acordado. Combine um horário para dormir no plantão e não volte dirigindo.`:'';return{k,tipo,a,b,aviso,T,f,ant,hj,s0,sono:a-s0,vira:Math.max(0,s0+cl(.4*(a-s0),60,150))};
}
function diaDe(p,t){const k=L.dkey(t),m=(t-d0(k))/6e4;return m<plano(p,k).vira?mais(k,-1):k}
const minuto=(p,t)=>Math.floor((t-d0(diaDe(p,t)))/6e4);
/* cafeína: um café comum pede umas 8 h 48 min até a cama (Gardiner 2023) */
const cafeAte=b=>Math.floor((b-528)/10)*10;
/* refeições do dia: id, nome, parte da energia, parte da proteína */
const R={
 N:[['cafe','Primeira refeição',.24,.24],['jantar','Refeição principal',.40,.36],['noite','Lanche da madrugada',.10,.14],['ceia','Café leve antes de dormir',.26,.26]],
 N1:[['cafe','Café da manhã',.20,.20],['almoco','Almoço',.30,.28],['jantar','Refeição antes do plantão',.28,.27],['noite','Lanche da madrugada',.10,.13],['ceia','Café leve antes de dormir',.12,.12]],
 N1m:[['almoco','Primeira refeição',.32,.30],['lanche','Lanche',.13,.15],['jantar','Refeição antes do plantão',.30,.28],['noite','Lanche da madrugada',.10,.13],['ceia','Café leve antes de dormir',.15,.14]],
 N24:[['cafe','Café da manhã',.20,.20],['almoco','Almoço',.28,.26],['lanche','Lanche',.12,.14],['jantar','Jantar',.24,.24],['noite','Lanche da madrugada',.08,.08],['ceia','Café leve antes de dormir',.08,.08]],
 S:[['almoco','Primeira refeição',.40,.37],['lanche','Lanche',.22,.26],['jantar','Jantar',.38,.37]],
 M:[['almoco','Primeira refeição',.36,.32],['lanche','Lanche',.18,.22],['jantar','Jantar',.32,.30],['ceia','Ceia leve',.14,.16]]
};
const qual=x=>x.tipo==='N1'?(x.T.dur>=1200?'N24':x.f==='meio'?'N1m':'N1'):x.tipo==='N'?'N':x.f==='meio'?'M':x.tipo==='S'?'S':null;
const refs=(p,k)=>{const q=qual(plano(p,k));return q?R[q]:N.REF};
/* horários do dia; base = agenda comum, para as folgas de quem volta para o dia */
function agenda(p,k,base){
  const x=plano(p,k),{a,b,T,tipo,f}=x,q=qual(x),o={tipo,folga:f,acorda:a,dorme:b,sonoIni:x.s0,sono:x.sono,cafeina:cafeAte(b)};if(o.cafeina<a+20)o.cafeina=null;
  const uso=hm(p.treinoH)==null?1080:hm(p.treinoH),cabe=(de,ate,se)=>{let u=uso;if(u<a-60)u+=1440;return u>=de&&u<=ate?u:se};
  if(x.hj){Object.assign(o,{sai:T.sai,turnoIni:T.ini,turnoFim:T.fim,chega:T.chega,noite:Math.round((T.ini+T.dur*(T.dur>=1200?.73:.44))/10)*10,ceia:T.chega+10,pausa:Math.round((T.ini+T.dur*(T.dur>=1200?.84:.68))/10)*10,volta:T.fim});}
  const livre=x.hj?T.sai-a:b-a;o.livre=livre;
  if((a%1440+1440)%1440<1020)o.sol=a+20;
  if(q==='N'){o.cafe=a+30;o.jantar=Math.max(a+110,T.sai-35);o.treino=livre>=330?cabe(a+75,T.sai-150,a+90):a+60;o.apertado=livre<165;o.almoco=o.jantar}
  else if(q==='N1'){const n=T.sai-a>=480;if(n)o.cochilo=[T.sai-180,90];const lim=(n?T.sai-180:T.sai-60)-80;o.cafe=a+40;o.almoco=cl(a+300,Math.min(690,lim),810);if(o.almoco>T.sai-240)o.almoco=Math.round((o.cafe+T.sai-40)/2);o.jantar=T.sai-40;o.treino=cabe(a+60,lim,cl(a+150,a+60,Math.max(a+60,lim)))}
  else if(q==='N1m'){const n=T.sai-a>=540;if(n)o.cochilo=[T.sai-170,90];o.almoco=a+40;o.jantar=T.sai-40;o.lanche=Math.round((o.almoco+o.jantar)/2);const lim=(n?T.sai-170:T.sai-60)-80;o.treino=cabe(a+90,lim,cl(a+120,a+60,Math.max(a+60,lim)))}
  else if(q==='N24'){o.cafe=a+20;o.almoco=cl(T.ini+300,720,810);o.lanche=o.almoco+240;o.jantar=o.lanche+210;o.treino=a+30;o.apertado=true}
  else if(q==='S'){o.almoco=a+35;o.jantar=b-150;o.lanche=Math.round((o.almoco+o.jantar)/2);o.treino=cl(a+150,a+90,b-240)}
  else if(q==='M'){o.almoco=a+40;o.lanche=a+270;o.jantar=a+(tipo==='S'?440:510);o.ceia=b-150;o.treino=tipo==='S'?a+150:cabe(a+60,b-240,a+200)}
  else Object.assign(o,base,{tipo,folga:f,acorda:a,dorme:b});
  if(o.lanche==null)o.lanche=o.noite;if(o.jantar==null)o.jantar=b-210;
  if(q)for(const r of['cafe','almoco','lanche','jantar','noite','ceia','treino','sol'])if(o[r]!=null)o[r]=Math.round(o[r]/5)*5;
  return o;
}
const NOME={N1:['Noite de plantão','Você vem de folga e trabalha hoje à noite.'],N:['Plantão de novo','Você saiu de um plantão e volta hoje à noite.'],S:['Saída de plantão','O plantão acabou de manhã. Hoje é recuperar o sono.'],F:['Folga','Sem plantão ontem nem hoje.']};
/* próximas noites de trabalho e resumo do calendário */
function proximas(p,k,n){const o=[];for(let i=0;i<60&&o.length<(n||3);i++){const x=mais(k,i);if(noite(p,x))o.push(x)}return o}
const seguidas=(p,k)=>{let n=0;while(n<30&&noite(p,mais(k,-n)))n++;return n};
/* muda um dia só, sem mexer no resto da escala */
function troca(p,k){const e=p.escala,x=e.exc=e.exc||{},v=noite(p,k);delete x[k];if(noite(p,k)===v)x[k]=v?0:1;const l=mais(L.dkey(Date.now()),-45);for(const c in x)if(c<l)delete x[c];return!v}
/* confere e limpa a escala vinda de um backup */
function limpa(e){if(!e||typeof e!=='object'||!Object.prototype.hasOwnProperty.call(TIPOS,e.tipo))return undefined;const h=x=>typeof x==='string'&&/^\d{1,2}:\d{2}$/.test(x)&&hm(x)<1440?x:null,o={tipo:e.tipo,ref:dataOk(e.ref)?e.ref:L.dkey(Date.now()),ini:h(e.ini)||'19:00',fim:h(e.fim)||'07:00',traj:typeof e.traj==='number'&&isFinite(e.traj)?cl(e.traj,0,180):30,folga:e.folga==='meio'?'meio':'dia',exc:{}};if(e.exc&&typeof e.exc==='object')for(const k of Object.keys(e.exc).slice(-400))if(dataOk(k))o.exc[k]=e.exc[k]?1:0;return o}
window.TN={TIPOS,FOLGA,NOME,ativa,valido,noite,turno,plano,agenda,refs,diaDe,minuto,cafeAte,proximas,seguidas,troca,limpa,mais,dif,estr};
})();
