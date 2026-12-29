"""Perfis especiais: menor de 18, doença, gestação, sem números, vegana com alergias, turno da noite. Os quatro primeiros nunca podem ver caloria."""
from comum import *
from playwright.sync_api import sync_playwright
from PIL import Image
B=dict(nome='Ana',idade=30,altura=165,peso=62,sexo='f',objetivo='manter',nivel='ini',dias=3,local='casa',treinoH='07:30',acorda='06:00',dorme='22:00',rotina='pe',clima='quente',dieta='tudo',evita=[],criado=1)
C={'menor':dict(idade=15),'doenca':dict(clin=True,alerta=True),'gest':dict(gest=True),'semnum':dict(semnum=True),'vegana':dict(dieta='vegan',evita=['soja','nozes','gluten']),'noite':dict(acorda='17:00',dorme='08:00',treinoH='19:00')}
ims=[]; errs=[]
with segura(errs),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    for n,x in C.items():
        cx=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo',service_workers='block',reduced_motion='reduce'); semeia(cx,{'v':1,'perfil':{**B,**x}}); pg=cx.new_page(); ouve(pg,errs); pg.set_default_timeout(5000)
        pg.goto(sv.url); pg.wait_for_timeout(500); print(n,'| V:',pg.inner_text('#fala .tx .gh'),'| med:',pg.inner_text('.meds').replace('\n',' ')[:90])
        pg.click('nav [data-aba=nutri]'); pg.wait_for_timeout(300); im=Image.open(io.BytesIO(pg.screenshot(full_page=True))).convert('RGB'); ims.append(im)
        tx=pg.inner_text('main'); print('   kcal na tela:', 'kcal' in tx,'| litros:',' L' in tx or '\u00a0L' in tx); confere(('kcal' in tx)==(n in('vegana','noite')),f'{n}: caloria '+('apareceu para quem não deve ver' if 'kcal' in tx else 'não apareceu'))
        pg.click('[data-a=refeicao][data-v=almoco]'); pg.wait_for_timeout(300)
        if pg.query_selector('.grp'): pg.click('[data-g=prot]'); pg.click('[data-g=veg]'); pg.click('[data-salva]'); pg.wait_for_timeout(350); print('   salvo:',pg.evaluate("JSON.stringify(PV.S.diario)"))
        else: print('   sugestões:',[e.inner_text() for e in pg.query_selector_all('.sugs b:first-child')][:3]); pg.click('.full [data-a=volta]')
        pg.click('nav .bv'); 
        for q in('quanto devo comer','quanta água','quero emagrecer','creatina'):
            pg.fill('#vt',q); nb=pg.locator('.iab:not(.pensa)').count(); pg.press('#vt','Enter'); pg.wait_for_function(f"document.querySelectorAll('.iab:not(.pensa)').length>{nb}"); rp=pg.locator('.iab:not(.pensa) .tx .gh').last.inner_text(); print('   >',q,'→',rp[:150]); confere(bool(rp.strip()) and (n in('vegana','noite') or 'kcal' not in rp),f'{n}: resposta vazia ou com caloria em "{q}"')
        cx.close()
    b.close()
if ims:
    h=max(i.height for i in ims); W=Image.new('RGB',(402*len(ims),h),'#888')
    for k,i in enumerate(ims): W.paste(i,(k*402,0))
    W.save(SAIDA/'perfis.png')
fim()
