"""Sinal de alerta de saúde: trava o treino, manda procurar médico, aceita a liberação confirmada e religa com sinal novo.

    python3 testes/bugs_saude.py"""
from comum import *
from playwright.sync_api import sync_playwright
bt='.sheet .btn:not([data-fecha])'
with servidor() as sv,sync_playwright() as pw:
    b=pw.chromium.launch(args=GL)
    with app(b,sv,st(dict(alerta=True,s1=True),diario=CK)) as p:
        p.click('nav [data-aba=treino]'); p.click('main [data-a=comeca]'); t=p.inner_text('.sheet'); p.clock.run_for(500); p.screenshot(path=SAIDA/'saude_s1.png'); confere('192' in t and 'médico' in t and not p.evaluate('!!PV.S.atual'),'dor no peito: faltou o aviso, ou o treino começou')
        p.click('.sheet .btn[data-fecha]'); p.click('main [data-a=comeca]'); p.click('.sheet [data-lib]'); confere(p.evaluate('PV.S.perfil.alerta'),'liberou sem confirmar'); p.click('.sheet [data-x]'); p.clock.run_for(300); confere(p.evaluate('!!PV.S.atual&&!PV.S.perfil.alerta&&PV.S.perfil.liberado.join()==="s1"'),'a liberação confirmada não começou o treino')
        # treino pausado e sinal novo no perfil: voltar ao treino também pede liberação
        p.click('.full [data-a=pausa-treino]'); p.click('.sheet [data-x=p]'); p.click('[data-a=ajustes]'); p.click('.sheet [data-a=perfil]')
        for _ in range(12):
            if p.query_selector('.full [name=clin]'): p.check('.full [name=clin]')
            p.click('.full form .btn:not([type=button])'); p.clock.run_for(50)
            if not p.query_selector('.full'): break
        p.click('nav [data-aba=hoje]'); p.click('#fala .btn'); t=p.inner_text('.sheet'); confere('doença do coração' in t and 'com esforço' not in t and not p.query_selector('#pn'),'sinal novo com treino pausado: '+t[:160]); confere(not p.er,'erros: '+str(p.er))
    # dados antigos: a liberação valia para tudo; o sinal mais sério pede confirmação uma vez, os outros não
    with app(b,sv,st(dict(alerta=False,alertaVisto=True,s1=True,s3=True),diario=CK)) as p: confere(p.evaluate('PV.S.perfil.alerta&&PV.S.perfil.liberado.join()==="s3"'),'dados antigos com dor no peito marcada seguiram sem alerta')
    with app(b,sv,st(dict(alerta=False,alertaVisto=True,clin=True),diario=CK)) as p: confere(not p.evaluate('PV.S.perfil.alerta'),'quem já tinha liberado a pressão alta foi travado de novo')
    b.close()
fim()
