#!/usr/bin/env bash
# Met Estelle et Victor en ligne sur un Space Hugging Face gratuit, pour les réponses de l'IA sur le site public.
set -e
cd "$(dirname "$0")/../.."
hf=.venv-voix/bin/hf
compte=$("$hf" auth whoami 2>/dev/null | sed -n 's/.*user: *\([A-Za-z0-9._-]*\).*/\1/p' | head -1)
[ -n "$compte" ] || { echo "Connecte-toi d'abord :  .venv-voix/bin/hf auth login"; exit 1; }
MODELE=french .venv-voix/bin/python outils/voix/voix.py exporter
d=$(mktemp -d)
cp voix-serveur/Dockerfile voix-serveur/README.md outils/voix/voix.py outils/voix/voix-francaises.json "$d/"
cp -r voix-serveur/etats "$d/"
"$hf" repos create "$compte/mon-prof-voix" --type space --space-sdk docker --public --exist-ok || { echo "Hugging Face refuse. Il faut un jeton de type « Write » :  .venv-voix/bin/hf auth login"; exit 1; }
"$hf" upload "$compte/mon-prof-voix" "$d" . --type space
url="https://$(echo "$compte" | tr 'A-Z._' 'a-z--')-mon-prof-voix.hf.space"
echo "Le serveur se construit (5 à 10 minutes). J'attends qu'il réponde : $url"
for _ in $(seq 60); do curl -sf -m 10 "$url/voix" >/dev/null && ok=1 && break; sleep 15; done
[ -n "$ok" ] || { echo "Pas encore de réponse. Regarde https://huggingface.co/spaces/$compte/mon-prof-voix puis relance cette commande."; exit 1; }
sed -i "s#^export const SERVEUR_VOIX = .*#export const SERVEUR_VOIX = '$url';#" src/config.js
echo "Serveur de voix prêt. Envoi du site :"
npm run deployer -- "Voix en direct pour les réponses de l'IA"
