"""Roda os testes e diz o que passou.

    python3 testes/rodar.py rapido           testes de node, sem navegador (menos de 2 min)
    python3 testes/rodar.py essencial        os rápidos e os de tela que não podem falhar antes de lançar uma versão
    python3 testes/rodar.py tudo             constrói, roda os de node completos e os de navegador, um por vez
    python3 testes/rodar.py frame noite2     só os que você disser
    python3 testes/rodar.py lista            mostra os nomes

Sai com código 0 se tudo passou e 1 se algo falhou. Cada teste grava o que imprimiu em testes/saida/<nome>.log."""
import sys,os,subprocess,time,shutil
from pathlib import Path
T=Path(__file__).resolve().parent; sys.path.insert(0,str(T.parent/'ferramentas')); from caminhos import RAIZ,SAIDA
# nome: (o que confere, argumentos no modo rápido, limite em segundos)
NODE={
 'test_logic':('progressão de carga',[],60),
 'test_volume':('rotinas e nomes',[],60),
 'test_guia':('guia V e segurança',[],60),
 'test_escala':('escalas de plantão',[],180),
 'test_noite':('três semanas de trabalho noturno',['rapido'],900),
 'movimento':('reações do avatar',[],120),
 'mov_ex':('exercícios e alongamentos do avatar',[],120),
 'test_contas':('água, energia, 1RM, progressão e experiência, contra outra conta',[],120),
 'test_bugs':('bugs conhecidos das contas e do guia',[],60),
 'desempenho_quadro':('custo de cada quadro do avatar',[],180),
 'desempenho_contas':('contas com 3 anos de dados',[],180),
 'ia_teste':('IA do V: frases, segurança, perfis e tempo',[],180),
 'ia_faz_teste':('o V que faz: 200 pedidos, gravar e desfazer, o que ele lembra',[],180),
 'bugs_estado':('dados com defeito, texto cortado e junção de duas abas',[],60),
}
WEB={   # os .py; git_confere e git_lanca não abrem navegador
 'novidades':('versão e o que mudou no app; filtros arrastam com o mouse',[],200),
 'git_confere':('conferência antes de enviar, com casos falsos',[],120),
 'git_lanca':('ensaio do botão de lançar, com um GitHub de mentira',[],120),
 'juncao3':('costura das telas novas com o V que faz',[],400),
 'juncao':('o que só aparece com todas as partes juntas',[],240),
 'bugs_web':('bugs conhecidos na tela',[],600),
 'telas':('todas as telas em três tamanhos',[],600),
 'caos':('toques ao acaso, com semente fixa',[],600),
 'frame':('versão dentro do Claude',[],240),
 'v1':('primeira vez no app',[],420),
 'flow':('um treino inteiro',[],420),
 'perfis':('perfis especiais',[],420),
 'noite':('trabalho noturno',[],600),
 'noite2':('lembretes, backup e modo offline',[],420),
 'desk':('quatro telas, migração, pulseira e backup',[],600),
 'vida':('avatar em movimento',[],600),
 'todos':('todos os exercícios desenham',[],900),
 'desempenho_medidas':('abertura, avatar coberto e tamanho',[],600),
 'ios_atualiza':('iPhone: modo avião e atualização',[],240),
 'ios_app':('iPhone: cardio, som, teclado, instalação e ponte nativa',[],300),
 'ios_tela':('iPhone e iPad: áreas seguras, deitado e letra grande',[],400),
 'ia_tela':('conversa com o V e ajuda extra do Claude',[],600),
 'ia_faz':('o V grava, desfaz, lembra e planeja na tela',[],600),
 'visual_toque':('folha, telas e números seguem o dedo',[],600),
 'visual_medidas':('botões à vista, alturas, letras e cantos',[],900),
 'git_subpasta':('app em subpasta, com e sem internet, como no Pages',[],240),
 'bugs_dados':('cópia, recuperação, aviso de gravação e duas abas',[],240),
 'bugs_saude':('sinal de alerta trava o treino',[],120),
}
ESSENCIAL=['novidades','frame','v1','flow','juncao3','ia_faz','bugs_dados','bugs_saude','ios_atualiza','git_subpasta']
def roda(nome,rapido=False):
    web=nome in WEB; q,arg,lim=(WEB if web else NODE)[nome]; cmd=[sys.executable,str(T/f'{nome}.py')] if web else [shutil.which('node') or 'node',str(T/f'{nome}.js')]
    env={**os.environ,'PYTHONUTF8':'1','PYTHONUNBUFFERED':'1'}; env.setdefault('TZ','America/Sao_Paulo'); t=time.time(); log=SAIDA/f'{nome}.log'
    with open(log,'w',encoding='utf-8') as f:
        try: c=subprocess.run(cmd+(arg if rapido else []),cwd=RAIZ,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=lim).returncode
        except subprocess.TimeoutExpired: c='tempo'; f.write(f'\nFALHOU: passou de {lim} s\n')
        except FileNotFoundError as e: c='falta'; f.write(f'FALHOU: programa não encontrado: {e}\n')
    print(f"{'passou' if c==0 else 'FALHOU'}  {nome:12} {time.time()-t:6.1f} s  {q}",flush=True)
    ab=[x for x in log.read_text(encoding='utf-8',errors='replace').splitlines() if x.startswith('bug #') and ' aberto (' in x]
    if ab: print(f"          {len(ab)} bugs conhecidos ainda abertos: {', '.join(x.split()[1] for x in ab)} (veja testes/BUGS.md)",flush=True)
    if c!=0:
        l=log.read_text(encoding='utf-8',errors='replace').splitlines(); m=[x for x in l if 'FALH' in x or 'Error' in x][:8] or l[-8:]
        for x in m: print('          '+x[:220])
        print('          registro:',log.relative_to(RAIZ),flush=True)
    return c==0
def main(a):
    SAIDA.mkdir(parents=True,exist_ok=True)
    if not a or a[0] in('-h','--help','ajuda'): print(__doc__); return 2
    if a[0]=='lista':
        for n,(q,*_) in{**NODE,**WEB}.items(): print(f"{n:12} {'navegador' if n in WEB else 'node':10} {q}")
        return 0
    rap=a in(['rapido'],['essencial']); nomes=[*NODE] if a==['rapido'] else [*NODE,*ESSENCIAL] if a==['essencial'] else [*NODE,*WEB] if a==['tudo'] else [Path(x).stem for x in a]
    ruins=[n for n in nomes if n not in NODE and n not in WEB]
    if ruins: print('Não conheço:',', '.join(ruins),'\nUse: python3 testes/rodar.py lista'); return 2
    t=time.time()
    if any(n in WEB for n in nomes) and subprocess.run([sys.executable,str(RAIZ/'ferramentas'/'build.py')],cwd=RAIZ).returncode: print('FALHOU  a construção; os testes de navegador não rodaram'); return 1
    r={n:roda(n,rap) for n in nomes}; f=[n for n in r if not r[n]]
    print(f"\n{len(r)-len(f)} de {len(r)} passaram em {time.time()-t:.0f} s."+(f" Falharam: {', '.join(f)}." if f else '')); return 1 if f else 0
if __name__=='__main__': sys.exit(main(sys.argv[1:]))
