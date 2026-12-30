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
