// French or English. Screens are written in French; in English, this file translates what they show and say.
// Courses and lessons have their own English files: programme/en/*.txt and models.en.js.
import { TEXT } from './flight.js';

const W = typeof window === 'undefined' ? null : window; const KEY = 'zerda-langue';
function choose() {
  if (!W) return globalThis.process?.env?.LANGUE === 'en' ? 'en' : 'fr';
  const u = new URLSearchParams(location.search).get('lang'); if (u === 'fr' || u === 'en') { try { localStorage.setItem(KEY, u); } catch { /* private mode */ } return u; }
  try { const s = localStorage.getItem(KEY); if (s === 'fr' || s === 'en') return s; } catch { /* private mode */ }
  return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}
export const LANG = choose(); export const EN = LANG === 'en';
export const L = (fr, en) => (EN ? en : fr);
export function setLang(l) { try { localStorage.setItem(KEY, l); } catch { /* private mode */ } const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u); location.reload(); }

const D = `
Un prof rien que pour toi|A teacher just for you
Un prof rien que pour|A teacher just for
toi|you
Salut|Hi
Il explique, il dessine au tableau, il répond à tes questions et il suit tes progrès, de la seconde à la terminale.|They explain, draw on the board, answer your questions and track your progress, all through high school.
Créer un compte|Create an account
J'ai déjà un compte|I already have an account
Essayer sans compte|Try without an account
Continuer avec Google|Continue with Google
Continuer avec Apple|Continue with Apple
Crée ton compte|Create your account
Content de te revoir|Good to see you again
Identifiant|Username
Mot de passe|Password
Sans espace ni accent. Pas besoin d'adresse e-mail.|No spaces or accents. No email address needed.
Afficher le mot de passe|Show password
Cacher le mot de passe|Hide password
Note bien ton mot de passe : sans adresse e-mail, il ne peut pas être récupéré.|Write your password down: without an email address, it cannot be recovered.
Créer mon compte|Create my account
Me connecter|Sign in
Un instant…|One moment…
Choisis un identifiant de 3 à 24 caractères : lettres sans accent, chiffres, point ou tiret.|Choose a username of 3 to 24 characters: letters without accents, numbers, dots or hyphens.
Choisis un mot de passe d'au moins 8 caractères.|Choose a password of at least 8 characters.
Cet identifiant est déjà pris. Essaie avec un chiffre à la fin.|This username is already taken. Try adding a number at the end.
Identifiant ou mot de passe incorrect.|Incorrect username or password.
Trop d'essais. Réessaie dans une heure.|Too many attempts. Try again in an hour.
Pas de connexion à Internet. Réessaie quand tu es en ligne.|No Internet connection. Try again when you are online.
Le serveur ne répond pas. Réessaie dans un instant.|The server is not responding. Try again in a moment.
On fait connaissance|Nice to meet you
Ton prof t'appellera par ton prénom.|Your teacher will call you by your first name.
Comment tu t'appelles ?|What is your name?
Ton prénom|Your first name
Continuer|Continue
Retour|Back
C'est lui qui t'expliquera tout. Tu pourras en changer dans les réglages.|They will explain everything to you. You can change later in Settings.
Choix du prof|Choose a teacher
C'est mon prof|That's my teacher
Calme et précis|Calm and precise
Curieuse de tout|Curious about everything
Direct et motivant|Direct and motivating
Douce et patiente|Gentle and patient
Pleine d'énergie|Full of energy
Rêveuse et créative|Dreamy and creative
Tu es en quelle classe ?|What year are you in?
Classe|Year
Seconde|Grade 10
Première|Grade 11
Terminale|Grade 12
Seconde (SNT)|Grade 10
Première (NSI)|Grade 11
Terminale (NSI)|Grade 12
Choisir son langage|Choose your language
seconde|Grade 10
première|Grade 11
terminale|Grade 12
Maths|Maths
Physique-Chimie|Physics & Chemistry
SVT|Biology & Earth Science
Informatique|Computer Science
Histoire-Géo|History & Geography
Matières|Subjects
Ton prof en 3D|Your 3D teacher
Voir tout|See all
Voir moins|See less
Prêt à reprendre un cours ?|Ready to pick up a lesson?
Prêt à commencer ?|Ready to start?
Chercher un chapitre|Search for a chapter
Chercher un chapitre, une notion…|Search for a chapter or a topic…
Chercher un chapitre, une notion...|Search for a chapter or a topic…
Aucun chapitre trouvé. Essaie un autre mot, ou demande à ton prof.|No chapter found. Try another word, or ask your teacher.
Objectif du jour atteint, bravo !|Daily goal reached, well done!
Objectif du jour|Daily goal
Revoir|Review
À revoir en premier|Review these first
Nouveau|New
Leçon vue, QCM à faire|Lesson done, quiz to do
Programmation : choisis ton langage|Programming: choose your language
Commencer|Start
Revoir la leçon|Review the lesson
Faire un QCM|Take a quiz
Leçon détaillée écrite par l'IA (essai)|Detailed lesson written by AI (beta)
Fais un QCM pour connaître ton niveau|Take a quiz to find out your level
L'essentiel|Key points
Sur ce chapitre ou autre chose|About this chapter or anything else
Niveau à évaluer|Level not tested yet
Pas encore évalué|Not tested yet
Non évalué|Not tested
non évalué|not tested
À revoir|To review
À consolider|Needs work
À retravailler|To work on
En progrès|Getting there
Solide|Solid
Maîtrisé|Mastered
Fragile|Shaky
Débutant|Beginner
Pause|Pause
Reprendre|Resume
Question|Question
Pas compris|I'm lost
Passer|Skip
D'accord, je te le dis autrement…|All right, let me put it another way…
Ta question|Your question
Demander|Ask
Je réfléchis…|Thinking…
Je réfléchis|Thinking
Reprendre la leçon|Back to the lesson
On reprend.|Let's pick up where we left off.
Exact !|Correct!
Exact, bien joué !|Correct, well played!
Oui, c'est ça !|Yes, that's it!
Parfait !|Perfect!
Bravo, tu as compris !|Well done, you've got it!
Non.|No.
Je te le montre autrement avant de continuer…|Let me show you another way before we go on…
J'écris et je relis la suite, un instant…|I am writing and checking the next part, one moment…
Leçon terminée|Lesson complete
Une partie de cette leçon n'a pas pu être relue par l'IA de contrôle. Vérifie les points importants avec ton cours.|Part of this lesson could not be checked by the reviewing AI. Check the important points with your course.
Retour au chapitre|Back to the chapter
L'IA n'est pas autorisée sur cette page. On continue avec le résumé du cours.|AI is not allowed on this page. Let's continue with the course summary.
L'IA est très demandée en ce moment. On continue avec le résumé du cours.|The AI is very busy right now. Let's continue with the course summary.
L'IA ne répond pas. On continue avec le résumé du cours.|The AI is not responding. Let's continue with the course summary.
L'IA n'est pas autorisée sur cette page. On continue avec les questions enregistrées.|AI is not allowed on this page. Let's continue with the saved questions.
L'IA est très demandée en ce moment. On continue avec les questions enregistrées.|The AI is very busy right now. Let's continue with the saved questions.
L'IA ne répond pas. On continue avec les questions enregistrées.|The AI is not responding. Let's continue with the saved questions.
QCM|Quiz
Je prépare tes questions…|Preparing your questions…
Je vérifie chaque réponse…|Checking every answer…
Question suivante|Next question
Voir mon résultat|See my result
Sans faute !|Full marks!
Bien, tu tiens le bon bout.|Good, you are getting there.
On va reprendre ça ensemble.|We will go over it together.
Ton premier niveau sur ce chapitre|Your first level on this chapter
Même niveau qu'avant|Same level as before
Un autre QCM|Another quiz
Écris ta question|Type your question
Envoyer|Send
Parler|Speak
J'écoute…|Listening…
Autorise le micro pour parler|Allow the microphone to speak
L'IA n'est pas disponible pour l'instant. Je te réponds avec le résumé de mes cours.|The AI is not available right now. I will answer with my course summaries.
Trop de questions d'un coup. Réessaie dans une minute.|Too many questions at once. Try again in a minute.
Je n'arrive pas à répondre pour l'instant. Réessaie.|I can't answer right now. Try again.
Je n'ai pas trouvé ce sujet dans mes cours. Essaie avec le nom du chapitre.|I could not find this topic in my courses. Try the name of the chapter.
Explique-moi avec un exemple|Explain it with an example
À quoi ça sert dans la vie ?|What is it for in real life?
Donne-moi un exercice|Give me an exercise
Fais-moi un planning de révision|Make me a study plan
Par quoi je commence ?|Where should I start?
Donne-moi une astuce pour mémoriser|Give me a tip for memorising
Explique-moi ce chapitre|Explain this chapter to me
C'est quoi une dérivée ?|What is a derivative?
La photosynthèse|Photosynthesis
La Première Guerre mondiale|The Second World War
Ma progression|My progress
de réussite récente|recent success
QCM faits|quizzes taken
QCM fait|quiz taken
jours de suite|days in a row
jour de suite|day in a row
Tes scores, QCM après QCM|Your scores, quiz after quiz
Fais un premier QCM et ton niveau apparaîtra ici.|Take your first quiz and your level will appear here.
À travailler en priorité|Work on these first
Cours|Lessons
Assistant|Assistant
Progrès|Progress
Réglages|Settings
Mon compte|My account
Connecté :|Signed in as
. Tes progrès te suivent sur tous tes appareils.|. Your progress follows you on all your devices.
Me déconnecter|Sign out
Tes progrès sont enregistrés dans ton compte Claude.|Your progress is saved in your Claude account.
Tes progrès sont enregistrés sur cet appareil seulement.|Your progress is saved on this device only.
Mon profil|My profile
Prénom|First name
Objectif par jour|Daily goal
1 leçon ou QCM|1 lesson or quiz
3 leçons ou QCM|3 lessons or quizzes
5 leçons ou QCM|5 lessons or quizzes
Mon prof|My teacher
Voix et son|Voice and sound
Voix du prof|Teacher's voice
Voix de l'appareil|Device voice
Vitesse|Speed
Lente|Slow
Normale|Normal
Rapide|Fast
Son|Sound
Activé|On
Coupé|Off
Écouter la voix|Listen to the voice
Confort|Comfort
Taille du texte|Text size
Grande|Large
Très grande|Very large
Texte de ce que dit le prof|Captions
Affiché|Shown
Caché|Hidden
Animations de l'interface|Interface animations
Normales|Normal
Réduites|Reduced
Application|App
L'application est installée.|The app is installed.
Installer l'application|Install the app
Dans Safari, touche Partager puis « Sur l'écran d'accueil ».|In Safari, tap Share, then “Add to Home Screen”.
Dans le menu de ton navigateur, choisis « Installer l'application » ou « Ajouter à l'écran d'accueil ».|In your browser menu, choose “Install app” or “Add to Home screen”.
Télécharger les cours pour les écouter sans Internet|Download the lessons to listen offline
Cours disponibles sans Internet|Lessons available offline
Interrompu. Reprendre le téléchargement|Interrupted. Resume the download
Mes données|My data
Effacer mes progrès|Erase my progress
Appuie encore pour tout effacer|Press again to erase everything
Supprimer mon compte|Delete my account
Appuie encore : le compte sera supprimé pour toujours|Press again: the account will be deleted for good
Personnages : modèles VRoid par pixiv (CC0 et licence AvatarSample). Voix enregistrées avec Pocket TTS de Kyutai (CC BY 4.0). Ce sont des voix de synthèse. L'essentiel de chaque chapitre est relu. Les réponses, leçons et QCM écrits par l'IA peuvent contenir des erreurs : vérifie un point important avec ton cours.|Characters: VRoid models by pixiv (CC0 and AvatarSample licence). Voices recorded with Pocket TTS by Kyutai (CC BY 4.0). These are synthetic voices. The key points of every chapter follow the French high-school curriculum. Answers, lessons and quizzes written by AI can contain mistakes: check anything important with your course.
Les voix naturelles ne sont pas installées ici. Le prof utilise la voix de ton appareil.|Natural voices are not installed here. The teacher uses your device's voice.
Ce personnage n'a pas pu se charger. Vérifie ta connexion et choisis-le à nouveau.|This character could not load. Check your connection and choose them again.
L'application n'a pas pu démarrer. Recharge la page.|The app could not start. Reload the page.
Bravo ! On vérifie avec un petit QCM ?|Well done! Shall we check with a short quiz?
`;
// Sentences with a name, a number or a chapter in them. $1, $2 are translated too when they can be.
const P = [
  [/^Salut (.+?) ?!$/, 'Hi $1!'], [/^Salut (.+?) ?! Prêt à reprendre un cours ?\?$/, 'Hi $1! Ready to pick up a lesson?'], [/^Salut (.+?) ?! Prêt à commencer ?\?$/, 'Hi $1! Ready to start?'], [/^Salut ([^!,]+)$/, 'Hi $1'],
  [/^(.+), choisis ton prof$/, '$1, choose your teacher'], [/^(.+) arrive…$/, '$1 is on the way…'],
  [/^Enchanté(.*?) ! Je suis (.+), et je vais t'aider toute l'année\. Choisis une matière\.$/, 'Nice to meet you$1! I am $2, and I will help you all year. Choose a subject.'],
  [/^Salut(.*?), c'est (.+)\. Est-ce que ma voix te plaît ?\?$/, 'Hi$1, this is $2. Do you like my voice?'],
  [/^Objectif du jour : encore (\d+) leçons? ou QCM$/, (m, n) => `Daily goal: ${n} more ${n === '1' ? 'lesson or quiz' : 'lessons or quizzes'}`], [/^(\d+) leçons? ou QCM$/, '$1 lessons or quizzes'], [/^encore (\d+) leçons? ou QCM$/, (m, n) => `${n} more ${n === '1' ? 'lesson or quiz' : 'lessons or quizzes'}`],
  [/^(\d+) sur 100, (\d+) chapitres? évalués? sur (\d+)$/, '$1 out of 100, $2 of $3 chapters tested'], [/^Niveau (\d+) sur 100$/, 'Level $1 out of 100'], [/^(\d+) sur 100$/, '$1 out of 100'], [/^(\d+) chapitres$/, '$1 chapters'], [/^(\d+) jours de suite$/, '$1 days in a row'],
  [/^(\S+), (\d+) chapitres$/, '$1, $2 chapters'], [/^(\d+) QCM faits?$/, (m, n) => `${n} quiz${n === '1' ? '' : 'zes'} taken`],
  [/^Poser une question à (.+)$/, 'Ask $1 a question'], [/^Pose ta question à (.+)$/, 'Ask $1 your question'], [/^Parle à (.+)$/, 'Talk to $1'], [/^Scores : (.+)$/, 'Scores: $1'],
  [/^Étape (\d+) sur (\d+) : (.+)$/, 'Step $1 of $2: $3'], [/^Question (\d+) sur (\d+)$/, 'Question $1 of $2'], [/^(\d+) sur (\d+)\. (.+)$/, '$1 out of $2. $3'], [/^(\d+) sur (\d+)$/, '$1 out of $2'],
  [/^Je prépare ta leçon : (.+)\. Je cherche le meilleur exemple…$/, 'Preparing your lesson: $1. Looking for the best example…'],
  [/^(\d+) bonnes? réponses? sur (\d+) pendant la leçon\.$/, '$1 of $2 questions right during the lesson.'],
  [/^Bravo(.*?) ! On vérifie avec un petit QCM ?\?$/, 'Well done$1! Shall we check with a short quiz?'],
  [/^Pas tout à fait, on regarde ensemble\. La bonne réponse est : ([\s\S]+)$/, 'Not quite, let’s look at it together. The right answer is: $1'],
  [/^On reprend\. ([\s\S]+)$/, 'Let’s pick up where we left off. $1'], [/^(Exact, bien joué !|Oui, c'est ça !|Parfait !|Bravo, tu as compris !|Non\.) ([\s\S]+)$/, '$1 $2'],
  [/^([\s\S]+?)\. Voici le résumé du cours, point par point\. ([\s\S]+)$/, '$1. Here is the course summary, point by point. $2'],
  [/^(.+) écrit 5 questions pour ton niveau…$/, '$1 is writing 5 questions for your level…'], [/^(\d+) points? de plus qu'avant$/, '$1 points higher than before'], [/^(\d+) points? de moins qu'avant$/, '$1 points lower than before'],
  [/^Ouvrir le chapitre « (.+) »$/, 'Open the chapter “$1”'], [/^Niveau en (.+)$/, 'Level in $1'], [/^Téléchargement : (\d+) %$/, 'Downloading: $1%'], [/^Continuer : (.+)$/, 'Continue: $1'],
];
const norm = (t) => t.replace(/[’‘]/g, "'").replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
const M = new Map(D.trim().split('\n').map((l) => { const i = l.indexOf('|'); return [norm(l.slice(0, i)), l.slice(i + 1)]; })); TEXT.fr.forEach((t, i) => M.set(norm(t), TEXT.en[i]));
// Returns the English text, or the text unchanged when it is already English or unknown.
export function tr(text, deep = 0) {
  if (!EN || typeof text !== 'string') return text; const s = norm(text); if (!s) return text; const hit = M.get(s); if (hit !== undefined) return hit;
  for (const [re, to] of P) { const m = re.exec(s); if (m) return typeof to === 'function' ? to(...m) : to.replace(/\$(\d)/g, (_, n) => (deep < 3 && m[n].trim() === m[n] ? tr(m[n], deep + 1) : m[n])); }
  if (s.includes(', ')) { const p = s.split(', '); const q = p.map((x) => M.get(x)); if (q.every((x) => x !== undefined)) return q.join(', '); if (p.length === 2 && q[1] !== undefined && q[0] === undefined) return `${p[0]}, ${q[1]}`; }
  return text;
}

if (W) {
  document.documentElement.lang = LANG; W.LANGUE = LANG;
  if (EN) {
    const f = W.fetch.bind(W); W.fetch = (u, ...a) => f(u === 'programme.json' ? 'programme.en.json' : u, ...a);
    const link = document.querySelector('link[rel=manifest]'); if (link) link.href = 'manifest.en.webmanifest'; document.title = 'Mon Prof, your 3D teacher';
    const text = (n) => { if (n.parentElement?.closest('script,style,.you,[data-brut]')) return; const t = tr(n.data); if (t !== n.data && norm(t) !== norm(n.data)) { const a = /^\s*/.exec(n.data)[0]; const b = /\s*$/.exec(n.data)[0]; n.data = a + t + b; } };
    const attrs = (e) => { for (const k of ['placeholder', 'aria-label', 'title', 'alt']) if (e.hasAttribute?.(k)) { const v = e.getAttribute(k); const t = tr(v); if (t !== v) e.setAttribute(k, t); } };
    const walk = (n) => { if (n.nodeType === 3) { text(n); return; } if (n.nodeType !== 1) return; attrs(n); n.childNodes.forEach(walk); };
    walk(document.body); new MutationObserver((l) => { for (const m of l) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(walk); } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt'] });
  }
  // The language switch: always visible before the first lesson, then in Settings.
  const make = () => { const g = document.createElement('div'); g.className = 'langue seg'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Langue / Language'); g.dataset.brut = ''; for (const [l, t] of [['fr', 'Français'], ['en', 'English']]) { const b = document.createElement('button'); b.type = 'button'; b.lang = l; b.textContent = t; b.setAttribute('aria-pressed', String(l === LANG)); if (l !== LANG) b.style.color = '#1b2340'; b.onclick = () => { if (l !== LANG) setLang(l); }; g.append(b); } return g; };
  const place = () => {
    const box = document.querySelector('#panel .in'); if (!box || box.querySelector('.langue')) return; const tabs = document.getElementById('tabs'); const start = document.body.classList.contains('browse') && (!tabs || tabs.hidden); const bloc = box.querySelector('.bloc');
    if (bloc) { const s = document.createElement('section'); s.className = 'bloc'; const t = document.createElement('h2'); t.textContent = EN ? 'Language' : 'Langue'; s.append(t, make()); bloc.before(s); } else if (start) { const g = make(); g.style.marginTop = '22px'; box.append(g); }
  };
  new MutationObserver(place).observe(document.body, { subtree: true, childList: true }); place();
}
