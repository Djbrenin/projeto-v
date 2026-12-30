# O código do app

JavaScript puro, sem biblioteca. Não é preciso instalar nada para ler. Para montar o app: `python3 ferramentas/build.py`.

| Arquivo | O que faz |
|---|---|
| `index.html`, `style.css` | a página e a aparência |
| `app.js` | liga tudo: abas, treino, cardio, ajustes e gravação dos dados |
| `telas.js`, `telas_noite.js` | telas de comida, água, revisão e trabalho à noite |
| `toque.js` | gestos: folhas que seguem o dedo e entrada das telas |
| `logic.js` | contas do treino: carga, progressão, experiência |
| `nutri.js`, `alim.js` | contas de água e comida, e a tabela de alimentos |
| `escala.js` | horários de quem trabalha à noite ou em escala |
| `guia.js` | o V: próximo passo do dia, urgências e avisos de saúde |
| `ia.js`, `ia_base.js`, `ia_faz.js`, `telas_ia.js` | a conversa com o V: entender, responder, registrar e a tela |
| `data.js`, `along.js` | exercícios, alongamentos e lista de estudos |
| `engine.js` | desenha o avatar em 3D |
| `poses.js`, `poses_alo.js`, `poses_vida.js` | os movimentos do avatar |
| `body.js`, `malha.js`, `thumbs.js` | corpo do avatar e miniaturas |
| `ios.js`, `sw.js`, `manifest.webmanifest` | iPhone, modo avião e atualização |

**Não edite à mão:** `alim.js`, `body.js`, `malha.js`, `thumbs.js` e `ia_base.js` são gerados pelas [ferramentas](../ferramentas).

Como as partes conversam entre si: [documentos/ARQUITETURA.md](../documentos/ARQUITETURA.md).
