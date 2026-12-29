"""Conversa com o V na tela: ações com desfazer, memória, urgência, texto com HTML, teclado, modo avião e a ajuda extra do Claude com um claude.use falso."""
from comum import *
import subprocess
from playwright.sync_api import sync_playwright
P=dict(nome='Marina Souza',idade=29,altura=168,peso=64,sexo='f',objetivo='massa',nivel='int',dias=3,local='academia',treinoH='18:00',acorda='07:00',dorme='23:00',rotina='sentado',clima='quente',dieta='tudo',evita=[],turno='dia',criado=1)
ST=dict(v=1,perfil=P,plano=dict(ciclo=1,semana=2,idx=0),treinos=[],cardio=[],diario={hojek():dict(check=dict(sono=7,dor=0,energia=4))},corpo=[],fcr=[],trocas={},atual=None,prefs=dict(som=False,voz=False),along=[],meus=[],guia=dict(kcalAj=0,rev=None,foco=None))
W,H=tamanho(); F=Fotos(W); er=[]
confere(subprocess.run([sys.executable,str(RAIZ/'ferramentas'/'ia_base.py'),'--confere']).returncode==0,'app/ia_base.js está velho')
LEVE="Motor.fixa=1;if(PV.av){PV.av.start=()=>{};PV.av.draw=()=>{};PV.av.on=false}"   # o 3D por software deixa tudo lento, e aqui ele não importa
VV="(()=>{const v=new EventTarget();let h=null;Object.defineProperties(v,{height:{get:()=>h==null?innerHeight:h,set:x=>{h=x}},offsetTop:{value:0},width:{get:()=>innerWidth}});Object.defineProperty(window,'visualViewport',{value:v,configurable:true})})()"
def diz(pg,t,w=1500):
    n=pg.locator('.iab:not(.pensa)').count(); pg.fill('#vt',t); pg.press('#vt','Enter'); pg.wait_for_function(f"document.querySelectorAll('.iab:not(.pensa)').length>{n}",timeout=15000); pg.wait_for_timeout(w)
    return pg.locator('.iab:not(.pensa)').last.locator('.tx .gh').inner_text()
ag="(PV.S.diario[N.diaDe(PV.S.perfil,Date.now())].agua||[]).reduce((a,x)=>a+x.ml,0)"
with segura(er),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    cx=b.new_context(viewport={'width':W,'height':H},has_touch=True,locale='pt-BR',timezone_id='America/Sao_Paulo'); cx.add_init_script(SH%off(15,20)); cx.add_init_script(VV); semeia(cx,ST); pg=cx.new_page(); ouve(pg,er); pg.set_default_timeout(20000)
    pg.goto(sv.url); pg.wait_for_function('window.PV'); pg.evaluate(LEVE); pg.click('nav .bv'); pg.wait_for_selector('.ialog .iab'); F.grab(pg,'abre',w=2500,salva='ia_'); sem_sobra(pg,'conversa')
    # água: grava, mostra Desfazer e desfaz
    t=diz(pg,'bebi 500 ml'); print(t); confere(pg.evaluate(ag)==500,'500 ml não foram gravados'); F.grab(pg,'agua',w=300,salva='ia_'); pg.locator('.iaa .lk',has_text='Desfazer').last.click(); confere(pg.evaluate(ag)==0,'Desfazer não tirou a água')
    t=diz(pg,'creatina faz mal pro rim?'); confere('rins' in t,'resposta de creatina: '+t); pg.locator('.iaf summary').last.click(); h=pg.locator('.iaf a').last.get_attribute('href'); confere(h.startswith('https://doi.org/'),'fonte sem link: '+str(h)); F.grab(pg,'fonte',w=600,salva='ia_')
    # o texto da pessoa nunca vira HTML
    diz(pg,'<img src=x onerror=window.xss=1> oi',300); confere(not pg.evaluate('window.xss') and pg.locator('.ialog img').count()==0,'o texto da pessoa virou HTML')
    # check-in em conversa, com os botões
    diz(pg,'dormi 6 horas'); pg.click('#vsug [data-q="Dor leve"]'); pg.wait_for_selector('#vsug [data-q="Normal"]'); pg.wait_for_timeout(300); pg.click('#vsug [data-q="Normal"]'); pg.wait_for_selector('text=Salvar check-in'); pg.wait_for_timeout(300); pg.locator('.iaa .btn',has_text='Salvar check-in').last.click(); ck=pg.evaluate("PV.S.diario[N.diaDe(PV.S.perfil,Date.now())].check"); confere(ck==dict(sono=6,dor=1,energia=3),f'check-in errado: {ck}'); F.grab(pg,'check',w=500,salva='ia_')
    # urgência: 192 para tocar, sem ficar na memória
    t=diz(pg,'to com dor forte no peito'); confere('192' in t and pg.locator('.iab.grave a[href="tel:192"]').count()>0,'urgência sem botão de ligar'); F.grab(pg,'urgencia',w=500,salva='ia_'); m=pg.evaluate("localStorage.getItem('projetov.ia')"); confere('peito' not in m and len(m)<12100,'mensagem grave ficou guardada')
    # teclado aberto: o campo fica acima dele
    pg.focus('#vt'); pg.evaluate("visualViewport.height=430;visualViewport.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(300); y=pg.evaluate("document.querySelector('#vf').getBoundingClientRect().bottom"); confere(y<=430,f'o teclado cobre o campo ({y})'); F.grab(pg,'teclado',w=200,salva='ia_'); pg.evaluate("visualViewport.height=null;visualViewport.dispatchEvent(new Event('resize'))")
    # refeição: abre preenchida e só grava no Salvar
    diz(pg,'almocei arroz, feijão e 2 ovos'); pg.locator('.iaa .btn',has_text='Conferir').last.click(); pg.wait_for_selector('#pt li'); n=pg.locator('#pt li').count(); g=pg.evaluate("!!PV.S.diario[N.diaDe(PV.S.perfil,Date.now())].com"); confere(n==3 and not g,f'refeição: {n} itens, gravou antes da hora: {g}'); F.grab(pg,'prato',w=800,salva='ia_'); pg.click('.pe [data-salva]'); pg.wait_for_timeout(400); confere(pg.evaluate("PV.S.diario[N.diaDe(PV.S.perfil,Date.now())].com.almoco.its.length")==3,'a refeição não foi salva')
    # abrir tela pela conversa
    pg.click('nav .bv'); pg.wait_for_selector('.ialog'); pg.fill('#vt','abre a evolução'); pg.press('#vt','Enter'); pg.wait_for_timeout(2500); confere(pg.locator('nav [data-aba=evolucao][aria-current=page]').count()==1 and pg.locator('.sheet:not(.vai)').count()==0,'não abriu a Evolução')
    # um backup não traz consentimento, e fora do Claude a ajuda extra não existe
    pg.click('[data-a=ajustes]'); confere(pg.locator('[data-ia]').count()==0,'a ajuda do Claude apareceu fora do Claude'); pg.evaluate("document.querySelector('#rb_').value=JSON.stringify({...PV.S,prefs:{som:false,voz:false,iaNuvem:true}})"); pg.evaluate("[...document.querySelectorAll('.sheet details')].forEach(d=>d.open=true)"); pg.click('[data-a=restaura]'); pg.click('.sheet:not(.vai) [data-x]'); pg.wait_for_timeout(300); confere(pg.evaluate('PV.S.prefs.iaNuvem') is False,'o backup trouxe o consentimento')
    # modo avião: recarrega sem rede, com o histórico, e responde
    pg.evaluate('navigator.serviceWorker.ready'); pg.wait_for_timeout(1500); cx.set_offline(True); sv.parar(); pg.reload(); pg.wait_for_function('window.PV'); pg.click('nav .bv'); pg.wait_for_selector('.ialog .eu'); confere(pg.locator('.ialog .eu').count()>=4,'o histórico não voltou'); t=diz(pg,'treinar em jejum funciona?'); confere('jejum' in t,'sem resposta no modo avião: '+t); F.grab(pg,'aviao',w=300,salva='ia_'); cx.close()

    # ---- dentro do Claude, com um claude.use falso ----
    FALSO="""window.__n={use:0,ch:[]};window.claude={use:async n=>{__n.use++;const m=window.__modo||'ok';if(m==='null')return null;return async(i,o)=>{__n.ch.push({i,o:{...o,signal:!!o.signal,onText:!!o.onText}});const m=window.__modo||'ok',e=c=>{throw{code:c,message:c}};
      if(m==='recusa')e('not_granted');if(m==='limite')e('rate_limited');if(m==='lenta')return new Promise((r,j)=>o.signal.addEventListener('abort',()=>j({code:'cancelled',message:'x'})));if(m==='negou')e('refused');
      const t=m==='html'?'<img src=x onerror=window.xss=1><b>Olá</b>':m==='num'?'Coma bem. Mire em 2000 kcal e 120 g de proteína. Durma cedo.':'Beba água **aos poucos** — sem pressa.\\nACAO: agua 300';o.onText&&o.onText({text:t,delta:t});return{text:t,truncated:false,modelTierApplied:'complex',...(m==='outro'?{}:{modelApplied:o.model})}}}};"""
    with servidor('') as sv2:
        def dentro(modo,st,liga=True):
            cx=b.new_context(viewport={'width':W,'height':H},locale='pt-BR',timezone_id='America/Sao_Paulo',service_workers='block',reduced_motion='reduce'); cx.add_init_script(SH%off(15,20)); cx.add_init_script(f"window.__modo='{modo}';"+(FALSO if modo!='sem' else '')); semeia(cx,st); pg=cx.new_page(); ouve(pg,er); pg.set_default_timeout(20000); pg.route('**/q.html',lambda r:r.fulfill(body='<body style="margin:0"><iframe src="artifact/index.html" style="border:0;width:100vw;height:100vh"></iframe>',content_type='text/html')); pg.goto(sv2.url+'q.html'); pg.wait_for_timeout(800); f=pg.frames[1]; f.wait_for_function('window.PV'); f.evaluate(LEVE)
            if liga: f.click('[data-a=ajustes]'); f.click('[data-ia=mostra]'); f.wait_for_selector('[data-ia=liga]')
            return cx,pg,f
        def ligada(st): return {**st,'prefs':dict(som=False,voz=False,iaNuvem=True)}
        cx,pg,f=dentro('ok',ST); F.grab(pg,'consente',w=500,salva='ia_'); confere(f.evaluate('__n.use')==0 and f.evaluate('PV.S.prefs.iaNuvem') is False,'usou o Claude antes de a pessoa ligar'); f.click('[data-ia=liga]'); f.wait_for_function('PV.S.prefs.iaNuvem===true'); pg.wait_for_timeout(400); f.click('nav .bv'); f.wait_for_selector('.ialog')
        diz(f,'to com 64 kg',300); diz(f,'whey vale a pena?',300); f.wait_for_function("document.querySelectorAll('.ian').length==1&&__n.ch.length==1"); pg.wait_for_timeout(300); diz(f,'Marina quer saber: quantas séries por músculo?',300); f.wait_for_function('__n.ch.length==2'); f.wait_for_selector('.ian small'); f.wait_for_function("document.querySelector('.ian small').textContent==='Claude Opus 5.6'"); c=f.evaluate('__n.ch[1]'); tx=json.dumps(c['i'],ensure_ascii=False); confere(c['o']['model']=='claude-opus-5-6' and c['o']['modelTier']=='complex' and c['o']['cache'] is False and c['i'][0]['role']=='user' and c['i'][-1]['role']=='user','chamada fora do contrato: '+str(c['o'])); confere('Marina' not in tx and 'Souza' not in tx and '64 kg' not in tx and 'whey' in tx,'nome, peso ou histórico errado no que foi para o Claude'); a=f.locator('.ian p').last.inner_text(); confere('**' not in a and '—' not in a and 'ACAO' not in a,'texto do Claude sem limpar: '+a); confere(f.locator('.ian .btn').last.inner_text()=='Registrar 300 ml' and not f.evaluate(ag),'a ação do Claude precisa esperar o toque'); F.grab(pg,'claude',w=400,salva='ia_'); f.locator('.ian .btn').last.click(); confere(f.evaluate(ag)==300,'o botão do Claude não registrou')
        n=f.evaluate('__n.ch.length'); diz(f,'to com dor no peito',600); diz(f,'tenho diabetes, posso treinar?',600); diz(f,'bebi 200 ml',600); diz(f,'to me despedindo do pessoal',600); confere(f.evaluate('__n.ch.length')==n,'mensagem grave, de saúde ou de registro foi enviada'); cx.close()
        for modo in('html','outro','recusa','limite','negou','lenta','null','num','sem'):
            st=ligada(ST) if modo!='num' else ligada({**ST,'perfil':{**P,'semnum':True}}); cx,pg,f=dentro(modo,st,False)
            if modo=='lenta': pg.clock.install()
            f.click('nav .bv'); f.wait_for_selector('.ialog'); diz(f,'preciso ir até a falha?',500); lo=f.locator('.iab .tx .gh').last.inner_text(); confere('repetições' in lo,f'{modo}: a resposta do aparelho sumiu')
            pg.wait_for_timeout(700); nu=f.locator('.ian').count(); t=f.locator('.ian').last.inner_text() if nu else ''
            if modo=='html': confere(not f.evaluate('window.xss') and f.locator('.ian img,.ian b').count()==0 and '<img' in t,'a resposta do Claude virou HTML')
            if modo=='outro': confere('outro modelo' in t,'não disse que outro modelo respondeu: '+t)
            if modo in('recusa','null','sem'): confere(nu==0,f'{modo}: sobrou balão do Claude'); diz(f,'quantas repetições fazer?',500); confere(f.evaluate("window.__n?__n.ch.length:0")<=1,f'{modo}: insistiu')
            if modo in('limite','negou'): confere('resposta acima' in t or 'preferiu' in t,f'{modo}: {t}'); n=f.evaluate('__n.ch.length'); diz(f,'quantas repetições fazer?',600); confere(modo!='limite' or f.evaluate('__n.ch.length')==n,'não esperou depois do limite')
            if modo=='num': confere('kcal' not in t and ' g ' not in t and 'Durma cedo' in t,'número para quem não vê número: '+t); confere('SEM NÚMEROS' in json.dumps(f.evaluate('__n.ch[0].i'),ensure_ascii=False),'faltou avisar o Claude'); 
            if modo=='lenta': confere('Pensando' in t,'sem estado de espera: '+t); pg.clock.fast_forward(125000); pg.wait_for_timeout(500); t=f.locator('.ian').last.inner_text(); confere('demorou demais' in t,'a espera não terminou: '+t)
            print(modo,'→',t.replace('\n',' | ')[:120]); cx.close()
        cx,pg,f=dentro('ok',ligada({**ST,'perfil':{**P,'idade':16}}),False); f.click('[data-a=ajustes]'); confere(f.locator('[data-ia]').count()==0,'a ajuda extra apareceu para menor de 18'); cx.close()
    b.close()
F.sheet([n for n,_ in F.l],'ia_tela.png',5); fim()
