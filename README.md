# Mon prof en 3D

Un professeur particulier animé en 3D pour les lycéens. L'élève crée son profil, choisit son prof et sa classe, ouvre un chapitre, puis suit une leçon parlée et mise en scène ou fait un QCM adapté à son niveau.

## Démarrer

```bash
npm install
npm run dev
```

Ouvre ensuite http://localhost:5173.

En local, l'IA et la voix de Claude ne sont pas disponibles. L'application utilise les voix enregistrées (voir plus bas), les trois leçons écrites à la main et le résumé des autres chapitres.

**Tout en une commande** : `npm run tout` (bibliothèques, enregistrement des voix en arrière-plan, application). `npm run etat` montre l'avancement.

## Comptes, IA, mise en ligne

- **Comptes** : Supabase, projet `mon-prof-3d` (`gztgxcocdtacxdadfpxz`). Identifiant et mot de passe, sans adresse e-mail. Le bouton Google (ou Apple) apparaît tout seul quand le fournisseur est activé dans Supabase, Authentication, Sign In / Providers. Adresse de retour à déclarer chez Google : `https://gztgxcocdtacxdadfpxz.supabase.co/auth/v1/callback`. Ajouter l'adresse du site dans Authentication, URL Configuration. Apple demande un compte développeur payant.
- **IA** : la fonction `supabase/functions/ia` garde la clé. Dans Supabase, Edge Functions, Secrets, ajouter `IA_CLE` (clé gratuite de console.groq.com). Autre fournisseur compatible OpenAI : `IA_URL` et `IA_MODELES`. Vérifier que ses conditions acceptent un public mineur (celles de Gemini l'excluent). Sans clé, le prof répond avec les cours relus.
- **Mise en ligne** : `npm run deployer` envoie le projet sur GitHub, et Vercel met le site à jour tout seul.
- **Voix des réponses de l'IA en ligne** : `npm run voix:enligne` crée un Space Hugging Face gratuit avec Estelle et Victor, puis relie le site. Pas encore essayé en vrai. Sur le PC, `npm run voix` suffit.
- **PWA** : `public/manifest.webmanifest`, `public/sw.js`, `src/pwa.js`. Installable, et cours disponibles sans Internet après téléchargement dans Réglages. Inactif sur localhost:5173.

## Commandes

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur local |
| `npm run build` | Site à déployer dans `dist/` |
| `npm run build:claude` | Version pour un artifact Claude dans `dist-claude/` |
| `npm test` | Tests rapides |
| `npm run test:parcours` | Parcours complet dans un navigateur, avec une IA simulée. Première fois : `npx playwright install chromium` |
| `npm run programme` | Reconstruit `public/programme.json` depuis `programme/*.txt` |

## Crédits

- Personnages : modèles VRoid de pixiv. Léo (Sakurada Fumiriya), Mila (Sendagaya Shino), Ivy (Vivi), Rose (Victoria Rubin) et Ruby (Darkness Shibu) sont en CC0. Kai (AvatarSample_C) suit les conditions d'utilisation des AvatarSample de VRoid.
- 3D : three.js et @pixiv/three-vrm (MIT).
- Police : Grandstander (SIL Open Font License).
- Code et contenus écrits avec l'aide de Claude (Anthropic).

## La voix du prof, gratuite et sans clé

La voix vient de Pocket TTS, un modèle ouvert du laboratoire français Kyutai, qui tourne sur le processeur. Les phrases sont enregistrées une fois pour toutes dans `public/voix/` : le site publié n'a besoin d'aucun serveur ni d'aucune clé.

```bash
npm run voix:installer                                   # une seule fois, environ 1 Go
npm run voix:essai                                       # écouter et choisir
npm run voix:enregistrer -- --modeles                    # les trois leçons écrites à la main
npm run voix:enregistrer                                 # tout le programme, peut être coupé et repris
npm run voix                                             # facultatif, en local : dire aussi les phrases nouvelles
```

L'application n'utilise que deux voix : **Estelle** pour les profs femmes, **Victor** pour les profs hommes (`RETENUES` dans `outils/voix/voix.py`).

**D'autres lecteurs français** : `npm run voix:francais` fait écouter des hommes et des femmes de la collection kyutai/tts-voices (accès gratuit à demander une fois, la commande explique comment). Pour en changer, modifier `RETENUES` puis relancer l'enregistrement. Enregistrements : Kyutai (CC0) et CML-TTS (CC BY 4.0, lecteurs LibriVox).

**Utiliser sa propre voix** : enregistrer 10 à 20 secondes de français bien net dans un fichier `.wav`, accepter les conditions du modèle sur https://huggingface.co/kyutai/pocket-tts, lancer `.venv-voix/bin/hf auth login`, puis `npm run voix:essai -- ma-voix.wav`, et `npm run voix:enregistrer -- ma-voix.wav --genre m`. N'utiliser la voix de quelqu'un d'autre qu'avec son accord.

Crédit : Pocket TTS, Kyutai (code MIT, modèle CC BY 4.0). Licence de chaque voix : https://huggingface.co/kyutai/tts-voices
