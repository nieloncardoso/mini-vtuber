#!/usr/bin/env bash
# Gera o Mini VTuber para Linux (AppImage e .deb).
# Uso: chmod +x construir-linux.sh && ./construir-linux.sh
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js não encontrado. Instale com: sudo apt install nodejs npm"
  exit 1
fi

echo "[1/2] Instalando dependências (a primeira vez baixa o Electron)..."
npm install

echo "[2/2] Gerando AppImage e .deb..."
npm run dist:linux

echo
echo "Pronto! Os arquivos estão em: $(pwd)/dist"
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open dist >/dev/null 2>&1 || true
fi
