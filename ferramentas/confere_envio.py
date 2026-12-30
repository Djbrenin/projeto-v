"""Confere, antes de enviar ao GitHub, se há algo que não deve sair do computador.

    python3 ferramentas/confere_envio.py                   arquivos e todo o histórico
    python3 ferramentas/confere_envio.py --sem-historico   só os arquivos de agora
    python3 ferramentas/confere_envio.py --repo PASTA      outro repositório

Procura chave, senha, e-mail, telefone, caminho de computador, backup do app, nome próprio e arquivo acima de 20 MB.
Sai com 0 se nada achou, 1 se achou e 2 se não conseguiu conferir.

Dois arquivos opcionais na raiz, os dois fora do git:
  .envio-local.txt    nomes a procurar, um por linha. Nunca escreva nomes neste programa: a lista viraria o vazamento.
  .envio-aceitos.txt  códigos de achados que o dono já viu e decidiu enviar, um por linha.

O que é achado aparece disfarçado, para o registro da conferência também não vazar. Nada é alterado."""
import argparse,hashlib,json,re,subprocess,sys,unicodedata
from pathlib import Path
from caminhos import RAIZ,principal

GRANDE=20*1024*1024
# chaves com formato conhecido (montadas em partes para este arquivo não acusar a si mesmo)
CHAVE=re.compile('|'.join((r'-----BEGIN [A-Z ]*PRIVATE'+r' KEY-----',r'\bsk-[A-Za-z0-9_-]{20,}',r'\bgh[pousr]_[A-Za-z0-9]{30,}',
    r'\bgithub_pat_[A-Za-z0-9_]{40,}',r'\bAKIA[0-9A-Z]{16}\b',r'\bAIza[0-9A-Za-z_-]{35}',r'\bxox[abprs]-[A-Za-z0-9-]{10,}',
    r'\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}')))
# "senha = 'algo'": só conta valor escrito por extenso, entre aspas
SENHA=re.compile(r'''(?i)\b(?:senha|password|passwd|secret|segredo|token|api[_-]?key|chave_api)\b["']?\s*[:=]\s*["']([^"'\s$<>{}()]{6,})["']''')
EMAIL=re.compile(r'(?<![\w.+-])[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*'
    r'\.(?:com|br|org|net|edu|gov|io|dev|app|co|me|info|pt|uk|us|de|fr|es|it|ai|email|online|site)(?![\w-])')
# telefone do Brasil, com separadores (número corrido é quase sempre dado de conta)
FONE=re.compile(r'(?<![\w.,/-])(?:\+55[ .-]?)?(?:\([1-9]\d\)[ .-]?|[1-9]\d[ -])9\d{4}[ .-]\d{4}(?![\w.,/-])|(?<![\w.,/-])\+55[ .-]?[1-9]\d[ .-]?\d{4,5}[ .-]?\d{4}(?!\d)')
_CAMINHOS=r'(?:/home/[A-Za-z0-9_.-]+|/Users/[A-Za-z0-9_.-]+|/root(?=/)|/mnt/user'+r'-data|[A-Za-z]:\\{1,2}Users\\{1,2}[^\\\s"\'<>|\0]+)'
CAMINHO=re.compile(r'(?<![\w.])'+_CAMINHOS)
CAMINHO_BINARIO=re.compile(_CAMINHOS)   # em imagem e planilha o caminho vem colado no que está antes
NOME_BACKUP=re.compile(r'(?i)(?:^|/)(?:projeto-?v|forja)[-_ ]?\d{4}-\d\d-\d\d[^/]*\.(?:json|txt)$|(?:^|/)[^/]*backup[^/]*\.json$')
EMAIL_DE_EXEMPLO=re.compile(r'(?i)@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|exemplo\.com(?:\.br)?|users\.noreply\.github\.com|local|invalid|test)$|^noreply@|\.(?:png|jpe?g|svg|js|py|css)$')

def git(repo,*a,entrada=None):
    r=subprocess.run(['git','-c','core.quotepath=off','-C',str(repo),*a],input=entrada,capture_output=True)
    if r.returncode: raise RuntimeError(r.stderr.decode('utf-8','replace').strip()[:300])
    return r.stdout

def plano(s):
    """Sem acento e em minúsculas, para o nome ser achado de qualquer jeito que escrevam."""
    return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c)).casefold()

def disfarca(s):
    s=s.strip()
    return s[:2]+'***'+(s[-2:] if len(s)>8 else '')

def lista(repo,nome):
    """Lê um arquivo de lista da raiz; numa cópia de trabalho (worktree), vale também o da cópia principal."""
    for d in [repo]+([principal()] if repo==RAIZ else []):
        p=d/nome
        if p.is_file(): return [(n,l.strip()) for n,l in enumerate(p.read_text(encoding='utf-8-sig').splitlines(),1) if l.strip() and not l.lstrip().startswith('#')]
    return []

def e_backup(texto):
    t=texto.strip().lstrip('\ufeff')
    if t.startswith('{'):
        try: o=json.loads(t)
        except ValueError: o=None
        if isinstance(o,dict) and isinstance(o.get('perfil'),dict) and any(k in o for k in('treinos','diario','corpo','plano')): return True
    # colado no meio de outro texto: só conta se tiver registros, não apenas um perfil de exemplo
    return bool(re.search(r'\{\s*"v"\s*:\s*\d+\s*,\s*"perfil"\s*:\s*\{',t) and re.search(r'"treinos"\s*:\s*\[\s*\{|"diario"\s*:\s*\{\s*"20\d\d-',t))

class Achados:
    def __init__(self,aceitos): self.d={}; self.aceitos=aceitos; self.calados=set()
    def poe(self,tipo,valor,onde,mostra=None):
        cod=hashlib.sha256(f'{tipo}|{valor}'.encode()).hexdigest()[:10]
        if cod in self.aceitos: self.calados.add(cod); return
        a=self.d.setdefault(cod,dict(tipo=tipo,mostra=mostra or disfarca(valor),onde={}))
        a['onde'].setdefault(onde[0],onde[1])

def examina(ach,dados,onde,caminho,nomes):
    """Procura em um conteúdo. onde = (chave, detalhe) para o relatório."""
    if len(dados)>GRANDE: ach.poe('arquivo grande',caminho,onde,f'{caminho} com {len(dados)/1048576:.1f} MB')
    if NOME_BACKUP.search(caminho): ach.poe('backup do app',caminho,onde,caminho)
    binario=b'\0' in dados[:8000]
    texto=dados.decode('latin-1' if binario else 'utf-8','replace')
    for m in CHAVE.finditer(texto): ach.poe('chave',m[0],onde)
    for m in (CAMINHO_BINARIO if binario else CAMINHO).finditer(texto): ach.poe('caminho de computador',m[0],onde,m[0])
    # textos de licença trazem o contato dos autores, que já é público e tem de acompanhar a obra
    licenca=re.search(r'(?i)(?:^|/)(?:licen[cs]|copying|ofl)[^/]*$',caminho)
    if not licenca:
        for m in EMAIL.finditer(texto):
            # em arquivo binário, bytes ao acaso imitam endereços de uma ou duas letras
            if not EMAIL_DE_EXEMPLO.search(m[0]) and not (binario and m[0].index('@')<3): ach.poe('e-mail',m[0].lower(),onde)
    if not binario:
        for m in SENHA.finditer(texto): ach.poe('senha',m[1],onde)
        for m in FONE.finditer(texto): ach.poe('telefone',re.sub(r'\D','',m[0]),onde)
        if e_backup(texto): ach.poe('backup do app',caminho,onde,caminho)
    if nomes:
        vistas=[plano(texto)]+([plano(dados.decode('utf-16-le','ignore'))] if binario else [])
        for linha,nome,rx in nomes:
            if any(rx.search(v) for v in vistas) or rx.search(plano(caminho)): ach.poe('nome próprio',plano(nome),onde,f'nome da linha {linha} de .envio-local.txt')

def confere(repo,historico=True):
    """Devolve (achados, quantos arquivos, quantos objetos do histórico, há lista de nomes?)."""
    repo=Path(repo).resolve()
    raiz=Path(git(repo,'rev-parse','--show-toplevel').decode().strip())
    nomes=[(n,x,re.compile(r'(?<![^\W_])'+re.escape(plano(x))+r'(?![^\W_])')) for n,x in lista(repo,'.envio-local.txt')]
    ach=Achados({l.split()[0] for _,l in lista(repo,'.envio-aceitos.txt')})
    # arquivos de agora: os do git e os novos que um "git add" levaria
    arqs=[a for a in git(raiz,'ls-files','-z','--cached','--others','--exclude-standard').decode('utf-8','surrogateescape').split('\0') if a]
    atuais=0
    for a in arqs:
        p=raiz/a
        if p.is_symlink() or not p.is_file(): continue
        atuais+=1; examina(ach,p.read_bytes(),('agora:'+a,a),a,nomes)
    # o que está preparado para o commit pode ser diferente do que está no disco
    for l in git(raiz,'ls-files','-s','-z').decode('utf-8','surrogateescape').split('\0'):
        if not l: continue
        meta,a=l.split('\t',1); modo,sha,_=meta.split()
        if modo!='160000' and git(raiz,'diff','--name-only','--',a):
            examina(ach,git(raiz,'cat-file','blob',sha),('preparado:'+a,a),a,nomes)
    objs=0
    if historico:
        caminhos={}
        for l in git(raiz,'rev-list','--objects','--all').decode('utf-8','surrogateescape').splitlines():
            sha,_,nome=l.partition(' '); caminhos.setdefault(sha,nome)
        saida=git(raiz,'cat-file','--batch',entrada=''.join(s+'\n' for s in caminhos).encode()); i=0
        while i<len(saida):
            fim=saida.index(b'\n',i); sha,tipo,tam=saida[i:fim].decode().split(); tam=int(tam)
            corpo=saida[fim+1:fim+1+tam]; i=fim+tam+2
            if tipo=='blob': objs+=1; examina(ach,corpo,('historico:'+sha,caminhos[sha] or sha[:10]),caminhos[sha],nomes)
            elif tipo in('commit','tag'):
                # autor, e-mail e mensagem também vão para o GitHub
                objs+=1; examina(ach,corpo,('commit:'+sha,f'{tipo} {sha[:7]}'),f'{tipo} {sha[:7]}',nomes)
    return ach,atuais,objs,bool(nomes)

def resumo(ach,repo):
    """Uma linha por achado, dizendo se está nos arquivos de agora ou só no histórico."""
    agora={}
    for cod,a in sorted(ach.d.items(),key=lambda x:(x[1]['tipo'],x[1]['mostra'])):
        vivos=sorted({v for k,v in a['onde'].items() if k.startswith(('agora:','preparado:'))})
        velhos=sorted({v for k,v in a['onde'].items() if k.startswith(('historico:','commit:'))})
        def junta(l): return ', '.join(l[:4])+(f' e mais {len(l)-4}' if len(l)>4 else '')
        print(f"[{cod}] {a['tipo']}: {a['mostra']}")
        if vivos: print(f'      nos arquivos de agora: {junta(vivos)}')
        else:
            blobs=[k.split(':')[1] for k in a['onde'] if k.startswith('historico:')]
            quando=git(repo,'log','--all','--format=%h','--find-object='+blobs[0]).decode().split() if blobs else []
            print(f"      só no histórico: {junta(velhos)}"+(f' (commits {junta(quando)})' if quando else ''))

def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--repo',default=str(RAIZ)); p.add_argument('--sem-historico',action='store_true')
    a=p.parse_args(argv)
    try:
        repo=Path(a.repo).resolve(); ach,n,o,tem=confere(repo,not a.sem_historico)
        print(f'Conferidos {n} arquivos'+(f' e {o} itens do histórico.' if not a.sem_historico else '.'))
        if not tem: print('Aviso: sem .envio-local.txt, nenhum nome próprio foi procurado.')
        if git(repo,'rev-parse','--is-shallow-repository').strip()==b'true': print('Aviso: cópia rasa, o histórico antigo não está aqui.')
        if ach.calados: print(f'{len(ach.calados)} achado(s) já aceitos em .envio-aceitos.txt.')
        if not ach.d: print('PASSOU: nada encontrado.'); return 0
        resumo(ach,repo)
        print(f'\nFALHOU: {len(ach.d)} achado(s). Não envie antes de resolver ou de o dono aceitar cada um.')
        return 1
    except (RuntimeError,OSError) as e:
        print('Não consegui conferir:',e); return 2

if __name__=='__main__': sys.exit(main())
