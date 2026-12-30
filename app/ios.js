/* Cuidados do app no iPhone: instalação, atualização, teclado, camadas, voz e a ponte com o app nativo.
   Regra da casa: detectar o recurso, nunca a versão do iOS. Sem o recurso, o app segue igual.
   app.js entrega o que este arquivo precisa em IOS.liga(). Nada aqui guarda dado da pessoa. */
window.IOS=(function(){
'use strict';
const nav=navigator,doc=document,R=doc.documentElement,$=(s,r)=>(r||doc).querySelector(s),$$=(s,r)=>[...(r||doc).querySelectorAll(s)];
const EMB=(()=>{try{return self!==top}catch(e){return true}})(),DIA=864e5;
const midia=q=>{try{return matchMedia(q).matches}catch(e){return false}};
let A=null;/* peças do app.js: S(), ocupado(), abre, fecha, toast, importa, entrega */

/* ---------- onde estou ---------- */
const nativo=()=>{const c=window.Capacitor;return!!(c&&c.isNativePlatform&&c.isNativePlatform())};
const peca=n=>nativo()&&window.Capacitor.Plugins&&window.Capacitor.Plugins[n]||null;
const instalado=()=>nativo()||nav.standalone===true||midia('(display-mode: standalone)')||midia('(display-mode: fullscreen)');
/* navigator.standalone só existe no WebKit do iPhone e do iPad */
const maca=()=>'standalone'in nav&&nav.maxTouchPoints>0;
/* o passo a passo é o do Safari; os outros navegadores do iPhone só se distinguem pelo nome */
const safari=()=>maca()&&!instalado()&&!EMB&&!nav.bluetooth&&/Version\/\S+.*Safari\//.test(nav.userAgent)&&!/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|GSA\/|DuckDuckGo|YaBrowser|Bluefy/i.test(nav.userAgent);

/* ---------- lembranças deste arquivo (avisos já vistos, data do backup) ---------- */
const CHI='projetov.ios';
const le=()=>{try{if(!localStorage.getItem('projetov.v1')){localStorage.removeItem(CHI);return{}}const o=JSON.parse(localStorage.getItem(CHI)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}};
const poe=x=>{try{const o=Object.assign(le(),x);if(localStorage.getItem('projetov.v1'))localStorage.setItem(CHI,JSON.stringify(o))}catch(e){}};

/* ---------- leitor de tela ---------- */
let voz_=null;
function anuncia(t){if(!t)return;if(!voz_||!voz_.isConnected){voz_=doc.createElement('div');voz_.className='sovoz';voz_.setAttribute('role','status');voz_.setAttribute('aria-live','polite');R.append(voz_)}voz_.textContent='';setTimeout(()=>{voz_.textContent=t},60)}

/* ---------- letra do sistema (Ajustes > Tela e Brilho > Tamanho do Texto) ---------- */
function letra(){if(!maca()||!window.CSS||!CSS.supports('font','-apple-system-body'))return 1;const x=doc.createElement('i');x.style.cssText='position:absolute;visibility:hidden;font:-apple-system-body';R.append(x);const px=parseFloat(getComputedStyle(x).fontSize);x.remove();const k=px>0?Math.max(1,Math.min(2,px/17)):1;aplicaLetra(k);return k}
function aplicaLetra(k){for(const e of[R,doc.body])if(e){const v=k===1?'':Math.round(k*100)+'%';e.style.webkitTextSizeAdjust=v;e.style.textSizeAdjust=v}R.classList.toggle('letra',k>1.15)}

/* ---------- teclado: o iPhone cobre a página em vez de encolher ---------- */
const vv=window.visualViewport;let kb=0,sonda=null,qm=0;
const editando=()=>{const c=doc.activeElement;return c&&c.matches&&c.matches('input:not([type=checkbox]):not([type=radio]),textarea,select')?c:null};
function mede(){qm=0;const c=editando();let k=0;
  if(vv&&c&&Math.abs(vv.scale-1)<.02){if(!sonda){sonda=doc.createElement('i');sonda.setAttribute('aria-hidden','true');sonda.style.cssText='position:fixed;inset:0;visibility:hidden;pointer-events:none';R.append(sonda)}
    k=Math.round(sonda.getBoundingClientRect().bottom-vv.offsetTop-vv.height);if(k<100)k=0}
  const mudou=k!==kb;if(mudou){kb=k;R.style.setProperty('--kb',k+'px');R.classList.toggle('tec',k>0)}
  if(k&&mudou)mostra(c)}
function mostra(c){if(!kb||!c||!c.isConnected)return;const r=c.getBoundingClientRect(),topo=vv.offsetTop,rola=c.closest('.dentro,.full'),pe=c.closest('.full')&&$('.pe'),base=topo+vv.height-(pe?pe.offsetHeight:0)-14;
  let d=0;if(r.bottom>base)d=Math.min(r.bottom-base,r.top-topo-60);else if(r.top<topo+54)d=r.top-topo-54;if(Math.abs(d)>2)(rola||window).scrollBy({top:d,behavior:'instant'})}
const medeJa=()=>{if(!qm)qm=requestAnimationFrame(mede)};
if(vv){vv.addEventListener('resize',medeJa);vv.addEventListener('scroll',medeJa);doc.addEventListener('focusin',()=>{medeJa();setTimeout(()=>mostra(editando()),320)});doc.addEventListener('focusout',()=>setTimeout(medeJa,60))}

/* ---------- camadas: foco, leitor de tela, rolagem presa e gesto de voltar ---------- */
const abertas=()=>({f:$('body>.full'),s:$$('body>.sheet').filter(x=>!x.classList.contains('vai')).pop()||null});
let ant={f:null,s:null},clicou=null;
doc.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a,summary,input');if(b&&!b.closest('.sheet'))clicou=b},true);
const olho=new MutationObserver(camadas);
function camadas(){const n=abertas(),raiz=$('#raiz');
  if(n.s===ant.s&&n.f===ant.f&&(!raiz||raiz.inert===!!(n.f||n.s))){arruma();return}
  R.classList.toggle('camada',!!(n.s||n.f));if(raiz)raiz.inert=!!(n.f||n.s);if(n.f)n.f.inert=!!n.s;
  if(n.s&&n.s!==ant.s){olho.observe(n.s,{attributes:true,attributeFilter:['class']});const w=$('[role=dialog]',n.s),h=w&&$('h2',w);if(w&&!w.hasAttribute('aria-label'))w.setAttribute('aria-label',h?h.textContent:'Painel');enfeita(n.s)}
  else if(!n.s&&(ant.s||ant.f!==n.f)){const at=doc.activeElement;/* o foco não pode ficar perdido no corpo da página */
    if(!at||at===doc.body){let alvo=null;if(n.f&&n.f!==ant.f)alvo=ant.f&&$('.leg h2',n.f)||$('h2',n.f);else if(clicou&&clicou.isConnected&&clicou.offsetParent)alvo=clicou;else alvo=n.f?$('h2',n.f):$('#m');
      if(alvo){if(!alvo.matches('button,a,input,summary'))alvo.tabIndex=-1;try{alvo.focus({preventScroll:true})}catch(e){}}}}
  ant=n;sinc();setTimeout(arruma,n.f||n.s?0:400)}
/* extras em folhas de outras telas, sem mexer nelas */
function enfeita(s){const a=$('#iosb',s);if(a)pintaAjuda(a);const r=$('#rb_',s);if(r&&!$('.arq',s))r.insertAdjacentElement('afterend',escolhe(r))}
function escolhe(alvo){const l=doc.createElement('label');l.className='btn sec arq';l.textContent='Escolher arquivo de backup';const i=doc.createElement('input');i.type='file';i.accept='.json,.txt,application/json,text/plain';i.className='sovoz';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;if(f.size>2e7)return A.toast('Esse arquivo é grande demais para ser um backup.');try{alvo.value=await f.text();A.toast('Arquivo lido. Toque em Restaurar backup.')}catch(e){A.toast('Não consegui ler esse arquivo.')}};l.append(i);return l}

/* gesto de voltar (borda do iPhone, botão do Android): fecha a camada de cima em vez de sair do app */
const temHist=!EMB&&!nativo()&&!!history.pushState;let guarda=false,pend=0,folga=0;
function sinc(){if(!temHist||pend||!A)return;const{f,s}=abertas(),quer=!!(f||s);clearTimeout(folga);folga=0;
  if(quer&&!guarda){try{history.pushState({pv:1},'');guarda=true}catch(e){}}
  /* fechou tudo: tira a entrada extra só depois de um respiro, porque quase sempre outra camada abre em seguida */
  else if(!quer&&guarda)folga=setTimeout(()=>{folga=0;const a=abertas();if(a.f||a.s||!guarda||pend)return;let n=0;
    /* aparelho lento: enquanto a entrada extra ainda estiver lá, a volta não aconteceu. Pedir outra sairia do app */
    const espera=()=>{if(history.state&&history.state.pv&&n++<10){pend=setTimeout(espera,900);return}pend=0;guarda=!!(history.state&&history.state.pv);sinc()};pend=setTimeout(espera,900);history.back()},900)}
function voltou(){if(pend){clearTimeout(pend);pend=0;guarda=!!(history.state&&history.state.pv);sinc();return}
  guarda=!!(history.state&&history.state.pv);if(guarda){sinc();return}
  const{f,s}=abertas();if(s)$('.pega',s).click();else if(f){const v=$('[data-vt]',f);if(v&&v.offsetParent)v.click();else{const b=$('.top .ico[data-a]',f)||$('[data-a=fim]',f);if(b)b.click()}}
  setTimeout(sinc,0)}

/* ---------- avisos discretos, um por vez, dentro da página Hoje (#avi) ---------- */
const fila={};let barra=null,passou=false;
const livre=()=>{const a=abertas();return!!(A&&A.S().perfil&&$('#raiz')&&!a.f&&!a.s&&!kb&&!A.ocupado())};
function avisa(id,o){fila[id]=o;arruma()}
function tira(id){delete fila[id];if(barra&&barra.dataset.id===id)some()}
function some(){const l=barra.parentElement;barra.remove();barra=null;if(l)l.hidden=true}
function arruma(){if(barra&&!barra.isConnected)barra=null;const id=['versao','backup','inst'].find(k=>fila[k]),lugar=$('#avi');
  if(barra&&(barra.dataset.id!==id||A.ocupado()))some();
  if(barra||!id||!lugar||!livre()||lugar.parentElement.getBoundingClientRect().top<0)return;/* quem já passou daqui não vê a página pular: fica para a próxima vez */const o=fila[id];barra=doc.createElement('aside');barra.className='avi';barra.dataset.id=id;barra.setAttribute('aria-label','Aviso do app');
  const p=doc.createElement('p');p.textContent=o.t;const c=doc.createElement('div');for(const[r,f,s]of o.b){const b=doc.createElement('button');b.type='button';b.className=s?'lk':'btn sec sml';b.textContent=r;b.onclick=()=>{tira(id);f()};c.append(b)}
  barra.append(p,c);lugar.append(barra);lugar.hidden=false;if(!passou){passou=true;anuncia(o.t)}}

/* ---------- instalar na Tela de Início ---------- */
const PASSOS_INST=['Toque em <b>Compartilhar</b>, o quadrado com a seta para cima. Se ele não aparecer, toque antes no botão de menu da página, ao lado do endereço.','Role a lista e toque em <b>Adicionar à Tela de Início</b>. Não achou? Vá até o fim da lista, toque em <b>Editar Ações</b> e adicione.','Deixe ligada a opção de <b>abrir como app</b> e toque em <b>Adicionar</b>.','Abra pelo ícone novo uma vez com internet. Depois ele funciona no modo avião.'];
const passos=()=>`<ol class="steps">${(safari()?[]:['Abra este endereço no <b>Safari</b> do iPhone.']).concat(PASSOS_INST).map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
function guiaInstalar(){const tem=!!A.S().perfil;const w=A.abre(`<h2>Pôr na Tela de Início</h2><p>O V abre em tela cheia, sem a barra do Safari, e funciona sem internet.</p>${passos()}${tem?'<div class="tip"><b>Leve seus dados.</b> O app da Tela de Início guarda os registros separado do Safari e começa vazio. Salve um backup agora e, na primeira tela do app novo, toque em “Já uso o V: trazer meus dados”.</div><button class="btn" data-lv>Salvar meu backup</button>':'<div class="tip"><b>Instale antes de começar.</b> O app da Tela de Início guarda os registros separado do Safari. Assim você não preenche tudo duas vezes.</div>'}<button class="btn sec" data-fecha>Fechar</button>`);const b=$('[data-lv]',w);if(b)b.onclick=()=>backup()}
function vejaInstalar(){if(!safari())return;const S=A.S(),e=le(),i=e.inst||{n:0,ate:0},hj=new Date().toDateString();if(!e.d1)poe({d1:hj});
  /* só depois de a pessoa ter usado de verdade: um treino, ou o segundo dia. No máximo duas vezes, com 14 dias entre elas */
  if(i.n>=2||Date.now()<i.ate||!(S.treinos.length||S.cardio.length||(e.d1&&e.d1!==hj)))return;
  const adia=()=>poe({inst:{n:i.n+1,ate:Date.now()+14*DIA}});
  avisa('inst',{t:'Quer o V na Tela de Início? Ele abre em tela cheia e funciona sem internet.',b:[['Ver como',()=>{adia();guiaInstalar()}],['Agora não',adia,1]]})}

/* ---------- backup ---------- */
const arqBackup=()=>[`projeto-v-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(A.S()),'application/json'];
async function backup(){if(await A.entrega(...arqBackup()))poe({bk:Date.now()})}
doc.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-a=copia]'))poe({bk:Date.now()})},true);
function vejaBackup(){if(EMB)return;const S=A.S(),e=le(),r=[...S.treinos,...S.cardio,...(S.along||[])].map(x=>x.ts),ag=Date.now();if(r.length<3||ag<(e.bkAte||0))return;
  const de=e.bk||Math.min(...r),d=Math.floor((ag-de)/DIA);if(d<(e.bk?30:7))return;
  avisa('backup',{t:e.bk?`Faz ${d} dias que você não guarda um backup.`:'Seus treinos só existem neste aparelho. Quer guardar uma cópia?',b:[['Guardar cópia',()=>backup()],['Depois',()=>poe({bkAte:ag+14*DIA}),1]]})}

/* ---------- modo avião e atualização ---------- */
const temSW='serviceWorker'in nav&&!EMB&&/^https?:$/.test(location.protocol)&&!nativo();let reg=null,sw=null,ult=0,firme=null,adiei=0;
const pede=(t,ms)=>new Promise(ok=>{const w=(reg&&reg.active)||nav.serviceWorker.controller;if(!w)return ok(null);const c=new MessageChannel(),h=setTimeout(()=>ok(null),ms||5000);c.port1.onmessage=e=>{clearTimeout(h);ok(e.data)};w.postMessage({t},[c.port2])});
async function ligaSW(){if(!temSW)return;try{reg=await nav.serviceWorker.register('sw.js',{updateViaCache:'none'});ult=Date.now();
  nav.serviceWorker.addEventListener('message',e=>{const t=e.data&&e.data.t;if(t==='pronta')estado();else if(t==='trocou'&&!trocando)avisa('versao',{t:'O app foi atualizado em outra janela.',b:[['Abrir a versão nova',()=>location.reload()]]})});
  await nav.serviceWorker.ready;const r=await estado();if(r&&r.falta){await pede('conserta',6e4);await estado()}}catch(e){}}
async function estado(){sw=await pede('estado')||sw;if(sw&&sw.pronta&&Date.now()-adiei>36e5)avisa('versao',{t:'Nova versão pronta. Seus dados ficam como estão.',b:[['Atualizar',atualiza],['Depois',()=>{adiei=Date.now()},1]]});return sw}
let trocando=false;
async function atualiza(){if(A.ocupado())return A.toast('Termine o que está em andamento e atualize depois.');trocando=true;const r=await pede('aplica',6e4);if(r&&r.ok&&!A.ocupado())location.reload();else{trocando=false;A.toast('Não deu para atualizar agora. O app segue na versão atual.')}}
async function procura(manual){if(!reg||(!manual&&Date.now()-ult<36e5))return;ult=Date.now();try{const r=await reg.update()||reg,n=r.installing||r.waiting||(r.active&&r.active.state!=='activated'?r.active:null);if(n)await new Promise(ok=>{const f=()=>{if(n.state==='activated'||n.state==='redundant')ok()};n.addEventListener('statechange',f);f();setTimeout(ok,6e4)})}catch(e){if(manual)return'sem'}await estado();return sw&&sw.pronta?'nova':'igual'}
async function firma(){const s=nav.storage;if(EMB||!s||!s.persisted)return;try{firme=await s.persisted();if(!firme&&s.persist)firme=await s.persist()}catch(e){}}

/* ---------- quadro em Ajustes ---------- */
const ajuda=()=>`<details class="d"><summary>${nativo()?'App do iPhone: dados, som e tela':'Instalar, usar sem internet e guardar dados'}</summary><div class="col" id="iosb"></div></details>`;
function pintaAjuda(c){
  if(EMB){c.innerHTML='<p>Esta é a versão de teste dentro do Claude: precisa de internet para abrir. Para instalar, publique a pasta do app em um endereço seu (o arquivo LEIA-ME explica) e siga os passos por lá.</p>';return}
  const n=nativo(),i=instalado();
  c.innerHTML=`${n?'':i?'<p><b>Instalado.</b> O app está na sua tela inicial.</p>':`<p><b>Instalar no iPhone</b></p>${passos()}`}${temSW?'<div><p><b>Sem internet</b></p><p id="swt" role="status">Conferindo…</p></div><button class="btn sec" id="swb">Procurar versão nova</button>':''}
   <div><p><b>Seus registros</b></p><p>Eles existem só neste aparelho. ${n?'Apagar o app apaga tudo.':i?'Apagar o ícone do app apaga tudo.':'No navegador, sem instalar, o iPhone pode apagar os registros se você passar dias sem abrir. Limpar os dados do Safari também apaga.'} ${n?'':firme?'Este aparelho aceitou guardar os dados por mais tempo, mas isso não substitui o backup.':'Este aparelho não garantiu guardar os dados se faltar espaço.'} O backup é a única cópia de segurança.</p></div>
   <div><p><b>Som e tela</b></p><p>Com o iPhone no silencioso, os bipes não tocam: ligue o som na lateral, ou no Centro de Controle, e aumente o volume.</p><p>A tela fica acesa durante treino, cardio e alongamento. Se ela apagar, desligue o Modo Pouca Energia. Cronômetros seguem o relógio: mesmo com o app fechado, o tempo continua certo.</p></div>`;
  if(temSW){const t=$('#swt',c),b=$('#swb',c),pinta=async()=>{const r=await estado();t.textContent=r&&r.uso&&!r.falta?`O app está guardado neste aparelho e abre no modo avião. Versão ${r.uso}.`:'O app ainda não terminou de se guardar neste aparelho. Deixe aberto com internet por um minuto.';if(r&&r.pronta){t.textContent='Há uma versão nova já baixada. Seus dados ficam como estão.';b.textContent='Atualizar agora'}};
    b.onclick=async()=>{if(sw&&sw.pronta)return atualiza();b.disabled=true;t.textContent='Procurando…';const r=await procura(true);await pinta();b.disabled=false;if(r==='sem')t.textContent='Não consegui procurar. Confira a internet.';else if(r==='igual')t.textContent+=' É a mais nova.'};pinta()}}

/* ---------- primeira tela: trazer os dados de outro lugar ---------- */
function primeira(){const c=$('body>.cria');if(!c||$('.cria-ios',c)||!A)return;const d=doc.createElement('div');d.className='cria-ios';
  d.innerHTML=`${safari()?'<button type="button" class="lk" data-i>Instale na Tela de Início antes de começar</button>':''}<button type="button" class="lk" data-t>Já uso o V: trazer meus dados</button>`;
  d.onclick=e=>{if(e.target.closest('[data-i]'))guiaInstalar();else if(e.target.closest('[data-t]'))A.abre('<h2>Trazer meus dados</h2><p>No lugar onde você já usa o V, abra <b>Ajustes</b>, <b>Backup</b> e salve o arquivo ou copie o texto. Depois escolha o arquivo aqui, ou cole o texto.</p><div class="f"><label for="rb_">Backup</label><textarea id="rb_" placeholder="Cole aqui o texto do backup"></textarea></div><button class="btn" data-a="restaura">Restaurar backup</button><button class="btn sec" data-fecha>Voltar</button>')};c.append(d)}

/* ---------- tela de abertura para aparelho fora da lista de ferramentas/abertura.py ---------- */
function abertura(){if(EMB||nativo()||!maca())return;if($$('link[rel=apple-touch-startup-image]').some(l=>l.media&&midia(l.media)))return;
  try{const d=devicePixelRatio||2,c=doc.createElement('canvas'),g=c.getContext('2d'),de=midia('(orientation: landscape)')!==(screen.width>screen.height),w=(de?screen.height:screen.width)*d,h=(de?screen.width:screen.height)*d;c.width=w;c.height=h;g.fillStyle='#04090b';g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.scale(2.1*d,2.1*d);g.translate(-16,-16.8);g.fillStyle='#64e6f6';for(const p of[[[2,4],[10.2,4],[17.2,21.2],[13.4,29.5]],[[30,4],[22.6,4],[17.3,16.6],[20.6,24.8]]]){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()}
    const l=doc.createElement('link');l.rel='apple-touch-startup-image';l.href=c.toDataURL('image/png');doc.head.append(l)}catch(e){}}

/* ---------- pausa e volta do sistema ---------- */
let pulso=Date.now(),voltaEm=0;setInterval(()=>{const n=Date.now();if(n-pulso>3500)voltaEm=n;pulso=n},1000);
/* o app esteve congelado? Então o que venceu nesse meio-tempo não apita agora, tudo de uma vez */
const congelou=()=>Date.now()-pulso>3500||Date.now()-voltaEm<700;

/* ---------- voz ---------- */
let vozes=null,fT=0,falou=0;const fala_=window.speechSynthesis||null;
if(fala_&&fala_.addEventListener)fala_.addEventListener('voiceschanged',()=>{vozes=null});
function escolheVoz(){if(vozes)return vozes;const l=fala_.getVoices()||[],br=l.filter(v=>/^pt[-_]BR/i.test(v.lang));vozes=br.find(v=>/premium|enhanced|aprimorad/i.test(v.name+v.voiceURI))||br.find(v=>v.localService)||br[0]||l.find(v=>/^pt/i.test(v.lang))||null;return vozes}
function fala(t){if(!fala_||!t)return;clearTimeout(fT);const diz=()=>{try{const u=new SpeechSynthesisUtterance(t),v=escolheVoz();u.lang='pt-BR';if(v)u.voice=v;u.rate=1.02;if(fala_.paused)fala_.resume();fala_.speak(u)}catch(e){}};
  /* no WebKit antigo, cancel() engolia a fala pedida logo depois: só cancela se houver o que calar, e espera um instante */
  const ha=Date.now()-falou;falou=Date.now();try{if(fala_.speaking||fala_.pending)fala_.cancel();else if(ha>15e3)return diz()}catch(e){}fT=setTimeout(diz,90)}

/* ---------- ponte com o app nativo (Capacitor, em ios-nativo/) ---------- */
const uu=n=>`0000${n}-0000-1000-8000-00805f9b34fb`,FCS=uu('180d'),FCC=uu('2a37');
const bytes=h=>{const b=String(h||'').match(/[0-9a-f]{2}/gi);return b?new DataView(Uint8Array.from(b,x=>parseInt(x,16)).buffer):null};
const erro=(n,m)=>Object.assign(new Error(m),{name:n});
/* o plugin de Bluetooth com a mesma cara de navigator.bluetooth: app.js usa um caminho só */
function bluetooth(){const B=peca('BluetoothLe');if(!B)return nav.bluetooth||null;
  return{async requestDevice(o){try{await B.initialize({})}catch(e){throw erro('NotAllowedError','Libere o Bluetooth para o Projeto V nos Ajustes do iPhone.')}
    try{await B.setDisplayStrings({scanning:'Procurando…',cancel:'Cancelar',availableDevices:'Aparelhos por perto',noDeviceFound:'Nenhum aparelho encontrado'})}catch(e){}
    let r;try{r=await B.requestDevice(o&&o.acceptAllDevices?{optionalServices:[FCS]}:{services:[FCS]})}catch(e){throw erro(/cancel|not found/i.test(e&&e.message)?'NotFoundError':'NetworkError',e&&e.message)}return aparelho(B,r)}}}
function aparelho(B,r){const id=r.deviceId,d=new EventTarget(),c=new EventTarget();let caiu=0,chega=0;d.id=id;d.name=r.name;
  c.startNotifications=async()=>{if(!chega){chega=1;await B.addListener(`notification|${id}|${FCS}|${FCC}`,e=>{c.value=bytes(e&&e.value);if(c.value)c.dispatchEvent(new Event('characteristicvaluechanged'))})}await B.startNotifications({deviceId:id,service:FCS,characteristic:FCC})};
  d.gatt={connected:false,async connect(){if(!caiu){caiu=1;await B.addListener('disconnected|'+id,()=>{d.gatt.connected=false;d.dispatchEvent(new Event('gattserverdisconnected'))})}try{await B.connect({deviceId:id})}catch(e){throw erro('NetworkError',e&&e.message)}d.gatt.connected=true;return{getPrimaryService:async()=>({getCharacteristic:async()=>c})}},
    disconnect(){d.gatt.connected=false;Promise.resolve(B.disconnect({deviceId:id})).catch(()=>{})}};return d}
/* batimentos do app Saúde, no mesmo texto que o Atalho gera */
async function saude(){const H=peca('Health');if(!H)return;try{const d=await H.isAvailable();if(d&&d.available===false)return A.toast('O app Saúde não está disponível neste aparelho.');await H.requestAuthorization({read:['heartRate'],write:[]});
    const r=await H.readSamples({dataType:'heartRate',startDate:new Date(Date.now()-3*DIA).toISOString(),endDate:new Date().toISOString(),limit:5000,ascending:false}),l=(r&&r.samples||[]).filter(x=>isFinite(x.value)&&Date.parse(x.startDate)).map(x=>new Date(x.startDate).toISOString().slice(0,19)+'Z | '+Math.round(x.value));
    if(!l.length)return A.toast('Nada para ler. No app Saúde, toque na sua foto, em Apps e em Projeto V, e libere Frequência cardíaca.');A.importa(l.join('\n'))}catch(e){A.toast('O app Saúde não respondeu. Tente de novo.')}}
/* lembretes: o mesmo arquivo de calendário vira notificação do iPhone (limite do sistema: 64 marcadas) */
function eventos(ics){return String(ics).split('BEGIN:VEVENT').slice(1).map(v=>{const g=k=>(v.match(new RegExp('^'+k+'[^:\\r\\n]*:(.*)$','m'))||[])[1],d=(g('DTSTART')||'').match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/);return d&&{t:(g('SUMMARY')||'').trim().replace(/^V: /,''),dia:/DAILY/.test(g('RRULE')||''),q:new Date(+d[1],d[2]-1,+d[3],+d[4],+d[5]).getTime()}}).filter(Boolean)}
async function marca(ev,pergunta){const N_=peca('LocalNotifications');if(!N_)return false;if(pergunta){const p=await N_.requestPermissions();if(!p||p.display!=='granted'){A.toast('Sem permissão para avisar. Libere em Ajustes do iPhone, Notificações, Projeto V.');return false}}
  const velhas=await N_.getPending();if(velhas&&velhas.notifications&&velhas.notifications.length)await N_.cancel({notifications:velhas.notifications.map(n=>({id:n.id}))});
  const l=ev.filter(e=>e.dia||e.q>Date.now()).sort((a,b)=>b.dia-a.dia||a.q-b.q).slice(0,60);
  if(l.length)await N_.schedule({notifications:l.map((e,i)=>{const d=new Date(e.q);return{id:1000+i,title:'Projeto V',body:e.t[0].toUpperCase()+e.t.slice(1),schedule:e.dia?{on:{hour:d.getHours(),minute:d.getMinutes()}}:{at:d}}})});return l.length}
async function lembra(ics){const ev=eventos(ics);try{const n=await marca(ev,true);if(n===false)return;poe({lemb:ev});A.toast(n?`${n} lembretes marcados neste iPhone.`:'Nenhum lembrete para marcar.')}catch(e){A.toast('Não consegui marcar os lembretes.')}}
function relembra(){const l=le().lemb;if(peca('LocalNotifications')&&Array.isArray(l)&&l.some(e=>!e.dia))marca(l).catch(()=>{})}
/* arquivo no app nativo: grava no temporário e abre a folha de compartilhar */
async function compartilha(nome,txt){const F=peca('Filesystem'),H=peca('Share');if(!F||!H)return false;const r=await F.writeFile({path:nome,data:txt,directory:'CACHE',encoding:'utf8'});try{await H.share({files:[r.uri]});return true}catch(e){if(/cancel/i.test(e&&e.message))return null;throw e}}
const acesa=on=>{const K=peca('KeepAwake');if(!K)return false;Promise.resolve(on?K.keepAwake():K.allowSleep()).catch(()=>{});return true};

/* ---------- entrada ---------- */
function volta(){letra();procura();setTimeout(()=>{if(A.S().perfil){vejaBackup();vejaInstalar();arruma()}},1500)}
function liga(x){A=x;if(temHist){try{history.scrollRestoration='manual';if(history.state&&history.state.pv)history.replaceState(null,'')}catch(e){}addEventListener('popstate',voltou)}
  new MutationObserver(()=>{camadas();primeira()}).observe(doc.body,{childList:true});camadas();primeira();letra();
  addEventListener('keydown',e=>{if(e.key==='Tab')R.classList.add('tecla')});addEventListener('pointerdown',()=>R.classList.remove('tecla'),true);
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)volta();else try{if(fala_)fala_.cancel()}catch(e){}});
  setTimeout(()=>{ligaSW();abertura();if(A.S().perfil){firma();relembra()}},300);
  setTimeout(()=>{if(A.S().perfil){vejaBackup();vejaInstalar()}},5000)}
return{liga,arruma,ajuda,anuncia,congelou,fala,bluetooth,entrega:compartilha,lembra,saude,acesa,nativo,instalado,atualiza,procura,get sw(){return sw},_:{aplicaLetra,mede,eventos,safari,abertas,arruma,vejaInstalar,vejaBackup}}
})();
