#!/usr/bin/env bash
# Fait tout : met à jour les bibliothèques, enregistre les cours avec Estelle et Victor en arrière-plan, ouvre l’application, puis met les voix en ligne.
# L'enregistrement continue même si ce terminal est fermé. Relancer la commande reprend où c'était arrêté.
cd "$(dirname "$0")/.." || exit 1
mkdir -p .tmp
npm install --no-audit --no-fund || exit 1
[ -x .venv-voix/bin/python ] || npm run voix:installer || exit 1
veille=""
systemd-inhibit --what=idle:sleep true >/dev/null 2>&1 && veille="systemd-inhibit --what=idle:sleep --why=Enregistrement"
if ! flock -n .tmp/voix.lock true; then
  echo "L'enregistrement tourne déjà."
else
  setsid nohup $veille flock -n .tmp/voix.lock bash -c 'npm run voix:enregistrer && { GIT_TERMINAL_PROMPT=0 npm run deployer -- "Voix enregistrées" && echo "TOUT EST EN LIGNE." || echo "Voix prêtes, mais pas envoyées. Lance : npm run deployer"; }' > .tmp/voix.log 2>&1 < /dev/null &
  echo "Enregistrement lancé en arrière-plan. Garde le PC branché et ouvert."
fi
echo "Pour suivre l'avancement :  npm run etat"
if curl -s -o /dev/null http://localhost:5173; then echo "L'application est déjà ouverte sur http://localhost:5173"; exit 0; fi
(sleep 3; xdg-open http://localhost:5173 >/dev/null 2>&1) &
npm run dev
