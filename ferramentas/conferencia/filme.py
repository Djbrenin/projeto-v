"""Quadros do movimento real, com transições, em linhas.

    python3 ferramentas/conferencia/filme.py saida.png largura altura pose:inicio_s:quadros:passo_s[:azimute] ...
Use ex_<id> para exercício; sem prefixo é reação ou gesto."""
import io,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[1])); from caminhos import FOLHA,NAVEGADOR,SAIDA
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
with sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR); pg=b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e:print('ERR',str(e)[:400]))
    pg.goto(FOLHA); pg.evaluate("c.style.width='%dpx';c.style.height='%dpx'"%(w,h)); pg.evaluate('A.carrega'); rows=[]
    pg.evaluate("()=>{A.D=A.draw;window.passo=(n)=>{A.draw=function(){const s=this.poseAt(this.phase);this.lab=s.lab;this.w=s.w;};for(let i=0;i<n;i++){A.T=(A.T||0)+16.667;const f=i>=n-1;if(f)A.draw=A.D;A.raf=1;if(!f&&A.mt<1)A.draw=A.D;A.loop(A.T);cancelAnimationFrame(A.raf)}}}")
    for it in sys.argv[4:]:
        q=it.split(':'); id_,t0,n,ps=q[0],float(q[1]),int(q[2]),float(q[3]); az=float(q[4]) if len(q)>4 else 20
        pg.evaluate("([az,id])=>{A.modo=0;A.fit=0;A.setMuscles([],[]);A.setExercise(POSES.idle,true);A.time=16;A.T=0;A.last=0;A.cam={az,el:6,d:3.9,c:[0,1.0,0]};A.home={...A.cam};A.goal=null;passo(2);if(id.startsWith('ex_')){const p=POSES[id.slice(3)];A.setExercise(p,true);A.cam.az=az}else if(id!=='idle'){A.reage(POSES[id])}}",[az,id_]); ims=[]
        if t0>0: pg.evaluate("n=>passo(n)",round(t0*60))
        for i in range(n):
            im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); ImageDraw.Draw(im).text((5,5),f'{id_} {t0+i*ps:.2f}s',fill='white'); ims.append(im); pg.evaluate("n=>passo(n)",round(ps*60))
        R=Image.new('RGB',(n*w,h)); [R.paste(m,(k*w,0)) for k,m in enumerate(ims)]; rows.append(R)
    W=Image.new('RGB',(max(r.width for r in rows),h*len(rows))); [W.paste(r,(0,k*h)) for k,r in enumerate(rows)]; W.save(out); b.close()
