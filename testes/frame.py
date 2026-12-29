"""A versão que abre dentro do Claude: iframe com sandbox, sem armazenamento, Bluetooth nem download. Cadastro noturno e água."""
from comum import *
from playwright.sync_api import sync_playwright
FR='<body style="margin:0"><iframe sandbox="allow-scripts allow-forms" src="artifact/index.html" style="border:0;width:700px;height:800px"></iframe>'
er=[]
with segura(er),servidor('') as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL); pg=b.new_page(viewport={'width':700,'height':800}); pg.on('pageerror',lambda e:er.append(str(e)))
    pg.route('**/frame.html',lambda r:r.fulfill(body=FR,content_type='text/html')); pg.goto(sv.url+'frame.html'); pg.wait_for_timeout(1200); f=pg.frames[1]; f.set_default_timeout(15000) if hasattr(f,'set_default_timeout') else None; go=lambda:(f.click('#fp > .btn'),pg.wait_for_timeout(150))
    f.fill('#idade','25'); go(); f.fill('#altura','170'); f.fill('#peso','70'); f.click('[data-cart=sexo] [data-v=x]'); go(); f.click('[data-cart=objetivo] [data-v=manter]'); go(); go(); f.click('[data-cart=turno] [data-v=noite]'); f.click('[data-cart=tipo] [data-v="6x1"]'); go(); f.click('[data-v=sentado]'); f.click('[data-v=ameno]'); go(); go(); go(); go(); pg.wait_for_timeout(900)
    n=f.inner_text('.nome h2'); print(n); confere(bool(n.strip()),'a tela inicial não mostrou o nome')
    f.click('header .fc'); pg.wait_for_timeout(200); t=f.inner_text('.sheet .tip'); print(t); confere('Bluetooth' in t,'não avisou que o Bluetooth é bloqueado aqui'); f.click('.sheet .pega'); pg.wait_for_timeout(300)
    f.click('nav [data-aba=nutri]'); f.click('.copos [data-v="300"]'); pg.wait_for_timeout(400); a,t=f.inner_text('.lag b'),f.inner_text('.toast'); print(a,t); confere(a.startswith('0,3') and '300 ml' in t,'a água não foi registrada'); b.close()
fim()
