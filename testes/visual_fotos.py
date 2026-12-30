"""Fotografa as telas principais com 40 dias de dados e o avatar 3D ligado, para comparar antes e depois. Não reprova nada.

    python3 testes/visual_fotos.py depois                     todas as cenas em 390x844
    python3 testes/visual_fotos.py depois 360 640 serie hoje  tamanho e cenas escolhidas
    PROJETOV_ENTREGA=/outra/entrega python3 testes/visual_fotos.py antes
    python3 testes/visual_fotos.py lado                       junta antes e depois em testes/saida/visual_lado_*.png"""
from comum import *
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
from telas import HIST
P=SAIDA/'visual'; P.mkdir(parents=True,exist_ok=True)
age="([a,v,id])=>{const b=document.createElement('button');b.dataset.a=a;if(v!=null)b.dataset.v=v;if(id!=null)b.dataset.id=id;document.body.append(b);b.click();b.remove()}"
def rico(b,sv,dias=40):
    with app(b,sv,st(dict(nome='Ana'))) as p: r=p.evaluate(HIST,dias)
    r['diario'].update({'2026-12-29':{'check':{'sono':8,'dor':0,'energia':5},'agua':[{'t':ms(29,8),'ml':500},{'t':ms(29,11),'ml':400}],'com':{'cafe':{'t':ms(29,8),'its':[['ovo',2],['pao_frances',1],['banana',1]]}}}}); return r
CENAS={
 'hoje':([["aba","hoje"]],0),'hoje_toda':([["aba","hoje"]],1),'treino':([["aba","treino"]],1),'cardio':([["aba","cardio"]],1),'alongar':([["aba","alongar"]],1),'exercicios':([["aba","exercicios"]],0),'nutri':([["aba","nutri"]],0),'nutri_toda':([["aba","nutri"]],1),'evolucao':([["aba","evolucao"]],1),
 'ajustes':([["ajustes",None,None]],0),'agua':([["agua-folha",None,None]],0),'ficha_supino':([["ex",None,"supino"]],0),'ficha_leg':([["ex",None,"legpress"]],0),'ficha_rdl':([["ex",None,"rdl"]],0),
 'serie':([["comeca",None,None]],0),'descanso':([["comeca",None,None],["conclui",None,None]],0),'serie2':([["comeca",None,None],["conclui",None,None],["pula-desc",None,None]],0),'conversa':([["v",None,None]],0),'cardio_on':([["cardio","livre",None]],0),'alongando':([["along-flex",None,None]],0),'refeicao':([["refeicao","lanche",None]],0),'checkin':([["checkin",None,None]],0),'perfil':([["perfil",None,None]],0)}
def fotografa(q,W,H,so):
    with servidor() as sv,sync_playwright() as pw:
        b=pw.chromium.launch(args=GL); r=rico(b,sv)
        for n in so or CENAS:
            c,cheia=CENAS[n]
            with app(b,sv,r,W=W,H=H,tresd=True,calmo=False,relogio=True) as p:
                p.clock.resume(); p.wait_for_timeout(2600)
                for a in c:
                    p.evaluate("a=>PV.vai(a)",a[1]) if a[0]=='aba' else p.evaluate(age,a); p.wait_for_timeout(500)
                p.wait_for_timeout(1500); p.screenshot(path=P/f'{q}_{W}_{n}.png',full_page=bool(cheia))
                print(n,'erros',p.er) if p.er else None
        b.close()
def lado():
    for f in sorted(P.glob('antes_*.png')):
        d=P/f.name.replace('antes','depois',1)
        if not d.exists(): continue
        a,z=[Image.open(x).convert('RGB') for x in(f,d)]; S=Image.new('RGB',(a.width+z.width+48,max(a.height,z.height)+56),'#2a2f33'); S.paste(a,(16,40)); S.paste(z,(a.width+32,40)); g=ImageDraw.Draw(S); g.text((16,14),'antes',fill='#fff'); g.text((a.width+32,14),'depois',fill='#fff'); S.save(SAIDA/('visual_lado_'+f.name[6:]))
if __name__=='__main__':
    a=sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0]=='lado': lado()
    else:
        t=[int(x) for x in a[1:3]] if len(a)>2 and a[1].isdigit() else [390,844]; fotografa(a[0],*t,a[3:] if len(a)>2 and a[1].isdigit() else a[1:])
