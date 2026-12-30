"""O app no GitHub Pages fica em uma subpasta (usuario.github.io/projeto-v/). Abre assim, com e sem internet.

    python3 ferramentas/build.py && python3 testes/git_subpasta.py"""
import shutil,tempfile
from comum import *
from playwright.sync_api import sync_playwright
erros=[]
with tempfile.TemporaryDirectory() as tmp, segura(erros):
    shutil.copytree(ENTREGA/'projeto-v',pathlib.Path(tmp)/'projeto-v')
    with servidor(tmp) as sv, sync_playwright() as p:
        b=p.chromium.launch(args=GL); cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='pt-BR')
        semeia(cx,st()); pg=ouve(cx.new_page(),erros); pg.set_default_timeout(60000)
        base=sv.url+'projeto-v/'; fora=[]; ruins=[]
        cx.on('request',lambda r:fora.append(r.url) if r.url.startswith('http') and not r.url.startswith(base) else None)
        cx.on('response',lambda r:ruins.append((r.status,r.url)) if r.status>=400 else None)
        pg.goto(base); pg.wait_for_function('window.PV'); pg.evaluate('navigator.serviceWorker.ready.then(()=>1)')
        pg.wait_for_function('!!navigator.serviceWorker.controller'); pg.wait_for_timeout(1500)
        esc=pg.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.scope)'); print('escopo',esc); confere(esc==base,'o service worker não ficou na subpasta')
        ini=pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>[m.start_url,m.scope])"); confere(ini==['./','./'],f'manifesto com endereço fixo: {ini}')
        guardados=pg.evaluate("caches.keys().then(async k=>(await Promise.all(k.map(async n=>(await(await caches.open(n)).keys()).map(r=>r.url)))).flat())")
        print('arquivos guardados',len(guardados)); confere(len(guardados)>20 and all(u.startswith(base) for u in guardados),'o que foi guardado não está todo na subpasta')
        # modo avião: sem rede e sem servidor
        cx.set_offline(True); sv.parar(); pg.reload(); pg.wait_for_function('window.PV'); pg.wait_for_function('!!window.MALHA||!!document.querySelector("canvas")'); pg.wait_for_timeout(1500)
        nome=pg.inner_text('body'); confere('Ana' in nome,'sem internet o app não abriu com os dados'); print('abriu em modo avião')
        pg.locator('nav [data-aba=treino]').click(); pg.wait_for_timeout(800); confere(pg.locator('#sub [data-aba=cardio]').count()==1,'sem internet a aba Treino não abriu')
        SAIDA.mkdir(parents=True,exist_ok=True); pg.screenshot(path=str(SAIDA/'git_subpasta.png'))
        confere(not fora,f'pedidos fora da subpasta: {fora[:5]}'); confere(not ruins,f'respostas com erro: {ruins[:5]}')
        b.close()
fim()
