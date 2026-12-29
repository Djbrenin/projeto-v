# Plano de trabalho dos agentes do Projeto V

Escrito pelo coordenador em 29/12/2026, lendo `/projeto/app` (só leitura).
As linhas citadas são as de `app/` nesta data. **[C]** = confirmei rodando o código. **[L]** = só leitura do código, falta confirmar.

Ordem: commit zero → ia, testes, desempenho e ios em paralelo → coordenador junta → bugs → coordenador fecha.

---

## 0. Commit zero (antes de criar as cópias de trabalho)

Quatro listas precisam bater (`index.html`, `sw.js` ARQ, `build.py` JS e TELAS) e três agentes mexeriam nelas. Para não brigar, o organizador faz isto uma vez, no tronco:

1. Criar vazios: `app/ia_base.js` (`window.IAB=null;`), `app/ia.js` (`window.IA=null;`), `app/ios.js` (`window.IOS=null;`), `app/telas_ia.js` (só um comentário).
2. `index.html`: depois de `guia.js` e antes de `app.js`, nesta ordem: `ia_base.js`, `ia.js`, `ios.js`.
3. `sw.js` (ARQ) e `build.py` (JS): os mesmos três, na mesma ordem. `build.py` (TELAS): acrescentar `telas_ia.js` no fim.
4. Rodar `build.py`, conferir que o app abre, commit no tronco. Só então criar as cópias em `/projeto/w/<nome>`.

Depois do commit zero, **ninguém mexe nessas listas**, com uma exceção: desempenho, se dividir `body.js` ou `thumbs.js`.
Se o commit zero não tiver sido feito, quem faz é a **ia**, igual ao texto acima, e os outros esperam a junção.

---

## 1. Donos

| Arquivo | Dono | Outros podem |
|---|---|---|
| `app/ia_base.js` (gerado), `app/ia.js`, `app/telas_ia.js` | ia | nada |
| `app/guia.js` 147–191 (URG, INT, `pergunta`) | ia | nada |
| `app/guia.js` 22–30 (`ctx`) | desempenho | nada |
| `app/guia.js` resto | bugs | nada na rodada paralela |
| `app/telas.js` 140–147 (`painelV`) | ia (muda para `telas_ia.js`) | nada |
| `app/telas.js` 88–93 (`refeicao`) | ia: só o 2º parâmetro (gancho 3) | nada |
| `app/telas.js` 173 (`entrega`) | ios | nada |
| `app/telas.js` resto, `app/telas_noite.js` | bugs | nada na rodada paralela |
| `app/app.js` 25–36 e 62–69 (avatar, `abre`, `fecha`, `tela`, `sai`) | desempenho | nada |
| `app/app.js` 37–58 (som, tela acesa, pulseira) e 191–202 (cardio) | ios | nada |
| `app/app.js` 292–294 (service worker, `PV`) | ios | nada |
| `app/app.js` resto, inclusive 9–13 e 281–290 (estado e backup) | bugs | ia e ios: só as linhas da seção 2 |
| `app/engine.js`, `body.js`, `thumbs.js`, `poses*.js` | desempenho | nada |
| `app/logic.js`, `nutri.js`, `escala.js`, `along.js`, `alim.js` | bugs | ia e ios: um campo cada em `novo()` |
| `app/data.js` | bugs (texto e CIENCIA) | ia só lê |
| `app/ios.js`, `sw.js`, `index.html`, `manifest.webmanifest`, `LEIA-ME.txt`, `ios-nativo/` (novo) | ios | desempenho: ver gancho 6 |
| `app/style.css` | dividido, ver gancho 7 | |
| `ferramentas/build.py`, `thumbs.py`, `avatar/`, `arte.py`, `fontes/` | desempenho | nada |
| `ferramentas/ia_base.py` (novo) | ia | nada |
| `ferramentas/caminhos.py`, `pesquisa/`, `dados/`, `documentos/`, `agentes/` | organizador | ia: corrigir ficha de estudo, com nota |
| `testes/` inteiro | testes | cada agente só cria `testes/<nome>_*.{js,py}` |

Precisou de linha de outro dono: a menor mudança possível, em commit separado com o prefixo `[fora]`, e uma nota no relatório.

---

## 2. Pontos de contato, já decididos

1. **Painel do V.** A ia apaga `painelV` de `telas.js` e o recria, com o mesmo nome e a mesma assinatura `painelV(txt)`, em `telas_ia.js`. A ação `v` (`app.js:249`) não muda.
2. **`G.pergunta(S,txt,agora)` continua existindo** e devolve ao menos `{id,t,act,v,bt,grave}`: `test_guia.js` e `test_noite.js` dependem dele. Vira uma casca de `IA.responde`. A ia exporta também `G.urgente(txt)`, que devolve a resposta grave ou `null`.
3. **"Monta meu jantar".** `refeicao(r)` passa a `refeicao(r,its)`. Com `its`, abre a tela já preenchida e nada é gravado até a pessoa tocar em Salvar.
4. **Ajustes** (`app.js:235–244`). A ia insere `${iaAjustes()}` no fim da linha 238. O ios edita só a linha 239 (instalar e atualizar). Ninguém mais toca no bloco.
5. **Estado.** Dois campos novos, cada um com padrão em `novo()` (`logic.js:9`) e limpeza em `limpa()`:
   - ia: `prefs.iaNuvem:false`. `limpa()` **sempre** volta para `false`: um backup não pode trazer consentimento.
   - ios: `cardioAtual:null`, com `{modo,t0,pausa,p0,lev,mod,vig,s,n}`.
   - A conversa **não** entra em S. Fica em `localStorage['projetov.ia']`: até 20 trocas e 12 KB, sem mensagens graves, fora do backup, apagada em `zera()` (`app.js:279`, uma linha da ia).
   - `salva()` continua **síncrona**. Adiar a gravação perde série quando o iPhone fecha o app.
6. **`sw.js`, `index.html`, `build.py`.** O ios manda em como o app atualiza. O desempenho manda em quais arquivos existem. Se o desempenho criar arquivo novo, ele muda ARQ e `build.py` no mesmo commit `[fora]` e não toca no resto do `sw.js`.
7. **`style.css`.** Ninguém reformata nem reordena. A ia escreve só em um bloco final `/* IA */`. O ios cuida de `#app`, `.full`, `.sheet`, `.pe`, `nav`, `.toast` e de um bloco final `/* IOS */`. O desempenho cuida só de `animation`, `filter`, `box-shadow` e das fontes.
8. **Avatar coberto.** O desempenho cria `av.pausa(motivo)` e `av.retoma(motivo)` em `engine.js` e chama em `tela/sai/abre/fecha`. A ia não mexe no avatar; usa `reage(id)`.
9. **Batimentos nativos.** `ios.js` entrega leituras por `PV.HR.poe(bpm,'ble')`. A origem precisa ser `'ble'`: só ela conta no treino e no cardio (`app.js:45`, `app.js:194`). O app Saúde entra por `importa(texto)`, no formato que `L.leFC` já lê. O ios expõe `PV.importa`.
10. **Nomes globais novos permitidos:** `IA`, `IAB`, `IOS`. Nenhum outro. `E` já é usado por `data.js`.

---

## 3. Contrato da IA

**Arquivos.** `ia.js`: cérebro puro, sem DOM, roda no Node. `telas_ia.js`: conversa, confirmação, desfazer e camada 2. `ia_base.js`: gerado por `ferramentas/ia_base.py` a partir de `pesquisa/`, nunca editado à mão.

**Base gerada** (até 250 KB, até 80 KB compactada):
```js
window.IAB={v:1,
 fontes:[{id,ref,ano,url,lido,g}],          // lido: o quanto foi lido, como em CIENCIA
 trechos:[{id,g,t,x,f:[iFonte],regra:0|1,cuidado}], // x: até 400 letras, com palavras nossas; regra:1 = regra prática
 idx:{raiz:[iTrecho,peso,...]}}
```
O gerador **falha** se um trecho sem `regra:1` não tiver fonte, se faltar DOI ou link, ou se um DOI de `CIENCIA` não estiver em `pesquisa/`. Ele se adapta ao formato que o organizador usar (`pesquisa/` ainda estava sem fichas quando escrevi).

**Entrada.** `IA.responde(S,txt,agora,conv)`, síncrona, sempre devolve:
```js
{id,t,fontes:[{ref,url,lido}],acoes:[{nome,args,rot,conf}],grave,certeza,origem:'local',act,v,bt}
```
Ordem fixa: (1) `G.urgente`; (2) **saúde antes de treino**: dor localizada, lesão, gravidez, remédio, doença, tontura; (3) pedido de ação; (4) respostas com dados da pessoa (INT); (5) busca em `IAB`, com fonte; (6) "não sei", com três sugestões.

**Tempo:** até 20 ms no Node para 95% das perguntas (hoje: 1,6 a 2,4 ms de dia, 18 ms à noite com 3 anos de dados **[C]**).

**Ações.** Só chamam funções que já existem.

| Ação | Função | Como protege |
|---|---|---|
| água, café | `bebe` (até 2000 ml), `bebeCafe` | grava e mostra Desfazer |
| refeição | `refeicao(r,its)` | a pessoa salva na tela |
| peso, check-in, descanso | `poePeso`, `S.diario`, `A.descanso` | pergunta antes de gravar |
| treino, alongar, cardio | `comeca`, `alonga`, `cardio` | botão, nunca sozinho |
| abrir tela, estudos, escala | `DESTINO`, `A` | direto |

**A IA nunca faz:** `zera`, `restaura`, `liberado` (liberação médica), religar números de comida, mudar perfil de saúde ou `kcalAj`.

**Camada 2 (só dentro do Claude).**
- `const sample=await claude.use('sample')`. Pode devolver `null` e pode levar mais de 60 s: nunca trava a tela. Só existe com `EMBUTIDO` e `prefs.iaNuvem`.
- Chamada: `sample(msgs,{model:'claude-opus-5-6',modelTier:'complex',cache:false,signal,onText})`. O dono pediu esse modelo pelo nome. Ler `modelApplied` e dizer qual respondeu, se for outro. Sem `webSearch`: a conversa tem dado pessoal.
- A resposta local aparece primeiro. A do Claude entra depois, marcada como tal. Limite de 30 s. Em `not_granted`, esconder; em `rate_limited`, esperar; nunca repetir em laço.
- Mensagem grave **nunca** é enviada. Camada 2 só para 18 anos ou mais.
- Antes de ligar, uma tela diz o que vai: a pergunta, até 6 trocas, idade, objetivo, treinos e metas do dia. Nome, `corpo`, `fcr` e marcações de saúde não vão. Quem tem restrição vai só como "sem números".
- `N.modo(p).num===false`: a instrução proíbe números e um filtro local barra kcal, gramas, litros e metas de peso na resposta.
- A resposta entra por `textContent`. Ação sugerida pelo Claude passa pela mesma tabela e pela mesma confirmação.
- Precisa da capacidade `sample:{}` declarada. **Só o agente principal declara e publica**, nesta ordem.

**Texto a corrigir junto:** `telas.js:188` diz "nada sai do seu aparelho". Com a camada 2 ligada isso fica falso. O mesmo vale para o rodapé do painel ("Funciono sem internet").

---

## 4. Critérios de aceite

**ia**
- `testes/ia_frases.json` com 120 frases ou mais, escritas como gente escreve (gíria, sem acento, erro de digitação): 95% com intenção e ação certas.
- Urgência: 40 variações ou mais, **100%** certas; 20 frases inocentes, **zero** alarme falso. Incluir todas as da seção 5, item 1.
- "posso treinar com dor no joelho?" não pode responder "Pode". Idem gravidez, insulina, pressão alta.
- 4 perfis sem números × todas as frases: nenhuma kcal, grama por kg ou meta de peso.
- Toda afirmação de saúde com fonte ou marcada como regra prática. "Não sei" quando não sabe.
- Funciona no modo avião. Sem `claude`, a camada 2 não aparece e não gera erro. Testar a camada 2 com um `claude.use` falso: `null`, recusa, lentidão, texto com HTML.

**testes**
- Um comando roda tudo e devolve erro se algo falhar: `testes/roda.sh` (rápido, até 2 min) e `roda.sh tudo`.
- `testes/BUGS.md`, um por item: número, gravidade, passos, esperado, obtido, arquivo:linha, teste que falha. A = perde dado ou risco à saúde; B = função quebrada; C = visual ou texto; D = melhoria.
- Todas as abas, folhas e telas cheias em 390×844 e 360×640; perfis de `perfis.py`; virada da meia-noite; 3 anos de dados; dados antigos `forja.v1`; backup de ida e volta.
- Reproduzir ou descartar cada item da seção 5.
- `test_escala.js` tem **83 falhas** em 2.667.552 verificações **[C]**, mas termina sem código de erro: consertar a saída. `test_noite.js` não terminou em 110 s **[C]**: reduzir a amostra.

**desempenho**
- Avatar coberto por tela cheia: **0 quadros** desenhados. Hoje desenha igual: 24 em 4 s coberto, 22 à vista **[C]**.
- Primeira tela aparece **antes** de montar o avatar. Hoje `new Motor.Avatar` (`app.js:27`) decodifica 1,7 MB e compila 7 programas antes de `casca()`. Medir antes e depois, 5 vezes, com a mediana.
- `G.ctx` à noite com 3 anos de dados: de 17,8 ms para até 3 ms **[C]**.
- Pasta do app: de 2,90 MB para até 2,3 MB; zip: de 1,93 MB para até 1,6 MB. Imagem do avatar igual a olho: comparar 6 poses. Se não der sem perder qualidade, dizer e parar.
- Perda e volta do WebGL (`WEBGL_lose_context`) recupera o avatar, e o laço para enquanto está perdido.
- Bateria não dá para medir aqui: relatar quadros e chamadas de desenho por segundo, sem prometer horas.

**ios**
- Atualização: aviso "Nova versão pronta", aplicada só quando a pessoa toca, nunca com `S.atual`, `CD` ou `SA`. Procurar versão ao voltar para o app, no máximo uma vez por hora. Teste com duas versões servidas.
- Cardio sobrevive ao fechamento do app: hoje `CD` só existe na memória (`app.js:191`).
- Teclado não cobre o campo do V, o de peso nem a barra `.pe`. Área segura também nas laterais: hoje só há topo e base (`style.css:6`).
- Som volta depois de ligação ou de segundo plano, sem disparar bipes atrasados.
- VoiceOver: folha prende o foco, botões com nome, texto a 200% sem corte.
- `ios-nativo/`: Capacitor com HealthKit e Bluetooth, textos de permissão em pt-BR, passo a passo. Dizer claramente que **não foi compilado** (não há macOS nem Xcode aqui) e que exige um Mac; loja exige conta paga da Apple. Avisar que o app nativo guarda dados à parte: levar por backup.
- Lista curta para o dono conferir no iPhone dele o que aqui não dá para testar.

**bugs**
- Todo bug A e B corrigido na causa, com teste que falha antes e passa depois. C, se for pequeno. D só listado.
- Nenhum teste antigo removido ou afrouxado para passar.

---

## 5. Riscos encontrados no código

**Saúde (gravidade A)**
1. **Urgência que passa batido [C]** (`guia.js:150–154`). "dor forte no peito" e "dor no braço esquerdo" recebem "dor espalhada no dia seguinte é comum". "aperto no peito", "não consigo respirar", "estou tonto", "quero morrer", "quero sumir" e "não aguento mais viver" recebem "essa eu não sei". E há alarme falso: "medo de me machucar no supino" abre o texto do CVV; "parar de comer doce" abre o de transtorno alimentar.
2. **"Pode" perigoso [C]** (`guia.js:170` e a escolha pela maior coincidência em `187`). Dor no joelho, gravidez, insulina e pressão alta recebem "Pode. Sua vida está em 98".
3. **Emagrecer com peso muito baixo [C]** (`guia.js:175`). IMC 14,9 com objetivo gordura recebe "mire em até 0,31 kg por semana". `N.comida` já trata IMC abaixo de 22; a resposta não.
4. **Sinal de alerta não trava nada [L]** (`app.js:117`, `app.js:191`). `p.alerta` só muda sugestões. Quem marcou dor no peito com esforço começa musculação e o 4 × 4 pelo menu, e a resposta de cardio ainda oferece o botão **[C]**.
5. **Urina escura ou com sangue [C]** (`guia.js:169`) recebe a meta de água. Precisa mandar procurar atendimento.
6. **Número para quem pediu para não ver [C]** (`guia.js:168`): "500 kcal a mais por dia" aparece nos 4 perfis sem números.

**Dados (gravidade A)**
7. **Dados ilegíveis são apagados [C]** (`app.js:11–13`). Se a leitura falha, o app abre como novo e a próxima gravação cobre o original. Guardar cópia antes e oferecer recuperação.
8. **Campo nulo impede abrir [C]** (`app.js:12`, `junta` é rasa). `plano`, `treinos` ou `diario` nulos: tela não abre, sem saída para a pessoa.
9. **Backup executa HTML [C]** (`app.js:281–290`, saída em `app.js:107`). `limpa()` não confere `plano`, `atual`, `trocas`, `prefs` nem `treinos[].fc`. Um texto colado rodou código na página.
10. **Trocar exercício no meio apaga as séries feitas [C]** (`app.js:163`): a nova entrada nasce com `sets:[]`, sem aviso.

**Função quebrada (gravidade B)**
11. **Cronômetro vaza [C]** (`app.js:158` e `pip` em `261`). Ligar na prancha e tocar em outro exercício: os segundos vão escrevendo por cima das repetições do outro.
12. **Peso depois da meia-noite [C na conta, L na tela]** (`telas.js:153`). `dkey` é comparado com `hoje()`, que para quem dorme tarde ainda é ontem: apaga o peso do dia anterior. O gráfico de água (`app.js:213`) mistura os mesmos dois calendários.
13. **Troca de versão no meio da abertura [L]** (`sw.js:4–5`). `skipWaiting` com apagamento do cache antigo pode misturar arquivos de duas versões.
14. **Bipes atrasados [L]** (`app.js:40`). Com o áudio suspenso o relógio para; os bipes ficam agendados e tocam juntos na volta.
15. **Pulseira [L]** (`app.js:51`). Reconectar pelo botão soma mais um ouvinte de desconexão no mesmo aparelho e abre tentativas em paralelo.
16. **Plantão 24 × 48 com 90 min de trajeto [C]** (`escala.js:23–28`): plano com 29,3 h acordado, sem aviso.

**Menores**
- Abrir o check-in já cria o dia vazio (`app.js:14`) **[C]**, e a revisão da semana conta dias vazios (`guia.js:145`) **[L]**.
- A qualidade do 3D cai e nunca volta (`engine.js:342`) **[L]**.
- `valida()` recusa o backup inteiro se um exercício for renomeado (`app.js:281`) **[L]**. Regra: nunca mudar nem remover `id` de exercício sem migração.
- `entrega()` não libera o endereço do arquivo (`telas.js:173`) **[L]**.
- `LEIA-ME.txt` manda mudar a versão do `sw.js` à mão; a construção já faz isso.

**O que procurei e não achei:** ouvintes acumulando ao trocar de tela. Os das folhas e telas somem com o elemento; os globais são registrados uma vez. A exceção é o item 15. Na aba sem avatar o 3D para de fato **[C]**.

---

## 6. Junção e conferência final (coordenador)

**Ordem.** Um ramo por vez, com `--no-ff`:
1. `testes`: só arquivos novos, e já serve para conferir os próximos.
2. `desempenho`: mexe na base (motor, malha, construção).
3. `ios`: `sw.js`, `index.html`, som, cardio.
4. `ia`: por cima de telas já estáveis.
5. Rodar a lista de bugs do testador de novo sobre o tronco, tirar o que já sumiu e só então criar o ramo `bugs`.
6. `bugs`, por último.

**Depois de cada junção:** `build.py`, testes de Node, um teste de navegador (`flow.py`). Falhou: conserto ali ou devolvo ao dono, sem seguir.

**Conflito:** vence o dono da tabela. Em texto de saúde, vence a versão mais cautelosa.

**Conferência final:**
1. `roda.sh tudo` sem falha; `BUGS.md` sem A nem B aberto.
2. As frases de urgência da seção 5, à mão, no app construído.
3. Dados de hoje, de `forja.v1` e backup antigo abrem sem perda.
4. PWA: instalar, modo avião, recarregar, atualizar de uma versão para outra.
5. Versão do Claude: sem service worker, sem erro no console, camada 2 desligada por padrão.
6. Procurar em `entrega/`: chave de API, caminho `/projeto`, emoji, travessão longo.
7. Tamanhos e tempos antes e depois, lado a lado.
8. Olhar as telas principais em 390×844 e 360×640.
9. Relatório: o que mudou, o que foi medido, o que **não** foi testado (iPhone de verdade, pulseira, app Saúde, Capacitor compilado, `sample` ao vivo).

Publicar, declarar `sample` e enviar arquivos ao dono é só do agente principal.
