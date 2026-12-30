/* ---------- TOQUE E MOVIMENTO ---------- */
/* Folhas que seguem o dedo, entrada e saída de telas e números que mudam. Entra dentro de app.js, antes de telas.js. */
/* número do treino trocado no lugar, com um empurrão na direção da mudança. Refazer o painel apagaria o aperto do botão */
function poeNum(id,v,d){const i=$('#'+id);if(!i)return;i.value=typeof v==='number'?fmt(v):v;if(!parado&&i.animate)i.animate([{transform:`translateY(${d*-9}px)`,opacity:.45},{transform:'none',opacity:1}],{duration:160,easing:'cubic-bezier(.22,.8,.24,1)'})}
/* músculo alvo acende um pouco a cada série feita. ja: sem passagem, ao entrar na tela */
let tqAc=0;function acende(x,ja){if(!av||!x)return;const e=EXI[x.id],M=window.BODY.mus,ids=e.prim.map(m=>M.indexOf(m)).filter(i=>i>=0),alvo=.34+.66*Math.min(1,x.sets.length/x.n),de=ids.map(i=>av.H[i]),t0=performance.now(),n=++tqAc;
  if(ja||parado){for(const i of ids)av.H[i]=alvo;return}
  /* passa um pouco do ponto e assenta: a série feita dá um clarão no músculo */
  const p=()=>{if(n!==tqAc||!av)return;const k=Math.min(1,(performance.now()-t0)/900),v=1-(1-k)**3,c=Math.sin(k*Math.PI)*.55;ids.forEach((i,j)=>av.H[i]=de[j]+(alvo-de[j])*v+c);if(k<1)requestAnimationFrame(p)};p()}
/* qual lado a câmera mostra: marca o botão, também depois de girar com o dedo */
function marcaVista(az){if(!av)return;const a=((az==null?av.home.az:az)%360+360)%360,v=a<45||a>=315?0:a>=135&&a<225?180:90;for(const b of $$('.vw [data-a=vista]'))b.setAttribute('aria-pressed',+b.dataset.v===v)}
cv.addEventListener('pointerup',()=>marcaVista(av&&av.cam.az));cv.addEventListener('keyup',()=>marcaVista(av&&av.cam.az));
/* ---------- mola: quadros prontos para o compositor ----------
   d: distância até o destino, v: velocidade do dedo (px/ms), w: força (1/ms), z: amortecimento (1 = sem passar do ponto) */
function tqMola(d,v,w,z){const o=[],f=Math.min(.6,Math.abs(d)*.002+.0005),u=w*Math.sqrt(Math.max(1e-6,1-z*z));for(let t=0;t<700;t+=1e3/60){const e=Math.exp(-z*w*t),x=z>=1?(d+(v+w*d)*t)*e:e*(d*Math.cos(u*t)+(v+z*w*d)/u*Math.sin(u*t));o.push(x);if(t>90&&Math.abs(x)<f&&Math.abs(x-o[o.length-2])<f)break}o[o.length-1]=0;return o}
const tqMs=n=>Math.round((n-1)*1e3/60);
/* leva um elemento de "de" até "ate" (px, no eixo) e devolve quanto dura. Quem estava em movimento para onde está */
function tqAnda(el,de,ate,v,eixo,w,z){const q=x=>`translate${eixo||'Y'}(${x.toFixed(1)}px)`;if(el._a)el._a.cancel();el.style.transform=ate?q(ate):'';if(parado||!el.animate)return 0;const l=tqMola(de-ate,v||0,w||.02,z||1),ms=tqMs(l.length),a=el._a=el.animate(l.map(x=>({transform:q(x+ate)})),{duration:ms,easing:'linear'});a.onfinish=()=>{if(el._a===a)el._a=null};return ms}
const tqOnde=(el,x)=>{const m=new DOMMatrix(getComputedStyle(el).transform);return x?m.m41:m.m42};
const tqVeu=(el,de,ate,ms)=>{if(!el)return;if(el._a)el._a.cancel();el.style.opacity=ate;if(!parado&&ms&&el.animate)el._a=el.animate([{opacity:de},{opacity:ate}],{duration:ms,easing:'ease-out'})};
/* velocidade do dedo nos últimos 80 ms */
const tqVel=h=>{const u=h[h.length-1],p=h.find(x=>u[0]-x[0]<=80)||u;return u[0]-p[0]>4?(u[1]-p[1])/(u[0]-p[0]):0};

/* ---------- folha que segue o dedo ----------
   Arrasta pela alça e pelo conteúdo, quando ele está no topo e o dedo desce. Fecha por distância (30% da altura) ou por
   velocidade (0,5 px/ms), e continua na velocidade em que foi solta. No meio do caminho dá para pegar de novo. */
let tqFim=0;
function tqFolha(f){
  const w=$('.win',f),g=$('.pega',f),veu=$('.veu',f),larga_=()=>innerWidth>=700;let H=1,y=0,y0=null,c0=0,hist=[],cand=null,mexeu=false;
  const poe=v=>{y=Math.max(0,v);w.style.transform=`translateY(${y}px)`;veu.style.opacity=1-Math.min(1,y/H)*.9};
  const pega=(cy,t)=>{H=w.offsetHeight||1;const at=Math.max(0,tqOnde(w));if(w._a)w._a.cancel();w._a=null;if(veu._a)veu._a.cancel();y0=cy-at;c0=cy;hist=[[t,cy]];mexeu=false;poe(at)};
  const move=(cy,t)=>{if(Math.abs(cy-y0-y)>3)mexeu=true;hist.push([t,cy]);if(hist.length>12)hist.shift();poe(cy-y0)};
  const solta=t=>{if(y0==null)return;y0=null;const u=hist[hist.length-1][1];hist.push([t,u]);const v=tqVel(hist);if(u-c0>6&&(v>.5||y>H*.3&&v>-.3)){tqFim=Math.max(0,v);fecha();return}tqVeu(veu,1-y/H*.9,1,tqAnda(w,y,0,v,'Y',.02,.84))};
  /* todas as caixas que rolam, do toque até a folha, precisam estar no topo */
  const topo=e=>{for(let c=e;c&&c!==w;c=c.parentElement)if(c.scrollTop>0)return false;return true};
  w.addEventListener('touchstart',e=>{const t=e.touches[0];if(e.touches.length>1){cand=null;return}if(e.target.closest('.pega')||w._a){pega(t.clientY,e.timeStamp);cand=null;return}cand=e.target.closest('input,textarea,select,canvas')?null:[t.clientX,t.clientY,e.target]},{passive:true});
  w.addEventListener('touchmove',e=>{const t=e.touches[0];if(y0==null&&cand){const dx=t.clientX-cand[0],dy=t.clientY-cand[1];if(Math.abs(dx)<5&&Math.abs(dy)<5)return;if(dy>Math.abs(dx)*1.2&&topo(cand[2])&&e.cancelable)pega(cand[1]+5,e.timeStamp);cand=null}
    if(y0!=null){if(e.cancelable)e.preventDefault();move(t.clientY,e.timeStamp)}},{passive:false});
  for(const k of['touchend','touchcancel'])w.addEventListener(k,e=>{cand=null;solta(e.timeStamp)});
  /* mouse: só pela alça */
  g.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;pega(e.clientY,e.timeStamp);g.setPointerCapture(e.pointerId)});g.addEventListener('pointermove',e=>{if(y0!=null&&e.pointerType!=='touch')move(e.clientY,e.timeStamp)});
  for(const k of['pointerup','pointercancel'])g.addEventListener(k,e=>{if(e.pointerType!=='touch')solta(e.timeStamp)});
  /* o clique que o navegador manda depois de arrastar não pode fechar a folha que voltou */
  g.addEventListener('click',e=>{if(mexeu){mexeu=false;e.stopPropagation()}},true);
  /* entrada: sobe com mola; em tela larga a folha é uma janela no meio */
  if(!parado&&w.animate){const l=tqMola(larga_()?5:100,0,.019,.86),a=w._a=w.animate(l.map(x=>({transform:`translateY(${x.toFixed(2)}%)`})),{duration:tqMs(l.length),easing:'linear'});/* em %: a conversa muda de altura logo depois de abrir */a.onfinish=()=>{if(w._a===a)w._a=null};tqVeu(larga_()?f:veu,0,1,220)}
}
/* saída: devolve quanto esperar para tirar a folha */
function tqSai(f){const v=tqFim;tqFim=0;if(parado)return 0;const w=$('.win',f),L_=innerWidth>=700,H=L_?60:w.offsetHeight+20,y=Math.max(0,tqOnde(w)),ms=Math.min(290,tqAnda(w,y,H,v,'Y',.021,1));tqVeu(L_?f:$('.veu',f),L_?1:1-Math.min(1,y/H)*.9,0,Math.min(200,ms));return ms}

/* ---------- telas cheias ---------- */
/* a tela que sai vira um retrato por cima da página enquanto some; a página de baixo já responde.
   q: 'fica' = outra tela cheia vai entrar por cima; 'ja' = some na hora */
let tqX=null;
function tqRetrato(c,q){if(parado||q==='ja'){c.remove();return}
  if(c.contains(cv)&&av&&av.ok)try{av.draw();const r=document.createElement('canvas');r.width=cv.clientWidth;r.height=cv.clientHeight;r.getContext('2d').drawImage(cv,0,0,r.width,r.height);cv.before(r)}catch(e){}
  $$('[id]',c).forEach(x=>x.removeAttribute('id'));c.removeAttribute('id');c.classList.remove('full');c.classList.add('retrato');c.inert=true;const x=tqX;tqX=null;let ms=260;
  if(x)ms=Math.min(320,tqAnda(c,x[0],innerWidth,x[1],'X',.022,1));else if(q!=='fica'){const i=c.firstElementChild;i.animate([{transform:'none',opacity:1},{transform:'translateY(18px)',opacity:0}],{duration:110,easing:'ease-in',fill:'forwards'});c.animate([{opacity:1},{opacity:1,offset:.35},{opacity:0}],{duration:220,fill:'forwards'});ms=220}
  setTimeout(()=>c.remove(),ms)}
/* arrasto da borda esquerda, onde o sistema não faz: dentro do Claude e no app nativo */
if(EMBUTIDO||IOS.nativo()){let x0=null,y0=0,x=0,h=[],on=false;
  document.addEventListener('touchstart',e=>{const t=e.touches[0];x0=null;if(e.touches.length>1||!cheia||folha||t.clientX>26)return;x0=t.clientX;y0=t.clientY;x=0;on=false;h=[[e.timeStamp,x0]]},{passive:true});
  document.addEventListener('touchmove',e=>{if(x0==null||!cheia)return;const t=e.touches[0];x=Math.max(0,t.clientX-x0);if(!on){if(Math.abs(t.clientY-y0)>12&&x<12){x0=null;return}if(x<8)return;on=true}if(e.cancelable)e.preventDefault();h.push([e.timeStamp,t.clientX]);if(h.length>12)h.shift();cheia.style.animation='none';cheia.style.transform=`translateX(${x}px)`},{passive:false});
  for(const k of['touchend','touchcancel'])document.addEventListener(k,e=>{if(x0==null||!on||!cheia){x0=null;return}x0=null;const c=cheia,v=tqVel(h),b=$('.top .ico[data-a]',c),vai_=(x>innerWidth*.35&&v>-.3||v>.5)&&b;if(vai_&&b.dataset.a==='volta'){tqX=[x,Math.max(0,v)];b.click();return}tqAnda(c,x,0,v,'X',.02,1);if(vai_)b.click()})}
/* da lista ao exercício: a miniatura cresce até virar o palco, e na volta retorna ao lugar dela */
let tqMini=null;
const tqR=e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth?r:null};
function tqPega(b){tqMini=null;const i=b&&$('.mini',b),r=i&&i.src&&tqR(i);if(r&&!parado)tqMini={src:i.src,r,s:`[data-a="${b.dataset.a}"][data-id="${b.dataset.id}"] .mini`}}
function tqVoa(src,a,b,ida){const i=document.createElement('img'),l=Math.min(b.width,b.height),m=ida?l:Math.max(a.width,1),X=r=>r.left+r.width/2,Y=r=>r.top+r.height/2,P=ida?b:a,O=ida?a:b,s=(ida?a.width:b.width)/m;i.className='mini voo';i.alt='';i.src=src;i.style.cssText=`width:${m}px;height:${m}px;left:${X(P)-m/2}px;top:${Y(P)-m/2}px`;document.body.append(i);
  const longe={transform:`translate(${X(O)-X(P)}px,${Y(O)-Y(P)}px) scale(${s})`,opacity:1},perto={transform:'none',opacity:1};i.animate(ida?[longe,{...perto,offset:.7},{transform:'none',opacity:0}]:[perto,longe],{duration:ida?380:260,easing:'cubic-bezier(.22,.8,.24,1)'}).onfinish=()=>i.remove()}
function tqCresce(box){const m=tqMini;if(!m||!box)return;const r=box.getBoundingClientRect();tqVoa(m.src,m.r,r,true)}
function tqVolta(){const m=tqX?null:tqMini,p=cheia&&$('.av',cheia);tqMini=null;const r=m&&p&&tqR(p);A.volta_();if(!r)return;const i=$('#m '+m.s),d=i&&tqR(i);if(d){const l=Math.min(r.width,r.height);tqVoa(m.src,{left:r.left+(r.width-l)/2,top:r.top+(r.height-l)/2,width:l,height:l},d,false)}}

/* ---------- o orbe é um só: sai da barra, vira o topo da conversa e volta ---------- */
const tqOrbe=()=>{const o=cheia?$('.bvt .orbe',cheia):$('nav .bv .orbe');return o&&tqR(o)?o:null};
function tqOrbeAnda(o,de,ate,fim){const n=o.cloneNode(true),l=tqMola(1,0,.019,.86);n.classList.remove('foi');n.classList.add('voo');n.style.cssText=`--t:${ate.width}px;left:${ate.left}px;top:${ate.top}px`;document.body.append(n);const dx=de.left+de.width/2-ate.left-ate.width/2,dy=de.top+de.height/2-ate.top-ate.height/2,s=de.width/ate.width-1;
  n.animate(l.map(k=>({transform:`translate(${(dx*k).toFixed(1)}px,${(dy*k).toFixed(1)}px) scale(${(1+s*k).toFixed(3)})`})),{duration:tqMs(l.length),easing:'linear'}).onfinish=()=>{n.remove();fim()}}
function tqOrbeEntra(f){const a=tqOrbe(),b=$('.iat .orbe',f);if(!a||!b)return;a.classList.add('foi');f._o=a;if(parado)return;const w=$('.win',f),y=tqOnde(w),r=b.getBoundingClientRect();b.style.opacity=0;tqOrbeAnda(a,a.getBoundingClientRect(),{left:r.left,top:r.top-y,width:r.width,height:r.height},()=>b.style.opacity='')}
function tqOrbeSai(f){const a=f._o,b=$('.iat .orbe',f);if(!a)return;const r=b&&tqR(b);if(parado||!r||!a.isConnected||!tqR(a)){a.classList.remove('foi');return}b.style.opacity=0;tqOrbeAnda(a,r,a.getBoundingClientRect(),()=>a.classList.remove('foi'))}

/* ---------- tela que atualiza sem pular ---------- */
/* números contam do último valor mostrado até o novo; na primeira vez, de zero */
const tqN={};
function conta(r){for(const e of $$('[data-n]',r)){const f=e.dataset.f==='L'?fL:inteiro,a=+e.dataset.n,k=e.dataset.m,de=k&&k in tqN?tqN[k]:0;e._de=de;if(parado||de===a){e.textContent=f(a);continue}
    const t0=performance.now(),p=()=>{const q=Math.min(1,(performance.now()-t0)/700);e.textContent=f(de+(a-de)*(1-(1-q)**3));if(q<1&&e.isConnected)requestAnimationFrame(p)};p()}
  for(const e of $$('[data-n][data-m]',r))if(e.dataset.m)tqN[e.dataset.m]=+e.dataset.n}
const tqVar=e=>e.matches('.med')?[$('.ar',e),'--q']:[e,'--v'];
/* antes de refazer a tela: anota anéis, barras, fileiras roladas, o que estava aberto e a altura da página */
function tqGuarda(m){const v={};for(const e of $$('[data-m]',m)){const[a,k]=tqVar(e);if(!e.dataset.n&&a)v[e.dataset.m]=a.style.getPropertyValue(k)}return{v,y:scrollY,s:$$('.fita,.tags',m).map(x=>x.scrollLeft),d:$$('details',m).map(x=>x.open)}}
function tqRepoe(m,g){const d=$$('details',m),s=$$('.fita,.tags',m);if(d.length===g.d.length)d.forEach((x,i)=>x.open=g.d[i]);if(s.length===g.s.length)s.forEach((x,i)=>{if(g.s[i])x.scrollLeft=g.s[i]});if(scrollY!==g.y)scrollTo(0,g.y);
  const l=[];for(const e of $$('[data-m]',m)){const de=g.v[e.dataset.m];if(e.dataset.n||de==null)continue;const[a,k]=tqVar(e),n=a.style.getPropertyValue(k);if(n!==de){a.style.transition='none';a.style.setProperty(k,de);l.push([a,k,n])}}
  if(l.length){void m.offsetWidth;for(const[a,k,n]of l){a.style.transition='';a.style.setProperty(k,n)}}conta(m)}
