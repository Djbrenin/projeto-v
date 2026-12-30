"""Medidas do desenho: série sem rolar em quatro aparelhos, primeira dobra de Hoje, altura e palavras de cada aba, nada animando layout, letras e cantos de :root.

    python3 testes/visual_medidas.py"""
from comum import *
from telas import HIST
from playwright.sync_api import sync_playwright
import re
ACAO="([a,v])=>{const b=document.createElement('button');b.dataset.a=a;if(v!=null)b.dataset.v=v;document.body.append(b);b.click();b.remove()}"
R="s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return[Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right)]}"
css=(APP/'style.css').read_text(encoding='utf-8'); meu=css.split('/* IA */')[0]
# 1. nada anima layout: nem transição, nem quadro de animação, nem variável que vira largura
LAY=r'(?:min-|max-)?(?:width|height)|left|right|top|bottom|margin[\w-]*|padding[\w-]*|inset|font-size|gap'
for t in re.findall(r'(?<![\w-])transition:([^;}]+)',css):
    for q in re.sub(r'\([^)]*\)','',t).split(','): confere(not re.fullmatch(LAY,q.split()[0]),'transição de layout: '+t)
for nome,corpo in re.findall(r'@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}',css):
    for p in re.findall(r'[{;]\s*([\w-]+):',corpo): confere(not re.fullmatch(LAY,p),f'@keyframes {nome} anima {p}')
var=[r.split('{')[0].strip() for r in re.findall(r'[^{}]+\{[^{}]*\}',css) if re.search(r'(?<![\w-])(?:width|height|left|top):[^;}]*var\(--[vwq]\)',r) and 'transition' in r]; confere(not var,f'largura ligada a variável animada: {var}')
# 2. letras e cantos: até 8 tamanhos fora os números grandes (40 px ou mais) e o texto dos desenhos em SVG; 3 cantos mais o círculo
tx='\n'.join(l for l in meu.split('\n') if not l.startswith('.rel24'))
let={x for x in re.findall(r'(?:font-size:|font:[^;{}]*?)(\d*\.?\d+px|var\(--t\d\))',tx)}; peq={x for x in let if x.startswith('var') or float(x[:-2])<40}; print('letras',sorted(peq),'números grandes',sorted(let-peq)); confere(len(peq)<=8,f'{len(peq)} tamanhos de letra: {sorted(peq)}')
can={x for v in re.findall(r'border-radius:([^;}]+)',meu) for x in v.split() if x not in('0','50%','99px') and not (x.endswith('px') and float(x[:-2])<=4)}; print('cantos',sorted(can)); confere(len(can)<=3,f'cantos demais: {sorted(can)}')
with servidor() as sv,sync_playwright() as pw:
    b=pw.chromium.launch(args=GL)
    with app(b,sv,st()) as p: rico=p.evaluate(HIST,40)
    rico['diario'].update({'2026-12-29':{'check':{'sono':8,'dor':0,'energia':5},'agua':[{'t':ms(29,8),'ml':900}],'com':{'cafe':{'t':ms(29,8),'its':[['ovo',2],['pao_frances',1]]}}}})
    # 3. série: carga, repetições, reserva e botão à vista, sem rolar; o descanso ocupa o mesmo lugar. Também com as áreas seguras do iPhone
    for W,H,sup,inf in((360,640,0,0),(375,667,20,0),(390,844,0,0),(390,844,47,34),(430,932,59,34)):
        with app(b,sv,rico,W=W,H=H) as p:
            p.evaluate("([a,b])=>{const s=document.documentElement.style;s.setProperty('--st',a+'px');s.setProperty('--sb',b+'px')}",[sup,inf]); p.evaluate(ACAO,['comeca',None]); p.clock.run_for(500)
            q={k:p.evaluate(R,s) for k,s in(('carga','#kg'),('repetições','#rp'),('reserva','#rir'),('botão','[data-a=conclui]'),('palco','.full .av'),('painel','#pn'))}; rola=p.evaluate("(()=>{const f=document.querySelector('.full');return f.scrollHeight-f.clientHeight})()"); print(f'{W}x{H} (áreas {sup}/{inf})',q,'sobra',rola)
            for k in('carga','repetições','reserva','botão'): confere(q[k] and q[k][0]>=sup and q[k][1]<=H-inf,f'{W}x{H}: {k} fora da tela: {q[k]}')
            confere(rola<=0,f'{W}x{H}: a série ainda rola {rola} px'); confere(H-inf-q['botão'][1]<=20,f"{W}x{H}: o botão não está preso ao pé: {q['botão']}"); confere(q['palco'][1]-q['palco'][0]>=132,f"{W}x{H}: palco com {q['palco'][1]-q['palco'][0]} px")
            p.click('[data-a=conclui]'); p.clock.run_for(500); d={k:p.evaluate(R,s) for k,s in(('botão','[data-a=pula-desc]'),('palco','.full .av'),('painel','#pn'),('tempo','#rt'))}
            confere(p.evaluate("document.querySelector('.full').scrollTop")==0,f'{W}x{H}: concluir rolou a tela'); confere(d['palco']==q['palco'] and d['painel']==q['painel'] and d['botão'][:2]==q['botão'][:2],f'{W}x{H}: o descanso não ocupa o mesmo lugar: {d}'); confere(d['tempo'][0]>d['painel'][0] and d['tempo'][1]<d['botão'][0],f"{W}x{H}: o tempo do descanso saiu do painel: {d['tempo']}")
            p.click('[data-a=pula-desc]'); p.clock.run_for(600); confere(p.evaluate(R,'.full .av')==q['palco'],f'{W}x{H}: o palco mudou de tamanho na segunda série'); confere(not p.er,f'erros: {p.er}')
    # 4. primeira dobra de Hoje em 390x844: quatro medidores e o botão do V acima da barra e do orbe; aviso só em Hoje, dentro da página
    with app(b,sv,rico) as p:
        p.clock.run_for(5600); barra=p.evaluate(R,'nav .bv')[0]; bt=p.evaluate(R,'#fala .btn'); med=p.evaluate("[...document.querySelectorAll('.med')].map(e=>Math.round(e.getBoundingClientRect().bottom))"); jan=p.evaluate(R,'.salao'); print('Hoje: barra',barra,'botão do V',bt[:2],'medidores até',med,'janela',jan[:2])
        confere(len(med)==4 and max(med)<=barra,f'medidores embaixo da barra: {med}, barra em {barra}'); confere(bt[1]<min(med),'o botão do V está coberto'); confere(jan[1]-jan[0]>=400,f'a janela de status encolheu: {jan}')
        a=p.query_selector('.avi'); confere(bool(a) and p.evaluate("document.querySelector('.avi').closest('#m')!==null&&getComputedStyle(document.querySelector('.avi')).position==='static'"),'o aviso não está dentro da página'); p.evaluate("PV.vai('treino')"); p.clock.run_for(1500); confere(not p.query_selector('.avi'),'o aviso aparece fora de Hoje')
        # 5. altura e palavras à vista de cada aba
        PAL="(()=>{const m=document.querySelector('#m');return m.innerText.replace(/[\\d.,:×–%+−]+/g,' ').split(/\\s+/).filter(x=>/[a-zà-ú]{2}/i.test(x)).length})()"
        for aba,h,pal in(('hoje',1900,200),('treino',2000,200),('cardio',2000,200),('alongar',1800,200),('nutri',1500,200),('evolucao',2000,200)):
            p.evaluate('a=>PV.vai(a)',aba); p.clock.run_for(1200); q=p.evaluate("Math.round(document.querySelector('#raiz').offsetHeight)"); n=p.evaluate(PAL); mold=p.evaluate("document.querySelectorAll('#m .pri,#m .salao:not(.ag)').length"); print(f'{aba:9} {q} px, {n} palavras, {mold} moldura'); confere(q<=h,f'{aba}: {q} px, o teto é {h}'); confere(n<=pal,f'{aba}: {n} palavras, o teto é {pal}'); confere(mold==1,f'{aba}: {mold} molduras fortes')
        p.evaluate("PV.vai('nutri')"); p.clock.run_for(900); c=p.evaluate("[...document.querySelectorAll('.copos button')].map(e=>Math.round(e.getBoundingClientRect().bottom))"); confere(max(c)<=barra,f'água exige rolar: {c}')
    # 6. computador: a barra fica do lado e não cobre nada
    with app(b,sv,rico,W=1366,H=768) as p:
        n=p.evaluate(R,'nav')
        for aba in('hoje','nutri','treino'): p.evaluate('a=>PV.vai(a)',aba); p.clock.run_for(900); m=p.evaluate(R,'#m'); confere(n[3]<=m[2] and n[3]<130,f'1366x768, {aba}: a barra ({n}) cobre o conteúdo ({m})')
    b.close()
fim()
