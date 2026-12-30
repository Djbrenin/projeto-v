"""iPhone e iPad: áreas seguras nos quatro lados, aparelho pequeno, tela deitada, iPad e letra grande. Fotos em testes/saida/ios_t_*.png."""
from comum import *
from playwright.sync_api import sync_playwright
errs=[]
SEMGL="HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext);"
#        nome: largura, altura, borda de cima, direita, baixo, esquerda, letra
AP={'pe':(393,852,59,0,34,0,1),'se':(375,667,20,0,0,0,1),'zoom':(320,568,20,0,0,0,1),'deitado':(852,393,0,59,21,59,1),'se_deitado':(667,375,0,0,0,0,1),'ipad':(820,1180,24,0,20,0,1),'ipad_deitado':(1180,820,24,0,20,0,1),'letra':(393,852,59,0,34,0,1.35),'letra_max':(393,852,59,0,34,0,2)}
quais=[x for x in sys.argv[1:] if x in AP] or list(AP)
# o que a pessoa toca ou lê não pode ficar embaixo do recorte, da barra de início nem fora da tela
FORA='''([c,d,b,e])=>{const W=innerWidth,H=innerHeight,r=[],v=x=>{const q=x.getBoundingClientRect();return q.width&&q.height&&getComputedStyle(x).visibility!=='hidden'?q:null};
 const camada=document.querySelector('body>.sheet:not(.vai)')||document.querySelector('body>.full')||document.body;
 for(const s of['header>*','nav button','.top>*','.pe>*','.avi','.sheet>.win'])for(const x of camada.querySelectorAll(s)){const q=v(x);if(!q)continue;const l=x.matches('.win')?0:1;if(q.left<e-1||q.right>W-d+1||q.top<c-1||(x.closest('nav,.pe,.avi')&&q.bottom>H-b+1)||(!l&&q.bottom>H+1))r.push(s+' '+[q.left,q.top,q.right,q.bottom].map(Math.round))}
 for(const x of camada.querySelectorAll('button,input,select,textarea,h2,p,b,small,label,span')){const q=v(x);if(!q||x.closest('.tags,.fita,.vq,.sovoz,.arq,nav')||x.closest('[aria-hidden=true]'))continue;if(q.left<e-1.5||q.right>W-d+1.5)r.push('lado: '+x.tagName+'.'+x.className+' "'+x.textContent.trim().slice(0,24)+'" '+[q.left,q.right].map(Math.round))}
 /* texto cortado: caixa que esconde o que passa. O botão do V não tem texto: o que passa nele é só o anel girando */
 for(const x of camada.querySelectorAll('.btn,.chip,.seg button,nav button,.sub button,.cart button,h2'))if(v(x)&&x.textContent.trim()&&(x.scrollWidth>x.clientWidth+2&&x.clientWidth))r.push('cortado: '+x.tagName+'.'+x.className+' "'+x.textContent.trim().slice(0,24)+'" '+x.scrollWidth+'>'+x.clientWidth);
 if(document.documentElement.scrollWidth>W)r.push('sobra '+(document.documentElement.scrollWidth-W));return[...new Set(r)].slice(0,9)}'''
with segura(errs),servidor() as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL)
    for n in quais:
        W,H,c,d,bx,e,k=AP[n]; F=Fotos(W); cx=b.new_context(viewport={'width':W,'height':H},locale='pt-BR',timezone_id='America/Sao_Paulo',has_touch=True,is_mobile=True,service_workers='block'); cx.add_init_script(SEMGL+"Element.prototype.animate&&0;"); semeia(cx,estado(E1(0),dict(diario={hojek():dict(check=dict(sono=8,dor=0,energia=4))})))
        pg=ouve(cx.new_page(),errs); pg.set_default_timeout(8000); cx.new_cdp_session(pg).send('Emulation.setSafeAreaInsetsOverride',{'insets':dict(top=c,topMax=c,left=e,leftMax=e,bottom=bx,bottomMax=bx,right=d,rightMax=d)}); pg.goto(sv.url); pg.wait_for_function('window.PV')
        if n=='pe': confere(pg.evaluate("getComputedStyle(document.querySelector('#app')).paddingTop")=='67px','a área segura de mentira não pegou; o resto deste teste não vale')
        if k>1:
            # o Chromium não aumenta a letra como o iPhone: aqui o teste multiplica cada tamanho
            pg.add_script_tag(content="window.__letra=k=>{for(const x of document.body.querySelectorAll('*:not(svg *,nav *,.salao *,.av *)')){if(x.dataset.f0)continue;const s=x.style.fontSize,a=[...document.querySelectorAll('[data-f0]')].filter(y=>y.contains(x)).map(y=>[y,y.style.fontSize]);a.forEach(y=>y[0].style.fontSize='');x.dataset.n=parseFloat(getComputedStyle(x).fontSize);a.forEach(y=>y[0].style.fontSize=y[1])}for(const x of document.body.querySelectorAll('[data-n]')){x.dataset.f0=x.dataset.n;delete x.dataset.n}for(const x of document.body.querySelectorAll('[data-f0]'))x.style.fontSize=x.dataset.f0*k+'px'}"); pg.evaluate("document.documentElement.classList.add('letra')")
        def ve(t):
            pg.wait_for_timeout(950)
            if k>1: pg.evaluate('k=>__letra(k)',k); pg.wait_for_timeout(60)
            r=pg.evaluate(FORA,[c,d,bx,e]); F.grab(pg,t,w=0)
            if r: print(f'{n}/{t}:',*r,sep='\n    ')
            confere(not r,f'{n}/{t}: {len(r)} coisa(s) fora do lugar')
        def poe(x): pg.evaluate("a=>{const b=document.createElement('button');Object.assign(b.dataset,a);document.body.append(b);b.click();b.remove()}",x)
        ve('hoje'); poe(dict(a='v')); ve('v'); pg.click('.pega'); pg.wait_for_timeout(300)
        pg.evaluate("PV.vai('nutri')"); ve('nutri'); pg.click('[data-a=refeicao] >> nth=0'); ve('refeicao'); pg.click('.full .top .ico >> nth=0')
        pg.evaluate("PV.vai('evolucao')"); ve('evolucao'); m=pg.evaluate("Math.min(...[...document.querySelectorAll('.fala')].map(x=>x.offsetWidth))"); confere(m>200,f'{n}: a fala do V encolheu para {m}px')
        pg.evaluate("PV.vai('treino')"); ve('treino'); poe(dict(a='comeca')); ve('em treino'); pg.click('.full .top .ico >> nth=0'); ve('sair'); pg.click('.sheet [data-x=p]'); pg.wait_for_timeout(300)
        pg.evaluate("PV.vai('cardio')"); poe(dict(a='cardio',v='tiro')); ve('em cardio'); pg.click('.full .top .ico >> nth=0'); pg.click('.sheet [data-x]'); pg.wait_for_timeout(300); pg.click('header [data-a=ajustes]'); pg.evaluate("document.querySelectorAll('.sheet details').forEach(x=>x.open=true)"); ve('ajustes')
        F.sheet([x for x,_ in F.l],f'ios_t_{n}.png',3 if W>500 else 9); cx.close()
    b.close()
fim()
