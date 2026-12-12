# Mini VTuber

Avatar VTuber em PNG com **rastreio facial leve**, **movimento 2.5D** e **conversor de estados** (olhos e bocas a partir de 1 PNG). Roda no **Windows** e no **Linux**, com saída para a OBS.

- **Windows:** saída por **Spout2** (fundo transparente, sem chroma key).
- **Linux:** saída por **Captura de Janela + Chroma Key** (o Spout é DirectX e não existe no Linux).

O avatar é só a cabeça: o app move, inclina e dá parallax na imagem, sem precisar de modelo Live2D.

## Baixar

Pegue a versão pronta em **Releases** (quando publicada) ou gere você mesmo:

| Sistema | Arquivo | Como usar |
|---|---|---|
| Windows | `MiniVTuber-instalador-1.5.0.exe` | Instala e cria atalho |
| Windows | `MiniVTuber-portatil-1.5.0.exe` | Roda direto, sem instalar |
| Linux | `MiniVTuber-1.5.0-linux.AppImage` | `chmod +x` e execute |
| Linux | `MiniVTuber-1.5.0-linux.deb` | `sudo apt install ./MiniVTuber-1.5.0-linux.deb` |

## Como usar na OBS

### Windows (Spout)

1. Abra o Mini VTuber e importe seus PNGs.
2. Em **Ajustes → Spout (OBS)**, ligue **Enviar avatar com fundo transparente**.
3. Na OBS, adicione a fonte **Spout2 Capture** e escolha **Mini VTuber**.
4. Precisa do plugin [obs-spout2-plugin](https://github.com/Off-World-Live/obs-spout2-plugin).

### Linux (captura de janela)

1. Abra o Mini VTuber e deixe a janela visível (não minimize).
2. Aperte **H** (ou `Ctrl+Shift+F9`) para esconder o painel e deixar só o avatar no fundo verde.
3. Na OBS, adicione **Captura de Janela** apontando para o Mini VTuber.
4. Aplique o filtro **Chroma Key** na cor do fundo (verde por padrão; dá para trocar para magenta ou escuro em Ajustes).

> Dica: no Linux, instale a OBS pelo PPA oficial ou pelo repositório da distro, não pelo Flatpak — plugins externos não entram no sandbox do Flatpak. Use sessão **X11** para os atalhos globais; no Wayland eles podem não funcionar.

## Rodar do código

Precisa do **Node.js 22 LTS** ou mais novo.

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

- `MiniVTuber-instalador-1.5.0.exe`
- `MiniVTuber-portatil-1.5.0.exe`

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

- `MiniVTuber-1.5.0-linux.AppImage`
- `MiniVTuber-1.5.0-linux.deb`

Se o AppImage não abrir por falta de FUSE:

```bash
chmod +x MiniVTuber-1.5.0-linux.AppImage
./MiniVTuber-1.5.0-linux.AppImage --appimage-extract-and-run
```

Se aparecer erro de **sandbox** (comum no Ubuntu 24.04 e no Mint 22), prefira o `.deb` ou rode:

```bash
./MiniVTuber-1.5.0-linux.AppImage --no-sandbox
```

### As duas versões pelo GitHub Actions

O workflow `.github/workflows/build.yml` monta Windows e Linux:

- **Manual:** aba **Actions → Gerar Windows e Linux → Run workflow**.
- **Por tag:** crie e envie uma tag `v1.5.0`; os arquivos vão para uma Release automaticamente.

## Publicar no seu GitHub

Esta pasta já está pronta para virar repositório. Dentro dela:

```bash
git init
git add .
git commit -m "Mini VTuber 1.5.0 (Windows e Linux)"
git branch -M main
git remote add origin https://github.com/nieloncardoso/mini-vtuber.git
git push -u origin main
```

Depois, para publicar a versão com os executáveis:

```bash
git tag v1.5.0
git push origin v1.5.0
```

O GitHub Actions gera os quatro arquivos e cria a Release sozinho. Se preferir builds locais, rode `npm run dist:win` no Windows e `npm run dist:linux` no Linux.

> O repositório precisa existir vazio no GitHub antes do `git push`. Se você renomear o repositório, ajuste o campo `homepage` do `package.json` e o comando `git remote` acima.

## Estrutura

| Arquivo | Função |
|---|---|
| `main.js` | Janelas, atalhos globais, protocolo `app://`, ponte do Spout |
| `preload.js` | Ponte segura entre a página e o app (inclui a plataforma) |
| `spout.js` | Saída Spout2 (módulo nativo `@napolab/texture-bridge-core`, só Windows) |
| `spout-preload.js`, `app/spout-out.html` | Janela invisível que entrega a textura da GPU ao Spout |
| `app/index.html` | Mini VTuber (rastreio, 2.5D, expressões, microfone, OBS) |
| `app/conversor.html` | Conversor de estados |
| `app/vendor/mediapipe/` | Rastreador facial offline (MediaPipe Face Mesh) |
| `stickers_twitch/` | PNGs de exemplo para testar o avatar |
| `build/icon.png` | Ícone do app |
| `construir-exe.bat` | Gera os `.exe` no Windows |
| `construir-linux.sh` | Gera AppImage/.deb no Linux |
| `.github/workflows/build.yml` | Monta as duas versões no GitHub Actions |

## Limitações e notas

- **Seus PNGs não vão para o repositório.** O app importa as imagens e guarda no `localStorage`/IndexedDB do Electron, na pasta de dados do usuário. Cada pessoa importa os seus.
- **Spout só no Windows.** No Linux a seção Spout nem aparece; use captura de janela.
- **Wayland:** atalhos globais e captura de janela podem se comportar diferente. X11 é o caminho mais previsível.
- **Live2D** ainda não está incluído; veja `GUIA-LIVE2D.md` para o que será necessário.
- **Licença:** nenhuma definida (`UNLICENSED`). Se for publicar, escolha uma licença (MIT, GPL etc.) antes de abrir o repositório.

## Créditos

Feito por **Nielon**. Rastreador facial: [MediaPipe](https://github.com/google-ai-edge/mediapipe). Spout: [Spout2](https://github.com/leadedge/Spout2) e [texture-bridge](https://github.com/naporin0624/texture-bridge).
