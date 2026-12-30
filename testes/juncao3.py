"""Costura da rodada 3: o que só aparece com as telas novas e o V que faz juntos.

O V em Ajustes, no meio do treino e do cardio sem perder nada, cada número explicado, cartão nas medidas de :root, treino com tempo, letras com nome próprio e créditos no modo avião.

    python3 testes/juncao3.py"""
from comum import *
from playwright.sync_api import sync_playwright
import re
CHAVES='agua kcal prot carbo gord fibra fv peso vida nivel xp volume rir semana carga e1rm fcmax zona cardio fcrep forca resist const vital recup'.split()
NUM=re.compile(r'\d\s*(?:kcal|g\b|ml|L\b)')
ACAO="([a,k,v])=>{const b=document.createElement('button');b.dataset.a=a;if(k)b.dataset.k=k;if(v)b.dataset.v=v;(document.querySelector('.full')||document.body).append(b);b.click();b.remove()}"
F=Fotos(390); er=[]
hist=[dict(ts=ms(d,18),ini=ms(d,17),nome='Corpo inteiro A',semana=1,ciclo=1,xp=120,ex=[dict(id='supino',n=3,rir=2,sets=[dict(kg=30,r=9,rir=2)]*3)]) for d in(20,22,24,27)]
def aberta(pg): return pg.evaluate("!!document.querySelector('.sheet:not(.vai) .iac')")
def fecha(pg): pg.keyboard.press('Escape'); pg.clock.run_for(700)
def diz(pg,t):
    n=pg.locator('.iab:not(.pensa)').count(); pg.fill('#vt',t); pg.press('#vt','Enter'); pg.clock.run_for(900); pg.wait_for_function(f"document.querySelectorAll('.iab:not(.pensa)').length>{n}"); pg.clock.run_for(400); return pg.locator('.iab:not(.pensa)').last
with segura(er),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    base=lambda px=None,**k: st(px,treinos=hist,corpo=[dict(ts=ms(20),kg=70)],fcr=[dict(ts=ms(27),bpm=60)],diario=json.loads(json.dumps(CK)),**k)
    # 1. chaves: cada número da tela chama uma chave da lista, e cada chave da lista tem explicação própria
    with app(b,sv,base()) as pg:
        usadas=set()
        for a in('hoje','treino','cardio','alongar','nutri','evolucao'): pg.evaluate('a=>PV.vai(a)',a); pg.clock.run_for(900); usadas|=set(pg.evaluate("[...document.querySelectorAll('#m [data-a=explica]')].map(x=>x.dataset.k)"))
        print('chaves à vista nas abas:',sorted(usadas)); confere(len(usadas)>=8,f'poucos números com explicação: {usadas}'); confere(usadas<=set(CHAVES),f'chave fora da lista: {usadas-set(CHAVES)}')
        ditas={}
        for k in CHAVES:
            pg.evaluate(ACAO,['explica',k,None]); pg.clock.run_for(900); confere(aberta(pg),f'{k} não abriu a conversa'); t=pg.locator('.iab:not(.pensa) .tx').last.inner_text(); ditas[k]=t
            confere(len(t)>40 and not re.search('undefined|NaN|null|Não tenho certeza|não sei',t),f'explicação de {k}: {t[:120]}'); fecha(pg)
        iguais=[(x,y) for x in ditas for y in ditas if x<y and ditas[x]==ditas[y] and(x,y)!=('nivel','xp')]; confere(not iguais,f'explicações iguais: {iguais}')
        # tocar no número de verdade
        pg.evaluate("PV.vai('nutri')"); pg.clock.run_for(900); x=pg.locator('#m [data-a=explica][data-k=agua]').first; x.click(); pg.clock.run_for(900); confere(aberta(pg) and re.search('água|bebida',pg.locator('.iab .tx').last.inner_text(),re.I),'tocar na água não explicou a água'); F.grab(pg,'explica',w=200); fecha(pg)
        confere(not pg.er,str(pg.er))
    for nome,px in(('15 anos',dict(idade=15)),('gestante',dict(gest=True)),('sem números',dict(semnum=True))):
        with app(b,sv,base(px)) as pg:
            for k in CHAVES:
                pg.evaluate(ACAO,['explica',k,None]); pg.clock.run_for(700); t=pg.locator('.iab:not(.pensa) .tx').last.inner_text() if aberta(pg) else ''
                if k in('kcal','prot','carbo','gord','fibra','fv','peso'): confere(not re.search(r'\d\s*(?:kcal|g\b)',t),f'{nome} recebeu número em {k}: {t[:120]}')
                fecha(pg)
            confere(not pg.er,f'{nome}: {pg.er}')
    # 2. Ajustes: "O que o V lembra" é uma linha igual às outras, abre, mostra e volta
    mem=[dict(id='a1',k='evita',v='leite',t='Sem leite',ts=ms(28),ate=None)]
    with app(b,sv,base(mem=mem)) as pg:
        pg.evaluate(ACAO,['ajustes',None,None]); pg.clock.run_for(700); L=pg.locator('.sheet:not(.vai) .linha'); a=pg.evaluate("[...document.querySelectorAll('.sheet:not(.vai) .linha')].map(x=>[x.innerText.split('\\n')[0],Math.round(x.getBoundingClientRect().height),Math.round(x.getBoundingClientRect().left)])"); print(a)
        confere(len({x[2] for x in a})==1 and all(x[1]>=44 for x in a),f'linhas de Ajustes desalinhadas ou baixas: {a}'); F.grab(pg,'ajustes',w=200)
        L.filter(has_text='O que o V lembra').click(); pg.clock.run_for(700); t=pg.inner_text('.sheet:not(.vai)'); confere('leite' in t.lower(),'a tela do que o V lembra não mostrou o item'); F.grab(pg,'lembra',w=200); fecha(pg)
        # créditos, com o texto inteiro
        pg.evaluate(ACAO,['ajustes',None,None]); pg.clock.run_for(700); L.filter(has_text='Créditos e licenças').click(); pg.clock.run_for(700); pg.click('.sheet:not(.vai) summary'); pg.wait_for_function("document.querySelector('.lic').dataset.ok==='1'"); t=pg.text_content('.lic')
        for q in('SIL OPEN FONT LICENSE','Barlow Project Authors','Saira Project Authors','Raul de Melo','MakeHuman','PERMISSION & CONDITIONS'): confere(q in t,f'faltou "{q}" nos créditos')
        F.grab(pg,'creditos',w=200); fecha(pg)
        f=pg.evaluate("[...document.fonts].map(x=>x.family.replace(/[\"']/g,''))"); confere(set(f)=={'V Texto','V Titulo'},f'famílias de letra: {f}'); confere(pg.evaluate("document.fonts.ready.then(()=>document.fonts.check('600 20px \"V Titulo\"')&&document.fonts.check('500 16px \"V Texto\"'))"),'as letras não carregaram')
        # 3. cartão "Entendi isto" usa canto, letra e espaço de :root
        pg.click('nav .bv'); pg.clock.run_for(700); x=diz(pg,'fiz supino 3 séries de 10 com 40 kg'); confere(x.locator('.iact').count()==1,'sem cartão')
        v=pg.evaluate("()=>{const r=getComputedStyle(document.documentElement),V=['--t1','--t2','--t3','--t4','--t5','--t6','--t7'].map(k=>r.getPropertyValue(k).trim()),c=document.querySelector('.iact'),l=[c,...c.querySelectorAll('*')].map(e=>getComputedStyle(e).fontSize);return[l.filter(x=>!V.includes(x)),getComputedStyle(c).borderTopLeftRadius===r.getPropertyValue('--r2').trim()]}"); confere(not v[0] and v[1],f'cartão fora das medidas de :root: {v}'); F.grab(pg,'cartao',w=200)
        confere(not pg.er,str(pg.er))
    # 4. V por cima do treino: a série digitada, o descanso e a tela continuam
    with app(b,sv,base()) as pg:
        pg.evaluate(ACAO,['comeca',None,None]); pg.clock.run_for(900); pg.fill('#kg','42'); pg.fill('#rp','7'); av=pg.evaluate("document.querySelector('.full .top h2').textContent")
        pg.click('.full .bvt'); pg.clock.run_for(900); confere(aberta(pg),'o V não abriu no treino'); F.grab(pg,'v_treino',w=200); fecha(pg)
        confere(pg.input_value('#kg')=='42' and pg.input_value('#rp')=='7' and pg.evaluate("document.querySelector('.full .top h2').textContent")==av,'a série digitada se perdeu ao falar com o V')
        pg.click('[data-a=conclui]'); pg.clock.run_for(600); n=pg.evaluate("PV.S.atual.ex[0].sets.length"); ate=pg.evaluate("PV.S.atual.rest.ate"); confere(n==1,'a série não foi registrada')
        pg.click('.full .bvt'); pg.clock.run_for(900); diz(pg,'quanto descanso eu preciso?'); confere(pg.evaluate("!!document.querySelector('.full #pn')"),'a tela do treino sumiu com a conversa aberta'); fecha(pg); confere(pg.evaluate("PV.S.atual.rest&&PV.S.atual.rest.ate")==ate and pg.locator('#rt').count()==1,'o descanso se perdeu')
        pg.evaluate("document.querySelector('.full .top .ico').click()"); pg.clock.run_for(500); confere(pg.evaluate("PV.S.atual.ex[0].sets.length")==1,'a série sumiu'); confere(not pg.er,str(pg.er))
    with app(b,sv,base()) as pg:
        pg.evaluate(ACAO,['cardio',None,'livre']); pg.clock.run_for(65000); t0=pg.inner_text('#ct'); pg.click('.full .bvt'); pg.clock.run_for(900); confere(aberta(pg),'o V não abriu no cardio'); t=pg.inner_text('.iab .tx'); confere('cardio' in t and pg.locator('.iab .btn').count()==0,f'abertura no cardio fora de hora: {t}'); s=diz(pg,'começa o treino'); k=s.locator('.iaa .btn'); (k.count() and k.first.click()); pg.clock.run_for(500); confere(pg.evaluate("!!PV.CD&&!!document.querySelector('.full #ct')"),'pedir treino derrubou o cardio'); F.grab(pg,'v_cardio',w=200); pg.clock.run_for(5000); fecha(pg); t1=pg.inner_text('#ct'); print('cardio',t0,t1); confere(t1>t0 and pg.evaluate("!!PV.CD"),'o cardio parou ao falar com o V'); confere(not pg.er,str(pg.er))
    # 5. treino com hora para acabar, pedido na conversa
    with app(b,sv,base()) as pg:
        todo=pg.evaluate("L.sessao(PV.S,PV.S.plano.idx).ex.reduce((a,x)=>a+x.n,0)"); pg.click('nav .bv'); pg.clock.run_for(700); x=diz(pg,'só tenho 25 minutos hoje, começa o treino'); k=x.locator('.iaa .btn'); confere(k.count()>0,'sem botão para começar'); k.first.click(); pg.clock.run_for(900)
        a=pg.evaluate("PV.S.atual&&[PV.S.atual.ex.reduce((a,x)=>a+x.n,0),L.minutos(PV.S.atual.ex)]"); print('treino inteiro',todo,'séries; em 25 min:',a); confere(a and 0<a[0]<todo and a[1]<=25,f'o treino não coube em 25 minutos: {a}'); confere(not pg.er,str(pg.er))
    F.sheet(['explica','ajustes','lembra','creditos','cartao','v_treino','v_cardio'],'juncao3.png',4); b.close()
fim()
