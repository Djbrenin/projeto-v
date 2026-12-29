/* Guarda o app inteiro no aparelho para funcionar sem internet. Mude a versão ao trocar qualquer arquivo. */
const V='projetov-VERSAO';
const ARQ=['./','index.html','style.css','body.js','engine.js','poses.js','poses_vida.js','poses_alo.js','alim.js','data.js','logic.js','nutri.js','escala.js','along.js','guia.js','ia_base.js','ia.js','ios.js','app.js','malha.js','thumbs.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^(projetov|forja)-/.test(x)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).catch(()=>r.mode==='navigate'?caches.match('index.html'):Response.error())))});
