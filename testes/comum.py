"""Peças comuns dos testes de navegador: servidor em porta livre, relógio falso, estado de exemplo, folha de fotos e placar.

Cada teste termina com fim(): sai com código 1 se alguma conferência falhou. As fotos vão para testes/saida/."""
import sys,io,json,threading,datetime,functools,pathlib,contextlib,traceback
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'ferramentas'))
from caminhos import RAIZ,APP,ENTREGA,SAIDA,FOLHA,NAVEGADOR
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
SAIDA.mkdir(parents=True,exist_ok=True)
GL=NAVEGADOR[:3]
falhas=[]
def confere(ok,msg):
    """Conferência que conta: imprime e guarda a falha, sem parar o teste."""
    if not ok: falhas.append(msg); print('FALHOU:',msg)
    return ok
def fim():
    print('PASSOU' if not falhas else f'{len(falhas)} FALHA(S)'); sys.stdout.flush(); sys.exit(1 if falhas else 0)
class _Quieto(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.webmanifest':'application/manifest+json'}
    def log_message(self,*a): pass
class Servidor(ThreadingHTTPServer):
    daemon_threads=True
    def handle_error(self,*a): pass   # o navegador fecha conexões no meio; não é erro do app
class servidor:
    """with servidor() as url: ... serve entrega/projeto-v (ou outra pasta) em uma porta que o sistema escolhe."""
    def __init__(self,pasta='projeto-v'):
        self.pasta=ENTREGA/pasta
        if not (ENTREGA/'projeto-v'/'index.html').exists(): sys.exit('Falta construir: python3 ferramentas/build.py')
    def __enter__(self):
        self.s=Servidor(('127.0.0.1',0),functools.partial(_Quieto,directory=str(self.pasta))); threading.Thread(target=self.s.serve_forever,daemon=True).start(); self.url=f'http://localhost:{self.s.server_port}/'; return self
    def parar(self):
        if self.s: self.s.shutdown(); self.s.server_close(); self.s=None
    def __exit__(self,*a): self.parar()
@contextlib.contextmanager
def segura(erros):
    """Uma exceção no roteiro (seletor que sumiu, tempo esgotado) vira falha, e os erros da página entram no placar."""
    try: yield
    except Exception as e: traceback.print_exc(limit=-2); confere(False,'o roteiro parou: '+str(e)[:400])
    finally: print('ERROS',erros); confere(not erros,f'{len(erros)} erro(s) na página')
def ouve(pg,erros):
    pg.on('pageerror',lambda e:erros.append(str(e)[:300])); pg.on('console',lambda m:erros.append(m.text[:200]) if m.type=='error' else None); return pg
def sem_sobra(pg,nome=''):
    o=pg.evaluate('document.documentElement.scrollWidth-innerWidth'); print('overflow',nome,o); confere(o<=0,f'a tela {nome} passa {o}px da largura')
# relógio falso: SH%off(15,20) faz o app achar que são 15h20 de hoje
BR=datetime.timezone(datetime.timedelta(hours=-3))
def off(h,m=0): n=datetime.datetime.now(BR); return int(((h-n.hour)*60+(m-n.minute))*60000)
SH="(()=>{const D=Date,o=%d;class X extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}window.Date=X})()"
def hojek(d=0): return (datetime.datetime.now(BR)+datetime.timedelta(days=d)).strftime('%Y-%m-%d')
def semeia(cx,st,sempre=False):
    """Deixa um estado pronto no aparelho antes de a página abrir."""
    s=st if isinstance(st,str) else json.dumps(st); cx.add_init_script("if(!localStorage.getItem('projetov.v1'))localStorage.setItem('projetov.v1',%s)"%json.dumps(s))
# trabalhadora noturna de exemplo
PERF=dict(nome='Ana Lima',idade=31,altura=168,peso=66,sexo='f',objetivo='massa',nivel='int',dias=3,local='academia',treinoH='17:00',acorda='07:00',dorme='23:00',rotina='pe',clima='quente',dieta='tudo',evita=[],turno='noite',criado=1)
def estado(esc,extra=None):
    s=dict(v=1,perfil=dict(PERF,escala=esc),plano=dict(ciclo=1,semana=2,idx=0),treinos=[],cardio=[],diario={},corpo=[],fcr=[],trocas={},atual=None,prefs=dict(som=False,voz=False),along=[],meus=[],guia=dict(kcalAj=0,rev=None,foco=None)); s.update(extra or {}); return s
E1=lambda ref,**k: dict(dict(tipo='12x36',ref=hojek(ref),ini='19:00',fim='07:00',traj=30,folga='dia',exc={}),**k)
class Fotos:
    """grab() fotografa a página; sheet() junta fotos em uma folha em testes/saida/."""
    def __init__(self,W): self.W=W; self.l=[]
    def grab(self,pg,n,full=False,w=350,salva=False):
        from PIL import Image
        pg.wait_for_timeout(w); im=Image.open(io.BytesIO(pg.screenshot(full_page=full))).convert('RGB'); self.l.append((n,im))
        if salva: im.save(SAIDA/f'{salva}{n.replace(" ","_")}.png')
    def sheet(self,names,out,cols):
        from PIL import Image
        ims=[i for n in names for m,i in self.l if n==m]; W=self.W
        if not ims: return
        h=max(i.height for i in ims); S=Image.new('RGB',((W+12)*cols,(h+12)*-(-len(ims)//cols)),'#888')
        for k,i in enumerate(ims): S.paste(i,(k%cols*(W+12),k//cols*(h+12)))
        S.save(SAIDA/out)
def tamanho(): return (int(sys.argv[1]) if len(sys.argv)>1 else 390),(int(sys.argv[2]) if len(sys.argv)>2 else 844)
