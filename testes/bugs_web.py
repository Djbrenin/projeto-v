"""Bugs conhecidos que só aparecem na tela, cada um com o comportamento certo. Detalhes em BUGS.md.

    python3 testes/bugs_web.py          todos
    python3 testes/bugs_web.py 11 24    só esses números"""
from comum import *
from playwright.sync_api import sync_playwright
import shutil,tempfile,re
bugs=Bugs()
abre_tudo="document.querySelectorAll('.sheet details').forEach(d=>d.open=true)"
def treino(p,ex=None):
    """Começa o treino de hoje e, se pedir, vai para o exercício de índice ex."""
    p.click('main [data-a=comeca]')
    if ex is not None: p.click(f'.pips [data-i="{ex}"]')
def serie(p,kg=None,r=None):
    if kg is not None: p.fill('#kg',str(kg))
    if r is not None: p.fill('#rp',str(r))
    p.click('[data-a=conclui]')

@bugs(4)
def _(b,sv):
    e=[]
    with app(b,sv,st(dict(alerta=True,s1=True),diario=CK)) as p:
        p.click('nav [data-aba=treino]'); treino(p); p.clock.run_for(300)
        if p.evaluate('!!PV.S.atual') : e.append('com dor no peito marcada, o treino começa sem nenhuma pergunta')
    with app(b,sv,st(dict(alerta=True,s1=True),diario=CK)) as p:
        p.click('nav [data-aba=treino]'); p.click('.sub [data-aba=cardio]'); p.click('[data-a=cardio][data-v=tiro]'); p.clock.run_for(300)
        if p.query_selector('#ct'): e.append('com dor no peito marcada, o intervalado 4 × 4 começa sem nenhuma pergunta')
        r=p.evaluate("G.pergunta(PV.S,'cardio atrapalha o músculo?',Date.now())")
        if r.get('act') in('ir-cardio','cardio'): e.append(f"com sinal de alerta, a resposta de cardio oferece o botão \"{r.get('bt')}\"")
    return e
@bugs(7)
def _(b,sv):
    raw=json.dumps(st(dict(nome='Original'),diario=CK))[:-40]
    with app(b,sv,raw) as p:
        p.evaluate('PV.S=PV.S')   # a primeira gravação
        if not p.evaluate("r=>Object.values(localStorage).some(v=>v.includes(r))",'"nome": "Original"'): return 'depois da primeira gravação não sobra nenhuma cópia dos dados que não puderam ser lidos'
@bugs(8)
def _(b,sv):
    e=[]
    for k in('plano','treinos','cardio','diario','corpo','fcr','trocas','prefs','along','meus','guia','atual'):
        with app(b,sv,st(**{k:None})) as p:
            r=p.evaluate("(()=>{const r=[];for(const a of['hoje','treino','cardio','alongar','exercicios','nutri','evolucao'])try{PV.vai(a)}catch(e){r.push(a)}return r})()")
            if r or p.er: e.append(f'"{k}": null → não abre: {", ".join(r) or p.er[0]}')
    return e
@bugs(9)
def _(b,sv):
    e=[]; X=lambda n:f'<img src=x onerror="(window.__x=window.__x||[]).push(\'{n}\')">'
    t=lambda **k:dict(dict(ts=ms(28),ini=ms(28)-36e5,xp=1,nome='a',ex=[dict(id='supino',n=1,sets=[dict(kg=1,r=1)])]),**k)
    casos=dict(plano=dict(plano=dict(ciclo=X('plano.ciclo'),semana=X('plano.semana'),idx=0)),treinofc=dict(treinos=[t(fc=dict(med=X('treinos[].fc.med'),max=1))]),cardiofc=dict(cardio=[dict(ts=ms(28),min=5,modo='base',fc=X('cardio[].fc'))]),
      atual=dict(atual=dict(nome=X('atual.nome'),i=0,ini=ms(29),ex=[dict(id='supino',n=X('atual.ex[].n'),lo=X('atual.ex[].lo'),hi=2,rir=X('atual.ex[].rir'),sets=[],kg=1,r=1,d=60,dica=X('atual.ex[].dica'))])),trocas=dict(trocas={X('trocas'):X('trocas'),'supino':X('trocas.supino')}),along=dict(along=[dict(ts=ms(28),min=5,rot=X('along.rot'),mus={X('along.mus'):1})]),nome=dict(perfil={**PESSOA,'nome':X('nome')}))
    for ch in casos.values():
        with app(b,sv,st()) as p:
            p.click('[data-a=ajustes]'); p.evaluate(abre_tudo); p.fill('#rb_',json.dumps({**st(),**ch})); p.click('[data-a=restaura]'); q=p.query_selector('.sheet .btn:has-text("Restaurar"):not([data-a])')
            if not q: continue
            q.click(); p.clock.run_for(300)
            for a in('hoje','treino','cardio','alongar','nutri','evolucao'): p.evaluate("a=>{try{PV.vai(a)}catch(e){}}",a); p.clock.run_for(50)
            if ch.get('atual'): p.evaluate("PV.vai('hoje')"); (p.click('#fala .btn') if p.query_selector('#fala [data-act=retoma]') else None); p.clock.run_for(100)
            p.wait_for_timeout(150); x=p.evaluate('window.__x')
            if x: e.append('rodou código vindo de '+', '.join(sorted(set(x))))
    return e
@bugs(10)
def _(b,sv):
    with app(b,sv,st(diario=CK)) as p:
        treino(p); serie(p,50,8); p.click('[data-a=pula-desc]'); serie(p,50,8); p.click('[data-a=pula-desc]')
        p.click('.full [data-a=troca]'); av=p.inner_text('.sheet'); p.click('.sheet .exs [data-id]'); p.clock.run_for(300)
        if p.query_selector('.sheet'): return   # passou a perguntar antes
        n=p.evaluate("PV.S.atual.ex.reduce((a,x)=>a+x.sets.length,0)")
        if n<2 and not re.search('série',av): return f'2 séries feitas de agachamento, troca para outro exercício: sobraram {n}, e a tela não avisou'
@bugs(11)
def _(b,sv):
    with app(b,sv,st(diario=CK)) as p:
        treino(p,5); p.click('[data-a=crono]'); p.clock.run_for(2000); p.click('.pips [data-i="0"]'); a=p.input_value('#rp'); p.clock.run_for(30000); d=p.input_value('#rp')
        if a!=d: serie(p,40); return f'cronômetro ligado na prancha, toque no agachamento: repetições foram de {a} para {d} sozinhas e a série gravou {p.evaluate("PV.S.atual.ex[0].sets[0].r")}'
@bugs(12)
def _(b,sv):
    e=[]; tarde=dict(dorme='02:00',acorda='10:00')
    with app(b,sv,st(tarde),quando=em(29,0,30)) as p:
        p.click('nav [data-aba=evolucao]'); p.fill('#npeso','70.5'); p.click('#fpeso button'); p.clock.fast_forward(10*36*10**5); p.reload(); p.wait_for_function('window.PV'); p.click('nav [data-aba=evolucao]'); p.fill('#npeso','70'); p.click('#fpeso button'); n=p.evaluate('PV.S.corpo.length')
        if n<2: e.append('pesou às 0h30 (ainda é o dia 28 no diário) e de novo às 10h30 do dia 29: o primeiro peso foi apagado')
    with app(b,sv,st(tarde,diario={'2026-12-28':{'agua':[dict(t=ms(28,20),ml=2500)]}}),quando=em(29,0,30)) as p:
        p.click('nav [data-aba=evolucao]'); g=p.evaluate("[...document.querySelectorAll('.cols i')].at(-1).title"); p.click('nav [data-aba=nutri]'); h=p.inner_text('.lag b')
        if '2,5' in h and '2,5' not in g: e.append(f'às 0h30 a aba Nutrição mostra {h} hoje e o gráfico de água marca "hoje" como {g}')
    return e
@bugs(13)
def _(b,sv):
    d=pathlib.Path(tempfile.mkdtemp())/'app'; shutil.copytree(ENTREGA/'projeto-v',d); s=Servidor(('127.0.0.1',0),functools.partial(_Q,directory=str(d))); threading.Thread(target=s.serve_forever,daemon=True).start(); cx=b.new_context(viewport={'width':390,'height':844})
    try:
        cx.add_init_script(SEM3D); semeia(cx,st()); p=cx.new_page(); p.goto(f'http://localhost:{s.server_port}/'); p.evaluate('navigator.serviceWorker.ready.then(()=>1)'); p.reload(); p.wait_for_function('window.PV')
        f=d/'logic.js'; f.write_text(f.read_text(encoding='utf-8')+'\n/*versao 2*/',encoding='utf-8'); w=d/'sw.js'; w.write_text(re.sub(r'projetov-\w+','projetov-dois',w.read_text(encoding='utf-8'),count=1),encoding='utf-8')
        p.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); L="fetch('logic.js').then(r=>r.text()).then(t=>t.includes('versao 2'))"
        for i in range(16):
            p.wait_for_timeout(500)
            if p.evaluate(L): return f'a página aberta na versão 1 já recebe arquivo da versão 2, {(i+1)*.5:.1f} s depois, sem recarregar e sem aviso (cache: {p.evaluate("caches.keys()")})'
    finally: cx.close(); s.shutdown(); shutil.rmtree(d.parent,ignore_errors=True)
_Q=__import__('comum')._Quieto
SOM='''window.__osc=[];window.__est='running';class G{constructor(){this.gain={setValueAtTime(){},exponentialRampToValueAtTime(){}}}connect(x){return x}disconnect(){}}window.AudioContext=window.webkitAudioContext=class extends EventTarget{constructor(){super();this.destination={}}get state(){return window.__est}get currentTime(){return 5}resume(){return Promise.resolve()}suspend(){return Promise.resolve()}createGain(){return new G}createOscillator(){return{frequency:{},connect(x){return x},start(t){window.__osc.push(window.__est)},stop(){},disconnect(){}}}}'''
@bugs(14)
def _(b,sv):
    with app(b,sv,st(diario=CK,prefs=dict(som=True,voz=False)),js=[SOM]) as p:
        treino(p); serie(p,50,8); p.evaluate("__osc.length=0;__est='interrupted'"); p.clock.fast_forward(200000); p.clock.run_for(1000); o=p.evaluate('__osc')
        if o: return f'fim do descanso com o áudio interrompido (ligação, Siri): {len(o)} sons ficam agendados e tocam quando o áudio volta'
BLE='''()=>{window.__L=[];window.__n=0;window.__falha=false;window.__ouv=0;const ch={startNotifications:async()=>{},addEventListener:(t,f)=>__L.push(f),removeEventListener:(t,f)=>{const i=__L.indexOf(f);if(i>=0)__L.splice(i,1)}};window.__hr=b=>{const d=new DataView(new ArrayBuffer(4));d.setUint8(0,0);d.setUint8(1,b);__L.slice().forEach(f=>f({target:{value:d}}))};const dev=new EventTarget(),on=dev.addEventListener.bind(dev),off=dev.removeEventListener.bind(dev);dev.addEventListener=(t,f,o)=>{__ouv++;on(t,f,o)};dev.removeEventListener=(t,f)=>{__ouv--;off(t,f)};dev.gatt={connect:async()=>{__n++;if(__falha)throw new DOMException('x','NetworkError');return{getPrimaryService:async()=>({getCharacteristic:async()=>ch})}},disconnect(){dev.dispatchEvent(new Event('gattserverdisconnected'))}};on('gattserverdisconnected',()=>{__L.length=0});window.__dev=dev;Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>dev},configurable:true})}'''
cai="__dev.dispatchEvent(new Event('gattserverdisconnected'))"
def liga(p): p.click('header .fc'); p.click('[data-a=ble]'); p.wait_for_timeout(80)
def desliga(p): p.click('header .fc'); p.click('[data-a=desliga]')
def anda(p,s):
    for _ in range(s): p.clock.run_for(1000); p.wait_for_timeout(8)
@bugs(15)
def _(b,sv):
    e=[]
    with app(b,sv,st(diario=CK)) as p:
        p.evaluate(BLE); liga(p); desliga(p); liga(p); desliga(p); liga(p); o=p.evaluate('__ouv')
        if o>1: e.append(f'3 conexões no mesmo aparelho: {o} ouvintes de desconexão acumulados')
    with app(b,sv,st(diario=CK)) as p:
        p.evaluate(BLE); liga(p); p.evaluate(cai); desliga(p); liga(p); anda(p,3); p.evaluate('PV.HR.h.length=0;__hr(100)'); n=p.evaluate('PV.HR.h.length')
        if n>1: e.append(f'caiu, a pessoa desligou e ligou de novo na mão: a tentativa automática ainda pendente assina outra vez e cada batimento entra {n} vezes')
    return e
@bugs(17)
def _(b,sv):
    with app(b,sv,st(dict(alerta=True,s3=True),diario=CK)) as p:
        p.click('#fala .btn')   # "Já fui liberado" da lesão
        if p.query_selector('.sheet [data-x]'): p.click('.sheet [data-x]')   # o app pede confirmação
        p.click('[data-a=ajustes]'); p.click('.sheet [data-a=perfil]')
        for _ in range(12):
            if p.query_selector('.full [name=s1]'): p.check('.full [name=s1]')
            p.click('.full form .btn:not([type=button])'); p.clock.run_for(50)
            if not p.query_selector('.full'): break
        if p.evaluate('PV.S.perfil.s1&&!PV.S.perfil.alerta'): return 'liberado de uma lesão, a pessoa marca depois "dor no peito, tontura ou falta de ar com esforço": o alerta não acende e o V segue sugerindo treino'
def cadastra(p):
    vai=lambda:p.click('#fp > .btn'); esc=lambda n,v:p.click(f'[data-cart={n}] [data-v={v}]')
    p.fill('#nome','Zé'); p.fill('#idade','30'); vai(); p.fill('#altura','170'); p.fill('#peso','70'); esc('sexo','m'); vai(); esc('objetivo','massa'); vai(); vai(); esc('turno','dia'); vai(); esc('rotina','pe'); esc('clima','quente'); vai(); vai(); vai(); vai(); p.clock.run_for(300)
def algum_aviso(p,passos):
    """Junta os avisos que ficaram pelo menos 1 s na tela durante os passos."""
    v=[]
    for f in passos: f(); p.clock.run_for(1000); v+=p.evaluate(AVISOS); p.clock.run_for(6000)
    v.append(p.inner_text('body')); return any(re.search('não est[áã]o? (guardando|sendo guardad|salv)|não consigo guardar|sem espaço|memória cheia',x,re.I) for x in v)
@bugs(18)
def _(b,sv):
    with app(b,sv,None,js=["Object.defineProperty(window,'localStorage',{get(){throw new DOMException('x','SecurityError')}})"]) as p:
        cadastra(p); beb=lambda:(p.click('nav [data-aba=nutri]'),p.click('[data-a=bebi] >> nth=0'))
        if not algum_aviso(p,[beb,beb]): return 'com o armazenamento bloqueado (Safari sem cookies), o cadastro e os registros parecem funcionar, e tudo some ao fechar'
CHEIO="window.__cheio=0;{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__cheio)throw new DOMException('q','QuotaExceededError');return s.call(this,k,v)}}"
@bugs(19)
def _(b,sv):
    with app(b,sv,st(diario=CK),js=[CHEIO]) as p:
        p.click('nav [data-aba=nutri]'); p.evaluate('window.__cheio=1'); beb=lambda:p.click('[data-a=bebi] >> nth=0')
        if not algum_aviso(p,[beb,beb]): return 'com a memória cheia, beber água mostra só "+200 ml registrados": o aviso de que nada foi guardado é trocado no mesmo instante'
@bugs(20)
def _(b,sv):
    with app(b,sv,st(diario=CK)) as p:
        q=p.context.new_page(); q.set_default_timeout(4000); q.goto(sv.url); q.wait_for_function('window.PV'); p.click('nav [data-aba=nutri]'); p.click('[data-a=bebi][data-v="500"]'); p.wait_for_timeout(100); q.click('nav [data-aba=evolucao]'); q.fill('#npeso','70'); q.click('#fpeso button'); q.wait_for_timeout(100)
        g=q.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('projetov.v1'));return[(s.diario['2026-12-29'].agua||[]).length,s.corpo.length]})()")
        if g!=[1,1]: return f'aba 1 registra água, aba 2 registra peso: ficaram {g[0]} registro de água e {g[1]} de peso (deviam ser 1 e 1)'
@bugs(24)
def _(b,sv):
    e=[]
    for W,H in((390,844),(360,640)):
        for fx in(.12,.5,.88):
            with app(b,sv,st(diario=CK),W=W,H=H,calmo=False,relogio=False,js=[SH%(ms()-int(datetime.datetime.now().timestamp()*1000))]) as p:
                treino(p); p.wait_for_timeout(400); p.fill('#kg','50')
                for s in(1,2):
                    p.query_selector('[data-a=conclui]').scroll_into_view_if_needed(); p.wait_for_timeout(150); q=p.query_selector('[data-a=conclui]').bounding_box(); xy=(q['x']+q['width']*fx,q['y']+q['height']/2); p.touchscreen.tap(*xy); p.wait_for_timeout(180); p.touchscreen.tap(*xy); p.wait_for_timeout(350); n,d=p.evaluate('[PV.S.atual.ex[0].sets.length,!!PV.S.atual.rest]')
                    if n!=s: e.append(f'{W}×{H}, série {s}, toque a {fx:.0%} da largura: o segundo toque apagou a série'); break
                    if not d: e.append(f'{W}×{H}, série {s}, toque a {fx:.0%} da largura: o segundo toque pulou o descanso')
                    if p.query_selector('[data-a=pula-desc]'): p.click('[data-a=pula-desc]')
    return e
@bugs(25)
def _(b,sv):
    with app(b,sv,st(diario=CK)) as p:
        treino(p,5); p.click('[data-a=crono]'); p.clock.run_for(20000); p.click('.full [data-a=pausa-treino]'); p.click('.sheet [data-x=p]'); p.clock.fast_forward(600000); p.click('main [data-a=comeca]')
        if p.query_selector('text=Parar cronômetro'): p.click('[data-a=crono]')
        v=int(p.input_value('#rp'))
        if v>90: return f'20 s de prancha, "Pausar e voltar depois", volta 10 min depois e toca em Parar: o app marca {v} segundos'
@bugs(26)
def _(b,sv):
    e=[]
    with app(b,sv,st(diario=CK)) as p:
        p.evaluate(BLE); liga(p); p.evaluate('__falha=true;'+cai); desliga(p); p.evaluate('__falha=false'); anda(p,4)
        if p.evaluate('PV.HR.est')!='off': e.append('a pulseira cai, a pessoa toca em Desconectar e, 1,5 s depois, o app conecta de novo')
    with app(b,sv,st(diario=CK)) as p:
        p.evaluate(BLE); liga(p); p.evaluate('__falha=true;'+cai); anda(p,60)
        if p.inner_text('header .fc').startswith('Reconectando'): e.append(f'depois de {p.evaluate("__n")-1} tentativas o app desiste, mas o botão diz "Reconectando…" para sempre')
    return e
@bugs(27)
def _(b,sv):
    with app(b,sv,st(dict(turno='noite',escala=dict(tipo='12x36',ref='2026-12-29',ini='19:00',fim='07:00',traj=30,folga='dia',exc={})),diario=CK)) as p:
        p.click('[data-a=ajustes]'); p.click('.sheet [data-a=perfil]'); p.fill('#idade','16')
        for _ in range(12):
            p.click('.full form .btn:not([type=button])'); p.clock.run_for(50)
            if not p.query_selector('.full'): break
        if p.query_selector('#noite'): return 'perfil de quem trabalha à noite com a idade trocada para 16: a tela Hoje segue com plantão, cochilo e café leve antes de dormir'
@bugs(28)
def _(b,sv):
    e=[]
    with app(b,sv,st(diario=CK)) as p:
        p.click('nav [data-aba=nutri]')
        for v in('1.500','1,5','2 litros'):
            p.evaluate("PV.S.diario['2026-12-29'].agua=[]"); p.click('[data-a=agua-outro]'); p.fill('#mlx',v); p.click('#fag button'); g=p.evaluate("PV.S.diario['2026-12-29'].agua.map(x=>x.ml)"); p.keyboard.press('Escape'); p.clock.run_for(300)
            if g and g[0]<50: e.append(f'"{v}" registra {g[0]} ml sem estranhar')
    return e
if __name__=='__main__':
    with servidor() as sv,sync_playwright() as pw:
        b=pw.chromium.launch(args=GL); bugs.roda(b,sv); b.close()
    fim()
