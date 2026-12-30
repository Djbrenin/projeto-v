/* Guarda o app inteiro no aparelho para funcionar sem internet.
   A construção troca VERSAO e SOMAS sozinha: não precisa editar nada aqui.
   Regras:
   1. Uma versão só entra inteira e conferida (soma de cada arquivo). Faltou um arquivo ou veio de outra versão: nada muda.
   2. O app segue abrindo a versão em uso até a pessoa tocar em Atualizar. Nunca mistura arquivos de duas versões.
   3. Se o iPhone apagar parte do que foi guardado, conserta pela internet; sem internet, avisa. */
const V='projetov-VERSAO';
const ARQ=['./','index.html','style.css','body.js','engine.js','poses.js','poses_vida.js','poses_alo.js','alim.js','data.js','logic.js','nutri.js','escala.js','along.js','guia.js','ia_base.js','ia.js','ia_faz.js','ios.js','app.js','malha.js','thumbs.js','manifest.webmanifest','creditos.txt','icon-180.png','icon-192.png','icon-512.png'];
const SOMAS={/*SOMAS*/};
const MARCA='em-uso';/* esta entrada, com a lista de arquivos, diz qual versão está em uso */
const nosso=k=>/^(projetov|forja)-/.test(k),url=u=>new URL(u,self.registration.scope).href;
const soma=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('');
/* a página pode chegar com um trecho a mais, posto pela hospedagem: aí vale a marca de versão que a construção escreveu nela */
const daqui=b=>new TextDecoder().decode(b).includes(`name="versao" content="${V.slice(9)}"`);
/* baixa um arquivo e confere. A primeira tentativa aproveita o que o navegador acabou de baixar */
async function baixa(u){const certo=SOMAS[u==='./'?'index.html':u];
  for(const cache of['default','reload','no-store']){const r=await fetch(url(u),{cache}).catch(()=>null);if(!r||!r.ok)continue;
    const b=await r.arrayBuffer();if(certo&&await soma(b)!==certo&&!(certo===SOMAS['index.html']&&daqui(b)))continue;
    /* resposta nova: o Safari recusa abrir página guardada que veio de um redirecionamento */
    return new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}})}
  throw new Error('não baixou: '+u)}
async function guarda(){const l=await Promise.all(ARQ.map(async u=>[u,await baixa(u)])),c=await caches.open(V);await Promise.all(l.map(([u,r])=>c.put(url(u),r)))}
const marca=async()=>(await caches.open(V)).put(url(MARCA),new Response(JSON.stringify(ARQ)));
/* a versão em uso: {k: nome, c: cache, falta: [arquivos que sumiram]} */
let quem='';/* nome da versão em uso, para não procurar a cada arquivo */
async function emUso(){for(const k of await caches.keys()){if(!nosso(k))continue;const c=await caches.open(k),m=await c.match(url(MARCA));if(!m)continue;const l=await m.json().catch(()=>ARQ),t=new Set((await c.keys()).map(r=>r.url));quem=k;return{k,c,falta:l.filter(u=>!t.has(url(u)))}}quem='';return null}
async function inteira(){if(!await caches.has(V))return false;const t=new Set((await(await caches.open(V)).keys()).map(r=>r.url));return ARQ.every(u=>t.has(url(u)))}
async function assume(){await marca();quem=V;for(const k of await caches.keys())if(nosso(k)&&k!==V)await caches.delete(k)}
const avisa=async t=>{for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage({t})};

self.addEventListener('install',e=>e.waitUntil((async()=>{const u=await emUso(),solto=(await caches.keys()).some(nosso);
  try{await guarda()}catch(x){if(!u||u.k!==V)await caches.delete(V);throw x}
  /* com uma versão marcada em uso, assumir o posto é seguro: ela continua sendo servida até a pessoa trocar.
     Sem marca e com cache antigo, é o app de antes desta regra: espera fechar */
  if(u||(self.registration.active&&!solto))await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const u=await emUso();
  if(!u||u.k===V)await assume();
  else for(const k of await caches.keys())if(nosso(k)&&k!==V&&k!==u.k)await caches.delete(k);
  await self.clients.claim();if(u&&u.k!==V)await avisa('pronta')})()));
self.addEventListener('message',e=>{const p=e.ports&&e.ports[0],t=e.data&&e.data.t;if(!p)return;e.waitUntil((async()=>{
  if(t==='estado'){const u=await emUso();return p.postMessage({uso:u&&u.k.slice(9),nova:V.slice(9),pronta:!!u&&u.k!==V&&await inteira(),falta:u?u.falta.length:ARQ.length})}
  if(t==='aplica'){try{if(!await inteira())await guarda();await assume();p.postMessage({ok:true});avisa('trocou')}catch(x){p.postMessage({ok:false})}return}
  if(t==='conserta'){const u=await emUso();try{if(!u||u.falta.length){await guarda();await assume()}p.postMessage({ok:true})}catch(x){p.postMessage({ok:false})}}
})().catch(()=>p.postMessage(null)))});

const direto=new Set();/* janelas que estão abrindo tudo pela internet, para não misturar versões */
const SEM=`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Projeto V</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:28px;background:#04090b;color:#dff6fb;font:500 18px/1.45 system-ui,sans-serif"><h1 style="font-size:24px;margin:0">O app precisa baixar de novo</h1><p style="margin:0">O aparelho apagou os arquivos do app para liberar espaço. Conecte à internet uma vez e abra de novo. Isso não apaga os seus registros.</p><button onclick="location.reload()" style="font:600 18px system-ui;padding:14px;border:0;border-radius:14px;background:#45dcf2;color:#021318">Tentar de novo</button>`;
async function pagina(e){const id=e.resultingClientId;let u=await emUso();
  if((!u||u.falta.length)&&await inteira()){await assume();u=await emUso()}
  if(u&&!u.falta.length){const h=await u.c.match(url('index.html'));if(h)return h}
  /* sumiu algum arquivo: abre tudo pela internet, sem esperar baixar de novo, e a página pede o conserto depois.
     A sobra sai do caminho para nenhum arquivo velho entrar no meio */
  const r=await fetch(e.request).catch(()=>null);if(!r||!r.ok)return new Response(SEM,{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
  if(id)direto.add(id);if(u){quem='';await caches.delete(u.k)}return r}
async function arquivo(e){if(direto.has(e.clientId))return fetch(e.request);if(!quem)await emUso();const h=quem&&await(await caches.open(quem)).match(e.request,{ignoreSearch:true});return h||fetch(e.request).catch(()=>Response.error())}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const c=url(new URL(r.url).pathname).slice(url('./').length);
  if(r.mode==='navigate'){if(c===''||c==='index.html')e.respondWith(pagina(e));return}
  if(ARQ.includes(c))e.respondWith(arquivo(e))});
