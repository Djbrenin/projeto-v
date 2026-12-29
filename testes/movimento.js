/* Mede o movimento do avatar quadro a quadro: velocidade de giro de cada osso, saltos e ângulos fora do natural.
   SRC=/outra/pasta/ node testes/movimento.js compara outra versão do app. */
global.window=global;global.document={hidden:false,addEventListener(){},body:null};global.performance={now:()=>0};global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
const fs=require('fs'),vm=require('vm'),B=process.env.SRC||require('path').join(__dirname,'..','app')+'/';
let eng=fs.readFileSync(B+'engine.js','utf8').replace('fixa:null}','fixa:null,_l:local,_e:entre,_O:ORD,_P:PAI}');
vm.runInThisContext(fs.readFileSync(B+'body.js','utf8'));vm.runInThisContext(eng);for(const f of['poses.js','poses_vida.js'])vm.runInThisContext(fs.readFileSync(B+f,'utf8'));
const{m3,v3,solve,_l:local,_e:entre,_O:ORD,_P:PAI}=Motor,R2D=180/Math.PI;
function novo(az){const a=Object.create(Motor.Avatar.prototype);Object.assign(a,{ok:true,time:0,phase:0,playing:true,speed:1,cam:{az:az==null?18:az,el:5,d:4,c:[0,.9,0]},H:new Float32Array(18),H2:new Float32Array(18),rim:[0,0,0],mt:1,resp:0,rf:0,ato:.3,pis:0,pt:2,olho:[0,0],va:0,ve:0,q:2,ms:0,nq:0,agua:0,aguaAlvo:0,drag:null,raf:1,last:0,fits:0});
  a.draw=function(){const st=this.poseAt(this.phase),P=solve(st.q);let Q=P;if(this.de&&this.mt<1)Q=entre(this.de,local(P),this.mt);else this.de=null;if(!this.o0){this.o0={};for(const n of ORD)this.o0[n]=P.O[n][0]}this.lab=st.lab;this.w=st.w;this.guarda(P,Q);this.Q=Q};a.setExercise(POSES.idle,true);return a}
const ang=(A,B)=>{const M=m3.mul(m3.tr(A),B);return Math.acos(Math.max(-1,Math.min(1,(M[0][0]+M[1][1]+M[2][2]-1)/2)))*R2D};
const pv=(a,Q,n)=>v3.add(m3.app(Q.B[n][0],a.o0[n]),Q.B[n][1]);
/* Movimentos que passam do limite de propósito (são rápidos mesmo). Teto = o medido em 29/12/2026 com uns 5% de folga: [giro °/s, salto].
   Piorou além do teto, ou apareceu movimento brusco fora desta lista: reprova. */
const ACEITO={comemora:[465,160],deadbug:[440,425],caminhada:[497,250],al_balanco:[616,480],'al_balanco~d':[616,480],al_avanco_giro:[420,168],'al_avanco_giro~d':[420,168]};
let falhas=0;const julga=(nome,l,lim)=>{const t=ACEITO[nome]||[0,0],m=[];for(const[n,p]of l)if(!isFinite(p.w)||p.w>t[0]||p.ac>t[1])m.push(n);if(!isFinite(lim.punhoL[0])||!isFinite(lim.punhoR[0]))m.push('ângulo inválido');if(m.length){falhas++;console.log('FALHOU: movimento brusco em '+nome+': '+m.join(', '))}process.exitCode=falhas?1:0};
/* roteiro: [[segundo, função(avatar)]...] */
function roda(nome,dur,rot,az){const a=novo(az),dt=1/60,pior={};let ant=null,i=0,vAnt={};a.t=0;const lim={};
  for(let f=0;f<dur*60;f++){const t=f*dt;while(i<rot.length&&t>=rot[i][0])rot[i++][1](a);a.last=t*1000-16.667;a.loop(t*1000);const Q=a.Q,rel={};
    for(const n of ORD)rel[n]=PAI[n]?m3.mul(m3.tr(Q.B[PAI[n]][0]),Q.B[n][0]):Q.B[n][0];
    if(ant)for(const n of ORD){const g=/^f[2-5]/.test(n)?'dedos'+n.slice(-1):n,w=ang(ant[n],rel[n])*60,ac=Math.abs(w-(vAnt[n]||0));vAnt[n]=w;if(!pior[g]||w>pior[g].w)pior[g]={w,t};if(ac>(pior[g].ac||0)){pior[g].ac=ac;pior[g].ta=t}}
    /* cotovelo, punho e giro do antebraço */
    for(const s of['L','R']){const S=pv(a,Q,'uarm'+s),E=pv(a,Q,'farm'+s),W=pv(a,Q,'hand'+s),u=v3.norm(v3.sub(E,S)),fo=v3.norm(v3.sub(W,E));const pu=ang(Q.B['farm'+s][0],Q.B['hand'+s][0]);const k='punho'+s;if(!lim[k]||pu>lim[k][0])lim[k]=[pu,t];}
    ant=rel}
  const l=Object.entries(pior).filter(([n,p])=>!(p.w<=(/dedos|thumb/.test(n)?900:420)&&(p.ac||0)<=150)).sort((x,y)=>y[1].ac-x[1].ac);const tx=l.slice(0,9).map(([n,p])=>`${n} ${p.w|0}°/s em ${p.t.toFixed(2)}s, salto ${p.ac|0} em ${(p.ta||0).toFixed(2)}s`);
  console.log(`## ${nome}: ${tx.length?tx.join(' | '):'suave'} · punho L ${lim.punhoL[0]|0}° R ${lim.punhoR[0]|0}° (${lim.punhoR[1].toFixed(1)}s)`);julga(nome,l,lim);return{pior,lim}}
module.exports={roda,novo,pv,solve,local,ORD,PAI,m3,v3};
if(require.main===module){roda('parado 140 s',140,[]);roda('parado de costas',60,[],200);
  for(const id of['aceno','joia','flexiona','relogio','beber','cafe','comer','espreguica','comemora'])roda(id,8,[[1.5,a=>a.reage(POSES[id])]]);
  roda('duas águas seguidas',14,[[1,a=>a.reage(POSES.beber)],[2.6,a=>a.setExercise(POSES.idle)],[3.02,a=>a.reage(POSES.beber)]]);
  roda('beber, check-in, toques',26,[[1,a=>a.reage(POSES.beber)],[4,a=>a.setExercise(POSES.idle)],[4.42,a=>a.reage(POSES.espreguica)],[11,a=>a.reage(POSES.aceno)],[12,a=>a.reage(POSES.joia)]]);roda('cansado',20,[[0,a=>a.setExercise(POSES.cansado)]]);
  roda('gesto interrompido por reação',30,[[23.5,a=>a.reage(POSES.flexiona)]]);roda('reação e sai para o supino',8,[[1,a=>a.reage(POSES.aceno)],[2.2,a=>a.setExercise(POSES.supino)]])}
