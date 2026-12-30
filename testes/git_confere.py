"""Teste de ferramentas/confere_envio.py, com casos falsos criados em uma pasta temporária.

    python3 testes/git_confere.py

Os segredos falsos são montados em partes, para a conferência não acusar este arquivo."""
import json,subprocess,sys,tempfile,pathlib
FERR=pathlib.Path(__file__).resolve().parents[1]/'ferramentas'
falhas=[]
def confere(ok,msg):
    if not ok: falhas.append(msg); print('FALHOU:',msg)
def git(d,*a): subprocess.run(['git','-C',str(d),'-c','user.name=Teste','-c','user.email=teste@local','-c','commit.gpgsign=false',*a],check=True,capture_output=True)
def repo(tmp,nome,arquivos):
    d=pathlib.Path(tmp)/nome; d.mkdir(); git(d,'init','-q'); poe(d,arquivos); return d
def poe(d,arquivos,msg='x'):
    for n,c in arquivos.items():
        p=d/n; p.parent.mkdir(parents=True,exist_ok=True); p.write_bytes(c if isinstance(c,bytes) else c.encode())
    git(d,'add','-A'); git(d,'commit','-qm',msg,'--allow-empty')
def roda(d,*a):
    r=subprocess.run([sys.executable,str(FERR/'confere_envio.py'),'--repo',str(d),*a],capture_output=True,text=True,encoding='utf-8')
    return r.returncode,r.stdout+r.stderr

CHAVE='gh'+'p_'+'A1b2C3d4'*5
S_FALSA='abacaxi'+'-com-hortela'
EMAIL='fulana.teste'+'@'+'provedor-falso.com.br'
FONE='(11) 9'+'8765-4321'
CAMINHO='/Us'+'ers/fulana/Documentos'
BACKUP=json.dumps(dict(v=1,perfil=dict(nome='X'),plano={},treinos=[],diario={}))
CASOS=[ # nome, arquivos, tipo esperado, o que não pode aparecer na saída
 ('chave',{'a.js':f'const k="{CHAVE}";'},'chave',CHAVE),
 ('chave privada',{'id':'-----BEGIN OPENSSH PRIVATE'+' KEY-----\nabc\n'},'chave',None),
 ('senha',{'c.py':f'senha = "{S_FALSA}"\n'},'senha',S_FALSA),
 ('e-mail',{'d.md':f'fale com {EMAIL}\n'},'e-mail',EMAIL),
 ('telefone',{'e.md':f'ligue {FONE}\n'},'telefone','8765-4321'),
 ('caminho',{'f.py':f'p="{CAMINHO}"\n'},'caminho de computador',None),
 ('caminho em binário',{'g.png':b'\x89PNG\0\0tEXt'+CAMINHO.encode()+b'\0'},'caminho de computador',None),
 ('backup',{'dados.json':BACKUP},'backup do app',None),
 ('backup pelo nome',{'projeto-v-2026-01-02.json':'{}'},'backup do app',None),
 ('arquivo grande',{'h.bin':b'\0'*(21*1024*1024)},'arquivo grande',None),
]
INOCENTES={
 'a.md':'Versão esbuild@0.28.2, ícone@2x.png, teste@example.com, projeto-v@local, ligue 192 ou 188.\n',
 'b.js':'const n=[11,987654321,4321];const token=pega();let senha="";const u="./app/home/inicio";\n',
 'c.py':"semente={'v':1,'perfil':{'nome':'Ana'}}\n",
 'd.txt':'semente {"v":1,"perfil":{"nome":"Ana","idade":30}} sem registros\n',
 'ferramentas/LICENCA-x.txt':f'Copyright autores ({EMAIL})\n',
}
with tempfile.TemporaryDirectory() as tmp:
    limpo=repo(tmp,'limpo',INOCENTES); c,s=roda(limpo); confere(c==0,'arquivos inocentes acusados:\n'+s)
    for i,(nome,arqs,tipo,segredo) in enumerate(CASOS):
        d=repo(tmp,f'r{i}',arqs); c,s=roda(d)
        confere(c==1 and f'] {tipo}:' in s,f'não achou {nome} (saída {c}):\n{s}')
        if segredo: confere(segredo not in s,f'{nome}: a saída repetiu o segredo')
    # só no histórico: apagado depois continua sendo achado
    d=repo(tmp,'velho',{'a.txt':f'senha: "{S_FALSA}"\n'}); (d/'a.txt').unlink(); poe(d,{'b.txt':'ok'})
    c,s=roda(d); confere(c==1 and 'só no histórico' in s and 'a.txt' in s,'não achou o que só está no histórico:\n'+s)
    c,s=roda(d,'--sem-historico'); confere(c==0,'--sem-historico olhou o histórico:\n'+s)
    # em outro ramo também
    d=repo(tmp,'ramo',{'a.txt':'ok'}); git(d,'checkout','-qb','outro'); poe(d,{'b.txt':CHAVE}); git(d,'checkout','-q','-')
    c,s=roda(d); confere(c==1,'não olhou os outros ramos')
    # mensagem de commit
    d=repo(tmp,'msg',{'a.txt':'ok'}); poe(d,{},'contato '+EMAIL); c,s=roda(d); confere(c==1 and 'commit' in s,'não olhou a mensagem do commit:\n'+s)
    # arquivo novo, ainda fora do git; e o ignorado não conta
    d=repo(tmp,'solto',{'.gitignore':'ignorado.txt\n'}); (d/'novo.txt').write_text(CHAVE); c,s=roda(d); confere(c==1,'não olhou arquivo novo')
    (d/'novo.txt').unlink(); (d/'ignorado.txt').write_text(CHAVE); c,s=roda(d); confere(c==0,'acusou arquivo ignorado:\n'+s)
    # preparado para commit e depois trocado no disco
    d=repo(tmp,'preparado',{'a.txt':'ok'}); (d/'a.txt').write_text(CHAVE); git(d,'add','a.txt'); (d/'a.txt').write_text('ok'); c,s=roda(d); confere(c==1,'não olhou o que está preparado para commit')
    # nomes próprios: da lista local, sem acento e sem repetir o nome na saída
    d=repo(tmp,'nome',{'.gitignore':'.envio-*\n','a.py':'p={"nome":"JOSEFINA Araujo"}\n','b.txt':'Josefinamente\n'})
    c,s=roda(d); confere(c==0 and 'nenhum nome' in s,'sem lista deveria passar e avisar:\n'+s)
    (d/'.envio-local.txt').write_text('# meus\nJosefina Araújo\n',encoding='utf-8'); c,s=roda(d)
    confere(c==1 and 'linha 2' in s and 'a.py' in s and 'b.txt' not in s,'nome da lista:\n'+s)
    confere('josefina' not in s.lower(),'a saída repetiu o nome')
    # aceito pelo dono
    cod=s.split('[')[1].split(']')[0]; (d/'.envio-aceitos.txt').write_text(cod+' nome de exemplo\n'); c,s=roda(d); confere(c==0 and 'já aceitos' in s,'achado aceito continuou reprovando:\n'+s)
    # fora de um repositório
    c,s=roda(tmp); confere(c==2,f'fora do git deveria sair com 2, saiu {c}')
print('PASSOU' if not falhas else f'{len(falhas)} FALHA(S)'); sys.exit(1 if falhas else 0)
