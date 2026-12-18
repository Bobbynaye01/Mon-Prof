# Mon prof en 3D : guide pour Claude Code

## Le projet

Assistant scolaire pour lycéens (seconde à terminale) : un avatar 3D enseigne, met en scène ce qu'il dit, interroge et suit le niveau de l'élève. Projet présenté au hackathon international **Ryze Hacks 2026**, thèmes AI in Education et Accessible Education.

- **Date limite : samedi 19 décembre 2026 à 07:45 UTC** (heure de Nouakchott).
- À rendre sur Devpost : titre et description, vidéo de 3 minutes maximum (YouTube ou Vimeo), dépôt public ou démo, liste des outils et modèles d'IA, identifiant Ryze.
- Notation : impact 25, technique 25, innovation 20, design 15, présentation 15.
- Le règlement autorise l'IA mais demande de dire honnêtement comment elle a servi, et de savoir expliquer le projet.

Parler à l'utilisateur en français. Il est étudiant en informatique et développeur full stack. Il veut être consulté avant un changement d'idée ou de direction.

## Ce qu'il exige

1. **Pédagogie au fil et à mesure.** Une question de départ, un seul exemple du début à la fin, une idée par étape, chaque étape découle de la précédente. Jamais une image lancée puis abandonnée.
2. **Exactitude** des cours, calculs, dates et réponses.
3. **Captiver** : chaque phrase déclenche une action visible liée à ce qui est dit.
4. **Voix humaine**, pas une voix de synthèse robotique. Les réglages de voix restent dans l'écran Réglages.
5. Les cours sont les nôtres : Kartable a servi à comparer la liste des chapitres, ne jamais copier son contenu.

## Architecture (JavaScript sans framework, three.js, esbuild)

| Fichier | Rôle |
|---|---|
| `src/main.js` | Écrans, navigation, déroulé d'une leçon et d'un QCM, boucle de rendu |
| `src/ai.js` | Toutes les demandes à l'IA et le nettoyage de ses réponses |
| `src/models.js` | Trois leçons écrites à la main, servies telles quelles ; la partie 3 de « Second degré » sert aussi d'exemple à l'IA |
| `src/stage.js` | Scène 3D, décors, caméra, gestes |
| `src/teacher.js` | Chargement de l'avatar VRM, poses, visage, lèvres |
| `src/props.js` | 33 objets 3D animés, appelés par leur nom |
| `src/board.js` | Tableau noir : texte, formule, courbe, frise, barres, schéma, code |
| `src/voice.js`, `src/speech.js` | Voix, et formules transformées en mots |
| `src/compte.js`, `src/config.js` | Connexion (Supabase), relais vers l'IA, valeurs publiques |
| `src/pwa.js`, `public/sw.js` | Installation et mode hors connexion |
| `supabase/` | Base et fonctions serveur, déjà déployées |
| `src/store.js` | Profil, niveaux, historique (navigateur, puis base de l'artifact si présente) |
| `src/flight.js`, `src/world.js` | Séquence de l'avion sur l'exponentielle, décor et outils 3D |
| `programme/*.txt` | Source des 219 chapitres. Ne pas modifier `public/programme.json` à la main |

### Leçon écrite par l'IA (`AI.lesson`)

1. `plan` : question, fil rouge avec ses valeurs, 3 à 5 parties.
2. `part` : une partie à la fois, en recevant mot à mot tout ce qui a déjà été dit.
3. `review` : un second passage corrige les erreurs et les ruptures de fil.
4. `tidy` : impose un titre par partie, un tableau qui se remplit, les objets prévus.

La partie suivante se prépare pendant que la précédente est jouée.

### QCM (`AI.quiz`)

L'IA écrit 7 questions, un second appel les résout sans voir les réponses, et seules les questions où les deux concordent sont gardées (5 au plus, complétées par la banque).

### Format d'une étape

`{ say, act, prop?, board?: [...], quiz?: { q, o, a, why, n } }`. Listes permises : `ACTS` et `ENV_NAMES` dans `stage.js`, `PROP_NAMES` dans `props.js`.

## Ce qui dépend de Claude

`window.claude.use('sample' | 'tts' | 'db' | 'user' | 'dictation')` n'existe que dans un artifact Claude ouvert par une personne connectée. En local ou sur un hébergement classique, tout vaut `null` et l'application passe en mode secours. La version artifact se construit avec `npm run build:claude`.

## Voix

Décision de l'utilisateur : **seulement Estelle (profs femmes) et Victor (profs hommes)**. Ordre dans `voice.js` : phrases enregistrées (`public/voix/<voix>/<clé>.mp3`, liste dans `index.json`), sinon serveur local (`npm run voix`, port 5174), sinon voix de Claude s'il n'y a aucun enregistrement, et voix de l'appareil en dernier secours. Gratuit et sans clé (Pocket TTS, voir README) : **l'utilisateur n'a pas de budget, ne pas proposer de service payant.**

- `outils/phrases.js` liste les phrases, `outils/voix/voix.py` les enregistre. `prononcer()` y écrit nombres, lettres et unités en mots.
- Après un changement de texte dans une leçon ou le programme, relancer `npm run voix:enregistrer` : seules les phrases nouvelles sont faites.
- Une phrase modifiée dans `main.js` doit l'être aussi dans `outils/phrases.js`.
- `public/voix/` se publie avec le site.

## Reste à faire

1. **Vérifier avec la vraie IA** la qualité des leçons générées et la voix. Cela n'a été testé qu'avec une IA simulée.
2. **Version anglaise** (interface, programme, trois leçons modèles, demandes à l'IA) : le jury est international.
3. **Version autonome : faite** (comptes, relais IA, PWA, question pendant la leçon). Il manque ce que seul l'utilisateur peut faire : secret `IA_CLE`, fournisseur Google, `npm run deployer`. Voir README. Ne jamais demander ni écrire une clé dans le chat, `src/` ou le dépôt.
4. Davantage de leçons écrites à la main, au moins une en SVT, physique et informatique.
5. Vidéo de démonstration, description Devpost en anglais.

## Règles de travail

- Après un changement : `npm test`, puis `npm run build && npm run test:parcours && npm run test:compte`, et regarder les captures dans `.tmp/captures/`.
- Nouveau chapitre : ajouter une ligne dans `programme/*.txt` (titre|cours|scène|question|bonne réponse|faux|faux) et ses deux objets au même rang dans `objets.txt`, puis `npm run programme`. `programme/verif.py` recalcule les réponses chiffrées (il faut `sympy`).
- Les réponses de l'IA sont du texte : `textContent`, jamais `innerHTML`.
- Les avatars en jupe ont des mouvements volontairement limités (`teacher.skirt`). Ne pas enlever cette limite.
