# Projeto V como app nativo do iPhone

O app da Tela de Início já funciona sem isto. O app nativo acrescenta três coisas que o Safari não deixa fazer:

- batimentos ao vivo da pulseira, por Bluetooth, sem o Bluefy;
- leitura da frequência cardíaca do app Saúde com um toque, sem Atalho;
- lembretes como notificação do iPhone.

**Estado:** o projeto foi gerado e conferido no Linux. **Nunca foi compilado nem aberto em um iPhone**, porque isso exige um Mac com Xcode. Espere algum ajuste na primeira vez.

## O que você precisa

| Item | Observação |
|---|---|
| Mac com Xcode | O Capacitor 9 pede Xcode 27 ou mais novo. O Xcode é grátis, na App Store do Mac |
| Node 24 ou mais novo | nodejs.org |
| Python 3 | Para construir o app |
| iPhone com iOS 16 ou mais novo, e cabo | O simulador não tem Bluetooth |
| Conta Apple | Veja abaixo |

**Conta grátis ou paga.** Com a conta Apple comum dá para instalar no seu próprio iPhone, mas o app para de abrir depois de alguns dias e precisa ser instalado de novo pelo Mac. Para a App Store, o TestFlight ou um app que não expira, é preciso o Apple Developer Program, que é pago por ano. Preço, prazo e permissões da conta grátis (inclusive o app Saúde) mudam: confira em developer.apple.com antes de pagar.

## Primeira vez, passo a passo

1. Copie a pasta inteira do projeto para o Mac. Abra o app **Terminal** e entre nela: digite `cd ` e arraste a pasta para a janela.
2. Construa o app: `python3 ferramentas/build.py`
3. Entre nesta pasta: `cd ios-nativo`
4. Baixe as peças: `npm ci`
5. Copie o app para dentro do projeto: `npm run sincroniza`
6. Abra o Xcode: `npm run abre`. Espere ele terminar de baixar os pacotes (barra no alto).
7. No Xcode, à esquerda, clique em **App** (ícone azul). No meio, escolha o alvo **App** e a aba **Signing & Capabilities**.
8. Em **Team**, entre com a sua conta Apple e escolha o seu nome.
9. Se aparecer erro no **Bundle Identifier**, o nome já tem dono. Troque `appId` em `capacitor.config.json` por um só seu, como `br.seunome.projetov`, e rode `npm run sincroniza`.
10. Confira se **HealthKit** aparece na lista de capacidades. Se não, clique em **+ Capability** e adicione.
11. Ligue o iPhone no cabo e toque em **Confiar**. No iPhone, em Ajustes, Privacidade e Segurança, ligue o **Modo de Desenvolvedor**.
12. No alto do Xcode, escolha o seu iPhone e clique em **▶**.
13. Se o iPhone disser que o desenvolvedor não é confiável: Ajustes, Geral, VPN e Gerenciamento de Dispositivo, toque na sua conta e em Confiar.

**Mudou o app?** Rode de novo `python3 ferramentas/build.py`, `npm run sincroniza` e clique em ▶.

## Levar os dados

O app nativo guarda os registros à parte e começa vazio.

1. No app de hoje: Ajustes, Backup, **Salvar arquivo de backup**. Guarde em Arquivos.
2. No app nativo, na primeira tela: **Já uso o V: trazer meus dados**, **Escolher arquivo de backup**, **Restaurar backup**.

Use só um dos dois depois disso. Apagar o app nativo apaga os registros dele.

## O que testar no iPhone

- Pulseira: ligue a transmissão de FC nela, toque em Pulseira, Conectar. Veja se o número muda.
- App Saúde: Pulseira, Pelo app Saúde, **Ler do app Saúde**. Só funciona se o Huawei Saúde repassar a frequência cardíaca.
- Lembretes: Ajustes, Lembretes. O iPhone aceita 64 marcados; o app marca até 60 e renova quando você abre.
- Tela acesa no treino, bipes, backup e volta do segundo plano.

O app nativo não busca batimentos com a tela apagada. Deixe-o aberto durante o treino.

## Sem Mac

- **Mac emprestado ou alugado por hora:** os mesmos passos. É o caminho mais simples.
- **GitHub Actions:** a GitHub empresta um Mac pela internet para compilar. Exige conta na GitHub e um repositório seu, e pode ter custo em repositório privado. `github-actions-exemplo.yml` mostra como. O resultado sai sem assinatura: serve para saber se compila. Para instalar no iPhone, ele precisa ser assinado com a sua conta Apple; pelo caminho oficial (TestFlight), isso pede a conta paga e guardar certificados como segredo no repositório. Nunca deixe certificado ou senha dentro da pasta.

Nada disso foi criado ou testado por nós.

## Se um dia for para a App Store

- A Apple revisa apps de saúde com mais rigor. Mantenha o aviso de que o app é um guia e não substitui médico, e as fontes dos estudos.
- Dados do app Saúde não podem ir para publicidade nem ser vendidos. Aqui eles não saem do aparelho.
- É preciso uma página de política de privacidade e preencher a ficha de privacidade da loja.
- Pode ser pedido um arquivo `PrivacyInfo.xcprivacy` por causa do plugin de arquivos. O Xcode avisa no envio.
- A Apple pode recusar app que pareça só um site embrulhado. Pulseira, app Saúde e notificações ajudam a mostrar que não é.
- Leia as regras atuais em developer.apple.com/app-store/review/guidelines antes de enviar.

## Peças usadas (versões conferidas no npm em 29/12/2026)

| Pacote | Versão | Para quê | Licença |
|---|---|---|---|
| `@capacitor/core`, `ios`, `cli` | 9.2.1 | base | MIT |
| `@capacitor-community/bluetooth-le` | 9.0.0 | pulseira | MIT |
| `@capgo/capacitor-health` | 9.0.1 | app Saúde (só leitura de frequência cardíaca) | MPL-2.0 |
| `@capacitor/local-notifications` | 9.0.1 | lembretes | MIT |
| `@capacitor/filesystem` e `share` | 9.0.0 e 9.0.3 | salvar backup | MIT |
| `@capacitor-community/keep-awake` | 9.0.0 | tela acesa | MIT |

A ponte com essas peças fica em `app/ios.js`. O app é o mesmo nos dois lugares: sem o Capacitor, a ponte não faz nada.

## Arquivos

- `copia.mjs` copia `entrega/projeto-v` para `www`, sem o service worker.
- `ajusta.mjs` põe permissões, ícones e o identificador no projeto do Xcode.
- `confere.mjs` confere tudo que dá para conferir sem Xcode (`npm run confere`).
- `npm run refaz` apaga `ios/` e gera de novo. Mudanças feitas à mão no Xcode se perdem.
