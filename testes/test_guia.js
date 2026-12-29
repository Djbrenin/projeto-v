/* Guia V: limites de segurança em milhares de perfis, um próximo passo em toda hora do dia, respostas sem buraco e alergias respeitadas. */
global.window=global;const APP=require('path').join(__dirname,'..','app')+'/';for(const f of['alim','data','logic','nutri','escala','along','guia'])require(APP+f+'.js');const assert=require('assert');
const p={nome:'A',idade:30,peso:70,altura:170,sexo:'m',objetivo:'gordura',rotina:'sentado',clima:'quente',dias:3,nivel:'ini',local:'academia',acorda:'08:00',dorme:'01:00',treinoH:'20:00',dieta:'tudo',evita:[]};
const t=(h,m,d=29)=>+new Date(2026,11,d,h,m);
assert.equal(N.diaDe(p,t(0,30,30)),'2026-12-29');assert.equal(N.diaDe(p,t(8,0,30)),'2026-12-30');assert.equal(N.diaDe({...p,dorme:'23:00'},t(0,30,30)),'2026-12-30');
// varredura de perfis: limites de segurança
let n=0;for(const sexo of['m','f','x'])for(let idade=18;idade<=95;idade+=11)for(let altura=140;altura<=200;altura+=15)for(let peso=38;peso<=180;peso+=13)for(const objetivo of['massa','manter','gordura'])for(const rotina of['sentado','pe','pesado'])for(const clima of['ameno','quente','muito'])for(const aj of[-200,0,300]){const q={...p,sexo,idade,altura,peso,objetivo,rotina,clima};if(N.imc(q)<14||N.imc(q)>60)continue;const c=N.comida(q,aj),a=N.agua(q);n++;
 assert(c.kcal>=c.tmb*1.2-50,'abaixo do repouso');assert(c.kcal>=c.gasto-550,'déficit grande '+JSON.stringify([q,c]));assert(N.imc(q)>=22||c.kcal>=Math.min(c.gasto,c.gasto+aj)-60,'corte com peso baixo');assert(c.prot>0&&c.carb>=0&&c.gord>0);assert(Math.abs(c.prot*4+c.carb*4+c.gord*9-c.kcal)<60,'macros não fecham '+JSON.stringify(c));assert(a.meta>=1600&&a.meta<=4000);assert(c.kcal<=c.gasto+850)}
console.log('perfis conferidos',n);
// uma semana inteira hora a hora: sempre há um próximo passo e nada quebra
const S=L.novo();S.perfil={...p};let k=0;for(let d=1;d<=14;d++)for(let h=0;h<24;h++){const now=+new Date(2026,11,d,h,17),o=G.proximo(S,now),r=G.rota(S,now);assert(o.length&&o[0].f&&!/undefined|NaN|null/.test(JSON.stringify([o,r])),JSON.stringify(o));assert(r.filter(x=>x.vez).length===1);for(const i of G.INT){const a=G.pergunta(S,i.q,now);assert(a.t&&!/undefined|NaN/.test(a.t),i.id);assert.equal(a.id,i.id)}k++;
 const dd=S.diario[N.diaDe(p,now)]=S.diario[N.diaDe(p,now)]||{};if(h==9)dd.check={sono:7,dor:1,energia:4};if(h%3==0&&h>8)(dd.agua=dd.agua||[]).push({t:now,ml:400});if(h==13)dd.com={almoco:{t:now,its:[['arroz',2],['feijao',1],['frango',1]]}};if(h==21&&d%2){const s=L.sessao(S,S.plano.idx);S.treinos.push({ts:now,ini:now-36e5,nome:s.nome,xp:100,ex:s.ex.map(x=>({id:x.id,n:x.n,rir:2,sets:[{kg:20,r:10,rir:2}]}))})}if(h==8)S.corpo.push({ts:now,kg:70+d*.05})}
console.log('horas simuladas',k);const now=+new Date(2026,11,14,10);console.log(G.revisaoPendente(S,now),G.semana(S,...G.passada(now)));
// alergia nunca aparece na sugestão
for(const e of Object.keys(N.EVITA))for(const d of Object.keys(N.DIETA))for(const r of['cafe','almoco','lanche','jantar'])for(const s of N.sugere({...p,evita:[e],dieta:d},r,700,30,9,2))for(const[i]of s.its){assert(!ALI[i].tem.includes(e),e+i);if(d==='vegan')assert(!ALI[i].an,i);if(d==='veg')assert(ALI[i].an!=='c',i)}
console.log('restrições respeitadas');
