/* Mobilidade e alongamento: dados, rotinas e contas. Doses do consenso de Warneke 2025 e da meta-análise de Ingram 2025. */
(function(){
'use strict';
const D='din',E='est';
/* l = tem dois lados; g = grupos em que ajuda; s = segundos por série (estático) ou por lado (dinâmico) */
const ALO=[
 {id:'gato',nome:'Gato e vaca',t:D,l:0,mus:['lombar','costas_medias'],g:['cima','baixo'],s:40,p:['Fique de quatro, com as mãos embaixo dos ombros.','Arredonde as costas e solte a cabeça.','Depois afunde a barriga e olhe para a frente, devagar.'],si:'As costas se movendo parte por parte.',ev:'Forçar o pescoço para trás.'},
 {id:'giro_torax',nome:'Giro de tronco',t:D,l:1,mus:['costas_medias','obliquos'],g:['cima'],s:30,p:['De quatro, ponha uma mão atrás da cabeça.','Leve o cotovelo para o teto e siga com o olhar.','Volte levando o cotovelo na direção do outro braço.'],si:'O meio das costas girando, com o quadril parado.',ev:'Girar o quadril junto.'},
 {id:'circulo',nome:'Círculos de braço',t:D,l:0,mus:['ombro','peitoral'],g:['cima'],s:30,p:['Em pé, braços soltos.','Faça círculos grandes e lentos para trás.','Na metade do tempo, inverta a direção.'],si:'Os ombros aquecendo.',ev:'Encolher os ombros.'},
 {id:'balanco',nome:'Balanço de perna',t:D,l:1,mus:['posterior','quadriceps'],g:['baixo'],s:25,p:['Apoie a mão em algo firme.','Balance a perna para a frente e para trás.','Aumente a altura aos poucos, sem soco no fim.'],si:'O quadril soltando a cada balanço.',ev:'Arquear a lombar para subir mais.'},
 {id:'avanco_giro',nome:'Avanço com giro',t:D,l:1,mus:['quadriceps','gluteos','obliquos'],g:['baixo'],s:35,p:['Dê um passo longo e desça o joelho de trás.','Gire o tronco para o lado da perna da frente.','Volte ao centro e suba.'],si:'A frente do quadril de trás abrindo.',ev:'Deixar o joelho da frente cair para dentro.'},
 {id:'agacho_fundo',nome:'Agachamento com abertura',t:D,l:0,mus:['adutores','gluteos'],g:['baixo'],s:40,p:['Pés mais abertos que os ombros, pontas para fora.','Desça até onde o calcanhar continua no chão.','Embaixo, empurre os joelhos para fora com os cotovelos e suba.'],si:'A parte de dentro das coxas abrindo.',ev:'Tirar o calcanhar do chão.'},
 {id:'posterior_pe',nome:'Posterior de coxa no banco',t:E,l:1,mus:['posterior'],p:['Apoie o calcanhar em um banco baixo, joelho quase reto.','Incline o tronco a partir do quadril, costas longas.','Pare quando sentir puxar atrás da coxa e respire.'],si:'Atrás da coxa, longe do joelho.',ev:'Arredondar as costas para alcançar o pé.'},
 {id:'quadriceps_pe',nome:'Quadríceps em pé',t:E,l:1,mus:['quadriceps'],p:['Apoie uma mão e segure o peito do pé atrás de você.','Aproxime o calcanhar do glúteo, joelhos lado a lado.','Contraia o glúteo e mantenha o tronco reto.'],si:'A frente da coxa.',ev:'Puxar com força se o joelho doer.'},
 {id:'flexor',nome:'Flexor do quadril ajoelhado',t:E,l:1,mus:['quadriceps','abdomen'],p:['Ajoelhe uma perna e ponha o outro pé à frente.','Contraia o glúteo da perna de trás.','Leve o quadril um pouco à frente, sem arquear a lombar.'],si:'A frente do quadril da perna de trás.',ev:'Jogar o peso na lombar.'},
 {id:'panturrilha_parede',nome:'Panturrilha na parede',t:E,l:1,mus:['panturrilha'],p:['Mãos na parede, uma perna atrás.','Joelho de trás reto e calcanhar no chão.','Leve o quadril para a frente até sentir puxar.'],si:'A batata da perna de trás.',ev:'Virar o pé de trás para fora.'},
 {id:'gluteo4',nome:'Glúteo em quatro',t:E,l:1,mus:['gluteos'],p:['Deite e cruze um tornozelo sobre o outro joelho.','Segure atrás da coxa da perna de baixo.','Puxe a coxa para perto, com a cabeça no chão.'],si:'A lateral do glúteo da perna cruzada.',ev:'Empurrar o joelho com a mão.'},
 {id:'borboleta',nome:'Borboleta',t:E,l:0,mus:['adutores'],p:['Sente e junte as solas dos pés.','Segure os pés e cresça o tronco.','Incline à frente até sentir a parte de dentro das coxas.'],si:'A parte de dentro das coxas.',ev:'Balançar os joelhos.'},
 {id:'peito_porta',nome:'Peitoral no batente',t:E,l:1,mus:['peitoral','ombro'],p:['Apoie o antebraço em um batente, cotovelo na altura do ombro.','Dê um passo à frente com a perna oposta.','Gire o tronco para longe do braço.'],si:'O peito, perto do ombro.',ev:'Continuar se o ombro formigar ou doer.'},
 {id:'crianca',nome:'Postura da criança',t:E,l:0,mus:['dorsal','lombar'],p:['Ajoelhe, sente nos calcanhares e abra um pouco os joelhos.','Estenda os braços à frente no chão.','Solte o peito e respire nas costas.'],si:'A lateral das costas e a lombar.',ev:'Insistir se o joelho incomodar: ponha uma almofada.'},
 {id:'triceps_cab',nome:'Tríceps atrás da cabeça',t:E,l:1,mus:['triceps','dorsal'],p:['Leve uma mão às costas, cotovelo para cima.','Com a outra mão, puxe o cotovelo de leve.','Mantenha as costelas baixas.'],si:'Atrás do braço.',ev:'Empurrar a cabeça para a frente.'},
 {id:'ombro_cruz',nome:'Ombro cruzado',t:E,l:1,mus:['ombro_post','costas_medias'],p:['Cruze um braço na frente do peito.','Com o outro antebraço, traga-o para perto.','Deixe o ombro longe da orelha.'],si:'A parte de trás do ombro.',ev:'Puxar pelo cotovelo.'},
 {id:'cobra',nome:'Esfinge',t:E,l:0,mus:['abdomen','lombar'],p:['Deite de bruços, cotovelos embaixo dos ombros.','Empurre o chão e erga o peito.','Mantenha o quadril no chão e respire.'],si:'A barriga alongando.',ev:'Continuar se der dor na lombar.'}
];
const AL={};ALO.forEach(a=>AL[a.id]=a);
const POR={quadriceps:['quadriceps_pe','flexor'],posterior:['posterior_pe'],gluteos:['gluteo4'],panturrilha:['panturrilha_parede'],adutores:['borboleta'],peitoral:['peito_porta'],dorsal:['crianca'],costas_medias:['ombro_cruz'],ombro_post:['ombro_cruz'],ombro:['peito_porta'],triceps:['triceps_cab'],abdomen:['cobra'],lombar:['crianca'],biceps:['peito_porta']};
const BAIXO=['quadriceps','posterior','gluteos','panturrilha','adutores'];
const primarios=ids=>{const c={};ids.forEach(i=>{const e=window.EXI[i];if(e){e.prim.forEach(m=>c[m]=(c[m]||0)+2);e.sec.forEach(m=>c[m]=(c[m]||0)+1)}});return Object.keys(c).sort((a,b)=>c[b]-c[a])};
/* rotina = lista de passos {id, s, lado} já aberta por lado e por série */
function abre(l){const o=[];for(const[id,s,n]of l){const a=AL[id];for(let k=0;k<(n||1);k++){o.push({id,s,lado:a.l?'e':''});if(a.l)o.push({id,s,lado:'d'})}}return o}
function antes(ids){const p=primarios(ids),b=p.some(m=>BAIXO.includes(m)),c=p.some(m=>!BAIXO.includes(m)&&m!=='abdomen'&&m!=='lombar');const l=b&&c?['gato','balanco','avanco_giro','agacho_fundo','circulo']:b?['gato','balanco','avanco_giro','agacho_fundo']:['gato','giro_torax','circulo'];return{id:'antes',nome:'Mobilidade antes do treino',sub:'Movimento, sem segurar posição',ps:abre(l.map(i=>[i,AL[i].s]))}}
function depois(ids){const u=[];for(const m of primarios(ids))for(const i of(POR[m]||[]).slice(0,1))if(!u.includes(i))u.push(i);return{id:'depois',nome:'Alongamento depois do treino',sub:'Os músculos que você usou, 30 s de cada lado',ps:abre(u.slice(0,5).map(i=>[i,30]))}}
const flex=()=>({id:'flex',nome:'Flexibilidade completa',sub:'Corpo inteiro, para dia de descanso',ps:abre([['gato',40],['posterior_pe',45],['flexor',45],['gluteo4',45],['panturrilha_parede',45],['borboleta',60],['peito_porta',45],['ombro_cruz',30],['triceps_cab',30],['crianca',60]])});
const pausa=()=>({id:'pausa',nome:'Pausa rápida',sub:'Para levantar da cadeira',ps:abre([['circulo',30],['peito_porta',20],['flexor',20],['balanco',15]])});
const foco=id=>({id:'foco',nome:AL[id].nome,sub:'Duas séries',ps:abre([[id,AL[id].t===E?45:AL[id].s,2]])});
const PREP=6;/* segundos para trocar de posição */
const minutos=r=>Math.max(1,Math.round(r.ps.reduce((a,x)=>a+x.s+PREP,0)/60));
/* minutos de alongamento estático por músculo nos últimos 7 dias; no máximo de benefício em 10 min (Ingram 2025) */
function semana(S,de,ate){const v={};for(const r of S.along||[])if(r.ts>=de&&r.ts<ate)for(const m in r.mus||{})v[m]=(v[m]||0)+r.mus[m]/60;return v}
const total=(S,de,ate)=>(S.along||[]).filter(r=>r.ts>=de&&r.ts<ate).reduce((a,r)=>a+r.min,0);
/* soma segundos por músculo; nos exercícios de dois lados conta um lado */
function porMusculo(ps){const v={};for(const x of ps){const a=AL[x.id];if(a.t!==E||x.lado==='d')continue;a.mus.forEach((m,i)=>{if(!i)v[m]=(v[m]||0)+x.s})}return v}
window.ALO=ALO;window.AL=AL;window.Z={antes,depois,flex,pausa,foco,minutos,semana,total,porMusculo,PREP,primarios};
})();
