# Mini VTuber (Windows e Linux)

Rastreio facial leve, avatar em PNG com **movimento 2.5D**, **rosto articulado por arquivos separados**, **conversor de estados** (olhos e bocas a partir de 1 PNG) e saída para a OBS — **Spout2 no Windows** ou **captura de janela + chroma key no Linux** — tudo em um só programa.

## Novidades da 1.8.0

- **Rosto articulado de verdade, sem marcar regiões**: uma base sem olhos/boca, dois olhos separados e a boca em PNGs. O app encaixa as peças pelo nome e pelo tamanho da tela; o corpo fica parado e só os olhos e a boca se movem.
- **Janela “Montar rosto articulado”**: arraste todos os PNGs de uma vez, veja a prévia piscando, olhando e falando, e envie para o app. Não precisa desenhar retângulos no conversor.
- **Teste no palco**: o botão **Testar no avatar** faz uma prévia de 3 segundos com olhos olhando/piscando e boca falando, mesmo sem câmera.
- **Backup e perfis completos**: o rosto articulado entra no backup (`rosto-articulado.json`) e nos perfis de avatar.
- **Guia novo**: o passo a passo da arte e da exportação está em `GUIA-ROSTO.md`. O conversor de estados continua gerando expressões, mas o método antigo de “gerar rosto articulado” por marcação foi retirado da interface.

## Novidades da 1.7.1

- **Peças com pivô**: cada camada pode ficar na frente ou atrás do avatar, com escala, pivô próprio e balanço com mola (cabelo, braço, cauda).
- **Prévia no conversor**: o conversor de estados mostra as imagens geradas piscando e falando antes de enviar.
- **Visual pixel art**: o HUD sobre o avatar e os botões do painel seguem o mesmo estilo de cantos em degrau e fonte monoespaçada.

## Novidades da 1.7.0

- **2.5D com guia e teste**: o movimento 2.5D já existia; agora tem um guia completo em `GUIA-2.5D.md` e os botões **Testar movimento** e **Guia do 2.5D** em Ajustes. O teste move o avatar por 3 segundos, mesmo sem câmera.
- **Camadas 2.5D**: o app sugere a profundidade pelo nome do arquivo (óculos e chapéu na frente, roupa atrás), mas você pode ajustar.
- **Piscada automática**: o avatar fecha os dois olhos de vez em quando no rosto neutro, usando a sua imagem de olhos fechados. Dá para desligar em Ajustes.
- **Rastreio em 15 FPS** além de 12, 20, 30 e Automático.
- **Mais leve**: o Face Mesh clássico só carrega quando é usado; o Face Landmarker não calcula mais blendshapes e matriz 3D que o app não usava; o Spout foi limitado a 24 FPS e o loop pausa quando a janela está escondida sem Spout.
- **Correção**: alternar entre o rastreio clássico e o novo não quebra mais o Face Landmarker.

## Novidades da 1.6.0

- **Rastreio novo (Face Landmarker)**, mais preciso, com o Face Mesh clássico como reserva. O modelo vai junto no pacote e funciona offline.
- **Estabilização One Euro** no lugar do antigo filtro fixo: menos tremor com o rosto parado e sem atrasar movimentos rápidos.
- **Imagens animadas**: GIF, APNG e WebP tocam no avatar.
- **Camadas 2.5D**: chapéu, óculos ou cabelo por cima do avatar, cada camada com profundidade própria.
- **Perfis de avatar**: salva e troca personagem inteiro (imagens, ajustes e treinos) sem reimportar nada.
- **Atalhos configuráveis** e **controle/pedal USB** (gamepad) para trocar expressão e esconder o painel.
- **Janela**: sempre no topo, fechar para a bandeja e iniciar com o Windows.
- **Recalibração automática** a cada 10 minutos e **aviso de atualização** (só avisa e abre a página; não instala sozinho).
- **Wayland**: atalhos globais pelo portal do desktop, quando o ambiente oferece.

## Gerar o executável (.exe)

**Jeito rápido:** dê dois cliques em `construir-exe.bat` (precisa do Node.js LTS). Ele instala tudo, gera o programa e abre a pasta `dist`.

**Passo a passo manual:**

Faça isso **no Windows**, uma vez.

1. Instale o **Node.js LTS** (https://nodejs.org). Aceite as opções padrão.
2. Extraia esta pasta, por exemplo em `C:\mini-vtuber`.
3. Abra o **PowerShell como administrador** dentro da pasta (clique com o botão direito na pasta, "Abrir no Terminal", e escolha administrador).
4. Instale as dependências (baixa o Electron, uns 250 MB):

       npm install

5. Teste sem gerar o .exe:

       npm start

6. Gere o instalador e a versão portátil:

       npm run dist

   Saída na pasta `dist\`:
   - `MiniVTuber-instalador-1.8.0.exe` (instala, cria atalho)
   - `MiniVTuber-portatil-1.8.0.exe` (roda direto, sem instalar)

   Só quer a pasta com o .exe, sem instalador? Use `npm run dist:pasta` (sai em `dist\win-unpacked\Mini VTuber.exe`).

## Gerar no Linux

O Linux usa o mesmo código, sem o Spout. O pacote **precisa ser gerado no Linux** (o electron-builder não monta AppImage/.deb no Windows). No Mint/Ubuntu:

1. Instale o Node.js LTS e as ferramentas de build:

       sudo apt install nodejs npm fakeroot

2. Dentro da pasta do projeto:

       npm install
       npm run dist:linux

3. Saída na pasta `dist/`:
   - `MiniVTuber-1.8.0-linux.AppImage` (roda direto)
   - `MiniVTuber-1.8.0-linux.deb` (instala no menu)

   Se o AppImage não abrir por falta de FUSE:

       chmod +x MiniVTuber-1.8.0-linux.AppImage
       ./MiniVTuber-1.8.0-linux.AppImage --appimage-extract-and-run

   Se aparecer erro de sandbox (Ubuntu 24.04 / Mint 22), use o `.deb` ou rode com `--no-sandbox`.

   Ou use o atalho `construir-linux.sh` (dá `chmod +x` nele antes).

No Linux não existe Spout. A saída para a OBS é por **Captura de Janela + Chroma Key** (veja abaixo). Os atalhos globais funcionam em sessão **X11**; no **Wayland** eles dependem do portal `GlobalShortcutsPortal` do desktop (o app já ativa esse portal). Se o ambiente não tiver o portal, use X11, o controle/pedal ou os atalhos com a janela em foco.

Também dá para gerar as duas versões automaticamente pelo GitHub Actions: o workflow `.github/workflows/build.yml` monta o Windows e o Linux a cada tag `v*` ou quando você clica em "Run workflow".

### Problemas comuns no Windows

- **Erro "Cannot create symbolic link" no `npm run dist`**: abra o terminal como administrador ou ative o Modo de Desenvolvedor do Windows (Configurações, Para desenvolvedores).
- **SmartScreen avisa "Windows protegeu o computador"**: o .exe não é assinado digitalmente. Clique em "Mais informações" e "Executar assim mesmo". Para remover o aviso é preciso um certificado de assinatura de código (pago).
- **`npm install` não baixou o Electron**: rode `node node_modules/electron/install.js`.

## Usar na live

- **Ligar câmera**, deixe o rosto relaxado e o app calibra sozinho (botão "Calibrar rosto" refaz). Na versão atual a calibração é refeita sozinha a cada 10 minutos, quieta, só com o rosto neutro e sem gravação — útil em lives longas.
- **Rastreio**: em Ajustes, "Rastreio facial", escolha **Automático** (tenta o Face Landmarker e cai para o clássico se precisar), **Novo (Face Landmarker)** ou **Clássico (leve)**. O rastreio novo entende melhor olhos, boca e inclinação; o clássico gasta menos. Logo abaixo, em "Rastreio", escolha **Automático** ou **12, 15, 20 ou 30 FPS**. A troca pode ser feita com a câmera ligada.
- **Estabilização One Euro**: em Ajustes, "Suavização". Em 1 ela reduz o tremor sem atrasar; em 0 desliga. Se o avatar parecer "atrasado" em movimentos rápidos, diminua.
- **Piscada automática**: em Ajustes, "Piscar automaticamente" (ligada por padrão). De vez em quando o avatar fecha os dois olhos por um instante quando está neutro. Precisa de uma imagem com os olhos fechados na lista; use o conversor ou importe um PNG com "piscando" no nome. Desligue se preferir só a piscada detectada pela câmera.
- **Sair da cadeira**: se o rosto sumir da câmera, o avatar some sozinho depois de 2 segundos e volta quando você reaparece. Dá para mudar o tempo ou desligar em Ajustes, "Esconder o avatar quando eu sair". Com o Spout, ele fica transparente; na captura de janela, fica só o fundo do chroma key.
- **Movimento 2.5D**: em Ajustes, "Movimento 2.5D". A sua imagem vira uma malha WebGL e ganha parallax ao virar a cabeça, respiração parada e balanço de cabelo/roupa com atraso (mola). Vem ligado; dá para ajustar a intensidade, desligar a respiração, controlar a mola e escolher a malha (12×12 leve, 20×20 normal, 28×28 alta). Custo medido no Spout 512: ~2,5 ms por quadro (incluindo a leitura dos pixels); na prévia é bem menos. Se o avatar for só a cabeça, desligue a "Respiração parada" e deixe a mola em 0,3–0,6. Use **Testar movimento** para ver o efeito sem câmera. O guia completo de arte e camadas está em `GUIA-2.5D.md`.
- **Rosto articulado**: abra a aba **Rosto**, clique em **Montar / trocar peças** e arraste a base sem olhos/boca, os dois olhos (aberto e fechado) e a boca (fechada e aberta). Todas as peças precisam ter o mesmo tamanho da base, sem recortar. Marque **Mover só os olhos e a boca** para o corpo ficar parado. Use **Testar no avatar** para ver a prévia sem câmera. O guia completo está em `GUIA-ROSTO.md`.
- **Imagens**: arraste seus PNGs, ou use "Gerar olhos e bocas a partir de 1 PNG" para abrir o conversor. No conversor, marque olho 1, olho 2 e boca: a **Prévia** mostra o resultado piscando e falando antes de enviar. Clique em **Enviar para o Mini VTuber** e as 9 imagens entram já classificadas.
- **Imagens animadas (GIF, APNG, WebP)**: arraste como qualquer imagem. O avatar toca a animação e, quando ela tem transparência, o fundo continua transparente. Arquivos muito grandes são recusados para não pesar; se a animação passar de ~12 MP ou 80 quadros, reduza antes.
- **Camadas 2.5D**: importe a imagem do chapéu/óculos/cabelo e, na lista, marque **Camada**. Ajuste a **Profundidade** (0 a 2), a **Escala**, o **Balanço** com mola e, se precisar, marque **Desenhar atrás do avatar** (cauda, asas, cabelo comprido). Clique em **Definir pivô** e escolha o ponto que deve ficar fixo: raiz do cabelo, ombro ou base da cauda. O app sugere profundidade e balanço pelo nome do arquivo, mas você pode mudar. Camadas da frente ganham mais parallax quanto maior a profundidade; as de trás aparecem atrás do avatar e precisam de uma base com transparência. Elas também podem ter expressão própria ("qualquer" mostra sempre). Para esconder uma camada, desmarque a caixinha.
- **Perfis de avatar**: em Ajustes, "Perfis", dê um nome e clique em **Salvar perfil atual**. O perfil guarda imagens, ajustes e treinos. Para trocar de personagem, selecione e **Carregar** (ele substitui a lista atual depois de confirmar).
- **OBS por Spout (fundo transparente, Windows)**: Ajustes, "Spout (OBS)", ligue "Enviar avatar com fundo transparente". Na OBS, adicione a fonte **Spout2 Capture** (plugin obs-spout2-plugin) e escolha "Mini VTuber".
- **PC mais fraco**: os padrões são 768 px de imagem e Spout 512; o desenho é limitado a 30 fps. Em Ajustes, o botão **Modo econômico** aplica de uma vez 768 px, Spout 512, rastreio em 12 FPS, malha 2.5D leve e prévia escondida. Para mais qualidade, aumente para 1024/720; 1536 e 1080 pesam mais.
- **Ajustes mais fáceis**: os títulos das seções ficam fixos no topo enquanto você rola. No fim, **Restaurar ajustes padrão** volta tudo sem apagar imagens nem treinos. Em telas com escala do Windows (125%/150%), o avatar é desenhado na resolução real, mais nítido.
- **OBS por captura de janela (sem plugin, Windows e Linux)**: Captura de Janela + filtro Chroma Key com a cor do fundo. Aperte **H** (ou Ctrl+Shift+F9) para esconder o painel. Não minimize a janela (a captura de janela não enxerga janela minimizada). No Linux, é o caminho principal, já que não existe Spout.
- **Minimizar com o Spout ligado**: pode minimizar a janela do Mini VTuber, o rastreio e o Spout continuam. O desenho e o rastreio rodam num relógio interno (Worker) em vez de depender da tela, e os quadros da câmera são lidos direto da trilha (sem o `<video>`). Só não feche a janela. Se travar minimizado, abra a janela e veja em Ajustes se o Spout mostra "Enviando…"; se o rastreio parar, avise com o texto do erro.
- **Boca pela voz (microfone)**: Ajustes, "Microfone (boca pela voz)", ligue "Abrir a boca quando eu falar" e escolha o microfone. Fique em silêncio e deixe o **Limiar** um pouco acima da barra de nível; fale e a barra deve passar da marca verde (ajuste a **Sensibilidade** se a boca abrir pouco ou demais). "Só microfone" ignora a boca da câmera; "Microfone + câmera" usa o que abrir mais. No Windows, libere o microfone em Configurações, Privacidade, Microfone.
- **Spout não aparece na OBS (Windows)?** O app mostra na própria tela o erro exato (ou "Enviando Mini VTuber…" quando funciona). No Windows o Spout é enviado pela GPU, por uma janela invisível interna; precisa de Electron 40+ e do módulo `@napolab/texture-bridge-core` (instalado pelo `npm install`). No Linux a seção Spout nem aparece; use a captura de janela.
- **Ensinar expressões**: na aba Ao vivo, abra "Ensinar minhas expressões". Com a câmera ligada e o rosto calibrado, clique em **Gravar** numa expressão, espere a contagem de 3 segundos e faça a cara, mantendo por 3 segundos (ou use "Treinar todas em sequência"). O app aprende o *seu* jeito de fazer cada expressão e passa a reconhecê-la por semelhança; o que você ensinou vence o reconhecimento padrão. Se a gravação ficar parecida com o rosto neutro ou com outra expressão, ele avisa. O botão × volta uma expressão ao padrão. Os treinos ficam salvos e vão junto no backup. Dica: faça a expressão de forma marcada, olhando para frente, e depois confira as barras em Diagnóstico.
- **Backup**: na aba Imagens, "Exportar backup" salva todas as imagens com as marcações num .zip; o rosto articulado vai junto como `rosto-articulado.json`. "Importar backup" restaura tudo (útil ao trocar de PC).
- **Câmera do celular**: use DroidCam, Iriun ou similar no PC e escolha a câmera em Ajustes. Se a escolhida estiver em uso, o app avisa e mantém a anterior.
- **Expressões**: feliz, surpreso, bravo, triste, piscadinha, beijinho e **medo**. Para usar suas imagens de medo, inclua "medo" no nome do arquivo (ou no prefixo do conversor) ou escolha no assistente.
- **Atalhos globais** (funcionam com o jogo aberto): Ctrl+Shift+F1 a F7 forçam a expressão, Ctrl+Shift+F8 solta, Ctrl+Shift+F9 mostra/esconde o painel. Na versão atual dá para **trocar as teclas** em Ajustes, "Atalhos globais": clique na tecla mostrada e aperte a combinação (salva na hora). Se alguma combinação já estiver em uso por outro programa, o app avisa e mantém a anterior. (Não use Ctrl+Alt: no Windows o AltGr conta como Ctrl+Alt e atrapalharia digitar ², ³, £ e ¢.)
- **Controle ou pedal USB**: em Ajustes, "Controle (gamepad)", ligue **Usar controle** e escolha o botão de cada ação na lista. Funciona com gamepad comum (Xbox, PS, genérico) e pedais USB que se apresentam como controle. Serve para trocar de expressão sem soltar o mouse.
- **Janela**: em Ajustes, "Janela", ligue **Sempre no topo** (Windows e Linux). No Windows, também dá para ligar **Fechar para a bandeja** e **Iniciar com o Windows**. Com a bandeja ligada, fechar a janela não encerra o app; clique no ícone para voltar ou use **Sair** no menu.
- **Atualizações**: o app consulta a página de Releases do GitHub ao abrir (dá para desligar em Ajustes). Se houver versão nova, mostra um aviso com o link para baixar; ele **não instala nada sozinho**.

## Live2D de verdade (opcional)

O 2.5D já dá parallax, respiração e mola usando as imagens atuais. Se um dia você quiser um modelo Live2D rigado (`.moc3`), com cabelo e olhos separados, siga o `GUIA-LIVE2D.md`: ele explica o caminho de arte, o Cubism Editor, a licença e o que precisa ser baixado. O modo Live2D no app ainda não está ligado; depende de um modelo seu e do Cubism Core.

## O que tem na pasta

| Arquivo | Função |
|---|---|
| `main.js` | Janelas, bandeja, atalhos globais, protocolo `app://`, checagem de atualização, Wayland e ponte do Spout |
| `preload.js` | Ponte segura entre a página e o app (inclui a plataforma) |
| `spout.js` | Saída Spout2 (módulo nativo `@napolab/texture-bridge-core`, via janela offscreen; só Windows) |
| `spout-preload.js`, `app/spout-out.html` | Janela invisível que entrega a textura da GPU ao Spout |
| `app/index.html` | Mini VTuber |
| `app/rosto.html` | Montador do rosto articulado (base + olhos + boca) |
| `app/conversor.html` | Conversor de estados |
| `README.md` | Página inicial do repositório (as duas versões, build e GitHub) |
| `GUIA-2.5D.md` | Tutorial de arte, camadas e ajustes do movimento 2.5D |
| `GUIA-ROSTO.md` | Tutorial do rosto articulado por arquivos separados |
| `GUIA-LIVE2D.md` | Como criar um modelo Live2D e o que o app vai precisar |
| `construir-exe.bat` | Gera o `.exe` no Windows |
| `construir-linux.sh` | Gera AppImage/.deb no Linux |
| `.github/workflows/build.yml` | Monta as duas versões no GitHub Actions |
| `app/vendor/mediapipe/` | Rastreador facial clássico offline (MediaPipe Face Mesh) |
| `app/vendor/vision/` | Face Landmarker offline (MediaPipe Tasks Vision, wasm e modelo `.task`) |
| `stickers_twitch/` | PNGs de exemplo para testar o avatar |
| `build/icon.png` | Ícone do app |

O Mini VTuber e o conversor também abrem direto no navegador (`index.html`), mas sem Spout, sem atalhos globais e usando a CDN para o rastreador.
