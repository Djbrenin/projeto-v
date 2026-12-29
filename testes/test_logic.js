/* Progressão: 24 semanas simuladas em cada nível, local e número de dias; e a leitura de batimentos colados. */
global.window=global;const APP=require('path').join(__dirname,'..','app')+'/';require(APP+'data.js');require(APP+'logic.js');
const assert=require('assert');const D=864e5;
// simula 24 semanas
for(const nivel of['ini','int','ava'])for(const local of['academia','casa'])for(const dias of[2,3,4,5]){
 const S=L.novo();S.perfil={nome:'x',idade:25,peso:75,altura:178,nivel,dias,local};let t=Date.parse('2026-01-05T18:00');const real={};
 for(let w=0;w<24;w++)for(let d=0;d<dias;d++){const s=L.sessao(S,S.plano.idx);const tr={ts:t+w*7*D+d*D*1.4,nome:s.nome,semana:s.semana,ciclo:s.ciclo,leve:s.leve,ex:[]};
  for(const x of s.ex){x.leveSem=s.leve;const e=EXI[x.id];const g=L.sugere(S,x);assert(g.txt.length>10);let kg=g.kg==null?(e.inc>=5?40:e.inc==1||e.inc==2?8:20):g.kg;assert(kg>=0&&isFinite(kg),x.id);if(e.inc)assert(Math.abs(kg/e.inc-Math.round(kg/e.inc))<1e-6,x.id+kg);
   // força "real" cresce devagar
   real[x.id]=(real[x.id]||(e.tipo=='comp'?60:30))*1.004;const sets=[];for(let i=0;i<x.n;i++){let r=e.inc?Math.floor(30*(real[x.id]/Math.max(kg,1)-1)-x.rir-i*.5):x.lo+w;r=Math.max(1,Math.min(r,x.hi));sets.push({kg,r,rir:x.rir})}
   tr.ex.push({id:x.id,n:x.n,rir:x.rir,sets})}
  const pr=L.recordes(S,tr);tr.xp=L.xpTreino(tr,pr.length);S.treinos.push(tr);S.plano.idx++;if(S.plano.idx>=dias){S.plano.idx=0;S.plano.semana++;if(S.plano.semana>6){S.plano.semana=1;S.plano.ciclo++}}}
 const n=L.nivelDe(L.xpTotal(S)),a=L.atributos(S);const e='elevacao_lateral',h=L.hist(S,EXI[e]&&L.hist(S,e).length?e:'supino');
 if(dias>=3)console.log(nivel,local,dias,'nível',n.n,L.titulo(n.n),JSON.stringify(a),'sup:',L.hist(S,'supino').concat(L.hist(S,'supino_halteres')).map(h=>h.sets[0].kg+'x'+h.sets[0].r).filter((_,i)=>i%6==0).join(' '));
}
// importação
let r=L.leFC('2026-12-29T09:56:10-03:00|72\n2026-12-29 10:01:00 | 118,0 count/min\n29/12/2026, 10:05 | 121 bpm\n88\nlixo');console.log(r);assert(r.length===4&&r[1].bpm===118&&r[2].bpm===121&&r[3].bpm===88);
assert(L.leFC('2026-12-29T09:56:10-03:00 | 7').length===0);
