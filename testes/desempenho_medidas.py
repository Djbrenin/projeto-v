"""Desempenho no navegador: abertura, avatar coberto, pintura contínua, perda do contexto gráfico e tamanho da entrega.

    python3 testes/desempenho_medidas.py            confere os tetos de testes/desempenho_tetos.json
    python3 testes/desempenho_medidas.py --json     só mede (PROJETOV_ENTREGA=/outra/entrega compara outra versão)

O WebGL daqui é por software: o tempo da placa de vídeo do iPhone não aparece. Por isso contamos quadros e desenhos pedidos, não quadros por segundo."""
import os,statistics
from comum import *
from playwright.sync_api import sync_playwright
SO='--json' in sys.argv; VEZES=5
TETO={} if SO else json.loads((pathlib.Path(__file__).parent/'desempenho_tetos.json').read_text(encoding='utf-8'))['navegador']
# conta desenhos do WebGL e anota os instantes da abertura
OLHO="""(()=>{const w=window.__m={des:0,quadros:0,longas:[]};const P=WebGL2RenderingContext.prototype;for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const f=P[k];P[k]=function(){w.des++;if(w.des===1)w.prim=performance.now();return f.apply(this,arguments)}}
 try{new PerformanceObserver(l=>{for(const e of l.getEntries())w.longas.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})}catch(e){}
 const ve=()=>{if(!w.tela&&document.querySelector('#m .nome h2')){w.montada=performance.now();requestAnimationFrame(()=>setTimeout(()=>w.tela=performance.now(),0));return}if(!w.montada)requestAnimationFrame(ve)};requestAnimationFrame(ve);
 const av=()=>{const a=window.PV&&PV.av;if(a&&a.pronto===1&&w.des){w.avatar=performance.now();return}setTimeout(av,15)};setTimeout(av,0)})()"""
def pessoa(): 
    s=estado(None); s['perfil']={**PERF,'turno':'dia'}; s['perfil'].pop('escala',None); s['diario']={hojek():dict(check=dict(sono=7,dor=0,energia=4))}; return s
def quadros(pg,ms):
    return pg.evaluate("ms=>new Promise(r=>{const a=__m.des;setTimeout(()=>r(__m.des-a),ms)})",ms)
r={}; er=[]
with segura(er),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR); ts=[]
    def nova(**k):
        cx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,locale='pt-BR',timezone_id='America/Sao_Paulo',service_workers='block',**k); pg=cx.new_page(); ouve(pg,er); pg.add_init_script(SH%off(10,12)); pg.add_init_script(OLHO); semeia(cx,pessoa()); pg.set_default_timeout(20000); return cx,pg
    for i in range(VEZES+1):
        cx,pg=nova(); pg.goto(sv.url,wait_until='commit'); pg.wait_for_function('__m.tela&&__m.avatar',timeout=60000); m=pg.evaluate('__m')
        antes=[d for s,d in m['longas'] if s<m['tela']]; depois=[d for s,d in m['longas'] if s>=m['tela']]
        if i: ts.append((m['montada'],m['tela'],m['avatar'],max(antes or [0]),max(depois or [0]),m.get('prim',0)))   # a primeira aquece o navegador
        cx.close()
    med=lambda k:round(statistics.median(t[k] for t in ts))
    r.update(tela_montada_ms=med(0),primeira_tela_ms=med(1),avatar_pronto_ms=med(2),maior_trava_antes_ms=med(3),maior_trava_depois_ms=med(4)); r['avatar_depois_da_tela']=sum(t[5]>=t[1]-2 for t in ts)
    # avatar coberto: nenhum desenho
    cx,pg=nova(); pg.goto(sv.url); pg.wait_for_function('__m.avatar',timeout=60000); pg.wait_for_timeout(1500); r['desenhos_a_vista']=quadros(pg,2500)
    pg.click('[data-a=ajustes]'); pg.wait_for_timeout(900); r['desenhos_sob_folha']=quadros(pg,2500); pg.click('.sheet .pega'); pg.wait_for_timeout(500); r['volta_da_folha']=int(quadros(pg,2500)>0)
    pg.click('nav [data-aba=nutri]'); pg.wait_for_timeout(900); pg.evaluate("document.querySelector('[data-a=refeicao]').click()"); pg.wait_for_timeout(900); confere(pg.evaluate("!!document.querySelector('.full')&&!document.querySelector('.full canvas')"),'a tela de refeição não abriu como esperado'); r['desenhos_sob_tela']=quadros(pg,2500)
    pg.click('.full [data-a=volta]'); pg.wait_for_timeout(500); r['volta_da_tela']=int(quadros(pg,2500)>0)
    pg.click('nav [data-aba=evolucao]'); pg.wait_for_timeout(700); r['desenhos_sem_avatar']=quadros(pg,2000)
    # pintura contínua: com o avatar parado e a tela quieta, o que ainda repinta?
    pg.click('nav [data-aba=hoje]'); pg.wait_for_timeout(4500); pg.evaluate("PV.av.pausa?PV.av.pausa('teste'):(PV.av.stop(),PV.av.start=()=>{})"); pg.wait_for_timeout(600)
    b.start_tracing(page=pg,categories=['disabled-by-default-devtools.timeline','devtools.timeline','cc']); pg.wait_for_timeout(3000); tr=json.loads(b.stop_tracing())['traceEvents']
    n=lambda *k:sum(1 for e in tr if e.get('name') in k and e.get('ph') in 'XBI'); r['pinturas_3s_parado']=n('Paint'); r['rasterizacoes_3s_parado']=n('RasterTask'); r['estilos_3s_parado']=n('UpdateLayoutTree','RecalculateStyles')
    r['animacoes_svg_internas']=pg.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations===Infinity&&a.effect.target&&a.effect.target.ownerSVGElement).length")
    pg.evaluate("PV.av.retoma&&PV.av.retoma('teste')")
    # contexto gráfico perdido e devolvido, com o app na tela
    c=pg.evaluate("""()=>new Promise(r=>{const a=PV.av;delete a.start;a.on=true;a.start();const x=a.gl.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>{const d=__m.des,raf=a.raf;setTimeout(()=>{const parou=__m.des===d&&!a.raf;x.restoreContext();const t0=performance.now();const v=()=>{if(a.ok&&a.pronto===1&&__m.des>d)r([parou,true,a.gl.getError()]);else if(performance.now()-t0>15000)r([parou,false,-1]);else setTimeout(v,60)};v()},700)},500)})"""); r['contexto_parou'],r['contexto_voltou'],r['contexto_erro']=int(c[0]),int(c[1]),c[2]
    b.close()
P=ENTREGA/'projeto-v'; kb=lambda f:round(f.stat().st_size/1000)
r['pasta_kb']=round(sum(f.stat().st_size for f in P.iterdir())/1000); r['zip_kb']=kb(ENTREGA/'projeto-v-app.zip'); r['artefato_kb']=round(sum(f.stat().st_size for f in (ENTREGA/'artifact').iterdir())/1000)
print(json.dumps(r)) if SO else print(json.dumps(r,indent=1))
for k,(mn,mx) in TETO.items(): confere(mn<=r.get(k,-1)<=mx,f'{k} = {r.get(k)}, esperado de {mn} a {mx}')
fim()
