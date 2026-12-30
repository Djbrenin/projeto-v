"""Dados que não podem se perder: texto cortado (cópia e recuperação), cópia sem espaço, avisos de gravação e duas abas.

    python3 testes/bugs_dados.py"""
from comum import *
from playwright.sync_api import sync_playwright
from bugs_web import CHEIO
TR=lambda d:dict(ts=ms(d),ini=ms(d)-36*10**5,nome='A',xp=90,ex=[dict(id='supino',n=1,rir=2,sets=[dict(kg=40,r=8,rir=2)])])
DI={**CK,'2026-12-28':{'check':{'sono':7,'dor':1,'energia':4}}}
copia="Object.keys(localStorage).filter(k=>k.startsWith('projetov.copia.')).map(k=>localStorage.getItem(k))"
fica="JSON.parse(localStorage.getItem('projetov.v1'))"
def _ate(p,f):
    try: p.wait_for_function(f,timeout=3000); return True
    except Exception: return False
with servidor() as sv,sync_playwright() as pw:
    b=pw.chromium.launch(args=GL)
    # texto cortado: guarda, oferece, recupera
    raw=json.dumps(st(dict(nome='Rita'),treinos=[TR(25),TR(27)],diario=DI)); raw=raw[:raw.index('"corpo"')+14]
    with app(b,sv,raw) as p:
        t=p.inner_text('.sheet'); confere('Rita' in t and '2 treinos' in t and '2 dias' in t,'a oferta de recuperar não mostra o que foi lido: '+t[:200]); confere(p.evaluate(copia)==[raw],'a cópia não é o texto original')
        p.click('.sheet [data-x=r]'); p.clock.run_for(400); confere(p.inner_text('.nome h2')=='Rita' and p.evaluate('PV.S.treinos.length')==2,'recuperar não trouxe os dados'); confere(p.evaluate(fica+'.treinos.length')==2 and p.evaluate(copia)==[raw],'recuperado não foi gravado, ou a cópia sumiu')
        p.reload(); p.wait_for_function('window.PV'); p.clock.run_for(300); confere(not p.query_selector('.sheet'),'a oferta voltou depois de recuperar')
        p.click('[data-a=ajustes]'); p.click('[data-a=copia-velha]'); p.click('.sheet [data-x=a]'); p.click('.sheet .btn[data-x]'); confere(p.evaluate(copia)==[],'apagar a cópia não apagou'); confere(not p.er,'erros: '+str(p.er))
    # sem espaço para a cópia: não grava por cima do original
    with app(b,sv,raw,js=[CHEIO.replace('__cheio=0','__cheio=1').replace('if(window.__cheio)',"if(window.__cheio&&k.startsWith('projetov.copia'))")]) as p:
        p.evaluate('PV.S=PV.S'); confere(p.evaluate("localStorage.getItem('projetov.v1')")==raw and p.evaluate(copia)==[],'sem espaço para a cópia, o original foi coberto'); confere('Não coube uma cópia' in p.inner_text('.sheet'),'faltou avisar que não coube a cópia')
        p.evaluate('window.__cheio=0;PV.S=PV.S'); confere(p.evaluate(copia)==[raw],'com espaço de volta, a cópia não foi feita antes de gravar')
    # registro com defeito no meio: o resto abre e a cópia fica
    s=st(treinos=[TR(25),None,dict(ts='x')],diario=DI)
    with app(b,sv,s) as p:
        t=p.inner_text('.sheet'); confere('1 treino' in t and not p.query_selector('.sheet [data-x=r]') and len(p.evaluate(copia))==1,'registro com defeito saiu sem cópia ou sem aviso: '+t[:200])
    # lixo puro
    with app(b,sv,'nada disso é json') as p: confere('Não consegui ler nada' in p.inner_text('.sheet') and p.evaluate(copia)==['nada disso é json'],'texto ilegível sem cópia ou aviso'); p.click('.sheet [data-fecha]:not(.pega)'); confere(p.query_selector('#fp') is not None,'o cadastro não abriu depois do aviso')
    # memória cheia: a faixa fica, também no treino, e some quando a gravação volta
    with app(b,sv,st(diario=CK),js=[CHEIO]) as p:
        p.evaluate('window.__cheio=1'); p.click('main [data-a=comeca]'); p.clock.run_for(9000); confere(bool(p.query_selector('.faixa')) and p.evaluate("(()=>{const f=document.querySelector('.faixa').getBoundingClientRect(),t=document.querySelector('.full .top').getBoundingClientRect();return t.top>=f.bottom&&document.elementFromPoint(30,f.top+12).closest('.faixa')!=null})()"),'a faixa sumiu ou cobre o alto da tela do treino'); p.screenshot(path=SAIDA/'faixa_treino.png')
        p.click('[data-a=nao-grava]'); p.click('.sheet [data-x]'); confere(bool(p.query_selector('.faixa')),'a faixa sumiu sem gravar'); p.screenshot(path=SAIDA/'faixa_folha.png'); p.clock.run_for(5000); p.evaluate('window.__cheio=0'); p.click('.sheet [data-x]'); p.clock.run_for(400); confere(not p.query_selector('.faixa') and p.evaluate(fica+'.atual!=null'),'a gravação voltou e a faixa ficou, ou o treino não foi guardado'); confere(not p.er,'erros: '+str(p.er))
    # duas abas
    with app(b,sv,st(diario=CK)) as p:
        q=p.context.new_page(); q.er=[]; ouve(q,q.er); q.set_default_timeout(4000); q.goto(sv.url); q.wait_for_function('window.PV'); esp=lambda x,f,m:confere(_ate(x,f),m)
        p.click('nav [data-aba=nutri]'); p.click('[data-a=bebi][data-v="500"]'); q.click('nav [data-aba=nutri]'); esp(q,"document.querySelector('.lag b').textContent.includes('0,5')",'a outra aba não mostrou a água registrada')
        # refeição aberta na aba 2 enquanto a aba 1 registra: as duas ficam
        q.click('[data-a=refeicao][data-v=almoco]'); q.click('.sugs [data-s="0"]'); p.click('[data-a=bebi][data-v="300"]'); esp(q,'PV.S.diario["2026-12-29"].agua.length===2','a água não chegou à aba com a refeição aberta'); q.click('#pe [data-salva]'); d=q.evaluate(fica+'.diario["2026-12-29"]'); confere(len(d['agua'])==2 and 'almoco' in d['com'],'refeição salva com a tela aberta perdeu dados: '+str(d)[:200])
        # treino em duas abas: a série aparece na outra; terminar aqui fecha lá
        p.click('nav [data-aba=hoje]'); p.click('main [data-a=comeca]'); esp(q,'!!PV.S.atual','o treino não chegou à outra aba'); q.click('nav [data-aba=treino]'); q.click('main [data-a=comeca]'); p.fill('#kg','50'); p.click('[data-a=conclui]'); esp(q,"document.querySelectorAll('.done button').length===1",'a série feita aqui não apareceu lá')
        p.click('.full [data-a=pausa-treino]'); p.click('.sheet [data-x=t]'); esp(q,"!document.querySelector('#pn')&&!PV.S.atual&&PV.S.treinos.length===1",'o treino terminou aqui e continuou aberto lá'); confere(q.evaluate(fica+'.treinos.length')==1,'o treino terminado sumiu')
        # sem o evento (aba congelada): a gravação confere antes de cobrir
        q.evaluate("window.addEventListener('storage',e=>e.stopImmediatePropagation(),true)"); p.click('.full [data-a=fim]'); p.click('nav [data-aba=evolucao]'); p.fill('#npeso','71'); p.click('#fpeso button'); q.evaluate('PV.S.fcr.push({ts:Date.now(),bpm:58});PV.S=PV.S'); g=q.evaluate(fica); confere([len(g['corpo']),len(g['fcr'])]==[1,1],f"sem o aviso da outra aba, uma cobriu a outra: {len(g['corpo'])} peso, {len(g['fcr'])} FC")
        # apagar tudo em uma aba não é desfeito pela outra
        p.clock.run_for(5000); p.click('[data-a=ajustes]'); p.click('.sheet [data-a=zera]'); p.click('.sheet [data-x]'); esp(q,"!!document.querySelector('#fp')&&!PV.S.perfil",'apagar tudo aqui não valeu na outra aba'); confere(p.evaluate("localStorage.getItem('projetov.v1')") is None,'os dados apagados voltaram'); confere(not p.er+q.er,'erros: '+str(p.er+q.er))
    #MAIS
    b.close()
fim()
