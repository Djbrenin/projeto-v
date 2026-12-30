/* Hidratação e alimentação: contas, metas e sugestões. Funções puras, sem tela.
   Tudo aqui é estimativa para adultos saudáveis; quem tem condição de saúde recebe orientação, não número. */
(function(){
'use strict';
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),r50=x=>Math.round(x/50)*50,r5=x=>Math.round(x/5)*5;
const ROT={sentado:['Quase sempre sentado','estudo, escritório, volante',1.40],pe:['Em pé ou andando','loja, sala de aula, casa',1.55],pesado:['Trabalho pesado','obra, roça, carga',1.75]};
const CLIMA={ameno:['Ameno','até uns 22 °C',18,65],quente:['Quente','uns 26 °C',26,70],muito:['Muito quente','acima de 30 °C',32,70]};
const OBJ={massa:['Ganhar músculo','comer um pouco acima do gasto'],manter:['Manter e fortalecer','comer perto do gasto'],gordura:['Perder gordura','déficit pequeno, sem pressa']};
const DIETA={tudo:'Como de tudo',veg:'Vegetariana',vegan:'Vegana'};
const EVITA={leite:'Leite',gluten:'Glúten',ovo:'Ovo',soja:'Soja',nozes:'Amendoim e castanhas',peixe:'Peixe',porco:'Porco',boi:'Carne bovina'};
const REF=[['cafe','Café da manhã',.24,.23],['almoco','Almoço',.31,.29],['lanche','Lanche',.17,.21],['jantar','Jantar',.28,.27]];
const completo=p=>!!(p&&p.altura&&p.sexo&&p.objetivo&&p.rotina&&p.clima&&p.acorda&&p.dorme);
const imc=p=>p.peso/((p.altura/100)**2);
/* o que o app pode mostrar para esta pessoa */
function modo(p){
  if(!completo(p))return{num:false,agua:false,falta:true,txt:'Faltam alguns dados para calcular.'};
  if(p.gest)return{num:false,agua:false,txt:'Na gravidez e na amamentação as necessidades mudam. O pré-natal ou um nutricionista define suas metas.'};
  if(p.clin)return{num:false,agua:false,txt:'Com doença do coração, dos rins, pressão alta ou diabetes, água e proteína precisam de orientação de quem te acompanha. Aqui eu cuido da qualidade do prato.'};
  if(p.semnum)return{num:false,agua:false,txt:'Sem contas e sem calorias: só o que colocar no prato.'};
  if(p.idade<18)return{num:false,agua:true,txt:'Antes dos 18 anos eu não calculo calorias nem dieta: seu corpo ainda está crescendo. O foco é um prato variado.'};
  return{num:true,agua:true,txt:''};
}
/* nível de atividade: rotina + treino. 1 h de musculação a ~5 METs acrescenta (5-1)/24/7 = 0,024 por dia de treino na semana */
const fator=p=>cl(ROT[p.rotina][2]+.024*p.dias,1.4,2);
/* Yamada 2022, equação 1, sem o termo de atleta, IDH alto e ao nível do mar */
function giro(p){const s=p.sexo==='m'?1:p.sexo==='f'?0:.5,[,,t,h]=CLIMA[p.clima],i=p.idade;return 1076*fator(p)+14.34*p.peso+374.9*s+5.823*h-.3529*i*i+24.78*i+1.865*t*t-19.66*t-713.1}
function agua(p){
  const s=p.sexo==='m'?1:p.sexo==='f'?0:.5,ref=p.idade<14?1500+100*s:1600+400*s;/* EFSA 2010: bebidas */
  if(p.idade<18)return{meta:Math.round(ref/100)*100,ref,wt:null};
  const wt=giro(p),beb=wt*.85*.80;/* 85% do giro vem de fora (Yamada); 80% disso como bebida (EFSA) */
  return{meta:Math.round(cl(beb,ref,4000)/100)*100,ref,wt,beb};
}
const tmb=p=>10*p.peso+6.25*p.altura-5*p.idade+(p.sexo==='m'?5:p.sexo==='f'?-161:-78);/* Mifflin-St Jeor */
const pesoRef=p=>Math.min(p.peso,27*(p.altura/100)**2);
function comida(p,aj){
  const b=tmb(p),gasto=b*fator(p),i=imc(p);let d=0,obj=p.objetivo,nota='';
  if(obj==='massa'){if(i>=30){d=0;nota='Com seu peso atual, dá para ganhar músculo sem comer a mais: a energia guardada ajuda.'}else d=gasto*(p.nivel==='ava'?.05:.10)}
  if(obj==='gordura'){if(i<22){d=0;nota='Seu peso já está baixo para a altura. Em vez de cortar comida, o plano mantém e fortalece.'}else d=-Math.min(500,gasto*.15)}
  const a=cl(aj||0,-200,300);let k=gasto+d+a;const piso=Math.max(b*1.25,p.sexo==='m'?1600:p.sexo==='f'?1400:1500);if(k<piso)k=Math.min(piso,Math.max(gasto,b*1.25));if(d<0&&k<gasto-500)k=gasto-500;k=r50(k);
  const g=obj==='gordura'&&d<0?2:1.6,prot=r5(pesoRef(p)*g),gord=r5(k*.28/9),carb=Math.max(0,r5((k-prot*4-gord*9)/4));
  return{tmb:Math.round(b),gasto:r50(gasto),fator:fator(p),kcal:k,delta:Math.round(k-gasto),prot,gkg:g,gord,carb,fibra:25,fv:400,porRef:r5(pesoRef(p)*.4),nota,ref:pesoRef(p)<p.peso-.5};
}
/* ---- registros do dia ---- */
const ml=d=>((d&&d.agua)||[]).reduce((a,x)=>a+x.ml,0);
const umaHora=(d,t)=>((d&&d.agua)||[]).filter(x=>t-x.t<36e5).reduce((a,x)=>a+x.ml,0);
const item=(id,S)=>window.ALI[id]||((S&&S.meus)||[]).find(m=>m.id===id);
function soma(its,S){const o={k:0,p:0,c:0,l:0,f:0,fv:0,ultra:0};for(const[id,q]of its||[]){const a=item(id,S);if(!a)continue;for(const x of['k','p','c','l','f'])o[x]+=(a[x]||0)*q;if(a.gr==='fruta'||a.gr==='veg')o.fv+=a.g*q;if(a.gr==='ultra')o.ultra++}return o}
const refeicoes=d=>(d&&d.com)||{};
function totalDia(S,d){const o={k:0,p:0,c:0,l:0,f:0,fv:0,ultra:0,n:0},c=refeicoes(d);for(const r in c){if(!c[r]||!c[r].its||!c[r].its.length)continue;o.n++;const s=soma(c[r].its,S);for(const x in s)o[x]+=s[x]}return o}
const GRUPOS=[['prot','Proteína','carne, ovo, peixe, tofu ou laticínio'],['leg','Feijão ou lentilha','uma concha'],['carb','Arroz, raiz, massa ou pão','um quarto do prato'],['veg','Verdura ou legume','metade do prato'],['fruta','Fruta','uma unidade ou fatia']];
/* quanto beber até agora: ritmo reto entre acordar e 1h30 antes de dormir */
const hm=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
/* quem trabalha à noite tem um dia diferente do outro: TN (escala.js) resolve pela data do diário */
const esc=p=>!!(window.TN&&TN.ativa(p));
function janela(p,k){if(esc(p)){const x=TN.plano(p,k||TN.diaDe(p,Date.now()));return[x.a,x.b]}return usual(p)}
function usual(p){const a=hm(p.acorda)==null?420:hm(p.acorda);let b=hm(p.dorme)==null?1380:hm(p.dorme);if(b<=a)b+=1440;if(!vigilia(b-a))b=a+960;return[a,b]}
/* de 8 a 22 horas acordado; fora disso é erro de digitação, e usual() supõe 16 */
const vigilia=m=>m>=480&&m<=1320,horarioOk=(ac,dr)=>{const a=hm(ac),b=hm(dr);return a!=null&&b!=null&&vigilia((b-a+1440)%1440||1440)};
const minuto=(p,t)=>{if(esc(p))return TN.minuto(p,t);const d=new Date(t),[a]=janela(p);let m=d.getHours()*60+d.getMinutes();if(m<a-180)m+=1440;return m};
/* quem dorme depois da meia-noite continua no mesmo dia até a hora de dormir */
function diaDe(p,t){if(esc(p))return TN.diaDe(p,t);const d=new Date(t);if(p&&p.acorda&&p.dorme){const[a,b]=janela(p),m=d.getHours()*60+d.getMinutes();if(b>1440&&m<a-180){d.setDate(d.getDate()-1);return L.dkey(d)}/* pelo calendário: no horário de verão um dia não tem 24 h */}return L.dkey(t)}
function ritmo(p,t,meta){const[a,b]=janela(p,diaDe(p,t)),m=minuto(p,t),fim=esc(p)?150:90;/* com sono de dia, menos líquido perto da cama */return cl((m-a)/Math.max(60,b-fim-a),0,1)*meta}
const refs=(p,k)=>esc(p)?TN.refs(p,k||diaDe(p,Date.now())):REF;
/* ---- sugestões de prato ---- */
const T=[
 ['cafe','Ovos, pão e fruta',[['ovo',2,'p'],['pao_frances',1,'c'],['mamao',1]]],
 ['cafe','Cuscuz com ovo e fruta',[['cuscuz',1,'c'],['ovo',2,'p'],['laranja',1]]],
 ['cafe','Iogurte com aveia e banana',[['iogurte',1,'p'],['aveia',1,'c'],['banana',1]]],
 ['cafe','Tapioca, queijo e fruta',[['tapioca',1,'c'],['queijo_minas',1,'p'],['maca',1]]],
 ['cafe','Aveia com bebida de soja e banana',[['aveia',2,'c'],['leite_soja',1,'p'],['banana',1],['amendoim',.5]]],
 ['cafe','Batata-doce, tofu mexido e fruta',[['batata_doce',1,'c'],['tofu',1.5,'p'],['mamao',1],['azeite',.5]]],
 ['cafe','Pão integral, ricota e fruta',[['pao_int',1,'c'],['ricota',1,'p'],['morango',1]]],
 ['cafe','Cuscuz, sardinha e tomate',[['cuscuz',1,'c'],['sardinha',.5,'p'],['tomate',1]]],
 ['cafe','Cuscuz, abacate e banana',[['cuscuz',1,'c'],['abacate',1],['banana',1]]],
 ['prato','Arroz, feijão, frango e salada',[['arroz',1,'c'],['feijao',1],['frango',1,'p'],['alface',1],['tomate',1],['azeite',.5]]],
 ['prato','Arroz, feijão, bife e couve',[['arroz',1,'c'],['feijao_preto',1],['patinho',1,'p'],['couve',1],['laranja',1]]],
 ['prato','Batata-doce, peixe e brócolis',[['batata_doce',1,'c'],['merluza',1,'p'],['brocolis',1],['cenoura',1],['azeite',1]]],
 ['prato','Macarrão com carne moída e salada',[['macarrao',1,'c'],['moida',1,'p'],['tomate',1],['alface',1]]],
 ['prato','Mandioca, carne de panela e abóbora',[['mandioca',1,'c'],['musculo',1,'p'],['abobora',1],['couve',1]]],
 ['prato','Arroz integral, lentilha, ovos e abobrinha',[['arroz_int',1,'c'],['lentilha',1],['ovo',2,'p'],['abobrinha',1],['tomate',1]]],
 ['prato','Arroz, feijão, soja refogada e couve',[['arroz',1,'c'],['feijao',1],['pts',1,'p'],['couve',1],['laranja',1]]],
 ['prato','Arroz integral, lentilha, tofu e brócolis',[['arroz_int',1,'c'],['lentilha',1.5],['tofu',1.5,'p'],['brocolis',1],['cenoura',1],['azeite',.5]]],
 ['prato','Batata, sardinha e salada',[['batata',1,'c'],['sardinha',1,'p'],['alface',1],['tomate',1],['cenoura',1]]],
 ['prato','Arroz, feijão, lombo e repolho',[['arroz',1,'c'],['feijao',1],['lombo',1,'p'],['repolho',1],['abacaxi',.5]]],
 ['prato','Arroz, feijão, lentilha e legumes',[['arroz',1,'c'],['feijao',1.5,'p'],['lentilha',1.5],['abobora',1],['couve',1],['azeite',1]]],
 ['lanche','Banana com amendoim',[['banana',1,'c'],['amendoim',1,'p']]],
 ['lanche','Iogurte, fruta e aveia',[['iogurte',1,'p'],['morango',1],['aveia',1,'c']]],
 ['lanche','Sanduíche de atum',[['pao_int',1,'c'],['atum',.5,'p'],['tomate',.5]]],
 ['lanche','Pão com ovo e fruta',[['pao_frances',1,'c'],['ovo',2,'p'],['maca',1]]],
 ['lanche','Leite batido com banana e aveia',[['leite',1.5,'p'],['banana',1],['aveia',1,'c']]],
 ['lanche','Whey com banana',[['whey',1,'p'],['banana',1,'c']]],
 ['lanche','Bebida de soja batida com fruta',[['leite_soja',1.5,'p'],['banana',1,'c'],['aveia',1]]],
 ['lanche','Fruta e castanhas',[['maca',1,'c'],['caju',1,'p']]],
 ['lanche','Batata-doce, abacate e fruta',[['batata_doce',1,'c'],['abacate',.5],['banana',1]]]
];
/* p.nao, ou N.fora() na tela: alimentos que a pessoa pediu para não sugerir */
const pode=(a,p)=>a&&!(p.nao||(window.N.fora?window.N.fora():[])).includes(a.id)&&!(p.evita||[]).some(e=>a.tem.includes(e))&&(p.dieta==='vegan'?!a.an:p.dieta==='veg'?a.an!=='c':true);
/* escolhe o prato e acerta as porções de proteína e de carboidrato para a meta da refeição */
const MAXQ={macarrao:1.5,pao_frances:2,pao_int:2,ovo:3,atum:1,amendoim:1,caju:1.5,whey:1,cuscuz:2,batata_doce:2,batata:2.5,mandioca:2,tofu:2,pts:1.5,aveia:2,leite:1.5,leite_soja:2,iogurte:2,tapioca:2,frango:1.5,merluza:1.5,patinho:1.5,moida:1.5,musculo:1.5,lombo:1.5,sardinha:1.5,arroz:2.5,arroz_int:2.5,queijo_minas:2,ricota:2,banana:2,maca:2,lentilha:2,feijao:2};
const EXTRA={cafe:[['leite',1],['leite_soja',1],['banana',1]],lanche:[['banana',1],['leite',1],['leite_soja',1]],prato:[['azeite',1],['laranja',1],['banana',1]]};
function sugere(p,ref,kM,pM,n,seed,so){/* so: prato montado com o que a pessoa tem, no lugar da lista */
  const tipo=ref==='cafe'||ref==='ceia'?'cafe':ref==='lanche'||ref==='noite'?'lanche':'prato',o=[],ex=EXTRA[tipo].filter((x,i,a)=>pode(ALI[x[0]],p)&&!(x[0]==='leite_soja'&&pode(ALI.leite,p)&&p.dieta!=='vegan')).slice(0,2),cb=[[],...ex.map(x=>[x]),ex.length>1?ex:null].filter(Boolean).slice(0,so?1:9);
  for(const[t,nome,its]of so||T){if(!so&&t!==tipo||!its.every(i=>pode(ALI[i[0]],p)))continue;let b=null;
    for(const mp of[.5,1,1.5,2,3])for(const mc of[.5,1,1.5,2,2.5])for(const x of cb){if(x.some(y=>its.some(i=>i[0]===y[0])))continue;const l=[...its.map(([id,q,f])=>[id,Math.min(MAXQ[id]||9,Math.max(.5,Math.round(q*(f==='p'?mp:f==='c'?mc:1)*2)/2))]),...x],s=soma(l),e=Math.abs(s.k-kM)/Math.max(200,kM)+1.1*Math.max(0,pM-s.p)/Math.max(10,pM)+.35*Math.max(0,s.p-pM*1.5)/Math.max(10,pM)+.05*Math.abs(mp-1)+.04*Math.abs(mc-1)+.05*x.length;if(!b||e<b.e)b={e,its:l,s}}
    if(b){if(p.dieta==='tudo'&&its.some(i=>['leite_soja','tofu','pts'].includes(i[0])))b.e+=.15;o.push({nome,...b})}}
  o.sort((a,b)=>a.e-b.e);const v=o.slice();if(seed!=null&&v.length>3){const boas=v.filter(x=>x.e<v[0].e+.22),r=boas.map((_,i)=>boas[(i+seed)%boas.length]);return[...r,...v.filter(x=>!boas.includes(x))].slice(0,n||3)}return v.slice(0,n||3);
}
/* quanto falta por refeição, repartindo o que sobra do dia entre as que ainda não foram registradas */
function metaRef(S,p,d,ref,aj,k){const RR=refs(p,k),m=comida(p,aj),c=refeicoes(d),tot=totalDia(S,d),ab=RR.filter(r=>!(c[r[0]]&&c[r[0]].its&&c[r[0]].its.length)),r=RR.find(x=>x[0]===ref)||REF.find(x=>x[0]===ref)||['',' ',.12,.14],sk=ab.reduce((a,x)=>a+x[2],0)||1,sp=ab.reduce((a,x)=>a+x[3],0)||1;
  if(!ab.includes(r))return{k:Math.round(m.kcal*r[2]),p:Math.round(m.prot*r[3])};
  return{k:Math.round(cl((m.kcal-tot.k)*r[2]/sk,m.kcal*r[2]*.6,m.kcal*r[2]*(ref==='noite'?1.1:ref==='lanche'||ref==='ceia'?1.2:1.4))/10)*10,p:Math.round(cl((m.prot-tot.p)*r[3]/sp,m.prot*r[3]*.6,m.prot*r[3]*1.5))}}
/* "4 colheres de sopa" × 2,5 = "10 colheres de sopa"; "1 concha" × 1,5 = "1½ conchas" */
const pal=/^(\S+)(?: ((?:médi|gross|grande|pequen|chei|escorrid|ras)\S*))?/;
const plural=t=>t.replace(pal,(m,a,b)=>(/r$/.test(a)?a+'es':a+'s')+(b?' '+b+'s':'')),singular=t=>t.replace(pal,(m,a,b)=>(a==='colheres'?'colher':a.replace(/s$/,''))+(b?' '+b.replace(/s$/,''):''));
const porcao=(id,q,S)=>{const a=item(id,S);if(!a)return'';const m=/^(\d+) (.+)$/.exec(a.m||'');if(!m)return(q===1?'':String(q).replace('.',',')+' × ')+(a.m||'porção');const n=+m[1]*q,i=Math.floor(n),h=n-i>=.25;return(i||'')+(h?'½':'')+' '+(+m[1]===1?(n>1?plural(m[2]):m[2]):n<=1?singular(m[2]):m[2])};
const gramas=(id,q,S)=>{const a=item(id,S);return a&&a.g?Math.round(a.g*q)+(['leite','leite_soja','refri','cerveja'].includes(id)?' ml':' g'):''};
window.N={horarioOk,refs,usual,diaDe,ROT,CLIMA,OBJ,DIETA,EVITA,REF,GRUPOS,T,completo,imc,modo,fator,giro,agua,tmb,comida,ml,umaHora,item,soma,refeicoes,totalDia,hm,janela,minuto,ritmo,pode,sugere,metaRef,porcao,gramas};
})();
