<p align="center">
  <img src="docs/preview.png" alt="Mini VTuber com avatar em PNG sobre fundo verde e o painel de ajustes ao lado" width="900">
</p>

<h1 align="center">Mini VTuber</h1>

<p align="center">
  Avatar VTuber em PNG com <b>rastreio facial leve</b>, <b>movimento 2.5D</b>, <b>rosto articulado</b> e <b>conversor de estados</b>.<br>
  Windows com Spout2 · Linux com captura de janela + chroma key.
</p>

<p align="center">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%2F11-0078D4?logo=windows&logoColor=white">
  <img alt="Linux" src="https://img.shields.io/badge/Linux-x64-FCC624?logo=linux&logoColor=black">
  <img alt="Electron" src="https://img.shields.io/badge/Electron-44-47848F?logo=electron&logoColor=white">
  <img alt="Versão" src="https://img.shields.io/badge/vers%C3%A3o-1.8.0-7C3AED">
</p>

## O que é

O Mini VTuber é um app de desktop que transforma seus desenhos em um avatar animado para lives, chamadas e gravações. Ele usa a webcam para acompanhar o seu rosto e move a imagem em tempo real — sem modelo 3D e sem enviar nada para a internet.

Foi feito para ser leve: roda em PC modesto, funciona offline e tem um **modo econômico** para quando o jogo estiver pesando.

## Funcionalidades

- **Rastreio facial offline** com MediaPipe **Face Landmarker** (novo, mais preciso) e **Face Mesh** clássico como reserva leve.
- **Estabilização One Euro**: reduz o tremor com o rosto parado sem atrasar movimentos rápidos.
- **Movimento 2.5D**: a imagem vira uma malha WebGL e ganha parallax, respiração e balanço de cabelo/roupa com atraso. Aceita **camadas** (chapéu, óculos, cabelo) com profundidade própria. Guia completo em **[GUIA-2.5D.md](GUIA-2.5D.md)**.
- **Rosto articulado por arquivos separados**: uma base sem olhos/boca + dois olhos + boca em PNGs. O corpo fica parado e só os olhos e a boca se movem. Monte pela aba **Rosto**, sem marcar regiões. Guia em **[GUIA-ROSTO.md](GUIA-ROSTO.md)**.
- **Piscada automática**: fecha os olhos de vez em quando no rosto neutro, usando a sua imagem de olhos fechados. Dá para desligar em Ajustes.
- **Conversor de estados**: gera olhos e bocas a partir de um único PNG.
- **Expressões**: feliz, surpreso, bravo, triste, piscadinha, beijinho e medo, com treino do seu próprio jeito de fazer cada cara.
- **Imagens animadas**: GIF, APNG e WebP tocam os quadros no avatar.
- **Boca pela voz**: abre a boca quando você fala, usando o microfone.
- **Atalhos globais configuráveis** e **controle/pedal USB**: trocam a expressão e mostram/escondem o painel mesmo com o jogo em primeiro plano.
- **Perfis de avatar**: salva imagens, ajustes e treinos com um nome para trocar de personagem sem reimportar tudo.
- **Bandeja e iniciar com o Windows** (Windows); **sempre no topo** nos dois sistemas.
- **Saída para OBS**: Spout2 no Windows; captura de janela + chroma key no Linux.
- **Modo econômico** e **recalibração automática** para lives longas.

## Baixar

Os arquivos prontos ficam na aba **[Releases](https://github.com/nieloncardoso/mini-vtuber/releases)**.

| Sistema | Arquivo | Como usar |
|---|---|---|
| Windows | `MiniVTuber-instalador-1.8.0.exe` | Instala e cria atalho no menu Iniciar |
| Windows | `MiniVTuber-portatil-1.8.0.exe` | Roda direto, sem instalar |
| Linux | `MiniVTuber-1.8.0-linux.AppImage` | `chmod +x` e execute |
| Linux | `MiniVTuber-1.8.0-linux.deb` | `sudo apt install ./MiniVTuber-1.8.0-linux.deb` |

> **Linux pendente de teste:** os pacotes AppImage e `.deb` da 1.8.0 foram gerados pelo GitHub Actions, mas ainda não foram testados numa máquina Linux real (X11 e Wayland). O Windows 1.8.0 foi testado. Se o Linux der algum problema, abra uma [issue](https://github.com/nieloncardoso/mini-vtuber/issues).

> Se a Release ainda não estiver publicada, use a seção **Gerar os executáveis** abaixo.

## Começar rápido

1. Abra o Mini VTuber.
2. Arraste os PNGs do avatar para a janela (ou clique na área de importação).
3. Ligue a câmera e deixe o rosto relaxado por 1 segundo para calibrar.
4. Teste as expressões na aba **Ao vivo**.
5. Configure a saída para a OBS (veja abaixo).

As imagens ficam salvas no seu computador, na pasta de dados do Electron. O app não envia fotos, vídeo ou áudio para servidores.

## Preparar o avatar 2.5D

O 2.5D usa as imagens que você já tem, sem modelo 3D. O passo a passo da arte, das camadas e dos ajustes está em **[GUIA-2.5D.md](GUIA-2.5D.md)**.

1. Exporte o avatar em PNG com fundo transparente, entre 768 e 1024 px.
2. Para chapéu, óculos ou cabelo, exporte uma camada **do mesmo tamanho e alinhada** ao avatar.
3. Importe tudo em **Imagens** e marque a camada com **Usar como camada**.
4. Em **Ajustes → Movimento 2.5D**, clique em **Testar movimento** e ajuste intensidade, mola e malha.

Para olhos e boca separados, prepare a **base sem olhos/boca**, dois olhos (aberto/fechado) e a boca (fechada/aberta), todos na mesma tela. Monte na aba **Rosto**; o passo a passo está em **[GUIA-ROSTO.md](GUIA-ROSTO.md)**.

## Usar na OBS

### Windows — Spout2

1. Em **Ajustes → Spout (OBS)**, ligue **Enviar avatar com fundo transparente**.
2. Na OBS, adicione a fonte **Spout2 Capture** e escolha **Mini VTuber**.
3. Instale o plugin [obs-spout2-plugin](https://github.com/Off-World-Live/obs-spout2-plugin) se ainda não tiver.

Com o Spout ligado, você pode minimizar a janela do Mini VTuber — o rastreio continua.

### Linux — captura de janela

1. Deixe a janela do Mini VTuber visível (não minimize).
2. Aperte **H** (ou `Ctrl+Shift+F9`) para esconder o painel e deixar só o avatar no fundo verde.
3. Na OBS, adicione **Captura de Janela** apontando para o Mini VTuber.
4. Aplique o filtro **Chroma Key** na cor do fundo (verde por padrão; dá para trocar para magenta ou escuro em Ajustes).

> Dica: no Linux, instale a OBS pelo PPA oficial ou pelo repositório da distro, não pelo Flatpak — plugins externos não entram no sandbox do Flatpak. No Wayland, os atalhos globais usam o portal do desktop; se o seu ambiente não tiver o portal, use X11 ou o controle/pedal.

## Requisitos

- **Windows 10/11 64 bits** ou **Linux 64 bits** (X11, ou Wayland com portal de atalhos).
- Webcam.
- OBS Studio, se for usar na live.
- Para rodar do código: **Node.js 22 LTS** ou mais novo.

## Rodar do código

```bash
npm install
npm start
```

No Linux, o `npm install` ignora o módulo nativo do Spout (é dependência opcional) e o app abre normalmente.

## Gerar os executáveis

### Windows

```bat
construir-exe.bat
```

ou:

```bash
npm run dist:win
```

Saída em `dist\`:

- `MiniVTuber-instalador-1.8.0.exe`
- `MiniVTuber-portatil-1.8.0.exe`

### Linux

O AppImage e o `.deb` **precisam ser gerados no Linux** (o electron-builder não monta esses pacotes no Windows).

```bash
chmod +x construir-linux.sh
./construir-linux.sh
```

ou:

```bash
npm install
npm run dist:linux
```

Saída em `dist/`:

- `MiniVTuber-1.8.0-linux.AppImage`
- `MiniVTuber-1.8.0-linux.deb`

Se o AppImage não abrir por falta de FUSE:

```bash
chmod +x MiniVTuber-1.8.0-linux.AppImage
./MiniVTuber-1.8.0-linux.AppImage --appimage-extract-and-run
```

Se aparecer erro de **sandbox** (comum no Ubuntu 24.04 e no Mint 22), prefira o `.deb` ou rode:

```bash
./MiniVTuber-1.8.0-linux.AppImage --no-sandbox
```

### As duas versões pelo GitHub Actions

O workflow `.github/workflows/build.yml` monta Windows e Linux:

- **Manual:** aba **Actions → Gerar Windows e Linux → Run workflow**.
- **Por tag:** crie e envie uma tag `v1.8.0`; os arquivos vão para uma Release automaticamente.

## Estrutura

| Arquivo | Função |
|---|---|
| `main.js` | Janelas, atalhos globais, protocolo `app://`, ponte do Spout |
| `preload.js` | Ponte segura entre a página e o app (inclui a plataforma) |
| `spout.js` | Saída Spout2 (módulo nativo `@napolab/texture-bridge-core`, só Windows) |
| `spout-preload.js`, `app/spout-out.html` | Janela invisível que entrega a textura da GPU ao Spout |
| `app/index.html` | Mini VTuber (rastreio, 2.5D, expressões, rosto articulado, microfone, OBS) |
| `app/rosto.html` | Montador do rosto articulado (base + olhos + boca) |
| `app/conversor.html` | Conversor de estados |
| `app/vendor/mediapipe/` | Rastreador facial clássico offline (MediaPipe Face Mesh) |
| `app/vendor/vision/` | Face Landmarker offline (MediaPipe Tasks Vision + modelo `.task`) |
| `stickers_twitch/` | PNGs de exemplo para testar o avatar |
| `build/icon.png` | Ícone do app |
| `docs/preview.png` | Captura usada neste README |
| `GUIA-2.5D.md` | Tutorial de arte e ajustes do movimento 2.5D |
| `GUIA-ROSTO.md` | Tutorial do rosto articulado por arquivos separados |
| `GUIA-LIVE2D.md` | Caminho para um modelo Live2D rigado |
| `construir-exe.bat` | Gera os `.exe` no Windows |
| `construir-linux.sh` | Gera AppImage/.deb no Linux |
| `.github/workflows/build.yml` | Monta as duas versões no GitHub Actions |

O manual completo, com todos os ajustes e soluções de problemas, está em **[LEIA-ME.md](LEIA-ME.md)**. O guia do avatar 2.5D está em **[GUIA-2.5D.md](GUIA-2.5D.md)**. O guia do rosto articulado está em **[GUIA-ROSTO.md](GUIA-ROSTO.md)**. O caminho para um modelo Live2D está em **[GUIA-LIVE2D.md](GUIA-LIVE2D.md)**.

## Limitações e notas

- **Seus PNGs não vão para o repositório.** O app importa as imagens e guarda no `localStorage`/IndexedDB do Electron, na pasta de dados do usuário. Cada pessoa importa as suas.
- **Spout só no Windows.** No Linux a seção Spout não aparece; use captura de janela + chroma key.
- **Wayland:** os atalhos globais usam o portal do desktop; sem ele, prefira X11, o controle/pedal ou os atalhos com a janela em foco.
- **Atualizações:** o app avisa quando há uma Release nova e abre a página para baixar. Não instala sozinho.
- **Live2D** ainda não está incluído; veja o `GUIA-LIVE2D.md` para o que será necessário.
- **Foco em PNG 2D.** O app não carrega modelos 3D nem `.moc3` por enquanto.

## Licença

Este projeto está publicado como **UNLICENSED** (sem licença de código aberto). Todos os direitos reservados. O código está disponível para leitura e estudo; para reutilizar, modificar ou redistribuir, entre em contato.

## Contribuições

Encontrou um bug ou tem uma sugestão? Abra uma **[issue](https://github.com/nieloncardoso/mini-vtuber/issues)**. Pull requests são bem-vindos, mas como o projeto não tem licença aberta, converse comigo antes.

## Créditos

Feito por **[Nielon](https://github.com/nieloncardoso)**.

- [MediaPipe](https://github.com/google-ai-edge/mediapipe) — rastreio facial (Face Mesh e Face Landmarker).
- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) — modelo novo de landmarks e blendshapes.
- [Spout2](https://github.com/leadedge/Spout2) e [texture-bridge](https://github.com/naporin0624/texture-bridge) — saída no Windows.
- [Electron](https://www.electronjs.org/) — base do app.
