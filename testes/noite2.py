"""Escala: lembretes de 4 semanas, backup com ida e volta, backup malicioso, tela larga e modo offline."""
from comum import *
from playwright.sync_api import sync_playwright
errs=[]
with segura(errs),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    cx=b.new_context(viewport={'width':1360,'height':860},locale='pt-BR',timezone_id='America/Sao_Paulo',accept_downloads=True); cx.add_init_script(SH%off(16,0)); semeia(cx,estado(E1(0,tipo='4x2',folga='meio')))
    pg=cx.new_page(); ouve(pg,errs); pg.set_default_timeout(15000); pg.goto(sv.url); pg.wait_for_function('window.PV'); pg.evaluate('Motor.fixa=2'); pg.wait_for_timeout(2500); pg.screenshot(path=SAIDA/'noite2_1.png')
    pg.click('[data-a=ajustes]'); pg.click('.sheet [data-a=lembretes]'); pg.wait_for_timeout(400); print('opções',pg.evaluate("[...document.querySelectorAll('.sheet .chk')].map(x=>x.textContent)"))
    with pg.expect_download() as d: pg.click('.sheet [data-x]')
    t=open(d.value.path(),encoding='utf-8').read(); ev=t.count('BEGIN:VEVENT'); print('eventos',ev,'repetição',t.count('RRULE'),t.count('SUMMARY:V: cochilo'),t.count('sono de dia'),t.count('último café')); confere(ev>0 and ev==t.count('END:VEVENT') and t.startswith('BEGIN:VCALENDAR') and t.rstrip().endswith('END:VCALENDAR'),'o arquivo .ics está vazio ou quebrado'); print([l for l in t.splitlines() if l.startswith(('DTSTART','SUMMARY'))][:14])
    pg.click('.wn > .btn'); pg.wait_for_timeout(2500); pg.screenshot(path=SAIDA/'noite2_2.png'); pg.evaluate("document.querySelector('.full').scrollTo(0,700)"); pg.wait_for_timeout(300); pg.screenshot(path=SAIDA/'noite2_3.png'); pg.click('.full [data-a=volta]')
    # backup: ida, volta e lixo
    pg.click('[data-a=ajustes]'); mal=estado(E1(0)); mal['perfil']['escala']=dict(tipo='<img src=x onerror=alert(1)>',ref='x',ini='99:99',fim=7); mal['diario']={hojek():dict(nt=dict(sol=1,x='<b>'),agua=[dict(t=1,ml=150,k='c'),dict(t=1,ml='x')],com=dict(noite=dict(t=1,pr=['prot','zzz'])))}
    def rest(o):
        pg.evaluate("()=>{const x=document.querySelector('.sheet');if(!x)document.querySelector('[data-a=ajustes]').click()}"); pg.wait_for_timeout(300); pg.evaluate("t=>{const r=document.querySelector('#rb_');r.closest('details')&&(r.closest('details').open=true);r.value=t}",json.dumps(o)); pg.evaluate("document.querySelector('[data-a=restaura]').click()"); pg.wait_for_timeout(400); pg.click('.sheet .btn:has-text(\"Restaurar\")'); pg.wait_for_timeout(1200); return pg.evaluate("[PV.S.perfil.turno,PV.S.perfil.escala,PV.S.diario]")
    x=rest(mal); print('lixo →',x); confere(not any(c in json.dumps(x) for c in('<img','<b>','zzz','99:99')),'o backup malicioso passou pela limpeza'); bom=estado(E1(0,exc={hojek(3):1})); bom['diario']={hojek():dict(nt=dict(sol=1),agua=[dict(t=1,ml=150,k='c')],com=dict(noite=dict(t=1,its=[['banana',1]])))}; y=rest(bom); print('bom →',y); confere(y[1]==bom['perfil']['escala'] and y[2][hojek()]['com']['noite']['its']==[['banana',1]] and y[2][hojek()]['agua'][0]['ml']==150,'o backup bom não voltou igual'); jov=estado(E1(0)); jov['perfil']['idade']=16; print('16 anos →',rest(jov)[:2])
    sem_sobra(pg); cc=pg.evaluate("navigator.serviceWorker.ready.then(()=>caches.keys())"); arq=pg.evaluate("caches.keys().then(k=>caches.open(k[0])).then(c=>c.keys()).then(k=>k.map(r=>r.url.split('/').pop()))"); print('sw',cc,arq)
    confere(len(cc)==1,'deveria haver um só cache'); falta={f.name for f in (ENTREGA/'projeto-v').iterdir()}-{'sw.js','LEIA-ME.txt','abertura'}-set(arq); confere(not falta,f'fora do cache do modo avião: {falta}')
    cx.set_offline(True); pg.reload(); pg.wait_for_function('window.PV'); pg.wait_for_function('PV.av&&PV.av.ok',timeout=30000)   # o avatar monta depois da primeira tela
    of=pg.evaluate("[!!document.querySelector('.salao'),typeof TN,PV.av&&PV.av.ok]"); print('offline',of); confere(of==[True,'object',True],'sem internet o app não abriu inteiro'); b.close()
fim()
