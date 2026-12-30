"""iPhone: modo avião e atualização. Várias versões servidas no mesmo endereço, publicação pela metade, cache apagado e troca do service worker antigo."""
import os,shutil,re,hashlib,tempfile,time
from comum import *
from playwright.sync_api import sync_playwright
errs=[]; DATA=time.time()-3600
T=pathlib.Path(tempfile.mkdtemp(prefix='pv_sw_')); site=T/'site'
def versao(nome,pela_metade=False):
    """Põe no site uma versão marcada em dois arquivos (logic.js e app.js), com as somas certas. pela_metade: o app.js continua o antigo."""
    novo=T/nome; shutil.rmtree(novo,ignore_errors=True); shutil.copytree(ENTREGA/'projeto-v',novo)
    for f,v in(('logic.js','VL'),('app.js','VA')):
        with open(novo/f,'a',encoding='utf-8') as a: a.write(f"\nwindow.{v}='{nome}';\n")
    h=hashlib.sha1(nome.encode()).hexdigest()[:8]; sw=(novo/'sw.js').read_text(encoding='utf-8'); velha=re.search(r"'projetov-(\w+)'",sw)[1]
    ix=(novo/'index.html').read_text(encoding='utf-8'); (novo/'index.html').write_text(ix.replace(velha,h),encoding='utf-8'); sw=sw.replace(velha,h)
    for f in('logic.js','app.js','index.html'): sw=re.sub(rf"'{re.escape(f)}':'\w+'",f"'{f}':'{hashlib.sha256((novo/f).read_bytes()).hexdigest()[:16]}'",sw)
    (novo/'sw.js').write_text(sw,encoding='utf-8')
    if pela_metade: shutil.copyfile(site/'app.js',novo/'app.js')
    site.mkdir(exist_ok=True)
    for f in sorted(novo.iterdir(),key=lambda f:f.name=='sw.js'):   # sw.js por último
        if f.is_file(): shutil.copyfile(f,site/f.name)
    # o servidor de teste compara datas em segundos: duas versões no mesmo segundo pareceriam iguais
    global DATA; DATA+=5
    for f in site.iterdir(): os.utime(f,(DATA,DATA))
    return h
v1=versao('v1')
SEMGL="HTMLCanvasElement.prototype.getContext=(g=>function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)})(HTMLCanvasElement.prototype.getContext)"
def qual(pg): return pg.evaluate("[window.VL,window.VA]")
def procura(pg):
    """O navegador também procura sozinho ao abrir; se uma tentativa dessas estava no meio, tenta de novo."""
    for _ in range(4):
        r=pg.evaluate('IOS.procura(true)')
        if r=='nova': return r
        pg.wait_for_timeout(700)
    return r
def caches_(pg): return pg.evaluate("caches.keys()")
with segura(errs),servidor(site) as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL); cx=b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo',has_touch=True,is_mobile=True); cx.add_init_script(SEMGL); semeia(cx,estado(E1(0)))
    def abre():
        pg=cx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.set_default_timeout(20000); pg.goto(sv.url); pg.wait_for_function('window.PV||document.title'); return pg
    def pronto(pg): pg.wait_for_function("window.IOS&&IOS.sw&&IOS.sw.uso&&!IOS.sw.falta")
    pg=abre(); pronto(pg); st=pg.evaluate('IOS.sw'); print('instalou',st); confere(st['uso']==v1 and not st['pronta'],'a primeira versão não ficou em uso'); confere(len(caches_(pg))==1,'deveria haver um só cache')
    confere(pg.evaluate("caches.keys().then(k=>caches.open(k[0])).then(c=>c.keys()).then(k=>!k.some(r=>r.url.includes('abertura')))"),'a tela de abertura não precisa ir para o modo avião')
    # versão nova: baixa, avisa e espera a pessoa
    v2=versao('v2'); r=procura(pg); print('procura:',r,pg.evaluate('IOS.sw')); confere(r=='nova','não achou a versão nova'); pg.wait_for_selector('.avi[data-id=versao]'); print('aviso:',pg.inner_text('.avi p'))
    pg.reload(); pg.wait_for_function('window.PV'); confere(qual(pg)==['v1','v1'],f'trocou de versão sem pedir, ao recarregar: {qual(pg)}')
    pg.close(); pg=abre(); pg.wait_for_function('window.PV'); confere(qual(pg)==['v1','v1'],f'trocou de versão sem pedir, ao fechar e abrir: {qual(pg)}')
    pg.wait_for_selector('.avi[data-id=versao]'); confere(True,'')
    # com treino aberto não oferece nem aplica
    pg.evaluate("PV.S.atual={ini:Date.now(),i:0,nome:'x',ex:[]};IOS._.arruma()"); confere(pg.query_selector('.avi') is None,'ofereceu atualizar no meio do treino'); pg.evaluate('IOS.atualiza()'); pg.wait_for_timeout(500); confere(qual(pg)==['v1','v1'] and pg.evaluate('IOS.sw.uso')==v1,'atualizou no meio do treino'); print('com treino:',pg.inner_text('.toast'))
    pg.evaluate("PV.S.atual=null;IOS._.arruma()"); pg.click('.avi .btn'); pg.wait_for_function("window.VA==='v2'"); pronto(pg); confere(qual(pg)==['v2','v2'],f'depois do toque: {qual(pg)}'); confere(caches_(pg)==[f'projetov-{v2}'],f'sobrou cache antigo: {caches_(pg)}'); confere(pg.evaluate('PV.S.perfil.nome')=='Ana Lima','perdeu os dados ao atualizar')
    # publicação pela metade: sw.js novo com app.js velho não pode entrar
    versao('v3',pela_metade=True); r=procura(pg); print('pela metade:',r,caches_(pg)); confere(r!='nova' and caches_(pg)==[f'projetov-{v2}'],'aceitou uma versão pela metade'); pg.reload(); pg.wait_for_function('window.PV'); confere(qual(pg)==['v2','v2'],f'misturou versões: {qual(pg)}')
    v4=versao('v4'); r=procura(pg); confere(r=='nova','depois de consertar a publicação, a versão nova não entrou')
    # "Depois": fica na atual, e o quadro de Ajustes continua oferecendo
    pg.wait_for_selector('.avi'); pg.click('.avi .lk'); confere(pg.query_selector('.avi') is None,'o aviso não saiu'); pg.click('[data-a=ajustes]'); pg.click('.sheet summary:has-text("sem internet")'); pg.wait_for_function("document.querySelector('#swb').textContent==='Atualizar agora'"); print('ajustes:',pg.inner_text('#swt')); pg.click('#swb'); pg.wait_for_function("window.VA==='v4'"); confere(qual(pg)==['v4','v4'],'atualizar por Ajustes falhou'); pronto(pg)
    # o iPhone apagou parte do cache: conserta com internet
    AP="f=>caches.keys().then(k=>caches.open(k[0])).then(c=>c.keys().then(l=>Promise.all(l.filter(r=>f.some(x=>r.url.endsWith(x))).map(r=>c.delete(r)))))"
    pg.evaluate(AP,['app.js','body.js']); pg.reload(); pg.wait_for_function('window.PV'); pronto(pg); confere(pg.evaluate('IOS.sw.falta')==0,'não consertou o cache'); confere(qual(pg)==['v4','v4'],'consertou com outra versão')
    pg.evaluate("caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x))))"); pg.reload(); pg.wait_for_function('window.PV'); pronto(pg); confere(len(caches_(pg))==1,'não refez o cache apagado')
    # faltou arquivo e o endereço já tem outra versão: abre tudo da nova, sem misturar
    versao('v5'); pg.evaluate(AP,['app.js']); pg.reload(); pg.wait_for_function('window.PV'); print('faltou e já há outra:',qual(pg)); confere(qual(pg) in(['v4','v4'],['v5','v5']),f'misturou versões: {qual(pg)}')
    pg.wait_for_timeout(2500); pg.reload(); pg.wait_for_function('window.PV'); pronto(pg); print('em seguida:',qual(pg),caches_(pg)); confere(qual(pg)==['v5','v5'] and len(caches_(pg))==1,f'não se firmou na versão nova: {qual(pg)}')
    # sem internet
    sv.parar(); pg.reload(); pg.wait_for_function('window.PV'); confere(qual(pg)==['v5','v5'],'não abriu no modo avião'); pg.evaluate(AP,['app.js']); pg.reload(); pg.wait_for_timeout(600); t=pg.inner_text('body'); print('sem arquivos e sem internet:',t[:60].replace('\n',' ')); confere('precisa baixar de novo' in t,'faltou a página de socorro'); cx.close()
# quem já usa a versão antiga, com o service worker de antes
velho=RAIZ/'testes'/'ios_sw_antigo.js'
versao('v1')
(site/'sw.js').write_text(velho.read_text(encoding='utf-8'),encoding='utf-8'); os.utime(site/'sw.js',(DATA+2,DATA+2))
with segura(errs),servidor(site) as sv,sync_playwright() as p:
    b=p.chromium.launch(args=GL); cx=b.new_context(viewport={'width':390,'height':844},locale='pt-BR'); cx.add_init_script(SEMGL); semeia(cx,estado(E1(0)))
    pg=cx.new_page(); pg.goto(sv.url); pg.evaluate("navigator.serviceWorker.ready.then(r=>new Promise(ok=>{const f=()=>r.active&&r.active.state==='activated'?ok():setTimeout(f,100);f()}))"); print('antigo:',caches_(pg)); v6=versao('v6'); pg.evaluate("navigator.serviceWorker.ready.then(r=>r.update())"); pg.wait_for_timeout(2500); pg.close()
    pg=cx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.goto(sv.url); pg.wait_for_function('window.PV'); pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_function('window.PV'); print('do antigo para o novo:',qual(pg),caches_(pg)); confere(qual(pg)==['v6','v6'] and caches_(pg)==[f'projetov-{v6}'],'quem usa a versão antiga não passou para a nova'); confere(pg.evaluate('PV.S.perfil.nome')=='Ana Lima','perdeu os dados na troca'); b.close()
shutil.rmtree(T,ignore_errors=True)
fim()
