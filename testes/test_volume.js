/* Séries por músculo em cada rotina, e nomes que não existem (exercício, troca ou músculo). */
global.window=global;const APP=require('path').join(__dirname,'..','app')+'/';require(APP+'data.js');let falhas=0;const falta=(...a)=>{falhas++;console.log('FALHOU: não existe',...a)};
for(const l in ROTINAS)for(const d in ROTINAS[l]){for(const [n,xs] of ROTINAS[l][d])for(const x of xs)if(!EXI[x])falta('exercício',x,'em',l,d,n);
 for(const lv of ['ini','int','ava']){const v={};for(const [n,xs] of ROTINAS[l][d])for(const x0 of xs){const x=lv=='ini'&&l=='academia'?(TROCA_INI[x0]||x0):x0;const e=EXI[x];const c=e.tipo=='comp';const s=lv=='ini'?3:lv=='int'?(c?4:3):4;e.prim.forEach(m=>v[m]=(v[m]||0)+s);e.sec.forEach(m=>v[m]=(v[m]||0)+s*.5)}
 console.log(l,d,lv,Object.entries(v).sort((a,b)=>b[1]-a[1]).map(([k,x])=>k.slice(0,7)+':'+x).join(' '))}}
for(const e of EX)for(const a of e.alt)if(!EXI[a])falta('troca',a,'de',e.id);
for(const e of EX)for(const m of [...e.prim,...e.sec])if(!MUSCULOS[m])falta('músculo',m,'de',e.id);
process.exitCode=falhas?1:0;
