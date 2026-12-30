"""Um treino inteiro: check-in, séries, descanso, troca, fim e recorde; depois exercícios, cardio com pulso, evolução, ajustes e modo offline.

    python3 testes/flow.py [largura altura]"""
from comum import *
from playwright.sync_api import sync_playwright
W,Hh=tamanho(); F=Fotos(W); errs=[]; sheet=F.sheet
def grab(pg,n,full=False): F.grab(pg,n,full,salva='sh_')
with segura(errs),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    cx=b.new_context(viewport={'width':W,'height':Hh},has_touch=True,locale='pt-BR',timezone_id='America/Sao_Paulo'); pg=cx.new_page()
    ouve(pg,errs)
    semente='''{"v":1,"perfil":{"nome":"Bruno","idade":25,"altura":176,"peso":72.5,"sexo":"m","objetivo":"massa","nivel":"ini","dias":3,"local":"academia","treinoH":"18:00","acorda":"07:00","dorme":"23:00","rotina":"sentado","clima":"quente","dieta":"tudo","evita":[],"criado":1}}'''
    semeia(cx,semente)
    pg.set_default_timeout(8000); pg.goto(sv.url); pg.wait_for_timeout(700)
    pg.click('main [data-a=comeca]'); grab(pg,'checkin'); pg.click('text=Salvar check-in'); pg.wait_for_timeout(600); grab(pg,'treino1')
    pg.click('[data-a="conclui"]'); pg.wait_for_timeout(200); grab(pg,'sem carga')
    pg.fill('#kg','12'); pg.click('[data-a=rir][data-v="4"]'); pg.fill('#rp','14'); pg.click('[data-a=conclui]'); grab(pg,'descanso',True)
    sem_sobra(pg)
    pg.click('[data-a=pula-desc]'); grab(pg,'serie2',True); pg.click('[data-a=conclui]'); pg.wait_for_timeout(200); pg.click('[data-a=pula-desc]'); pg.wait_for_timeout(500); grab(pg,'treino2')
    pg.click('.full [data-a=troca]'); pg.wait_for_timeout(900); grab(pg,'trocar'); pg.click('text=Manter este')
    # completa o resto
    for i in range(60):
        if pg.query_selector('.lvlup') or pg.query_selector('text=Você subiu de nível'): break
        for a in('pula-desc','conclui','prox','termina'):
            q=pg.query_selector(f'#pn [data-a={a}]')
            if q:
                k=pg.query_selector('#kg')
                if a=='conclui' and k and not k.input_value(): k.fill('20')
                q.click(); break
        pg.wait_for_timeout(40)
    n=pg.evaluate('PV.S.treinos.length'); confere(n==1,f'o treino não foi guardado ({n})')
    pg.wait_for_timeout(700); grab(pg,'fim',True); pg.click('.full [data-a=fim]'); pg.wait_for_timeout(700); grab(pg,'status2',True)
    pg.click('[data-aba=treino]'); pg.wait_for_timeout(1500); grab(pg,'treino',True)
    pg.click('.sub [data-aba=exercicios]'); pg.wait_for_timeout(1500); grab(pg,'exs'); pg.click('[data-id=supino]'); pg.wait_for_timeout(600); grab(pg,'ficha',True); pg.click('[data-a=volta]')
    pg.click('.sub [data-aba=cardio]'); grab(pg,'cardio',True); pg.click('[data-a=cardio][data-v=tiro]'); pg.wait_for_timeout(1200)
    pg.evaluate("PV.HR.poe(152,'ble')"); pg.wait_for_timeout(700); grab(pg,'cardio on'); pg.click('.full [data-a=para-cardio] >> nth=1'); pg.wait_for_timeout(200); pg.click('.sheet [data-x]')
    pg.click('[data-aba=evolucao]'); grab(pg,'evo',True)
    pg.click('header .fc'); grab(pg,'pulseira'); pg.wait_for_timeout(300); pg.click('.sheet .pega'); pg.click('[data-a=ajustes]'); grab(pg,'ajustes')
    # offline
    pg.wait_for_timeout(500); sw=pg.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"); print('sw',sw); confere(sw,'o service worker não ficou ativo'); cx.set_offline(True); sv.parar(); pg.reload(); pg.wait_for_timeout(1200); n=pg.inner_text('.nome h2'); print('offline ok:',n); confere('Bruno' in n,'sem internet o app não abriu'); grab(pg,'offline')
    b.close()
sheet(['treino1','descanso','serie2','fim'],'f1.png',4); sheet(['checkin','sem carga','trocar','cardio on','pulseira','ajustes','exs','offline'],'f2.png',4); sheet(['status2','ficha','treino'],'f3.png',3); sheet(['cardio','evo'],'f4.png',2)
fim()
