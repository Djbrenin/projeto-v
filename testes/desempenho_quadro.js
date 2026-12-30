/* Custo de cada quadro do avatar, com um WebGL de mentira que só conta: contas em JavaScript, chamadas, desenhos e memória criada.
   O tempo da placa de vídeo não aparece aqui. SRC=/outra/pasta/ compara outra versão; --json devolve só os números.

     node testes/desempenho_quadro.js            confere os tetos de testes/desempenho_tetos.json
     node testes/desempenho_quadro.js --json     não confere nada */
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path'),vm=require('vm');
if(!process.execArgv.includes('--expose-gc')){/* berçário grande: nada é recolhido no meio da medida, então dá para contar a memória criada */
  const r=spawnSync(process.execPath,['--expose-gc','--min-semi-space-size=128','--max-semi-space-size=128',...process.argv.slice(1)],{stdio:'inherit'});process.exit(r.status==null?1:r.status)}
const B=process.env.SRC||path.join(__dirname,'..','app')+'/',JSONS=process.argv.includes('--json');
let agora=0,fila=null;global.window=global;global.devicePixelRatio=3;global.performance={now:()=>agora};
global.requestAnimationFrame=f=>{fila=f;return 1};global.cancelAnimationFrame=()=>{fila=null};global.document={hidden:false,addEventListener(){},body:null};
global.IntersectionObserver=class{observe(){}};global.Image=class{set src(v){this._s=v;if(v)Promise.resolve().then(()=>this.onload&&this.onload())}decode(){return Promise.resolve()}};
const cont={};const eng=fs.readFileSync(B+'engine.js','utf8');
/* WebGL de mentira: constantes viram números, funções viram contadores */
const gl={isContextLost:()=>false,getExtension:()=>null,getError:()=>0};let nk=1;
for(const m of eng.matchAll(/gl\.([A-Za-z_0-9]+)/g)){const k=m[1];if(k in gl)continue;if(/^[A-Z][A-Z0-9_]+$/.test(k))gl[k]=nk++;else{cont[k]=0;gl[k]=/^create/.test(k)?()=>{cont[k]++;return{}}:()=>{cont[k]++}}}
gl.shaderSource=(s,t)=>{s.t=t};gl.attachShader=(p,s)=>{p.t=(p.t||'')+s.t};gl.getShaderParameter=()=>true;gl.checkFramebufferStatus=()=>gl.FRAMEBUFFER_COMPLETE;
const nomes=p=>p.u||(p.u=[...new Set([...p.t.matchAll(/uniform\s+(?:highp\s+|lowp\s+|mediump\s+)?\w+\s+([^;]+);/g)].flatMap(m=>m[1].split(',').map(x=>x.trim().replace(/\[.*/,'[0]'))))]);
gl.getProgramParameter=(p,q)=>q===gl.ACTIVE_UNIFORMS?nomes(p).length:true;gl.getActiveUniform=(p,i)=>({name:nomes(p)[i]});gl.getUniformLocation=(p,n)=>({n});gl.getParameter=()=>4096;
const canvas={clientWidth:362,clientHeight:456,width:0,height:0,addEventListener(){},getContext:()=>gl,classList:{add(){},remove(){}},style:{}};
for(const f of['body.js','malha.js','engine.js','poses.js','poses_vida.js','poses_alo.js'])if(fs.existsSync(B+f))vm.runInThisContext(f==='engine.js'?eng.replace('fixa:null}','fixa:null,_abre:typeof abreMalha==="function"?abreMalha:null}'):fs.readFileSync(B+f,'utf8'),f);
const DES=/^draw(Arrays|Elements)/;
(async()=>{
  const a=new Motor.Avatar(canvas);if(a.carrega)await a.carrega;await new Promise(r=>setImmediate(r));
  const ap=(o)=>Object.assign(a,o);let nd=0;const D=a.draw;a.draw=function(){nd++;return D.call(a)};
  /* o rAF de mentira bate a 60 por segundo; quem decide pular quadro é o motor */
  const roda=(seg,cada)=>{const n=Math.round(seg*60);for(let i=0;i<n;i++){agora+=1000/60;const f=fila;if(f){fila=null;f(agora)}if(cada)cada(i)}};
  const zera=()=>{for(const k in cont)cont[k]=0;nd=0};
  function mede(nome,prepara,seg){
    a.stop();prepara();a.on=true;a.start();roda(3);/* aquece */
    let ms=1e9;for(let k=0;k<5;k++){nd=0;const t=process.hrtime.bigint();roda(seg);const d=Number(process.hrtime.bigint()-t)/1e6;ms=Math.min(ms,d/Math.max(1,nd))}
    /* memória criada: trechos de meio segundo, curtos demais para o coletor passar; vale a mediana */
    const mem=()=>{const m=process.memoryUsage();return m.heapUsed+m.external},kbs=[];for(let k=0;k<9;k++){global.gc();nd=0;const h=mem();roda(.5);kbs.push((mem()-h)/1024/Math.max(1,nd))}
    /* o motor do node soma memória dele (código compilado) em algumas medidas; isso só aumenta, então vale a menor */const kb=Math.min(...kbs);zera();roda(seg);const q=nd||1;
    let ch=0,ds=0,un=0;for(const k in cont){ch+=cont[k];if(DES.test(k))ds+=cont[k];if(/^uniform/.test(k))un+=cont[k]}
    return{caso:nome,quadros_por_s:+(nd/seg).toFixed(1),ms_js:+ms.toFixed(3),desenhos:+(ds/q).toFixed(1),chamadas:+(ch/q).toFixed(1),uniformes:+(un/q).toFixed(1),kb:+kb.toFixed(1),desenhos_por_s:Math.round(ds/seg),chamadas_por_s:Math.round(ch/seg),kb_por_s:Math.round(kb*nd/seg),ms_por_s:+(ms*nd/seg).toFixed(1)}}
  const ex=(id,modo,emb)=>()=>{a.setExercise(POSES[id],true);a.playing=true;ap({modo,embers:emb,calmo:false,fit:modo===2?0:5.3});modo===2?a.setMuscles(['peitoral'],['triceps']):a.setMuscles([],[])};
  const r=[mede('parado respirando (Hoje)',ex('idle',0,true),12),mede('agachamento',ex('agachamento',2,false),12),mede('supino',ex('supino',2,false),12),mede('caminhada',ex('caminhada',2,false),12),mede('dormindo',ex('dorme',0,true),12)];
  /* alongamento e pausa: exercício parado porque a pessoa tocou em pausar */
  r.push(mede('exercício em pausa',()=>{ex('supino',2,false)();a.phase=.3;a.playing=false},12));
  if(JSONS){console.log(JSON.stringify(r));return}
  console.table(r.map(({caso,...x})=>({caso,...x})));
  const tetos=JSON.parse(fs.readFileSync(path.join(__dirname,'desempenho_tetos.json'),'utf8')).quadro;let f=0;
  for(const x of r)for(const k in tetos[x.caso]||{}){/* contagens: não dependem da pressa da máquina */const t=tetos[x.caso][k];if(!(x[k]<=t)){f++;console.log(`FALHOU: ${x.caso}: ${k} = ${x[k]}, teto ${t}`)}}
  const confere=(ok,m)=>{if(!ok){f++;console.log('FALHOU: '+m)}};
  /* a malha abre bit a bit igual à que mh_malha.py compactou */
  const m=(()=>{const g=Motor._abre();let r;while(!(r=g.next()).done);return r.value})(),crc=require('zlib').crc32;const s=crc(Buffer.from(m.i.buffer),crc(Buffer.from(m.v)));confere(s===BODY.soma,'a malha aberta não bate com a original');console.log('malha conferida:',BODY.n,'vértices,',BODY.t,'triângulos');
  /* pausa: nada desenha enquanto alguém pedir; volta quando o último libera */
  ex('supino',2,false)();a.on=true;a.start();a.pausa('tela');a.pausa('folha');nd=0;roda(1);confere(nd===0,'desenhou coberto');a.retoma('folha');a.start();roda(1);confere(nd===0,'desenhou com uma cobertura ainda aberta');a.retoma('tela');roda(1);confere(nd>50,'não voltou depois da pausa');
  /* qualidade: cai se o aparelho não acompanha, volta depois de um tempo em dia e espera cada vez mais se não durar */
  const pesa=(seg,atraso)=>{for(let t=0;t<seg;t+=.02){a.time+=.02;a.qualidade(typeof atraso==='function'?atraso():atraso,1000/60,.02)}};Object.assign(a,{q:2,ms:0,nq:0,bom:0,espera:20,subiu:-1e9});
  pesa(6,40);confere(a.q<2,'a qualidade não caiu com o aparelho lento');a.q=1;a.ms=0;a.bom=0;a.espera=20;pesa(15,1);confere(a.q===1,'voltou cedo demais');pesa(10,1);confere(a.q===2,'a qualidade não voltou depois de 25 s em dia');
  let trocas=0,ant=a.q;for(let k=0;k<600/.02;k++){a.time+=.02;a.qualidade(a.q===2?40:1,1000/60,.02);if(a.q!==ant){trocas++;ant=a.q}}console.log('trocas de qualidade em 10 min num aparelho no limite:',trocas);confere(trocas<=12,'a qualidade fica oscilando: '+trocas+' trocas em 10 min');
  console.log(f?f+' FALHA(S)':'PASSOU');process.exitCode=f?1:0;
})();
