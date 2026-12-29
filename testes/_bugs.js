/* Bugs conhecidos nos testes de node: igual ao Bugs() de comum.py.
   bug(numero, titulo, f): f devolve a lista do que saiu errado (vazia = certo).
   Número em bugs_abertos.txt tem de falhar; se passar, reprova e pede para apagar a linha. Fora da lista, tem de passar. */
const fs=require('fs'),path=require('path');
const abertos=()=>{const o={};for(const l of fs.readFileSync(path.join(__dirname,'bugs_abertos.txt'),'utf8').split('\n')){const m=/^\s*(\d+)\s*\|\s*([ABCD])\s*\|\s*(.+)/.exec(l);if(m)o[m[1]]=[m[2],m[3].trim()]}return o};
const so=new Set(process.argv.slice(2).filter(x=>/^\d+$/.test(x)).map(Number)),ab=abertos(),r=new Map();
exports.bug=(n,titulo,f)=>{if(so.size&&!so.has(n))return;let e;try{e=f()||[]}catch(x){e=['o roteiro parou: '+x.message]}const v=r.get(n)||{titulo,e:[]};v.e.push(...[].concat(e));r.set(n,v)};
exports.fim=()=>{let c=0,ruim=0;const reprova=m=>{ruim++;console.log('FALHOU:',m)};
  for(const[n,{titulo,e}]of[...r].sort((a,b)=>a[0]-b[0])){const a=ab[n];
    if(!a){e.length?e.forEach(x=>reprova(`bug #${n} voltou (${titulo}): ${x}`)):console.log(`bug #${n} corrigido: passou`);continue}
    e.slice(0,12).forEach(x=>console.log(`   #${n} ${x}`));
    if(!e.length)reprova(`o bug #${n} não acontece mais (${a[1]}). Apague a linha ${n} de testes/bugs_abertos.txt e marque como corrigido em testes/BUGS.md`);
    else if(e.some(x=>x.startsWith('o roteiro parou')))reprova(`bug #${n}: o roteiro do teste quebrou, conserte o teste`);
    else{c++;console.log(`bug #${n} aberto (${a[0]}): ${a[1]}`)}}
  console.log(`${c} bugs conhecidos ainda abertos`);process.exitCode=ruim?1:0};
