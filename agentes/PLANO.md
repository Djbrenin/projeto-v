# Rodada 3: mais bonito, mais fluido, V que faz, e casa no GitHub

Escrito pelo coordenador em 30/12/2026, sobre `29a2ee2`, com fotos em 390x844 e 1366x768 e 40 dias de dados de exemplo. **[M]** = medi. **[V]** = vi na foto. Os números de linha são desse commit.

Pedido do dono: "use o agente coordenador para deixar mais bonito e fluido e melhore a ia V para ser um assistente mais prestativo e crie um agente para o git e GitHub".

Ordem: commit zero (feito) → `visual`, `ia` e `git` ao mesmo tempo → coordenador junta e confere. Cópias: `../w/visual`, `../w/ia3`, `../w/git`.

## R3.0 Commit zero (já está no main)
- `app/toque.js` (vazio, colado em `app.js` antes de `telas.js`): do visual. `app/ia_faz.js` (`window.IAF`, contas puras, carrega depois de `ia.js`): da ia. As listas de `build.py`, `index.html` e `sw.js` já batem: **ninguém mexe nelas**.
- `S.mem`: o que o V lembra. Padrão em `L.novo()`, limpeza em `junta()` (`limpa()` recebe o que já passou por ela), vai no backup, some em Apagar tudo. Item: `{id,k,v,t,ts,ate}`; `k` é `evita`, `gosto`, `tempo`, `equip`, `dia` ou `nota`; `t` é a frase que a pessoa lê (até 80 letras, sempre com `esc()`); `ate` vazio = sempre; `ts` não se repete; até 40.
- `data-a="explica" data-k="chave"` já chama `explicaV(chave)`, em `telas_ia.js`.

## R3.1 Donos
| Arquivo | Dono |
|---|---|
| `app/style.css` até o bloco `/* IA */`, `toque.js`, `app.js`, `telas.js`, `telas_noite.js`, `ferramentas/arte.py`; em `ios.js`, só `avisa()`; em `engine.js`, só o que o item 5 pedir | visual |
| `ia.js`, `ia_faz.js`, `ia_base.js` (gerado), `telas_ia.js`, `guia.js`, `logic.js`, `nutri.js`, `escala.js`, `pesquisa/`, `ferramentas/ia_base.py`, bloco `/* IA */` do CSS; em `app.js`, só a função `comeca()` | ia |
| `README.md`, `documentos/PROGRAMAR.md`, `CONTRIBUTING.md`, `LICENCAS.md`, `.github/`, `.gitattributes`, `.gitignore`, `agentes/git.md`, `.claude/agents/git.md`, `ferramentas/confere_envio.py`, `ferramentas/conferencia/fotos_readme.py` | git |
| `agentes/PLANO.md`, `documentos/`, `testes/rodar.py`, tetos, ramo `main`, etiquetas | coordenador |

Testes: cada um cria os seus (`visual_*`, `ia_*`) e diz no relatório a linha para `rodar.py`. Tela que mudou de propósito: quem mudou acerta o seletor do teste antigo em commit `[teste]`, com o motivo. **Nunca** afrouxar uma conferência. Fora disso, vale a regra do `[fora]`.

## R3.2 Contrato entre visual e ia
1. **Ficam com o mesmo nome e os mesmos parâmetros:** `abre(html,cls)` (devolve `.dentro`), `fecha()`, `tela(html,wide)`, `sai()`, `vai(aba,manter)`, `redesenha()`, `toast(m,desf)`, `reage(id,ms)`, `orbe(cls,t)`, `diz(el,t,grave)`, `conf()`, `painelV(txt)`, `iaAjustes()`, `refeicao(r,its)`, `podeEsforco(tipo,segue)`, `corre()`, `painel()`, `conclui()`, `proximo()`, `trocar()`. `redesenha()` continua síncrona.
2. **Seletores de que a ia e os testes dependem:** `.sheet`, `.sheet.vai`, `.pega`, `.dentro`, `.full`, `.salao`, `.toast`, `.avi`, `#m`, `#sub`, `#pn`, `#kg`, `#rp`, `#rir`, `#rota`, `nav [data-aba]`, `.bv` e todos os `data-a`.
3. **Variáveis em `:root` (visual cria no primeiro commit):** espaço `--e1..--e6` (4, 8, 12, 16, 24, 32 px), canto `--r1..--r3` (10, 16, 24 px), letra `--t1..--t7`, tempo `--ja` (120 ms) e `--vem` (320 ms), curva `--sv`. A ia usa com reserva: `var(--e3,12px)`.
4. **Lista de Ajustes:** o visual cria `.linha` (`<button class="linha"><span><b>Título</b><small>detalhe</small></span></button>`). `iaAjustes()` devolve zero ou mais `.linha`, sempre com "O que o V lembra"; o visual só escolhe onde ela entra.
5. **V durante treino e cardio:** o visual põe o botão do V (`data-a="v"`, 44 px) em `cab()` nas duas telas. A conversa abre como folha por cima. Com `S.atual` ou `CD`, a ia oferece ações do treino e nunca troca a aba nem fecha a tela cheia.
6. **Números que se explicam:** o visual põe `data-a="explica" data-k` nos números hoje sem explicação. Chaves, lista fechada: `agua kcal prot carbo gord fibra fv peso vida nivel xp volume rir semana carga e1rm fcmax zona cardio fcrep forca resist const vital recup`. A ia cria `IA.explica(S,k,agora)` → `{t,fontes,acoes}` com o valor da pessoa e de onde ele saiu. Os atributos continuam em `data-a="atr"`.
7. **Treino com hora para acabar:** `comeca(o)`, com `o.min` opcional; recebe também um botão da tela, então só olha `o&&o.min>0`. `L.sessao(S,k,{recupera,min})` corta isolados antes de compostos.
8. **Conversa:** HTML e CSS de `telas_ia.js` são da ia. O visual entrega a folha com arrasto e a passagem do orbe da barra para o topo da conversa (`.iat .orbe`), sem mexer em `.ias` com teclado aberto.
9. **Orçamento de tamanho [M]:** o zip tem 1838 de 1850 KB e a pasta 2584 de 2650. Sobram **12 KB no zip para todos**: ia até +9, visual até +3 (tire CSS e texto que não servem mais). Fotos do README ficam fora de `app/`.

## R3.3 Agente visual, em ordem de impacto
Metas gerais: resposta ao toque em até 100 ms; só `transform` e `opacity`; gesto interrompível; com "reduzir movimento", troca na hora; nenhum teto de `desempenho_tetos.json` sobe; escuro, ciano, janela de status e Saira continuam; avatar neutro; `movimento` e `mov_ex` passam.

1. **Série em andamento.** "Concluir série" nasce fora da tela em todo aparelho **[M]**: 902 a 955 px em uma tela de 844; 862 em 640; 922 a 976 em 932. A pessoa rola a cada série, e o app rola de volta sozinho. *Pronto:* em 360x640, 375x667, 390x844 e 430x932, carga, repetições, reserva e o botão visíveis sem rolar, botão preso ao pé, acima da área segura; ao concluir, nada rola e o descanso ocupa o mesmo lugar. A dica e o aquecimento recolhem depois da primeira série.
2. **Hoje, primeira dobra.** O aviso de cópia (610 a 727 px **[V]**) cobre "Ver revisão" (611 a 665 **[M]**) e aparece em todas as abas. Os anéis de água, comida, proteína e treino (739 a 863) nascem embaixo da barra (778). O cartão do V começa em 486, por cima da janela de status, que vai até 524. *Pronto:* em 390x844, os quatro anéis e o botão do V inteiros acima da barra; aviso dentro da página, só em Hoje, sem cobrir nada; zero sobreposição em `telas.py`.
3. **Tudo é caixa igual.** Mesma moldura, mesmo brilho, mesmo traço em cima para tudo. Evolução tem 6 caixas, 3359 px e 386 palavras; Alongar, 3440 px; Nutrição, 2519 px, dos quais 719 são "Como eu calculei" **[M]**. *Pronto:* uma moldura por tela, só no principal; o resto é título, linha e espaço. Evolução até 2000 px, com 5 treinos e "Ver todos"; Nutrição até 1500, com o cálculo recolhido; Alongar até 1800; até 200 palavras à vista por aba.
4. **Movimento que não segue o dedo.** A folha só arrasta pela alça, fecha por distância fixa (90 px) e ignora a velocidade; fechar uma tela cheia apaga em 0 ms **[M]**; `redesenha()` recria a tela (o elemento não é o mesmo depois do toque **[M]**), então anel, barra e número pulam; `conta()` parte sempre de zero. `left`, `width` e `height` são animados em `style.css` 156, 243 e 248. *Pronto, em `toque.js`:* folha arrasta pela alça e pelo conteúdo quando ele está no topo, fecha por distância (30% da altura) ou velocidade (0,5 px/ms) e termina na velocidade do dedo; dá para pegar de novo no meio; tela cheia entra e sai em até 320 ms e volta com arrasto da borda onde o sistema não faz isso; da lista ao exercício, a miniatura vira o palco; água de 0,3 para 0,6 L conta de 0,3 a 0,6 e o anel acompanha; zero animação de layout no CSS. `testes/visual_toque.py` confere cada um.
5. **Exercício.** Os quatro botões (pausa, Frente, Lado, Costas) ficam em cima do avatar, tapam a cabeça no leg press e a barra no supino **[V]**, e têm 43 px **[M]**. *Pronto:* fila única abaixo do palco, 44 px, vista atual marcada; nada sobre o corpo em nenhum exercício de `todos.py`; trocar de vista gira a câmera, sem corte.
6. **Ajustes.** Cinco botões cinza iguais, caixas de marcar quadradas, e o botão mais forte da tela é "Fechar" **[V]**. *Pronto:* lista em grupos (Você, V, Dados, Ajuda) com `.linha` e chaves de ligar; sem botão Fechar no pé; "Apagar todos os dados" sozinho no fim.
7. **Nutrição.** Cinco barras vazias e "Mire em X kcal e Y g de proteína" quatro vezes **[V]**. O avatar parado repete a cena de Hoje. *Pronto:* a próxima refeição em destaque, com a meta dela; as outras em uma linha; energia e proteína grandes, o resto recolhido; água à mão, sem rolar.
8. **Medida solta.** 29 tamanhos de letra e 22 cantos no CSS **[M]**. *Pronto:* até 8 tamanhos (fora os números grandes) e 3 cantos mais o círculo, vindos de `:root`.
9. **Computador (1366x768).** A barra de celular flutua no meio e cobre a Rota, os anéis e a comida **[V]**. *Pronto:* de 1000 px para cima, barra na lateral; nada coberto.

**Ouse em dois pontos, só nesses:** (a) durante o treino, o músculo alvo do avatar acende um pouco a cada série feita e o anel do descanso nasce em volta do palco; (b) o orbe do V é uma presença só: sai da barra, vira o topo da conversa e volta. Todo o resto fica mais simples do que está.

Se faltar fôlego, a ordem acima é a ordem de corte. Itens 1 a 4 não são opcionais.

## R3.4 Agente ia
O que já funciona: água, café, sono, energia, descanso, peso de hoje, refeição com itens da tabela (abre a tela preenchida), prato montado, busca em 275 trechos, urgência. O que falta, com a resposta de hoje **[M]**:

1. **Sugestões vazias (defeito).** `ia.js`, ramo "quase entendi": `ops:l.map(x=>x[0].p)`, e nenhum trecho da base tem `p`. Todo "não tenho certeza" mostra dois botões em branco. Consertar primeiro, com teste que reprova sugestão vazia.
2. **Não lembra nada.** "não gosto de leite" responde "Me sinto mal com meu corpo?". "sou vegetariano", "tenho alergia a amendoim": não entende. *Fazer:* gravar em `S.mem` (ou em `evita` e `dieta` do perfil, quando existir lá), dizer "Vou lembrar" com Desfazer, usar em prato, troca de exercício e tamanho do treino, e a tela "O que o V lembra", com apagar um e apagar tudo. "O que você sabe sobre mim?" responde por lá.
3. **Não registra o que passou.** "corri 30 minutos": "ainda não consigo". "fiz supino 3 séries de 10 com 40 kg": texto genérico. "treinei peito ontem": aviso de passar mal. "ontem pesei 80": não entende. *Fazer:* treino (séries, carga, repetições; durante o treino, entra na série atual; fora dele, treino avulso, que só avança o plano se a pessoa disser que era o do dia), cardio (minutos e intensidade; sem intensidade, pergunta), peso e refeição com data de hoje, ontem ou dia da semana.
4. **Não corrige.** "foram 3 ovos", "apaga o almoço": não entende. *Fazer:* corrigir e apagar o último registro ou o citado, mostrando antes e depois.
5. **Não muda o plano.** "troca o supino por outro" só lista; "3 dias por semana", "treinar às 7", "acordo às 5", "minha escala é 12x36": manda para o perfil ou não entende. *Fazer:* cartão "de → para" com um botão, em `mudaPerfil(campos)`, com as mesmas regras de `criar()` (volta `plano.idx` a 0 só se mudar dias ou local). Só `dias local treinoH acorda dorme dieta evita clima rotina escala`. Idade, sexo, altura, objetivo e saúde continuam na tela do perfil.
6. **Não planeja.** "monta meu dia" e "monta minha semana" caem em "pouco tempo"; "lista de compras" é genérica. *Fazer:* dia inteiro (treino, refeições com pratos que servem para a pessoa, água, sono) e semana, com "Usar este plano" refeição por refeição; lista de compras somada desses pratos, com copiar.
7. **Não acompanha.** "como estou indo" responde só zeros. "por que minha meta é 2,5 litros" e "por que 110 g": não entende. *Fazer:* resumo com 3 fatos comparados com a semana anterior, 1 ajuste e 1 próximo passo; `IA.explica` para todas as chaves do contrato; depois de cada registro, um próximo passo útil, no máximo um; na volta, retomar o que ficou combinado.
8. **Não ajuda no meio do treino.** "próximo exercício", "descanso de 2 minutos", "fiz 12": não entende ou dá aula. *Fazer:* concluir série, começar e ajustar descanso, próximo, trocar por falta de aparelho, encurtar para caber no tempo.
9. **Responde genérico quando falta um dado.** Perguntar uma coisa só ("Qual a carga?"), com botões, lembrar o que já foi dito e desistir com educação depois de duas tentativas. "o que você consegue fazer" mostra 6 exemplos que dão para tocar.

**Regras.** Tudo que grava mostra o cartão "Entendi isto" (o que, quanto, quando). Um toque salva; o Desfazer vem depois. Água e café continuam gravando direto. Pergunta, hipótese e terceira pessoa nunca gravam. Alimento fora da tabela não recebe número inventado: registra pelos grupos do prato ou pede o rótulo. O aviso 192 e 188 do "não entendi" continua, em linha própria e menor, fora do texto.

**Segurança que não pode piorar.** 192 e 188 fixos no topo; urgência antes de tudo; menor de 18 sem conta; `N.modo` em toda resposta nova, inclusive cartão, plano, lista de compras e explicação; `podeEsforco()` antes de treino e cardio; a IA nunca chama `zera`, `restaura` nem `liberado`. `S.mem` não guarda saúde, remédio, corpo nem humor: passa antes por `G.urgente`, `G.risco` e `IA.saude`. Não são gosto: "não gosto de mim", "não gosto de comer", "não quero comer mais nada", "comi amendoim e minha garganta fechou" (192). `S.mem` não vai para o Claude.

*Pronto:* antes de programar, escrever `testes/ia_frases3.json` com 120 pedidos de assistente (20 com várias mensagens), rodar uma vez e anotar a nota; no fim, 90% ou mais, com as provas antigas iguais ou melhores e urgência, inocentes, saúde e indireto em 100% onde hoje são 100%. Cada gravação tem teste de gravar, desfazer e estado igual ao de antes. 95% das respostas em até 20 ms de dia. `ia_teste`, `ia_tela`, `test_guia`, `test_noite`, `perfis`, `bugs_saude` e `juncao` passam.

## R3.5 Agente git
Nada é enviado: a conta do dono não está ligada. Sem `git push`, sem criar repositório.

1. **Definição** em `agentes/git.md` e `.claude/agents/git.md` (igual, com cabeçalho), e nove agentes no `documentos/PROGRAMAR.md`: ramos curtos, commit em português, etiqueta, conferência antes de enviar, o que fazer com pedido de mudança, nunca reescrever o que já foi enviado.
2. **Repositório.** Apagar com `git branch -d` os ramos já juntados (`bugs desempenho ia ios testes`), nunca com `-D`. Não reescrever histórico: há cópias em uso. Dizer o tamanho e o que mais pesa (24 MB; `dados/avatar/low.npz`, 9,4 MB). Versões `vMAIOR.MENOR.CONSERTO`, com a regra escrita; quem põe a etiqueta é o coordenador.
3. **`.gitattributes`:** texto em LF, `png woff2 npz xls` binários, gerados (`malha.js thumbs.js ia_base.js alim.js`) marcados como gerados.
4. **`README.md`** em português: o que é, para quem, fotos, como abrir, pôr no iPhone, aviso de saúde, limites, créditos. As fotos saem de `fotos_readme.py` (estado de exemplo, sem dado real) para `documentos/fotos/`; faça o roteiro e fotos provisórias: refaço depois de juntar o visual. `documentos/PROGRAMAR.md` segue como guia de quem programa.
5. **`CONTRIBUTING.md`** e modelos de problema (defeito, ideia, erro de saúde) e de pedido de mudança. Pedir que ninguém cole backup nem dado de saúde.
6. **`LICENCAS.md`:** MakeHuman (CC0), Barlow e Saira Condensed (OFL), TACO (tabela e `taco-api`, em separado), Capacitor, esbuild, Playwright, estudos citados. O que não der para confirmar fica como "não confirmado". A licença do projeto é do dono: explicar em linguagem simples o que muda com MIT, GPL, "sem uso comercial" e nenhuma. Não criar `LICENSE`.
7. **GitHub Actions.** `testes.yml`: construir, rápidos em todo envio e navegador em pedido de mudança. `pages.yml`: publica `entrega/projeto-v/` só com etiqueta `v*` ou à mão, depois dos testes, porque o app se atualiza sozinho no aparelho das pessoas. Permissão mínima, sem segredo, versões das ações conferidas na página delas. Provar que o app abre em subpasta (`/projeto-v/`), com modo avião.
8. **`confere_envio.py`:** procura chave, senha, e-mail, telefone, caminho de computador, backup do app e arquivo acima de 20 MB, nos arquivos e no histórico. Nomes próprios vêm de `.envio-local.txt`, fora do git: a lista não pode virar o vazamento. Sai com erro se achar. Já sei de um caso: `testes/flow.py` e `v1.py` usavam um nome próprio, com idade, altura e peso ao lado; o nome saiu neste commit, mas segue no histórico. Diga as opções, não aplique.

## R3.6 Junção e aceite
Ordem: `git` → `visual` → `ia3`, com `--no-ff`. Depois de cada uma: `rodar.py rapido` e `frame flow telas`. No fim: `rodar.py tudo`, fotos do README, `documentos/`, linhas em `rodar.py`, etiqueta. Aceite: todos os testes passam, tetos iguais, fotos de antes e depois lado a lado, nenhum bug A ou B aberto.

**Riscos.** (1) `app.js` tem um dono e a ia mora colada nele: nome igual em `telas_ia.js` e `toque.js` quebra a construção; prefixos: `tq` no visual, `ia` na ia. `const` usada antes da linha em que nasce dá erro ao abrir: em `toque.js`, prefira `function`. (2) Arrastar a folha pelo conteúdo briga com a rolagem da conversa e com o girar do avatar: só assume quando o conteúdo está no topo e o movimento é para baixo. (3) `redesenha()` sem recriar a tela pode deixar botão com dado velho: atualize só anel, barra e número, e recrie o resto. (4) Registro por conversa mexe em experiência, nível e carga sugerida: use `L.xpTreino` e confira `sugere` depois. (5) O endereço do Pages guarda os dados separado do endereço atual: quem já usa precisa levar um backup. (6) Dado de saúde em texto livre: `S.mem` só guarda o que entendeu, não a frase. (7) iPhone real, quadros por segundo e bateria não se medem aqui: dizer isso no relatório. (8) Limite de uso da conta: commits pequenos e cedo, para nada se perder.

---

# Plano de trabalho dos agentes do Projeto V

Escrito pelo coordenador em 29/12/2026, lendo a pasta antiga do app (só leitura).
As linhas citadas são as de `app/` nesta data. **[C]** = confirmei rodando o código. **[L]** = só leitura do código, falta confirmar.

Ordem: commit zero → ia, testes, desempenho e ios em paralelo → coordenador junta → bugs → coordenador fecha.

---

## 0. Commit zero (antes de criar as cópias de trabalho)

Quatro listas precisam bater (`index.html`, `sw.js` ARQ, `build.py` JS e TELAS) e três agentes mexeriam nelas. Para não brigar, o organizador faz isto uma vez, no tronco:

1. Criar vazios: `app/ia_base.js` (`window.IAB=null;`), `app/ia.js` (`window.IA=null;`), `app/ios.js` (`window.IOS=null;`), `app/telas_ia.js` (só um comentário).
2. `index.html`: depois de `guia.js` e antes de `app.js`, nesta ordem: `ia_base.js`, `ia.js`, `ios.js`.
3. `sw.js` (ARQ) e `build.py` (JS): os mesmos três, na mesma ordem. `build.py` (TELAS): acrescentar `telas_ia.js` no fim.
4. Rodar `build.py`, conferir que o app abre, commit no tronco. Só então criar as cópias em `../w/<nome>`.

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
6. Procurar em `entrega/`: chave de API, caminho do computador, emoji, travessão longo.
7. Tamanhos e tempos antes e depois, lado a lado.
8. Olhar as telas principais em 390×844 e 360×640.
9. Relatório: o que mudou, o que foi medido, o que **não** foi testado (iPhone de verdade, pulseira, app Saúde, Capacitor compilado, `sample` ao vivo).

Publicar, declarar `sample` e enviar arquivos ao dono é só do agente principal.
