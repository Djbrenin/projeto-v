"""Folhas com todos os exercícios, no início e no meio do movimento. Falha se algum não desenhar; as fotos são para olhar."""
from comum import *
import subprocess
sys.path.insert(0,str(RAIZ/'ferramentas'/'conferencia')); from shot import run
ex=json.loads(subprocess.check_output(['node','-e',"global.window=global;require("+json.dumps((APP/'data.js').as_posix())+");console.log(JSON.stringify(EX.map(e=>[e.id,e.prim,e.sec])))"]))
it=[]
for i,p,s in ex:
    for ph in('0','0.5'): it.append(f"{i}:{ph if i not in('deadbug','prancha') else {'0':'0.25','0.5':'0.7'}[ph]}::{','.join(p)}:{','.join(s)}")
for out,l in(('todos_1.png',it[:32]),('todos_2.png',it[32:]+['0_caminhada:0:','0_caminhada:0.3:'])):
    er=run(SAIDA/out,8,l,400); confere(not er,f'{out}: {er[:5]}')
print(len(ex),'exercícios'); fim()
