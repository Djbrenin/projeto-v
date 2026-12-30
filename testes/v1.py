"""Primeira vez no app: cadastro completo, conversa com o V, água, refeição, treino, alongamento, evolução e ajustes.

    python3 testes/v1.py [largura altura]"""
from comum import *
from playwright.sync_api import sync_playwright
W,Hh=tamanho(); F=Fotos(W); grab,sheet=F.grab,F.sheet; errs=[]
with segura(errs),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    cx=b.new_context(viewport={'width':W,'height':Hh},has_touch=True,locale='pt-BR',timezone_id='America/Sao_Paulo',service_workers='block'); cx.add_init_script(SH%off(12,20)); pg=cx.new_page()
    ouve(pg,errs)
    pg.set_default_timeout(6000)
    pg.goto(sv.url); grab(pg,'w1',w=1500); pg.evaluate('Motor.fixa=2')
    go=lambda: pg.click('#fp > .btn')
    pg.fill('#nome','Bruno'); pg.fill('#idade','25'); go(); grab(pg,'w2',w=900)
    pg.fill('#altura','1,76'); pg.fill('#peso','72,5'); pg.click('[data-v=m]'); go(); pg.wait_for_timeout(300)
    pg.click('[data-cart=objetivo] [data-v=massa]'); grab(pg,'w3',w=900); go(); pg.click('[data-seg=dias] [data-v="4"]'); grab(pg,'w4',w=600); go(); grab(pg,'wn',w=600); pg.click('[data-cart=turno] [data-v=dia]'); go()
    pg.click('[data-v=sentado]'); pg.click('[data-v=quente]'); grab(pg,'w5',True,600); go(); grab(pg,'w6',w=600); go(); grab(pg,'w7',w=600); go(); grab(pg,'w8',w=1500); go(); grab(pg,'hoje',True,2500); grab(pg,'hoje_v')
    pf=json.loads(pg.evaluate('JSON.stringify(PV.S.perfil)')); print('perfil',pf); confere((pf['nome'],pf['idade'],pf['altura'],pf['peso'],pf['sexo'],pf['objetivo'],pf['dias'],pf['turno'])==('Bruno',25,176,72.5,'m','massa',4,'dia'),'o perfil guardado não é o que foi preenchido')
    pg.click('nav .bv'); grab(pg,'v',w=2200); pg.fill('#vt','quanta agua devo beber?'); pg.press('#vt','Enter'); grab(pg,'v2',w=4500); pg.click('.pega'); pg.wait_for_timeout(300)
    pg.click('[data-aba=nutri]'); pg.click('.copos [data-v="500"]'); pg.wait_for_timeout(200); pg.click('.copos [data-v="300"]'); grab(pg,'nutri',True,3500)
    pg.click('[data-a=refeicao][data-v=almoco]'); grab(pg,'ref',w=2500); pg.click('.sugs [data-s="0"]'); pg.fill('#aq','laran'); pg.click('#al [data-p=laranja]'); grab(pg,'ref2',True,600); pg.click('#pe [data-salva]'); grab(pg,'nutri2',True,1500)
    pg.click('[data-aba=treino]'); grab(pg,'treino',w=900); pg.click('.sub [data-aba=alongar]'); grab(pg,'along',True,1200)
    pg.click('.rts [data-a=along-flex]'); grab(pg,'al1',w=1500); pg.wait_for_timeout(5200); grab(pg,'al2'); pg.click('[data-a=al-prox]'); grab(pg,'al3',w=1500); pg.click('.full [data-a=para-along]'); pg.wait_for_timeout(300)
    pg.click('main .win:not(.pri) [data-a=al][data-id=gluteo4]'); grab(pg,'fal',True,1500); pg.click('.full [data-a=volta]')
    pg.click('[data-aba=evolucao]'); grab(pg,'evo',True,900); pg.click('main [data-a=revisao]'); grab(pg,'rev',w=2500); pg.click('.pega'); pg.wait_for_timeout(300)
    pg.click('[data-a=ajustes]'); grab(pg,'aju',w=600); pg.click('.sheet [data-a=ciencia]'); pg.click('[data-cg=n]'); grab(pg,'cie',w=600)
    sem_sobra(pg); b.close()
sheet(['w1','w2','w3','w4','wn','w5','w6','w7','w8'],'g1.png',9); sheet(['hoje_v','v','v2','ref','treino','al1','al2','al3'],'g2.png',4); sheet(['hoje','nutri','nutri2','ref2'],'g3.png',4); sheet(['along','fal','evo'],'g4.png',3); sheet(['rev','aju','cie'],'g5.png',3)
fim()
