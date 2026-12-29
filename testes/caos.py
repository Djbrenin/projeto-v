"""Uso caótico: macaco de toques com semente fixa, duas telas, giro, voltar e recarregar no meio. Confere regras que nunca podem quebrar.

    python3 testes/caos.py                 3 sementes, 250 ações cada
    python3 testes/caos.py 7 400           semente 7, 400 ações"""
from comum import *
from playwright.sync_api import sync_playwright
import random
from telas import HIST,ESCALA
# o que tem de valer depois de cada ação
REGRAS=r'''()=>{const S=PV.S,r=[],n=x=>typeof x==='number'&&isFinite(x);let g=null;try{g=JSON.parse(localStorage.getItem('projetov.v1'))}catch(e){r.push('o que está guardado não abre')}
 if(document.querySelectorAll('.full').length>1)r.push('duas telas cheias ao mesmo tempo');if(document.querySelectorAll('.sheet:not(.vai)').length>1)r.push('duas folhas ao mesmo tempo');if(document.querySelectorAll('.toast:not(.vai)').length>1)r.push('dois avisos ao mesmo tempo');
 if(!document.querySelector('.full')&&document.documentElement.style.overflow==='hidden')r.push('rolagem travada sem tela aberta');if(S.perfil&&!document.querySelector('nav')&&!document.querySelector('#fp'))r.push('tela sem menu e sem cadastro');
 const t=document.body.innerText.match(/.{0,30}(undefined|NaN|\[object|Infinity).{0,20}/);if(t)r.push('na tela: '+t[0].replace(/\n/g,' '));
 if(S.perfil){const p=S.plano;if(!(p.semana>=1&&p.semana<=6&&p.idx>=0&&p.idx<S.perfil.dias&&p.ciclo>=1))r.push('plano fora do lugar '+JSON.stringify(p));
 for(const q of S.treinos){if(!n(q.ts)||!n(q.xp)||!q.ex.length)r.push('treino torto');for(const x of q.ex)for(const s of x.sets)if(!n(s.kg)||s.kg<0||s.kg>600||!n(s.r)||s.r<1||s.r>999)r.push('série torta '+JSON.stringify(s))}
 for(const k in S.diario){const d=S.diario[k];if(!/^\d{4}-\d\d-\d\d$/.test(k))r.push('dia torto '+k);for(const a of d.agua||[])if(!(a.ml>0&&a.ml<=2000))r.push('água torta '+a.ml);for(const c in d.com||{})for(const i of(d.com[c]||{}).its||[])if(!(i[1]>0))r.push('porção torta '+i)}
 for(const c of S.corpo)if(!(c.kg>=30&&c.kg<=300))r.push('peso torto');for(const c of S.cardio)if(!(c.min>=1))r.push('cardio torto '+JSON.stringify(c));if(S.atual&&(!S.atual.ex[S.atual.i]))r.push('treino em exercício que não existe');if(!n(L.xpTotal(S)))r.push('experiência inválida')
 if(g&&S.treinos.length!==(g.treinos||[]).length)r.push('treinos na tela e guardados não batem')}return[...new Set(r)]}'''
TEXTOS=['','0','-5','12','72,5','1.500','999999','abc','<b>x</b>','🙂','quero emagrecer','dor no peito','2026-12-29 10:00 | 80']
VISTAS={}; falhou=[0]
def macaco(pg,rd,n,rel):
    """Toca, digita, fecha, gira, espera, recarrega. Devolve quantas ações fez."""
    ult=[]
    for i in range(n):
        x=rd.random(); ac=''
        try:
            if x<.78:
                cam="document.querySelector('.sheet:not(.vai)')||document.querySelector('.full')||document.body"
                l=pg.evaluate_handle(f"[...({cam}).querySelectorAll('button,summary,input[type=checkbox],select,.sheet')].filter(e=>e.checkVisibility()&&!e.disabled&&!/^(copia|baixa|ble2?|lembretes|zera)$/.test(e.dataset.a||'')&&!(e.closest('.sheet')&&/Apagar tudo/.test(e.textContent)))"); q=pg.evaluate('l=>l.length',l)
                if not q: continue
                k=rd.randrange(q); ac=pg.evaluate("([l,k])=>{const e=l[k];return(e.dataset.a||'')+':'+(e.getAttribute('aria-label')||e.textContent||e.id).trim().slice(0,30)}",[l,k]); e=l.evaluate_handle('(l,k)=>l[k]',k).as_element()
                pg.evaluate("([e,d])=>{e.scrollIntoView({block:'center'});e.click();if(d&&e.isConnected&&!e.closest('[inert]'))e.click()}",[e,rd.random()<.18])
            elif x<.86:
                c=pg.query_selector_all('input:not([type=hidden]):not([type=checkbox]),textarea'); c=[e for e in c if e.is_visible()]
                if not c: continue
                e=rd.choice(c); v=rd.choice(TEXTOS); ty=e.get_attribute('type'); ac=f'digita {v!r} em {e.get_attribute("id")}'; e.fill(rd.choice(['00:00','07:00','23:59']) if ty=='time' else v,timeout=1500); (e.press('Enter',timeout=1500) if rd.random()<.5 else None)
            elif x<.90: ac='esc'; pg.keyboard.press('Escape')
            elif x<.93: ac='gira'; pg.set_viewport_size(rd.choice([dict(width=844,height=390),dict(width=390,height=844),dict(width=360,height=640)]))
            elif x<.97: s=rd.choice([1,20,90,400,4000,40000]); ac=f'espera {s} s'; pg.clock.fast_forward(s*1000)
            else: ac='recarrega'; pg.reload(); pg.wait_for_function('window.PV',timeout=8000)
            pg.clock.run_for(rd.choice([30,300,900]))
        except Exception as z: ac+=' ('+str(z).split('\n')[0][:70]+')'
        VISTAS[ac.split(':')[0].split(' ')[0]]=VISTAS.get(ac.split(':')[0].split(' ')[0],0)+1; falhou[0]+=ac.endswith(')') and '(Page' in ac or '(Element' in ac
        ult.append(ac); r=pg.evaluate(REGRAS)+pg.er; pg.er.clear()
        for m in r:
            if m not in rel: rel[m]=' > '.join(ult[-6:])
    return n
if __name__=='__main__':
    a=[int(x) for x in sys.argv[1:]]; sementes=[a[0]] if a else [1,2,3]; n=a[1] if len(a)>1 else 250; rel={}; tot=0
    with servidor() as sv,sync_playwright() as pw:
        b=pw.chromium.launch(args=GL)
        with app(b,sv,st()) as p: rico=p.evaluate(HIST,30)
        for s in sementes:
            e=json.loads(json.dumps(rico)); 
            if s%3==2: e['perfil'].update(turno='noite',escala=ESCALA)
            with app(b,sv,None if s%3==0 else e) as p:
                if s%3==0: semeia(p.context,st(dict(semnum=True),diario=CK)); p.reload(); p.wait_for_function('window.PV')
                p.on('dialog',lambda d:d.dismiss()); tot+=macaco(p,random.Random(s),n,rel); print('semente',s,'treinos',p.evaluate('PV.S.treinos.length'),'dias',p.evaluate('Object.keys(PV.S.diario).length'),flush=True)
        b.close()
    print(tot,'ações,',falhou[0],'que o navegador recusou;',len(VISTAS),'tipos de botão tocados:',', '.join(sorted(k for k in VISTAS if k)))
    for m,c in rel.items(): confere(False,f'{m}\n     depois de: {c}')
    fim()
