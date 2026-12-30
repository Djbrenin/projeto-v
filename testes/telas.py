"""Varredura: abre cada aba, folha e tela cheia em 390×844, 360×640 e 1360×860 e procura defeito que dá para medir.

    python3 testes/telas.py              os três tamanhos (uns 3 min)
    python3 testes/telas.py 390 844      um tamanho só

Reprova: erro na página, "undefined/NaN/null" na tela, rolagem para o lado, botão ou campo sem nome, botão coberto.
Só relata (testes/saida/telas.txt): alvo de toque menor que 44 px, texto cortado, texto por cima de texto, contraste baixo.
As fotos vão para testes/saida/telas/ e as folhas para testes/saida/telas_*.png."""
from comum import *
from playwright.sync_api import sync_playwright
# dados de exemplo: treinos, água, comida, sono, peso e cardio de `dias` dias, feitos com as regras do próprio app
HIST='''(dias)=>{const S=JSON.parse(JSON.stringify(PV.S)),D=864e5,ag=Date.now();S.treinos=[];S.diario={};let sem=7;const al=()=>(sem=(sem*16807)%2147483647)/2147483647;S.meus=[{id:'mabc',n:'Bolo de cenoura da vó com muita cobertura',m:'1 fatia bem servida',g:0,gr:'meu',meu:1,tem:[],an:'',k:320,p:4,c:50,l:12,f:0}];
 for(let i=dias;i>=1;i--){const ts=ag-i*D;if(i%2){const s=L.sessao(S,S.plano.idx),t={ts,ini:ts-36e5,nome:s.nome,semana:s.semana,ciclo:s.ciclo,leve:s.leve,ex:s.ex.map(x=>{const g=L.sugere({...S,treinos:S.treinos.slice(-14)},x),kg=g.kg==null?20:g.kg;return{id:x.id,n:x.n,rir:x.rir,sets:Array.from({length:x.n},()=>({kg,r:x.lo+Math.floor(al()*(x.hi-x.lo+1)),rir:x.rir}))}}),fc:{med:120,max:158},xp:140};S.treinos.push(t);if(++S.plano.idx>=S.perfil.dias){S.plano.idx=0;if(++S.plano.semana>6){S.plano.semana=1;S.plano.ciclo++}}}
  S.diario[L.dkey(ts)]={check:{sono:5+Math.floor(al()*4),dor:Math.floor(al()*4),energia:1+Math.floor(al()*5)},agua:[{t:ts,ml:500},{t:ts+1,ml:900+Math.floor(al()*900)}],com:{cafe:{t:ts,its:[['ovo',2],['pao_frances',1]]},almoco:{t:ts,its:[['arroz',2],['feijao',1],['frango',1]]},jantar:{t:ts,its:[['mabc',1],['banana',1]]}},prot:i%3>0};
  if(i%4==0){S.corpo.push({ts,kg:+(70+dias*.002-i*.002+al()).toFixed(1)});S.fcr.push({ts,bpm:56+Math.floor(al()*8)});S.cardio.push({ts,modo:['base','tiro','livre'][i%3],min:30,mod:20,lev:10,fc:128});S.along.push({ts,rot:'flex',min:12,mus:{posterior:90,gluteos:60}})}}return S}'''
AUDITA=r'''()=>{const vis=e=>{if(e.checkVisibility&&!e.checkVisibility())return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&+c.opacity>.05&&!e.closest('[inert],[hidden]')};
 const cam=document.querySelector('.sheet:not(.vai)')||document.querySelector('.full')||document.body,R={txt:[],rola:[],nome:[],toque:[],corte:[],cobre:[],sobre:[],cor:[]},rot=e=>((e.dataset&&e.dataset.a?e.dataset.a+':':'')+(e.getAttribute&&e.getAttribute('aria-label')||e.innerText||e.id||e.className||e.tagName)).trim().replace(/\s+/g,' ').slice(0,44);
 const tx=cam.innerText||'';for(const m of tx.matchAll(/.{0,24}(undefined|NaN|\[object|Infinity|\bnull\b).{0,24}/g))R.txt.push(m[0]);
 for(const e of[document.documentElement,...cam.querySelectorAll('.dentro,.win'),cam])if(e.scrollWidth>e.clientWidth+1&&!['hidden','clip'].includes(getComputedStyle(e).overflowX))R.rola.push(rot(e).slice(0,20)+' +'+(e.scrollWidth-e.clientWidth));
 const val=(e)=>{const id=e.id&&document.querySelector(`label[for="${e.id}"]`);return(e.getAttribute('aria-label')||(id&&id.innerText)||(e.closest('label')||{}).innerText||e.innerText||(e.querySelector&&e.querySelector('img[alt]')||{}).alt||e.title||'').trim()};
 for(const e of cam.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary,canvas[tabindex]')){if(!vis(e))continue;if(!val(e))R.nome.push(e.outerHTML.slice(0,90));if(e.tagName==='CANVAS')continue;const al=e.type==='checkbox'&&e.closest('label')||e,r=al.getBoundingClientRect();if(e.tagName!=='A'&&(r.height<43.5||r.width<43.5))R.toque.push(`${rot(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  const x=r.left+r.width/2,y=r.top+r.height/2;/* rolado para fora da caixa que o contém (a conversa com o V): não está à vista, então não está coberto */const some=(()=>{for(let c=e.parentElement;c&&c!==document.body;c=c.parentElement){const k=getComputedStyle(c),q=c.getBoundingClientRect();if(/auto|scroll/.test(k.overflowY)&&(y<q.top||y>q.bottom))return 1;/* fileira que rola para o lado: o cartão que já passou da borda dela também não está à vista */if(/auto|scroll/.test(k.overflowX)&&(x<q.left||x>q.right))return 1}return 0})();if(x>0&&y>0&&x<innerWidth&&y<innerHeight&&!e.disabled&&!some){const t=document.elementFromPoint(x,y);if(t&&!al.contains(t)&&!t.contains(al)&&!t.closest('nav,.pe,.toast,.top'))R.cobre.push(rot(e)+' coberto por '+(t.className.baseVal??t.className))}}
 const fol=[];const w=document.createTreeWalker(cam,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const e=n.parentElement;if(!n.data.trim()||!e||!vis(e)||e.closest('.gh,option,[aria-hidden=true]:not(.vi),nav')&&cam!==document.body)continue;if(e.closest('.gh,option,svg'))continue;const g=document.createRange();g.selectNodeContents(n);const r=g.getBoundingClientRect();if(!r.width)continue;fol.push([e,r,n.data.trim().slice(0,40),g.getClientRects()]);
  for(let p=e;p&&p!==cam;p=p.parentElement){const c=getComputedStyle(p);if(c.overflowX!=='visible'||c.overflowY!=='visible'){const q=p.getBoundingClientRect(),rl=/auto|scroll/;if(!rl.test(c.overflowX)&&(r.right>q.right+1.5||r.left<q.left-1.5)||!rl.test(c.overflowY)&&(r.bottom>q.bottom+3||r.top<q.top-3))R.corte.push(n.data.trim().slice(0,40));break}}
  if(r.right>innerWidth+1&&!e.closest('.tags,.fita,.vq'))R.corte.push('passa da tela: '+n.data.trim().slice(0,40))}
 for(let i=0;i<fol.length;i++)for(let j=i+1;j<Math.min(fol.length,i+60);j++){const a=fol[i],b=fol[j];if(a[0]===b[0]||a[0].closest('nav')||b[0].closest('nav')||a[0].contains(b[0])||b[0].contains(a[0]))continue;if(![...a[3]].some(p=>[...b[3]].some(q=>{const f=r=>r.height*.24;return Math.min(p.right,q.right)-Math.max(p.left,q.left)>3&&Math.min(p.bottom-f(p),q.bottom-f(q))-Math.max(p.top+f(p),q.top+f(q))>1})))continue;if(!a[0].closest('.pe,header,.toast,nav')&&!b[0].closest('.pe,.toast,nav'))R.sobre.push(`"${a[2]}" × "${b[2]}"`)}
 const num=s=>[...s.matchAll(/rgba?\(([^)]+)\)/g)].map(m=>m[1].split(/[ ,/]+/).map(Number)),lum=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},ct=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
 for(const[e,r,t]of fol){const c=getComputedStyle(e),f=num(c.color)[0];let op=1,fun=null;for(let p=e;p;p=p.parentElement){const k=getComputedStyle(p);op*=+k.opacity;if(!fun){const l=[...num(k.backgroundImage),...num(k.backgroundColor)].filter(x=>x[3]===undefined||x[3]>.8);if(l.length)fun=l}}fun=fun||[[4,9,11]];if(!f)continue;const pior=Math.min(...fun.map(b=>{const m=(f[3]??1)*op;return ct(f.slice(0,3).map((v,i)=>v*m+b[i]*(1-m)),b)})),g=parseFloat(c.fontSize),gr=g>=24||g>=18.6&&+c.fontWeight>=700;if(pior<(gr?3:4.5))R.cor.push(`"${t}" ${pior.toFixed(1)} (${Math.round(g)} px)`)}
 for(const k in R)R[k]=[...new Set(R[k])];return R}'''
ESCALA=dict(tipo='12x36',ref='2026-12-29',ini='19:00',fim='07:00',traj=30,folga='dia',exc={})
def cenas(p,perfil):
    """Devolve (nome, como chegar). Cada cena sai de onde a anterior deixou."""
    aba=lambda a:lambda:(p.evaluate("()=>{document.querySelectorAll('.sheet').forEach(x=>x.remove())}"),p.evaluate("a=>PV.vai(a)",a))
    def age(a,v=None,id=None): return lambda:p.evaluate("([a,v,id])=>{const b=document.createElement('button');b.dataset.a=a;if(v!=null)b.dataset.v=v;if(id!=null)b.dataset.id=id;document.body.append(b);b.click();b.remove()}",[a,v,id])
    toca=lambda s:lambda:p.click(s)
    junto=lambda *f:lambda:[x() for x in f]
    abre=lambda:p.evaluate("document.querySelectorAll('.sheet details,.full details').forEach(d=>d.open=true)")
    fecha=lambda:(p.keyboard.press('Escape'),p.clock.run_for(300))
    pergunta=lambda t:lambda:(p.fill('#vt',t),p.press('#vt','Enter'))
    if perfil=='noite':
        return [('hoje noite',aba('hoje')),('nutri noite',aba('nutri')),('escala',age('escala')),('escala fim',lambda:p.evaluate("document.querySelector('.full').scrollTo(0,99999)")),('mudar escala',age('cfg-escala')),('fecha',age('volta')),('cochilo',lambda:p.evaluate("()=>{const b=document.createElement('button');b.dataset.a='v-acao';b.dataset.act='nt';b.dataset.v='cochilo';document.body.append(b);b.click();b.remove()}")),('sono',junto(fecha,lambda:p.evaluate("()=>{const b=document.createElement('button');b.dataset.a='v-acao';b.dataset.act='sono';document.body.append(b);b.click();b.remove()}"))),('v noite',junto(fecha,age('v'))),('lembretes noite',junto(fecha,age('lembretes')))]
    l=[('hoje',aba('hoje')),('por que',toca('[data-a=porque]')),('semana',age('mapa',2)),('treino',aba('treino')),('cardio',aba('cardio')),('alongar',aba('alongar')),('exercicios',aba('exercicios')),('nutri',aba('nutri')),('evolucao',aba('evolucao')),
      ('v',age('v')),('v resposta',pergunta('quanta proteína por dia?')),('v grave',pergunta('dor no peito')),('agua',junto(fecha,age('agua-folha'))),('agua outro',toca('.sheet [data-a=agua-outro]')),('checkin',junto(fecha,age('checkin'))),('ajustes',junto(fecha,age('ajustes'),abre)),('pulseira',junto(fecha,age('pulseira'),abre)),('lembretes',junto(fecha,age('lembretes'))),
      ('ciencia',junto(fecha,age('ciencia','t'))),('ciencia n',toca('[data-cg=n]')),('ciencia a',toca('[data-cg=a]')),('ciencia e',toca('[data-cg=e]')),('revisao',junto(fecha,age('revisao'))),('atributo',junto(fecha,lambda:p.evaluate("document.querySelector('.sheet')?.remove()"),aba('hoje'),toca('.slot[data-k=forca]'))),('apagar tudo',junto(fecha,age('zera'))),
      ('ficha',junto(fecha,age('ex',None,'rdl'))),('ficha al',age('al',None,'flexor')),('refeicao',age('refeicao','almoco')),('prato',toca('.sugs button >> nth=0')),('busca',lambda:p.fill('#aq','bolo')),('criar alimento',toca('[data-novo]')),('perfil 1',junto(fecha,age('volta'),age('perfil')))]
    l+=[(f'perfil {i}',toca('.full form .btn:not([type=button])')) for i in range(2,10)]
    l+=[('serie',junto(age('volta'),age('comeca'))),('descanso',junto(lambda:p.fill('#kg','40'),toca('[data-a=conclui]'))),('serie 2',toca('[data-a=pula-desc]')),('trocar',toca('.full [data-a=troca]')),('sair',junto(fecha,age('pausa-treino'))),('prancha',junto(fecha,lambda:p.evaluate("(()=>{const s=PV.S.atual;s.rest=null;s.i=s.ex.findIndex(x=>x.id==='prancha');if(s.i<0){s.i=0;s.ex[0].id='prancha'}document.querySelector('.full')?.remove()})()"),age('retoma'))),
      ('concluido',lambda:(p.evaluate("(()=>{const s=PV.S.atual,x=s.ex[s.i];while(x.sets.length<x.n)x.sets.push({kg:0,r:40,rir:2})})()"),age('retoma')())),('fim do treino',age('termina')),('cardio on',junto(age('fim'),age('cardio','tiro'),lambda:p.clock.run_for(3000))),('cardio fim',lambda:(p.clock.fast_forward(1500000),p.clock.run_for(1000),p.click('.full .duo [data-a=para-cardio]'))),('alongando',junto(toca('.sheet [data-x=mod]'),age('along-flex'),lambda:p.clock.run_for(1500)))]
    return l
def cadastro(p):
    vai=toca=lambda s:lambda:p.click(s)
    c=lambda *s:lambda:[p.click(x) for x in s]; f=lambda **k:lambda:[p.fill('#'+a,b) for a,b in k.items()]; b='#fp > .btn'
    return [('cad quem',lambda:None),('cad corpo',lambda:(f(nome='Wanderlânia Cristi',idade='30')(),p.click(b))),('cad objetivo',lambda:(f(altura='170',peso='70')(),c('[data-cart=sexo] [data-v=f]',b)())),('cad treino',c('[data-cart=objetivo] [data-v=massa]',b)),('cad noite',c(b)),('cad noite sim',c('[data-cart=turno] [data-v=noite]')),('cad dia',c('[data-cart=turno] [data-v=dia]',b)),('cad mesa',c('[data-cart=rotina] [data-v=pe]','[data-cart=clima] [data-v=quente]',b)),('cad saude',c(b)),('cad plano',lambda:(p.check('[name=s1]'),p.click(b)))]
if __name__=='__main__':
    from PIL import Image
    tam=[tuple(map(int,sys.argv[1:3]))] if len(sys.argv)>2 else [(390,844),(360,640),(1360,860)]
    pasta=SAIDA/'telas'; pasta.mkdir(exist_ok=True); rel={}; n=0; erros=[]
    NOME={'txt':'valor vazado','rola':'rolagem para o lado','nome':'sem nome para o leitor de tela','cobre':'botão coberto','toque':'alvo menor que 44 px','corte':'texto cortado','sobre':'texto por cima de texto','cor':'contraste abaixo do mínimo'}
    with servidor() as sv,sync_playwright() as pw:
        b=pw.chromium.launch(args=GL)
        with app(b,sv,st(dict(nome='Wanderlânia Cristi'))) as p: rico=p.evaluate(HIST,60)
        rico['diario'].update(CK)
        noite=json.loads(json.dumps(rico)); noite['perfil'].update(turno='noite',escala=ESCALA)
        for W,H in tam:
            for perfil,s in(('dia',rico),('noite',noite),('cadastro',None)):
                with app(b,sv,s,W=W,H=H,js=["addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='.stage>p.mut,.av>p.mut{display:none}';document.head.append(s)})"]) as p:
                    fotos=[]; 
                    for nome,f in(cadastro(p) if s is None else cenas(p,perfil)):
                        e0=len(p.er)
                        try: f(); p.clock.run_for(400)
                        except Exception as x: confere(False,f'{W}×{H} {nome}: não cheguei na tela: '+str(x).split('\n')[0][:140]); continue
                        n+=1; r=p.evaluate(AUDITA); im=Image.open(io.BytesIO(p.screenshot(full_page=nome in('hoje','hoje noite','nutri','treino','evolucao','cardio','alongar') and W<1000))).convert('RGB'); im.save(pasta/f'{W}_{nome.replace(" ","_")}.png'); fotos.append(im)
                        for x in p.er[e0:]: confere(False,f'{W}×{H} {nome}: erro na página: {x}')
                        for k,v in r.items():
                            for x in v:
                                if k in('txt','rola','nome','cobre'): confere(False,f'{W}×{H} {nome}: {NOME[k]}: {x}')
                                rel.setdefault((k,x),[]).append(f'{W} {nome}')
                    c=6 if W<1000 else 4; e=.5; fotos=[i.crop((0,0,i.width,min(i.height,1700))).resize((int(i.width*e),int(min(i.height,1700)*e))) for i in fotos]
                    for q in range(0,len(fotos),c*2):
                        g=fotos[q:q+c*2]; hh=max(i.height for i in g); F=Image.new('RGB',((g[0].width+8)*c,(hh+8)*-(-len(g)//c)),'#777'); [F.paste(i,(k%c*(i.width+8),k//c*(hh+8))) for k,i in enumerate(g)]; F.save(SAIDA/f'telas_{W}_{perfil}_{q//(c*2)}.png')
        b.close()
    with open(SAIDA/'telas.txt','w',encoding='utf-8') as f:
        for k in NOME:
            l=[(x,o) for (q,x),o in rel.items() if q==k]; f.write(f'\n== {NOME[k]}: {len(l)}\n'); [f.write(f'{x}  <- {len(o)}x {o[0]}\n') for x,o in sorted(l,key=lambda z:-len(z[1]))]
    print(n,'telas vistas;',', '.join(f'{sum(1 for q,_ in rel if q==k)} {NOME[k]}' for k in NOME)); fim()
