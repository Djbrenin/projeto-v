"""Movimento que responde ao dedo, com toque de verdade: folha (distância, velocidade, pegar no meio, rolagem do conteúdo), tela cheia,
arrasto da borda, orbe do V, miniatura, água que conta do valor antigo e reduzir movimento.

    python3 testes/visual_toque.py"""
from comum import *
from playwright.sync_api import sync_playwright
import functools
Y="(()=>{const w=document.querySelector('.sheet:not(.vai)>.win');return w?new DOMMatrix(getComputedStyle(w).transform).m42:null})()"
ABERTA="!!document.querySelector('.sheet:not(.vai)')"
class Dedo:
    """Um dedo pelo protocolo do navegador: passa pela rolagem nativa, como no aparelho. O horário de cada evento é o que diz a velocidade."""
    def __init__(s,p): s.p=p; s.c=p.context.new_cdp_session(p); s.t=time.time()
    def _(s,k,x,y): s.c.send('Input.dispatchTouchEvent',dict(type=k,touchPoints=[] if k=='touchEnd' else [dict(x=x,y=y,id=1)],timestamp=s.t)); s.x,s.y=x,y
    def poe(s,x,y): s.t=max(s.t+.05,time.time()); s._('touchStart',x,y)
    def leva(s,x,y,ms,n=8):
        x0,y0=s.x,s.y
        for i in range(1,n+1): s.t+=ms/n/1000; s._('touchMove',x0+(x-x0)*i/n,y0+(y-y0)*i/n)
    def espera(s,ms): s.t+=ms/1000; s._('touchMove',s.x,s.y)
    def solta(s): s.t+=.008; s._('touchEnd',s.x,s.y)
import time
def abre(p,a='ajustes',dorme=700):
    p.evaluate("a=>{const b=document.createElement('button');b.dataset.a=a;document.body.append(b);b.click();b.remove()}",a); p.wait_for_selector('.sheet:not(.vai)'); p.wait_for_timeout(dorme)
def some(p): p.wait_for_function("!document.querySelector('.sheet')",timeout=3000)
AG=dict(diario={})
with servidor() as sv,sync_playwright() as pw:
    b=pw.chromium.launch(args=GL); A=functools.partial(app,b,sv,relogio=False,calmo=False)
    with A(st(diario={hojek():{'agua':[{'t':1,'ml':300}]}})) as p:
        p.set_default_timeout(8000); d=Dedo(p); alt=lambda:p.evaluate("document.querySelector('.sheet:not(.vai)>.win').offsetHeight"); topo=lambda:p.evaluate("document.querySelector('.sheet:not(.vai)>.win').getBoundingClientRect().top")
        # 1. segue o dedo pela alça e pelo conteúdo; pouca distância e devagar: volta
        for de in('alça','conteúdo'):
            abre(p); h=alt(); y=topo()+(20 if de=='alça' else 130); d.poe(195,y); d.leva(195,y+h*.2,500); q=p.evaluate(Y); print(de,'dedo',round(h*.2),'folha',round(q)); confere(abs(q-h*.2)<8,f'pela {de}: o dedo andou {h*.2:.0f} px e a folha {q:.0f}')
            d.espera(150); d.solta(); p.wait_for_timeout(700); confere(p.evaluate(ABERTA) and abs(p.evaluate(Y))<1,f'pela {de}: 20% devagar não voltou ao lugar')
            # 2. distância: 35% devagar fecha
            d.poe(195,y); d.leva(195,y+h*.36,700); d.espera(150); d.solta(); confere(not p.evaluate(ABERTA),f'pela {de}: 36% da altura não fechou'); some(p)
        # 3. velocidade: 70 px em 70 ms fecha; a mesma distância devagar não
        abre(p); y=topo()+130; d.poe(195,y); d.leva(195,y+70,70,5); d.solta(); confere(not p.evaluate(ABERTA),'peteleco de 1 px/ms não fechou'); some(p)
        abre(p); d.poe(195,y); d.leva(195,y+70,500); d.solta(); p.wait_for_timeout(600); confere(p.evaluate(ABERTA),'70 px devagar fechou')
        # 4. pegar no meio da volta: a folha para onde está, sem pulo, e segue o dedo dali
        h=alt(); d.poe(195,y); d.leva(195,y+h*.27,500); d.espera(150); d.solta(); p.wait_for_timeout(60); q0=p.evaluate(Y); d.poe(195,y+40); q1=p.evaluate(Y); p.wait_for_timeout(120); q2=p.evaluate(Y); print('no meio',round(q0),round(q1),round(q2)); confere(q1>2 and q1<=q0+1 and abs(q2-q1)<1,f'não deu para pegar no meio: {q0:.0f}, {q1:.0f}, {q2:.0f}')
        d.leva(195,y+80,120); confere(abs(p.evaluate(Y)-q2-40)<6,'depois de pegar no meio, não seguiu o dedo'); d.espera(120); d.leva(195,y+40,200); d.solta(); p.wait_for_timeout(700); confere(p.evaluate(ABERTA) and abs(p.evaluate(Y))<1,'pega no meio e solta devagar: devia voltar'); p.keyboard.press('Escape'); some(p)
        # pegar durante a abertura
        abre(p,dorme=70); d.poe(195,700); q1=p.evaluate(Y); p.wait_for_timeout(120); q2=p.evaluate(Y); confere(abs(q1-q2)<1,f'abrindo, o dedo não segurou a folha: {q1:.0f} e {q2:.0f}'); d.solta(); p.wait_for_timeout(700); confere(p.evaluate(ABERTA) and abs(p.evaluate(Y))<1,'depois de segurar na abertura, não terminou de abrir'); p.keyboard.press('Escape'); some(p)
        # 5. rolagem do conteúdo não atrapalha: rolado, o dedo que desce rola; no topo, o dedo que sobe rola
        abre(p,'ciencia'); rola="document.querySelector('.sheet .dentro').scrollTop"; d.poe(195,640); d.leva(195,340,300,10); d.solta(); p.wait_for_timeout(400); r0=p.evaluate(rola); d.poe(195,300); d.leva(195,420,300,10); q=p.evaluate(Y); d.espera(120); d.solta(); p.wait_for_timeout(400); r1=p.evaluate(rola); print('rolagem',r0,r1,'folha',q); confere(r0>100 and r1<r0 and abs(q)<1 and p.evaluate(ABERTA),f'rolar o conteúdo mexeu a folha: {r0}, {r1}, {q}')
        # fileira que rola de lado: o gesto é dela
        p.evaluate(rola.replace('scrollTop','scrollTo(0,0)')); d.poe(300,p.evaluate("document.querySelector('.sheet .tags').getBoundingClientRect().top+20")); d.leva(120,d.y+12,250); q=p.evaluate(Y); d.solta(); confere(abs(q)<1,'arrastar a fileira de lado mexeu a folha')
        # clique na alça ainda fecha
        p.click('.sheet .pega'); confere(not p.evaluate(ABERTA),'tocar na alça não fechou'); some(p)
        # 6. orbe único: some da barra com a conversa aberta e volta
        abre(p,'v'); v="getComputedStyle(document.querySelector('nav .bv .orbe')).visibility"; confere(p.evaluate(v)=='hidden','com a conversa aberta há dois orbes'); confere(p.evaluate("!document.querySelector('.orbe.voo')"),'o voo do orbe não terminou'); p.click('.sheet .pega'); some(p); p.wait_for_timeout(500); confere(p.evaluate(v)=='visible' and not p.query_selector('.voo'),'o orbe não voltou para a barra')
        # 7. água de 0,3 para 0,6: conta do valor antigo e o anel acompanha
        p.evaluate("PV.vai('hoje')"); p.wait_for_timeout(1200)
        p.evaluate("()=>{window.__v=[];const f=()=>{const b=document.querySelector('.med [data-m=agua]'),a=document.querySelector('[data-m=q-agua] .ar');if(b)__v.push([+b.textContent.replace(/[^0-9,]/g,'').replace(',','.'),+getComputedStyle(a).getPropertyValue('--q')]);window.__r=requestAnimationFrame(f)};f()}")
        abre(p,'agua-folha'); p.click('.sheet .copos [data-v="300"]'); p.wait_for_timeout(1300); l=p.evaluate("(cancelAnimationFrame(__r),__v)"); n=[x[0] for x in l]; q=[x[1] for x in l]; print('água',min(n),max(n),'anel',round(min(q),1),round(max(q),1),'passos',len(set(q)))
        confere(min(n)==.3 and n[-1]==.6 and n==sorted(n),f'a água não contou de 0,3 a 0,6: {sorted(set(n))}'); confere(min(q)>5 and len(set(q))>4 and q==sorted(q),'o anel pulou ou voltou a zero')
        # 8. exercício: a miniatura voa, a tela entra e sai em até 320 ms, nunca duas telas cheias
        p.evaluate("PV.vai('treino')"); p.wait_for_timeout(900); p.wait_for_function("document.querySelector('.fita img').src.startsWith('data')"); p.click('.fita [data-a=ex] >> nth=0'); confere(bool(p.query_selector('.mini.voo')),'a miniatura não virou o palco'); dur=p.evaluate("Math.max(...document.querySelector('.full').getAnimations().map(a=>a.effect.getTiming().duration))"); confere(dur<=320,f'a entrada dura {dur} ms'); p.wait_for_timeout(600)
        p.evaluate("()=>{window.__s=performance.now();const c=setInterval(()=>{if(!document.querySelector('.retrato')){window.__d=performance.now()-__s;clearInterval(c)}},8);document.querySelector('.full [data-a=volta]').click()}"); confere(p.locator('.full').count()==0,'a tela antiga ainda conta como tela cheia'); p.wait_for_timeout(700); dur=p.evaluate('__d'); print('saída da tela cheia',round(dur),'ms'); confere(dur<420,f'a saída levou {dur:.0f} ms'); confere(not p.query_selector('.voo'),'sobrou a miniatura voando')
        confere(not p.er,f'erros na página: {p.er}')
    # 9. reduzir movimento: tudo na hora e nada se perde
    with app(b,sv,st(diario={hojek():{'agua':[{'t':1,'ml':300}]}}),relogio=False,calmo=True) as p:
        abre(p,'agua-folha',0); confere(p.evaluate(Y)==0,'com movimento reduzido a folha ainda sobe'); p.click('.sheet .copos [data-v="300"]'); p.wait_for_timeout(60); confere(not p.query_selector('.sheet') and p.inner_text('.med [data-m=agua]').replace('\xa0',' ')=='0,6 L','com movimento reduzido a troca não foi na hora')
        d=Dedo(p); abre(p,'ajustes',50); y=p.evaluate("document.querySelector('.sheet>.win').getBoundingClientRect().top")+20; d.poe(195,y); d.leva(195,y+400,400); d.solta(); p.wait_for_timeout(60); confere(not p.query_selector('.sheet'),'com movimento reduzido a folha não fecha arrastando')
        p.evaluate("PV.vai('treino')"); p.click('.fita [data-a=ex] >> nth=0'); confere(not p.query_selector('.voo'),'com movimento reduzido a miniatura voou'); p.click('.full [data-a=volta]'); confere(not p.query_selector('.full,.retrato'),'com movimento reduzido a tela não saiu na hora'); confere(not p.er,f'erros: {p.er}')
    # 10. arrasto da borda, onde o sistema não faz (dentro do Claude): segue o dedo, volta ou fecha
    with servidor('artifact') as s2:
        cx=b.new_context(viewport=dict(width=390,height=844),has_touch=True); cx.add_init_script(SEM3D); semeia(cx,st()); p=cx.new_page(); p.goto(s2.url+'app.js'); p.evaluate("()=>{document.body.innerHTML='<iframe src=\"/index.html\" style=\"position:fixed;inset:0;width:100%;height:100%;border:0\"></iframe>'}"); f=next(x for x in [p.wait_for_selector('iframe').content_frame()]); f.wait_for_function('window.PV'); d=Dedo(p); X="new DOMMatrix(getComputedStyle(document.querySelector('.full')).transform).m41"
        f.evaluate("PV.vai('treino')"); f.click('.fita [data-a=ex] >> nth=0'); p.wait_for_timeout(600); d.poe(8,400); d.leva(90,404,400); q=f.evaluate(X); confere(abs(q-82)<8,f'a tela não seguiu o dedo na borda: {q}'); d.espera(120); d.solta(); p.wait_for_timeout(500); confere(abs(f.evaluate(X))<1,'arrasto curto da borda não voltou'); d.poe(8,400); d.leva(260,404,350); d.solta(); p.wait_for_timeout(500); confere(not f.query_selector('.full,.retrato'),'arrasto longo da borda não fechou')
        f.click('main [data-a=comeca]'); f.click('.sheet form .btn'); p.wait_for_timeout(500); d.poe(8,300); d.leva(260,304,350); d.solta(); p.wait_for_timeout(600); confere(bool(f.query_selector('.full')) and 'Sair do treino' in f.inner_text('.sheet'),'no treino, a borda devia perguntar antes de sair'); cx.close()
    b.close()
fim()
