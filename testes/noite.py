"""Trabalho noturno: hoje, comida, café, V, calendário e mudança de escala; e o app em cinco horas do ciclo do plantão.

    python3 testes/noite.py [largura altura]"""
from comum import *
from playwright.sync_api import sync_playwright
W,Hh=tamanho(); F=Fotos(W); grab,sheet=F.grab,F.sheet; errs=[]
with segura(errs),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    def abre(h,m,st):
        cx=b.new_context(viewport={'width':W,'height':Hh},has_touch=True,locale='pt-BR',timezone_id='America/Sao_Paulo',service_workers='block'); cx.add_init_script(SH%off(h,m)); semeia(cx,st); pg=cx.new_page()
        ouve(pg,errs); pg.set_default_timeout(8000); pg.goto(sv.url); pg.wait_for_function('window.PV'); pg.evaluate('Motor.fixa=2'); return pg
    pg=abre(15,20,estado(E1(0),dict(diario={hojek():dict(check=dict(sono=8,dor=1,energia=4),agua=[dict(t=0,ml=700,k='a')])}))); grab(pg,'n1',True,3500); grab(pg,'n1v')
    pg.click('[data-aba=nutri]'); grab(pg,'nut',True,2500); pg.click('[data-a=bebi-cafe]'); grab(pg,'cafe',w=1500)
    pg.click('nav .bv'); grab(pg,'nv',w=2500); pg.fill('#vt','Até que horas posso tomar café?'); pg.press('#vt','Enter'); grab(pg,'nv2',w=5000); pg.click('.pega'); pg.wait_for_timeout(400)
    pg.click('[data-aba=hoje]'); pg.wait_for_timeout(600); pg.click('.wn > .btn'); grab(pg,'esc',w=2500); pg.evaluate("document.querySelector('.full').scrollTo(0,700)"); grab(pg,'esc2',w=500); pg.click('.cal .cd button:not([disabled]):nth-child(12)'); grab(pg,'esc3',w=700); pg.evaluate("document.querySelector('.full').scrollTo(0,1350)"); grab(pg,'esc4',w=500); pg.evaluate("document.querySelector('.full').scrollTo(0,9000)"); grab(pg,'esc5',w=500)
    pg.click('[data-a=cfg-escala]'); grab(pg,'cfg',w=2500); pg.click('[data-cart=tipo] [data-v="5x2"]'); pg.evaluate("document.querySelector('.full').scrollTo(0,400)"); grab(pg,'cfg2',w=500); pg.fill('#eini','14:00'); pg.fill('#efim','22:00'); pg.click('#fe > .btn'); grab(pg,'cfg3',w=500); pg.fill('#eini','22:00'); pg.fill('#efim','06:00'); pg.click('#fe > .btn'); grab(pg,'esc6',w=1500); ec=pg.evaluate('PV.S.perfil.escala'); print('escala',ec); confere((ec['tipo'],ec['ini'],ec['fim'])==('5x2','22:00','06:00'),'a escala nova não foi guardada')
    sem_sobra(pg); pg.context.close()
    pg=abre(2,45,estado(E1(-1))); grab(pg,'m1v',w=3500); pg.click('#fala .btn'); grab(pg,'m1s',w=900); pg.context.close()
    pg=abre(7,5,estado(E1(-1))); grab(pg,'v1v',w=3500); pg.click('#fala .btn'); grab(pg,'v1s',w=900); pg.context.close()
    pg=abre(10,0,estado(E1(-1))); grab(pg,'d1v',w=3500); pg.context.close()
    pg=abre(13,40,estado(E1(-1),dict(diario={hojek():dict(check=dict(sono=5,dor=1,energia=2))}))); grab(pg,'s1v',w=3500); pg.click('[data-a=ajustes]'); pg.click('.sheet [data-a=ciencia]'); pg.click('[data-cg=e]'); grab(pg,'cie',w=600); pg.context.close()
    pg=abre(12,20,estado(None,dict(perfil={k:v for k,v in PERF.items() if k not in('turno',)}))); grab(pg,'t1v',w=3000); pg.context.close()
    b.close()
sheet(['n1v','nv','nv2','cafe','m1v','m1s','v1v','v1s'],'h1.png',4); sheet(['n1','nut'],'h2.png',2); sheet(['esc','esc2','esc3','esc4','esc5','cfg','cfg2','cfg3','esc6'],'h3.png',5); sheet(['d1v','s1v','cie','t1v'],'h4.png',4)
fim()
