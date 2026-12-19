#!/usr/bin/env bash
# Envoie le projet (voix comprises) sur GitHub. Vercel met ensuite le site à jour tout seul.
set -e
cd "$(dirname "$0")/.."
depot=https://github.com/Bobbynaye01/Mon-Prof.git
[ -x .venv-voix/bin/python ] && .venv-voix/bin/python outils/voix/voix.py index # les voix des deux langues
if [ ! -d .git ]; then # dossier copié à la main : on le relie au dépôt sans toucher aux fichiers
  git init -q -b main
  git remote add origin "$depot"
  git fetch -q --depth 50 origin main
  git reset -q origin/main
  git branch -q --set-upstream-to=origin/main main
fi
[ -f public/voix/index.json ] || echo "ATTENTION : pas encore de voix enregistrées (npm run voix:enregistrer)."
npm test > .tmp/test.log 2>&1 || { tail -5 .tmp/test.log; echo "Les tests échouent : rien n'est envoyé."; exit 1; }
if [ "$1" = "Voix enregistrées" ]; then git add public/voix # l'interface est peut-être en chantier : n'envoyer que les voix
else git add -A; fi
git diff --cached --stat | tail -8
git diff --cached --quiet || git commit -q -m "${1:-Mise à jour du site}"
git fetch -q origin main
git merge -q -X ours -m "Mise à jour" origin/main # si GitHub a avancé, ce PC l'emporte en cas de désaccord
git push origin HEAD:main
echo "Envoyé. Le site sera à jour dans une à deux minutes."
