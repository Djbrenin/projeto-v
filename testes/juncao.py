"""O que só aparece com os ramos juntos: portão de esforço nas ações do V, teclado na conversa, consentimento, cardio guardado, apagar tudo e aparelho sem 3D."""
from comum import *
from playwright.sync_api import sync_playwright
P=dict(nome='Marina',idade=29,altura=168,peso=64,sexo='f',objetivo='massa',nivel='int',dias=3,local='academia',treinoH='18:00',acorda='07:00',dorme='23:00',rotina='sentado',clima='quente',dieta='tudo',evita=[],turno='dia',criado=1)
ST=dict(v=1,perfil=P,plano=dict(ciclo=1,semana=2,idx=0),treinos=[],cardio=[],diario={hojek():dict(check=dict(sono=7,dor=0,energia=4))},corpo=[],fcr=[],trocas={},atual=None,prefs=dict(som=False,voz=False),along=[],meus=[],guia=dict(kcalAj=0,rev=None,foco=None))
VV="(()=>{const v=new EventTarget();let h=null;Object.defineProperties(v,{height:{get:()=>h==null?innerHeight:h,set:x=>{h=x}},offsetTop:{value:0},scale:{value:1},width:{get:()=>innerWidth}});Object.defineProperty(window,'visualViewport',{value:v,configurable:true})})()"
SEMGL="HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)"
er=[]; PORTAO="[...document.querySelectorAll('.sheet:not(.vai) h2')].some(h=>/médico antes/.test(h.textContent))"
def pede(pg,q):
    n=pg.locator('.iab:not(.pensa)').count(); pg.fill('#vt',q); pg.press('#vt','Enter'); pg.wait_for_function(f"document.querySelectorAll('.iab:not(.pensa)').length>{n}"); pg.wait_for_timeout(300)
with segura(er),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    def abre(st,*extra):
        cx=b.new_context(viewport={'width':390,'height':844},has_touch=True,service_workers='block',locale='pt-BR',timezone_id='America/Sao_Paulo'); cx.add_init_script(SH%off(15,20)); cx.add_init_script(SEMGL)
        for e in extra: cx.add_init_script(e)
        semeia(cx,st); pg=cx.new_page(); ouve(pg,er); pg.set_default_timeout(12000); pg.goto(sv.url); pg.wait_for_function('window.PV'); pg.wait_for_timeout(500); return pg
    # a oferta de treino feita antes do sinal de alerta não fura o portão depois dele
    for q,acao in(('quero começar o treino','.iaa .btn'),):
        pg=abre(ST); pg.click('nav .bv'); pede(pg,q); pg.evaluate("Object.assign(PV.S.perfil,{s1:true,alerta:true})"); pg.locator(acao).filter(has_text='treino').first.click(); pg.wait_for_timeout(500)
        confere(pg.evaluate(PORTAO) and not pg.evaluate("!!PV.S.atual||!!document.querySelector('#pn')"),'o treino pedido ao V passou pelo sinal de alerta')
    # o mesmo na ação de cardio, forte e leve
    for modo in('tiro','base'):
        pg=abre(ST); pg.click('nav .bv'); pg.wait_for_selector('.ialog .iab'); pg.evaluate("m=>{const r=IA.responde;IA.responde=(S,q,a,c)=>q==='teste do portão'?{id:'t',t:'ok',fontes:[],ops:[],acoes:[{nome:'cardio',args:{modo:m},rot:'Começar',conf:1}]}:r(S,q,a,c)}",modo); pede(pg,'teste do portão'); pg.evaluate("Object.assign(PV.S.perfil,{s1:true,alerta:true})"); pg.locator('.iaa .btn',has_text='Começar').last.click(); pg.wait_for_timeout(500)
        confere(pg.evaluate(PORTAO) and not pg.evaluate("!!PV.S.cardioAtual||!!document.querySelector('#ct')"),f'o cardio {modo} pedido ao V passou pelo sinal de alerta')
    # teclado aberto na conversa: a altura dele é descontada uma vez só
    pg=abre(ST,VV); pg.click('nav .bv'); pg.wait_for_selector('.ialog .iab'); pg.focus('#vt'); pg.evaluate("visualViewport.height=480;visualViewport.dispatchEvent(new Event('resize'))"); pg.wait_for_timeout(700)
    y,h,k=pg.evaluate("[document.querySelector('#vf').getBoundingClientRect().bottom,document.querySelector('.ialog').getBoundingClientRect().height,getComputedStyle(document.documentElement).getPropertyValue('--kb')]"); print('teclado:',y,h,k); confere(y<=480,f'o teclado cobre o campo ({y})'); confere(h>=140,f'sobrou pouco espaço para a conversa ({h}px)')
    # a escolha da pessoa fica depois de reabrir; restaurar backup não traz consentimento nem cardio de outro aparelho
    CA=dict(modo='base',t0=1,pausa=0,p0=0,lev=0,mod=0,vig=0,s=0,n=0)
    pg=abre({**ST,'prefs':dict(som=False,voz=False,iaNuvem=True)}); pg.evaluate('PV.S=PV.S'); pg.reload(); pg.wait_for_function('window.PV'); confere(pg.evaluate('PV.S.prefs.iaNuvem')==True,'a escolha sobre a ajuda do Claude se perdeu ao reabrir')
    pg.click('[data-a=ajustes]'); pg.evaluate("t=>{document.querySelectorAll('.sheet details').forEach(d=>d.open=true);document.querySelector('#rb_').value=t}",json.dumps({**ST,'cardioAtual':CA,'prefs':dict(som=False,voz=False,iaNuvem=True)})); pg.click('[data-a=restaura]'); pg.click('.sheet:not(.vai) [data-x]'); pg.wait_for_timeout(500)
    confere(pg.evaluate('[PV.S.prefs.iaNuvem,PV.S.cardioAtual]')==[False,None],'o backup trouxe consentimento ou cardio em andamento')
    # apagar tudo leva a conversa junto
    pg.click('nav .bv'); pede(pg,'quanta proteína por dia?'); confere(pg.evaluate("!!localStorage.getItem('projetov.ia')"),'a conversa não foi guardada'); pg.locator('.sheet .pega').click(); pg.wait_for_timeout(400); pg.click('[data-a=ajustes]'); pg.click('[data-a=zera]'); pg.click('.sheet:not(.vai) [data-x]'); pg.wait_for_timeout(500)
    confere(pg.evaluate("Object.keys(localStorage).filter(k=>/^(projetov|forja)/.test(k))")==[],'sobrou dado depois de apagar tudo: '+str(pg.evaluate("Object.keys(localStorage)")))
    # cardio de verdade sobrevive à recarga
    pg=abre(ST); pg.click('nav [data-aba=treino]'); pg.click('.sub [data-aba=cardio]'); pg.click('[data-a=cardio][data-v=base]'); pg.wait_for_selector('#ct'); pg.wait_for_timeout(600); confere(pg.evaluate('!!PV.S.cardioAtual'),'o cardio não foi guardado'); pg.reload(); pg.wait_for_function('window.PV'); confere(pg.evaluate('!!PV.S.cardioAtual'),'o cardio se perdeu ao reabrir')
    # sem 3D: um aviso só, e o app segue
    pg=abre(ST); pg.click('nav [data-aba=nutri]'); pg.click('nav [data-aba=hoje]'); pg.wait_for_timeout(300); n=pg.locator('.sem3d').count(); confere(n==1,f'aviso de aparelho sem 3D apareceu {n} vezes')
    b.close()
fim()
