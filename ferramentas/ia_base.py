"""Gera app/ia_base.js, a base de estudos e perguntas da IA do V.

    python3 ferramentas/ia_base.py            confere e grava
    python3 ferramentas/ia_base.py --confere  só confere se app/ia_base.js está em dia

Junta pesquisa/estudos/*.md (as fichas) e pesquisa/conversas/*.md (perguntas e respostas). Precisa do Node: as raízes das
palavras saem da mesma função que a IA usa no aparelho (IA.raizes, em app/ia.js), para os dois lados nunca divergirem.

Falha se uma resposta não tiver fonte nem "X: regra", se passar de 400 letras, se citar ficha que não existe, se um estudo
de CIENCIA ficar sem ficha, se dois estudos tiverem o mesmo DOI ou se uma frase da prova (testes/ia_frases.json) estiver na base."""
import json,re,subprocess,sys,shutil,gzip,unicodedata
from caminhos import APP,PESQUISA,RAIZ,le,grava
import indice_pesquisa as ip
GRUPO={'treino':'t','recuperacao':'t','cardio':'c','comida':'n','suplementos':'n','agua':'n','corpo':'n','noite':'e','saude':'s','app':'p','conversa':'x','sistema':'i'}
ACOES={'ir-nutri','ir-treino','ir-cardio','ir-alongar','ir-evolucao','ir-exercicios','refeicao','ajustes','perfil','pulseira','semnum','ver-rota','checkin','sono','escala','agua-folha','revisao','descanso','along-antes','along-pausa','along-flex'}
RESTR={'supl','jejum','adulto','peso'}
FONTE={'lido':'texto completo','parte':'texto completo, trechos principais','pre':'versão preliminar, texto completo','resumo':'só o resumo','guia':'documento oficial, consultado em parte'}
PROTEGE={'supl':('creatina','suplemento','pré-treino','cafeína','whey'),'jejum':('jejum',),'adulto':('álcool','cerveja'),'peso':('emagrecer',)}
er=[]
def lido(d): c=ip.LIDO[d['quanto_lido']]; return c[1:] if c[0]=='=' else FONTE[c]
def corta(t,n):
    """Corta no fim de uma frase, sem passar de n letras."""
    t=re.sub(r'\s+',' ',t).strip()
    if len(t)<=n: return t
    o=''
    for f in re.split(r'(?<=[.!?]) ',t):
        if len(o)+len(f)+1>n: break
        o=(o+' '+f).strip()
    return o or t[:n]
def parte(c,nome): m=re.search(re.escape('## '+nome)+r'\n+(.+?)(?=\n## |\Z)',c,re.S); return m[1] if m else ''
def estudos():
    d,e,_=ip.confere(); er.extend(e); fo=[]; tr=[]; doi={}
    for x in d:
        k=str(x.get('doi') or x.get('url')).lower()
        if k in doi: er.append(f"{x['id']} e {doi[k]} são o mesmo estudo ({k})")
        doi[k]=x['id']; u=x['url'] if not x.get('doi') else 'https://doi.org/'+x['doi'].replace('(','%28').replace(')','%29').replace('<','%3C').replace('>','%3E')
        if not u.startswith('https://'): er.append(f"{x['id']}: o link precisa começar com https://")
        _,c=ip.ficha(RAIZ/x['arquivo']); fo.append(dict(id=x['id'],ref=x.get('nome_no_app') or x['id'],ano=x.get('ano'),url=u,lido=lido(x),g=ip.TEMAS[x['tema']]))
        tr.append(dict(id='e-'+x['id'],g=ip.TEMAS[x['tema']],t='O estudo '+fo[-1]['ref'],x=corta(parte(c,'O que mostrou'),400),l=corta(parte(c,'Limites'),200),f=[len(fo)-1],regra=0,P=list(x['palavras']),bolsa=1))
        # estudo de suplemento, jejum ou álcool segue a mesma restrição de idade e saúde das respostas
        c=next((r for r,ps in PROTEGE.items() if any(p in ' '.join(x['palavras']).lower() for p in ps)),None)
        if c: tr[-1]['cuidado']=c
    return fo,tr
def conversas(fo):
    ids={f['id']:i for i,f in enumerate(fo)}; o=[]; vistos={}
    for arq in sorted((PESQUISA/'conversas').glob('*.md')):
        if arq.stem not in GRUPO: continue
        for b in re.split(r'\n## ',le(arq))[1:]:
            l=b.strip().split('\n'); i=l[0].strip(); d={}
            for x in l[1:]:
                m=re.match(r'([A-Z][a-z]?): (.*)',x)
                if m: d[m[1]]=m[2].strip()
                elif x.strip(): er.append(f'{arq.name}/{i}: linha que não entendi: {x[:60]}')
            ruim=lambda t:er.append(f'{arq.name}/{i}: {t}')
            if i in vistos: ruim(f'id repetido em {vistos[i]}')
            vistos[i]=arq.name; P=[p.strip() for p in d.get('P','').split('|') if p.strip()]
            if not P: ruim('falta P')
            t=dict(id=i,g=GRUPO[arq.stem],t=d.get('T') or P[0][0].upper()+P[0][1:]+'?',P=P)
            if 'R' not in d: t.update(x='',f=[],regra=1,fn=1); o.append(t); continue
            t['x']=d['R']; t['f']=[]
            for f in [f.strip() for f in d.get('F','').split(',') if f.strip()]:
                if f in ids: t['f'].append(ids[f])
                else: ruim(f'cita {f}, que não tem ficha')
            t['regra']=1 if 'X' in d else 0
            if not t['f'] and not t['regra']: ruim('sem fonte e sem "X: regra"')
            for k in 'RSQ':
                if len(d.get(k,''))>400: ruim(f'{k} tem {len(d[k])} letras; o máximo é 400')
            if re.search('[—–]|[\U0001F000-\U0001FAFF\u2600-\u27BF]',' '.join(d.values())): ruim('travessão longo ou emoji')
            if re.search(r'\bkcal\b|\bg por kg|\d g\b|\blitros? por|\d ml\b',d['R']) and 'S' not in d and d.get('C') not in RESTR and t['g']!='s': ruim('tem número de comida e falta a versão S')
            if 'S' in d: t['s']=d['S']
            if 'Q' in d: t['q']=d['Q']
            if 'H' in d: t['h']=d['H']
            if 'C' in d:
                t['cuidado']=d['C']
                if d['C'] not in RESTR: ruim('C desconhecido')
            if 'V' in d: t['v2']=[v.strip() for v in d['V'].split(',')]
            if 'A' in d:
                a,_,rot=d['A'].partition(' = '); a,_,v=a.partition(':'); t['a']=[a,v,rot]
                if a not in ACOES or not rot: ruim(f'ação {a} desconhecida ou sem texto')
            o.append(t)
    for t in o:
        for v in t.get('v2',[]):
            if v not in vistos: er.append(f"{t['id']}: V cita {v}, que não existe")
    return o
JS=r'''global.window=global;const A=process.argv[1];for(const f of['alim','data','logic','nutri','escala','along','guia','ia'])require(A+'/'+f+'.js');
const tr=JSON.parse(require('fs').readFileSync(0,'utf8')),rz=[],id=new Map(),n=r=>{if(!id.has(r)){id.set(r,rz.length);rz.push(r)}return id.get(r)};
/* v: as raízes de cada jeito de perguntar. As do título e do texto das fichas, base() tira na hora, em ia.js; o índice por raiz também */
tr.forEach(t=>{t.v=t.P.map(p=>IA.raizes(p)).filter(r=>r.length).map(r=>r.map(n).sort((a,b)=>a-b));delete t.P;delete t.bolsa});
process.stdout.write(JSON.stringify({tr,rz}))'''
def monta():
    fo,tr=estudos(); tr=conversas(fo)+tr
    prova=RAIZ/'testes'/'ia_frases.json'
    if prova.exists():
        sa=lambda s:re.sub(r'[^a-z0-9 ]','',unicodedata.normalize('NFD',s.lower())).strip()
        fr={sa(x['f']) for k,v in json.loads(le(prova)).items() if isinstance(v,list) for x in v}
        for t in tr:
            for p in t['P']:
                if sa(p) in fr and len(p.split())>3: er.append(f"{t['id']}: \"{p}\" está na prova; tire da base")
    r=subprocess.run([shutil.which('node') or 'node','-e',JS,str(APP)],input=json.dumps(tr,ensure_ascii=False),capture_output=True,text=True,encoding='utf-8')
    if r.returncode: sys.exit('o Node falhou: '+r.stderr[-600:])
    d=json.loads(r.stdout); c=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
    # v vira texto curto: raiz mais usada, número menor, em base 36. "a b|c" são dois jeitos de perguntar
    ch=d['rz']; uso={}
    for x in d['tr']:
        for l in x['v']:
            for y in l: uso[y]=uso.get(y,0)+1
    ordem=sorted(range(len(ch)),key=lambda y:(-uso.get(y,0),y)); pos={y:k for k,y in enumerate(ordem)}
    def b36(n): return '0123456789abcdefghijklmnopqrstuvwxyz'[n] if n<36 else b36(n//36)+b36(n%36)
    jeitos=[]   # um texto só, com uma linha por trecho: compacta melhor do que espalhado
    junta=lambda l:' '.join(b36(k) for k in sorted(pos[y] for y in l))
    for x in d['tr']:
        jeitos.append('|'.join(sorted(set(map(junta,x.pop('v')))))); x.pop('l',None)   # os limites do estudo ficam na ficha; o app não mostra
        if x['id'].startswith('e-'): x.pop('t'); x.pop('id'); x.pop('f')   # ficha de estudo: base(), em ia.js, monta id, título e fonte pela ordem
        if not x.get('regra'): x.pop('regra',None)
        if not x.get('f'): x.pop('f',None)
    for x in fo: x.pop('ano',None); x.pop('g',None); x['url']=x['url'].replace('https://doi.org/','')
    return '/* Base da IA: gerada por ferramentas/ia_base.py a partir de pesquisa/. Não editar à mão. */\nwindow.IAB={v:1,\nfontes:['+',\n'.join(map(c,fo))+'],\ntrechos:['+',\n'.join(map(c,d['tr']))+'],\nrz:'+c(' '.join(ch[y] for y in ordem))+',\njeitos:'+c('\n'.join(jeitos))+'};\n',len(fo),len(tr)
if __name__=='__main__':
    s,nf,nt=monta(); alvo=APP/'ia_base.js'; kb=len(s.encode())/1024; gz=len(gzip.compress(s.encode(),9))/1024
    if kb>250 or gz>80: er.append(f'a base passou do limite: {kb:.0f} KB ({gz:.0f} KB compactada)')
    if '--confere' in sys.argv:
        if le(alvo)!=s: er.append('app/ia_base.js está velho: rode python3 ferramentas/ia_base.py')
    elif not er: grava(alvo,s)
    for e in er: print('FALHOU:',e)
    print(f'{nf} estudos, {nt} trechos, {kb:.0f} KB ({gz:.0f} KB compactada), {len(er)} problema(s)'); sys.exit(1 if er else 0)
