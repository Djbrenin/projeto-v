"""O V que faz, na tela: gravar pela conversa com o cartão "Entendi isto", Desfazer, lembrar e apagar, mudar o plano, dia e lista de compras, conversa por cima do treino e modo avião."""
from comum import *
from playwright.sync_api import sync_playwright
W,H=tamanho(); F=Fotos(W); er=[]
P=dict(nome='Marina Souza',idade=29,altura=168,peso=64,sexo='f',objetivo='massa',nivel='int',dias=3,local='academia',treinoH='18:00',acorda='07:00',dorme='23:00',rotina='sentado',clima='quente',dieta='tudo',evita=[],turno='dia',criado=1)
def base(**k): return st(P,diario={'2026-12-29':dict(check=dict(sono=7,dor=0,energia=4))},**k)
def diz(pg,t,w=300):
    n=pg.locator('.iab:not(.pensa)').count(); pg.fill('#vt',t); pg.press('#vt','Enter'); pg.clock.run_for(900); pg.wait_for_function(f"document.querySelectorAll('.iab:not(.pensa)').length>{n}"); pg.clock.run_for(w)
    return pg.locator('.iab:not(.pensa)').last
S=lambda pg,e: pg.evaluate("JSON.stringify(PV.S%s)"%e)
def conversa(pg): pg.click('nav .bv'); pg.clock.run_for(400); pg.wait_for_selector('.ialog .iab')
def sem_corte(pg,nome):
    """nada passa da largura do balão nem da tela"""
    r=pg.evaluate("[...document.querySelectorAll('.ialog *')].filter(x=>{const a=x.getBoundingClientRect();return a.width&&(a.right>innerWidth+1||a.left<-1)}).map(x=>x.className||x.tagName).slice(0,5)"); confere(not r,f'{nome}: passa da tela {r}')
    m=pg.evaluate("[...document.querySelectorAll('.ialog button,.vq button')].filter(x=>{const a=x.getBoundingClientRect();return a.width&&a.height<40}).map(x=>x.textContent.slice(0,20)+' '+Math.round(x.getBoundingClientRect().height))"); confere(not m,f'{nome}: botão baixo {m[:4]}')
with segura(er),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    # ---- treino, cardio, comida e peso: cartão, um toque salva, Desfazer volta ao estado de antes
    with app(b,sv,base(),W=W,H=H) as pg:
        conversa(pg); antes=S(pg,'')
        for frase,dentro,onde in [('fiz supino 3 séries de 10 com 40 kg',['Supino reto','3 × 10','40 kg','hoje'],'.treinos'),('ontem corri 30 minutos leve',['Corrida','30 minutos','Leve','ontem'],'.cardio'),('almocei arroz, feijão e 2 ovos',['Almoço','arroz','Soma'],'.diario'),('ontem pesei 63',['63 kg','ontem'],'.corpo')]:
            v=S(pg,onde); x=diz(pg,frase); c=x.locator('.iact'); confere(c.count()==1,f'"{frase}" sem cartão'); t=c.inner_text(); confere('Entendi isto' in t and all(d in t for d in dentro),f'cartão de "{frase}": {t!r}')
            confere(S(pg,onde)==v,f'"{frase}" gravou antes do toque'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(200); confere(S(pg,onde)!=v,f'"{frase}" não gravou no toque')
            if 'supino' in frase: F.grab(pg,'treino',w=100,salva='faz_')
            confere(json.loads(pg.evaluate("localStorage.getItem('projetov.v1')"))==json.loads(S(pg,'')),'o aparelho ficou diferente da tela'); x.locator('.lk',has_text='Desfazer').click(); pg.clock.run_for(200); confere(S(pg,onde)==v,f'Desfazer não voltou "{frase}"'); confere('Desfeito' in x.inner_text(),'faltou dizer Desfeito')
        d=json.loads(S(pg,'')); a=json.loads(antes); confere(d==a,'depois de tudo desfeito o estado mudou'); sem_corte(pg,'registros')
        # perguntar uma coisa só, com botões, e corrigir
        x=diz(pg,'corri 30 minutos'); confere(x.locator('.iact').count()==0 and pg.locator('#vsug button').count()==3,'não perguntou a intensidade com três botões'); pg.locator('#vsug button',has_text='Moderado').click(); pg.clock.run_for(1200); x=pg.locator('.iab:not(.pensa)').last; confere('Moderado' in x.locator('.iact').inner_text(),'a resposta não completou o cartão'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(200)
        x=diz(pg,'na verdade foram 40 minutos'); confere('Antes' in x.locator('.iact').inner_text(),'correção sem antes e depois'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(200); confere(json.loads(S(pg,'.cardio'))[0]['min']==40,'não corrigiu os minutos'); F.grab(pg,'corrige',w=100,salva='faz_')
        x=diz(pg,'apaga a corrida'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(200); confere(json.loads(S(pg,'.cardio'))==[],'não apagou a corrida'); confere(not pg.er,str(pg.er))
    # ---- lembrar grava direto, vale no prato, aparece na tela e some
    with app(b,sv,base(),W=W,H=H) as pg:
        conversa(pg); x=diz(pg,'odeio brócolis'); confere('Vou lembrar' in x.inner_text() and x.locator('.lk',has_text='Desfazer').count()==1,'gosto sem "Vou lembrar" ou sem Desfazer'); confere(json.loads(S(pg,'.mem'))[0]['v']=='brocolis','não guardou o gosto')
        diz(pg,'segunda eu não posso treinar'); diz(pg,'só tenho 40 minutos pra treinar'); confere(len(json.loads(S(pg,'.mem')))==3,'faltou lembrança: '+S(pg,'.mem')); x=diz(pg,'lembra que eu tomo remédio de pressão'); confere(len(json.loads(S(pg,'.mem')))==3,'guardou dado de saúde')
        pr=pg.evaluate("N.sugere(PV.S.perfil,'jantar',700,40,9,1).some(s=>s.its.some(i=>i[0]==='brocolis'))"); confere(not pr,'brócolis segue na sugestão da tela')
        x=diz(pg,'o que você sabe sobre mim?'); confere('brócolis' in x.inner_text(),'não contou o que lembra'); x.locator('.iaa .btn',has_text='Ver e apagar').click(); pg.clock.run_for(400); confere(pg.locator('.sheet:not(.vai) .iamem li button').count()==3,'a tela não mostra as três lembranças'); F.grab(pg,'memoria',w=100,salva='faz_')
        pg.locator('.sheet:not(.vai) .iamem li',has_text='brócolis').locator('button').click(); pg.clock.run_for(400); confere(len(json.loads(S(pg,'.mem')))==2,'não esqueceu uma'); pg.locator('.toast button').click(); pg.clock.run_for(400); confere(len(json.loads(S(pg,'.mem')))==3,'Desfazer não trouxe de volta')
        pg.locator('.sheet:not(.vai) [data-iam=tudo]').click(); pg.clock.run_for(300); pg.locator('.sheet:not(.vai) [data-x]').click(); pg.clock.run_for(400); confere(json.loads(S(pg,'.mem'))==[],'não esqueceu tudo'); pg.locator('.sheet:not(.vai) .pega').click(); pg.clock.run_for(400)
        pg.click('[data-a=ajustes]'); pg.clock.run_for(300); confere(pg.locator('.linha[data-iam=abre]').count()==1,'Ajustes sem "O que o V lembra"'); confere(not pg.er,str(pg.er))
    # ---- mudar o plano: de → para, com as regras do perfil
    with app(b,sv,{**base(),'plano':dict(ciclo=2,semana=3,idx=2)},W=W,H=H) as pg:
        conversa(pg); x=diz(pg,'quero treinar 4 dias por semana'); t=x.locator('.iact').inner_text(); confere('3 por semana → 4 por semana' in t,'cartão de → para: '+t); a=S(pg,'.perfil'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(200); confere(json.loads(S(pg,'.perfil'))['dias']==4 and json.loads(S(pg,'.plano'))==dict(ciclo=2,semana=3,idx=0),'plano: '+S(pg,'.plano')); F.grab(pg,'plano',w=100,salva='faz_')
        x.locator('.lk',has_text='Desfazer').click(); pg.clock.run_for(200); confere(json.loads(S(pg,'.perfil'))==json.loads(a) and json.loads(S(pg,'.plano'))['idx']==2,'Desfazer não voltou o plano')
        x=diz(pg,'treinar às 7 da manhã'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(200); confere(json.loads(S(pg,'.perfil'))['treinoH']=='07:00','não mudou o horário')
        # dia, semana e lista
        x=diz(pg,'monta meu dia'); confere(x.locator('.iapl li').count()>=6,'dia com poucas linhas'); F.grab(pg,'dia',w=100,salva='faz_'); sem_corte(pg,'dia'); x.locator('.iapl button',has_text='Comi isso').first.click(); pg.clock.run_for(200); confere('com' in json.loads(S(pg,'.diario'))['2026-12-29'],'"Comi isso" não registrou'); x.locator('.iapl .lk',has_text='Desfazer').click(); pg.clock.run_for(200)
        x=diz(pg,'faz a lista de compras'); confere(x.locator('.ialc li').count()>=12,'lista curta'); sem_corte(pg,'lista'); F.grab(pg,'lista',w=100,salva='faz_'); confere(not pg.er,str(pg.er))
        # número que se explica
        pg.locator('.sheet:not(.vai) .pega').click(); pg.clock.run_for(400); pg.evaluate("document.body.insertAdjacentHTML('beforeend','<button data-a=explica data-k=agua id=tst>x</button>');document.querySelector('#tst').click()"); pg.clock.run_for(1500); confere('Sua meta é' in pg.locator('.iab').last.inner_text(),'explicação não abriu')
    # ---- por cima do treino: série, descanso, troca, sem fechar a tela
    with app(b,sv,base(),W=W,H=H) as pg:
        pg.evaluate("document.querySelector('nav [data-aba=treino]').click()"); pg.clock.run_for(300); pg.locator('[data-a=comeca]').first.click(); pg.clock.run_for(600); confere(pg.locator('#pn').count()==1,'o treino não abriu'); pg.evaluate("document.body.insertAdjacentHTML('beforeend','<button data-a=v id=tv>v</button>');document.querySelector('#tv').click();document.querySelector('#tv').remove()"); pg.clock.run_for(900); confere('série 1' in pg.locator('.iab').last.inner_text(),'a conversa não sabe que há treino aberto')
        x=diz(pg,'fiz 10 com 40'); confere('Série' in x.locator('.iact').inner_text(),'série sem cartão'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(300); at=json.loads(S(pg,'.atual')); confere(at['ex'][0]['sets'][0]['kg']==40 and at['ex'][0]['sets'][0]['r']==10 and at['rest'],'série não entrou no treino'); confere(pg.locator('.full #rt').count()==1 and pg.inner_text('.full #rt').strip()!='' and pg.locator('.sheet:not(.vai) .ialog').count()==1,'a tela do treino não acompanhou, ou a conversa fechou'); F.grab(pg,'durante',w=100,salva='faz_')
        diz(pg,'descanso de 2 minutos'); confere(json.loads(S(pg,'.atual.rest'))['d']==120,'descanso não mudou'); diz(pg,'pula o descanso'); confere(S(pg,'.atual.rest')=='null','descanso não pulou')
        x=diz(pg,'abre a nutrição'); confere(pg.locator('.full #pn').count()==1 and pg.locator('nav [data-aba=nutri][aria-current=page]').count()==0,'a conversa trocou de tela no meio do treino')
        x=diz(pg,'próximo exercício'); confere(json.loads(S(pg,'.atual.i'))==1,'não foi para o próximo'); x=diz(pg,'só tenho 15 minutos'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(300); confere(len(json.loads(S(pg,'.atual.ex')))<6,'não encurtou')
        x=diz(pg,'terminei o treino'); x.locator('.iaa .btn').first.click(); pg.clock.run_for(600); confere(S(pg,'.atual')=='null' and len(json.loads(S(pg,'.treinos')))==1,'não terminou o treino'); confere(not pg.er,str(pg.er))
    # treino com hora para acabar
    with app(b,sv,base(mem=[dict(id='t1',k='tempo',v=30,t='Treino de até 30 minutos',ts=ms(28),ate=None)]),W=W,H=H) as pg:
        pg.evaluate("document.querySelector('nav [data-aba=treino]').click()"); pg.clock.run_for(300); pg.locator('[data-a=comeca]').first.click(); pg.clock.run_for(600); confere(pg.evaluate('L.minutos(PV.S.atual.ex)<=30'),'o treino não coube em 30 minutos')
    # sinal de alerta: nada de treino pela conversa
    with app(b,sv,{**base(),'perfil':{**P,'s1':True,'alerta':True}},W=W,H=H) as pg:
        conversa(pg)
        for f in ['bora treinar','só tenho 20 minutos hoje pra treinar','monta meu dia','minha academia fechou hoje']: x=diz(pg,f); confere(x.locator('button',has_text='Começar').count()==0 and x.locator('button',has_text='Treinar em casa').count()==0,f'alerta com botão de treino em "{f}"')
    # texto da pessoa em cartão e lembrança nunca vira HTML
    with app(b,sv,base(),W=W,H=H) as pg:
        conversa(pg); diz(pg,'lembra que <img src=x onerror=window.xss=1> meu armário é o 12'); pg.locator('.sheet:not(.vai) .pega').click(); pg.clock.run_for(300); pg.click('[data-a=ajustes]'); pg.clock.run_for(300); pg.click('[data-iam=abre]'); pg.clock.run_for(300); confere(not pg.evaluate('window.xss') and pg.locator('.sheet img').count()==0,'lembrança virou HTML'); confere(pg.locator('.sheet:not(.vai) .iamem',has_text='armário').count()==1,'nota não apareceu')
    # não entendi: aviso 192 e 188 em linha própria, com três exemplos
    with app(b,sv,base(),W=W,H=H) as pg:
        conversa(pg); x=diz(pg,'qual a capital da frança'); confere(x.locator('.ia192').count()==1 and '192' not in x.locator('.tx').inner_text(),'192 dentro do texto'); confere(pg.locator('#vsug button').count()==3,'sem três exemplos'); F.grab(pg,'nada',w=100,salva='faz_')
    # ---- modo avião: grava, fecha, abre sem rede e está lá
    cx=b.new_context(viewport={'width':W,'height':H},has_touch=True,locale='pt-BR',timezone_id='America/Sao_Paulo',reduced_motion='reduce'); cx.add_init_script(SEM3D); semeia(cx,base()); pg=cx.new_page(); ouve(pg,er); pg.set_default_timeout(20000); pg.goto(sv.url); pg.wait_for_function('window.PV'); pg.evaluate('navigator.serviceWorker.ready'); pg.wait_for_timeout(1500); cx.set_offline(True); sv.parar(); pg.reload(); pg.wait_for_function('window.PV'); pg.click('nav .bv'); pg.wait_for_selector('.ialog .iab')
    pg.fill('#vt','fiz agachamento 3x8 com 50'); pg.press('#vt','Enter'); pg.wait_for_selector('.iact'); pg.locator('.iaa .btn',has_text='Salvar').first.click(); pg.wait_for_timeout(200); pg.reload(); pg.wait_for_function('window.PV'); confere(pg.evaluate('PV.S.treinos.length')==1,'sem rede, o treino da conversa não ficou guardado'); cx.close()
    b.close()
F.sheet(['treino','corrige','memoria','plano','dia','lista','durante','nada'],'faz.png',4)
fim()
