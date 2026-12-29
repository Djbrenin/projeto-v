// Copia o app pronto (entrega/projeto-v) para www, sem o que só serve ao navegador.
import {existsSync,rmSync,cpSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {dirname,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
const aqui=dirname(fileURLToPath(import.meta.url)),de=process.env.PROJETOV_APP||join(aqui,'..','entrega','projeto-v'),para=join(aqui,'www');
if(!existsSync(join(de,'index.html'))){console.error(`Não achei o app em ${de}.\nConstrua antes: python3 ferramentas/build.py\nOu diga onde ele está: PROJETOV_APP=/caminho/projeto-v npm run sincroniza`);process.exit(1)}
const fora=new Set(['sw.js','LEIA-ME.txt','manifest.webmanifest','abertura']);// no app nativo os arquivos já vão dentro dele
rmSync(para,{recursive:true,force:true});cpSync(de,para,{recursive:true,filter:f=>f===de||!fora.has(basename(f))});
const ix=join(para,'index.html');writeFileSync(ix,readFileSync(ix,'utf8').replace(/<link rel="(?:manifest|apple-touch-startup-image|apple-touch-icon)"[^>]*>\n?/g,''));
console.log(`www pronto: ${readdirSync(para).length} arquivos`);
