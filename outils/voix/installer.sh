#!/usr/bin/env bash
# Installe la voix du prof (Pocket TTS de Kyutai) dans .venv-voix. Gratuit, sans clé. Environ 1 Go.
set -e
cd "$(dirname "$0")/../.."
if [ ! -x .venv-voix/bin/python ] || ! .venv-voix/bin/python -m pip --version >/dev/null 2>&1; then
  python3 -m venv --clear .venv-voix || { echo; echo "Il manque un paquet. Lance :  sudo apt install python3-venv   puis recommence."; exit 1; }
fi
.venv-voix/bin/python -m pip install --upgrade pip
# La version CPU de PyTorch évite plusieurs Go inutiles.
.venv-voix/bin/python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
.venv-voix/bin/python -m pip install "pocket-tts==4.0.1" "tokenizers<1" soundfile num2words
echo
echo "C'est installé. Maintenant, écoute les voix :  npm run voix:essai"
