"""O cadastro e Ajustes dizem o que o projeto é (guia, sem coleta de dados, feito com IA, sem fins lucrativos); Ajustes mostra a versão certa e o que mudou; no computador, os filtros de alimento arrastam para o lado (erro 47)."""
import sys,threading,functools,pathlib
from comum import *
from comum import _Quieto,Servidor
from playwright.sync_api import sync_playwright
import versao
s=Servidor(('127.0.0.1',0),functools.partial(_Quieto,directory=str(ENTREGA/'projeto-v'))); threading.Thread(target=s.serve_forever,daemon=True).start(); U=f'http://localhost:{s.server_port}/'
er=[]; F=Fotos(390)
with sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    cx=b.new_context(viewport=dict(width=390,height=844),locale='pt-BR',has_touch=True,service_workers='block'); semeia(cx,st()); pg=cx.new_page(); ouve(pg,er); pg.goto(U); pg.wait_for_function('window.PV',timeout=60000)
    pg.click('[data-a="ajustes"]'); pg.locator('[data-a="sobre"]').click(); pg.wait_for_selector('.sob'); t=pg.locator('.sob').inner_text().lower()
    for x in('nunca vai substituir um profissional','não substitui nenhum profissional de saúde','não coleta dados','inteligência artificial','para aprender','sem fins lucrativos'): confere(x in t,'Sobre o projeto não diz: '+x)
    sem_sobra(pg,'sobre'); F.grab(pg,'sobre',w=700); pg.keyboard.press('Escape'); pg.wait_for_timeout(700)
    pg.click('[data-a="ajustes"]'); l=pg.locator('[data-a="novidades"]'); confere(versao.atual() in l.inner_text(),'Ajustes não mostra a versão atual: '+l.inner_text())
    l.click(); pg.wait_for_selector('.nov'); t=pg.locator('.nov').all_inner_texts(); confere(len(t)==len(versao.para_app()) and versao.atual() in t[0],'a tela de novidades não bate com o CHANGELOG.md'); confere(versao.para_app()[0]['app'][0] in t[0],'falta o texto da versão atual')
    confere('#' not in ' '.join(t) and '*' not in ' '.join(t),'sobrou marca de texto do CHANGELOG.md na tela'); sem_sobra(pg,'novidades'); F.grab(pg,'novidades',w=700); cx.close()
    cx=b.new_context(viewport=dict(width=390,height=844),locale='pt-BR',has_touch=True,service_workers='block'); pg=cx.new_page(); ouve(pg,er); pg.goto(U); pg.wait_for_function('window.PV',timeout=60000); t=pg.inner_text('body').lower()
    for x in('não substitui nenhum profissional de saúde','não coleta dados','inteligência artificial','sem fins lucrativos'): confere(x in t,'o cadastro não diz: '+x)
    sem_sobra(pg,'começo'); F.grab(pg,'comeco',w=900); cx.close()
    cx=b.new_context(viewport=dict(width=1366,height=768),locale='pt-BR',service_workers='block'); semeia(cx,st()); pg=cx.new_page(); ouve(pg,er); pg.goto(U); pg.wait_for_function('window.PV',timeout=60000)
    pg.click('nav button:has-text("Nutrição")'); pg.locator('[data-a="refeicao"]').first.click(); f=pg.locator('#ag'); f.locator('button').first.wait_for(); pg.wait_for_timeout(500)
    q=f.bounding_box(); y=q['y']+q['height']/2; pg.mouse.move(q['x']+q['width']-40,y); pg.mouse.down(); pg.mouse.move(q['x']+60,y,steps=12); pg.mouse.up(); pg.wait_for_timeout(300)
    d=f.evaluate('e=>[e.scrollLeft,e.scrollWidth-e.clientWidth]'); print('arrasto',d); confere(d[1]<=0 or d[0]>30,'o filtro não arrastou com o mouse'); cx.close(); b.close()
F.sheet(['sobre','novidades','comeco'],'novidades.png',3)
confere(not er,"erros na página: "+str(er[:3]))
fim()
