"""Avatar em movimento: reações voltam à pose anterior, sem números inválidos, os três níveis de qualidade desenham e o contexto gráfico volta."""
from comum import *
from playwright.sync_api import sync_playwright
from PIL import Image
er=[]
with segura(er),sync_playwright() as p:
    b=p.chromium.launch(args=NAVEGADOR); pg=b.new_page(viewport={'width':300,'height':420}); pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') and 'Driver' not in m.text else None)
    pg.goto(FOLHA); pg.evaluate("c.style.width='300px';c.style.height='420px'"); pg.evaluate('A.carrega')
    o=pg.evaluate("""()=>{const o={},ok=()=>{const u=A.ult;for(const n in u)for(const v of u[n].flat())if(!isFinite(v))return false;return true};A.setExercise(POSES.idle,true);A.raf=1;A.last=0;let t=0;const passo=n=>{for(let i=0;i<n;i++){t+=16.7;const r=A.raf;A.loop(t);cancelAnimationFrame(A.raf);A.raf=r}};
      const D=A.draw;let nd=0;/* desenha 1 a cada 12 quadros para o teste não demorar */A.draw=function(){nd++;if(nd%12===0||A.mt<1&&nd%4===0)D.call(A);else{const s=A.poseAt(A.phase);A.lab=s.lab;A.w=s.w;const P=Motor.solve(s.q);A.guarda(P,P)}};
      passo(60);for(const id of['aceno','joia','beber','cafe','comer','espreguica','comemora','flexiona','relogio']){const r=A.reage(POSES[id]);passo(20);const m=A.ex===POSES[id];passo(Math.round(POSES[id].per*60)+90);o[id]=[r,m,A.ex===POSES.idle,ok()].join()}
      passo(60*70);o.gestos=ok();A.setExercise(POSES.dorme);passo(80);o.dorme=ok()&&A.pis.toFixed(2);A.setExercise(POSES.cansado);passo(500);o.cansado=ok();A.setExercise(POSES.volta);passo(200);o.volta=ok();
      A.draw=D;A.raf=0;let k=0,t0=performance.now();for(;k<400;k++){const s=A.poseAt(k/400);Motor.solve(s.q)}o.msSolve=((performance.now()-t0)/400).toFixed(3);o.gl=A.gl.getError();return o}"""); print(o)
    for k,v in o.items():
        if k=='msSolve': continue
        confere(v==0 if k=='gl' else 'false' not in str(v).lower(),f'avatar: {k} = {v}')
    ims=[]
    for q in(2,1,0): pg.evaluate("q=>{Motor.fixa=q;A.setExercise(POSES.supino,true);A.phase=.3;A.modo=2;A.setMuscles(['peitoral'],['triceps']);A.draw()}",q); ims.append(Image.open(io.BytesIO(pg.screenshot())))
    W=Image.new('RGB',(900,420)); [W.paste(i,(k*300,0)) for k,i in enumerate(ims)]; W.save(SAIDA/'vida.png')
    # perda e volta do contexto
    pg.set_default_timeout(15000)
    c=pg.evaluate("()=>new Promise(r=>{const x=A.gl.getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>{const perdeu=!A.ok;x.restoreContext();setTimeout(()=>{try{A.setExercise(POSES.dorme,true);A.draw();r([perdeu,A.ok,A.gl.getError()])}catch(e){r(String(e))}},1500)},500)})"); print('contexto',c); confere(c==[True,True,0],f'o avatar não voltou depois de perder o contexto gráfico: {c}'); b.close()
fim()
