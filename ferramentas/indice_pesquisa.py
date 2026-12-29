"""Confere as fichas de pesquisa/estudos/ e gera pesquisa/indice.json.

    python3 ferramentas/indice_pesquisa.py            confere e grava o índice
    python3 ferramentas/indice_pesquisa.py --confere  só confere (inclusive se o índice está em dia)

Falha se faltar campo, se dois estudos tiverem o mesmo id, se a ficha não tiver as três partes, se um estudo citado
na CIENCIA do app não tiver ficha ou se a ficha disser que foi lido mais do que o app diz."""
import json,re,sys
from caminhos import APP,PESQUISA,RAIZ,le,grava
CAMPOS=['id','titulo','autores','ano','tema','tipo','quanto_lido','conferido','palavras']   # e doi ou url
TEMAS={'treino':'t','nutricao':'n','alongamento':'a','noite':'e'}
# valor na ficha: o código usado em CIENCIA (app/data.js)
LIDO={'texto completo':'lido','texto completo, trechos principais':'parte','versão preliminar, texto completo':'pre','resumo':'resumo','documento oficial, em parte':'guia',
 'resumo e tabela de horários':'=resumo e tabela de horários','tabela de terceiros':'=valores conferidos em tabela de terceiros','tabela original':'=tabela original'}
PARTES=['## O que mostrou','## Limites','## O que o app usa']
def valor(v):
    v=v.strip()
    if v[:1] in'"[' : return json.loads(v)
    return int(v) if re.fullmatch(r'\d+',v) else None if v in('','null') else v
def ficha(p):
    """Devolve (campos do cabeçalho, corpo)."""
    m=re.match(r'---\n(.*?)\n---\n(.*)',le(p),re.S)
    if not m: raise ValueError('falta o cabeçalho entre linhas ---')
    d={}
    for l in m[1].splitlines():
        if not l.strip(): continue
        k,s,v=l.partition(':')
        if not s: raise ValueError(f'linha sem dois-pontos no cabeçalho: {l}')
        d[k.strip()]=valor(v)
    return d,m[2]
def ciencia():
    """Estudos citados no app: {doi ou url: (nome, código de leitura)}."""
    s=le(APP/'data.js'); s=s[s.index('window.CIENCIA='):]
    return {r[1].lower():(r[0],r[2].split(';')[0]) for r in re.findall(r"\['([^']+)','((?:10\.|https?:)[^']+)','([^']*)'\]",s)}
def confere():
    er=[]; o=[]; ids={}
    for p in sorted((PESQUISA/'estudos').glob('*.md')):
        n=p.relative_to(RAIZ).as_posix(); ruim=lambda x:er.append(f'{n}: {x}')
        try: d,c=ficha(p)
        except Exception as e: ruim(e); continue
        for k in CAMPOS:
            if d.get(k) in(None,'',[]) and not (k=='ano' and 'url' in d): ruim(f'falta {k}')
        if not d.get('doi') and not d.get('url'): ruim('falta doi ou url')
        if d.get('doi') and not str(d['doi']).startswith('10.'): ruim('o doi começa com 10.')
        if d.get('id')!=p.stem: ruim(f'o id ({d.get("id")}) precisa ser o nome do arquivo')
        if d.get('id') in ids: ruim(f'id repetido em {ids[d["id"]]}')
        ids[d.get('id')]=n
        if d.get('tema') not in TEMAS: ruim(f'tema precisa ser um de {", ".join(TEMAS)}')
        if d.get('quanto_lido') not in LIDO: ruim(f'quanto_lido precisa ser um de: {"; ".join(LIDO)}')
        for t in PARTES:
            m=re.search(re.escape(t)+r'\n+(.+?)(?=\n## |\Z)',c,re.S)
            if not m or not m[1].strip(): ruim(f'falta o texto de "{t[3:]}"')
        o.append({**d,'arquivo':n})
    app=ciencia(); tem={str(d.get('doi') or d.get('url')).lower():d for d in o}
    for k,(nome,cod) in app.items():
        if k not in tem: er.append(f'app/data.js cita {nome} ({k}), que não tem ficha')
        elif LIDO.get(tem[k].get('quanto_lido'))!=cod: er.append(f"{tem[k]['arquivo']}: a ficha diz \"{tem[k].get('quanto_lido')}\" e o app diz \"{cod}\"")
    return o,er,len(app)
if __name__=='__main__':
    o,er,n=confere(); txt=json.dumps(o,ensure_ascii=False,indent=1)+'\n'; alvo=PESQUISA/'indice.json'
    if '--confere' in sys.argv:
        if not alvo.exists() or le(alvo)!=txt: er.append('pesquisa/indice.json está velho: rode python3 ferramentas/indice_pesquisa.py')
    elif not er: grava(alvo,txt)
    for e in er: print('FALHOU:',e)
    print(f"{len(o)} fichas, {sum('PubMed' in str(d.get('conferido')) for d in o)} conferidas no PubMed, {n} estudos citados no app, {len(er)} problema(s)"); sys.exit(1 if er else 0)
