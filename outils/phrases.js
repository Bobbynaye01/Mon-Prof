// Écrit dans .tmp/phrases.json toutes les phrases que le prof peut dire sans l'IA.
// Lancé automatiquement par outils/voix/voix.py.
import { build } from 'esbuild';
import fs from 'node:fs';

if (process.argv.includes('--anglais')) process.env.LANGUE = 'en';
const anglais = process.env.LANGUE === 'en';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

fs.mkdirSync('.tmp', { recursive: true });
const entree = `export * from './src/ai.js'; export { MODELS } from './src/models.js'; export { tr } from './src/lang.js'; export { TEXT } from './src/flight.js'; export { speakable, breaths, soundKey } from './src/speech.js';`;
await build({ stdin: { contents: entree, resolveDir: '.' }, bundle: true, platform: 'node', format: 'cjs', outfile: `.tmp/phrases${anglais ? '.en' : ''}.cjs`, logLevel: 'error' });
const { modelOf, modelParts, opening, plainLesson, MODELS, TEXT, tr, speakable, breaths, soundKey } = (await import(pathToFileURL(path.resolve(`.tmp/phrases${anglais ? '.en' : ''}.cjs`)))).default;
const programme = JSON.parse(fs.readFileSync(anglais ? 'public/programme.en.json' : 'public/programme.json', 'utf8'));

const vues = new Map();
const dire = (groupe, brut) => { const texte = tr(brut); for (const p of breaths(texte)) { const t = speakable(p); const cle = soundKey(t); if (!vues.has(cle)) vues.set(cle, { cle, texte: t, groupe }); } };
// Garder ces textes identiques à ceux de src/main.js (le test « phrases » le vérifie).
const OUI = ['Exact, bien joué !', 'Oui, c’est ça !', 'Parfait !', 'Bravo, tu as compris !'];
const question = (g, q, leçon = true) => { dire(g, q.q); for (const o of OUI) dire(g, `${o} ${q.why || ''}`); dire(g, `Non. ${q.why || ''}`); if (leçon) dire(g, `Pas tout à fait, on regarde ensemble. La bonne réponse est : ${q.o[q.a]}. ${q.why || ''}`); };

TEXT.fr.slice(0, 8).forEach((t) => dire('modeles', t));
const trouves = programme.filter(modelOf);
if (trouves.length !== Object.keys(MODELS).length) throw new Error('Une leçon modèle n’a pas son chapitre.');
for (const c of trouves) {
  const m = modelOf(c);
  for (const first of [true, false]) for (const s of opening(c, { name: '', first }, m)) dire('modeles', s.say.replace(/(Salut|va,)  ?!/, '$1 !').replace('va, !', 'va !').replace(/Hi ?!/, 'Hi!').replace(/go, ?!/, 'go!'));
  for (const s of modelParts(m).flat()) { dire('modeles', s.say); if (s.quiz) question('modeles', s.quiz); }
}
for (const n of ['Léo', 'Mila', 'Kai', 'Ivy', 'Ruby', 'Rose']) { dire('modeles', `Enchanté ! Je suis ${n}, et je vais t’aider toute l’année. Choisis une matière.`); dire('modeles', `Salut, c’est ${n}. Est-ce que ma voix te plaît ?`); }
dire('modeles', 'On reprend.'); dire('modeles', 'Je n’ai pas trouvé ce sujet dans mes cours. Essaie avec le nom du chapitre.');
dire('modeles', 'Bravo ! On vérifie avec un petit QCM ?');
for (let i = 0; i <= 5; i += 1) dire('modeles', `${i} sur 5. Sans faute !`);
dire('modeles', 'Bien, tu tiens le bon bout.'); dire('modeles', 'On va reprendre ça ensemble.');
for (const classe of ['Première', 'Seconde', 'Terminale']) for (const c of programme.filter((x) => x.n.startsWith(classe))) for (const s of [{ say: `${c.t}. ${c.c}` }, ...plainLesson(c)]) { dire(classe, s.say); if (s.quiz) question(classe, s.quiz); }

const tout = [...vues.values()];
fs.writeFileSync(anglais ? '.tmp/phrases.en.json' : '.tmp/phrases.json', JSON.stringify(tout));
const car = (l) => l.reduce((a, p) => a + p.texte.length, 0);
console.log(`${tout.length} phrases, environ ${Math.round(car(tout) / 15 / 60)} min de parole (leçons modèles : ${tout.filter((p) => p.groupe === 'modeles').length} phrases, ${Math.round(car(tout.filter((p) => p.groupe === 'modeles')) / 15 / 60)} min)`);
