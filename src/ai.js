// Everything the AI does: writes and stages lessons, writes quizzes, answers questions.
import { sentences } from './speech.js';
import { PROP_NAMES, PROPS } from './props.js';
import { ACTS, ENV_NAMES } from './stage.js';
import { MODELS } from './models.js';
import { MODELS_EN } from './models.en.js';
import { EN, L } from './lang.js';

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
export function cleanQuiz(q) {
  if (!q || typeof q !== 'object') return null; const o = (Array.isArray(q.o) ? q.o : []).map((x) => String(x).trim().slice(0, 140)).filter(Boolean).slice(0, 4); const a = Number(q.a);
  if (!str(q.q, 400) || o.length < 3 || new Set(o).size !== o.length || !Number.isInteger(a) || a < 0 || a >= o.length) return null;
  return { q: str(q.q, 400), o, a, why: str(q.why, 420), n: str(q.n, 60) };
}
// L'IA écrit parfois le type d'un élément du tableau en français.
const KIND_FR = { formule: 'formula', texte: 'text', titre: 'title', liste: 'list', courbe: 'plot', frise: 'timeline', barres: 'bars', schéma: 'flow', schema: 'flow' };
export function cleanStep(s) {
  if (!s || typeof s !== 'object') return null; const say = str(s.say, 420); const quiz = cleanQuiz(s.quiz); if (!say && !quiz) return null;
  const out = { say: say || quiz.q, act: ACTS.includes(s.act) ? s.act : 'explain' }; if (ENV_NAMES.includes(s.env)) out.env = s.env; if (s.prop === null || s.prop === 'none') out.prop = null; else if (PROPS[s.prop]) out.prop = s.prop;
  if (Array.isArray(s.board)) out.board = s.board.slice(0, 4).map((b) => (b && typeof b === 'object' && KIND_FR[b.k] ? { ...b, k: KIND_FR[b.k] } : b)); if (s.clear) out.clear = true; if (quiz) out.quiz = quiz; return out;
}

const LANGUE = L('', '\nLANGUE : toute ta réponse, chaque texte et chaque valeur du JSON (say, board, q, o, why, n, t, question, hook, fil…) est écrite en anglais (English), naturel et correct. Aucun mot de français.');
const RULES = `Tu écris en ${L('français', 'anglais (English)')} correct, pour un lycéen. Tout doit être exact et conforme au programme du lycée français. Écris les maths en Unicode simple (x², √, ∫, ≤, →), jamais en LaTeX ni en Markdown.${LANGUE}`;

const PLAN = (ch, me) => `${RULES}
Tu prépares une leçon particulière pour ${me.name}, sur « ${ch.t} » (${ch.m}, ${ch.n}). Niveau estimé : ${me.level}.${me.misses ? ` Erreurs récentes : ${me.misses}.` : ''}
Cours relu, qui fait foi : ${ch.c}

Construis le plan comme un excellent professeur : UNE question de départ concrète, UN seul exemple (le fil rouge) suivi du début à la fin, avec des valeurs, une personne ou un cas précis, et 4 ou 5 parties où chacune répond à un besoin créé par la précédente. On part de ce que l'élève connaît, on va du concret vers la règle, jamais l'inverse. La dernière partie répond à la question de départ et résume. Le fil rouge doit permettre d'introduire TOUTES les notions du cours ; choisis des nombres simples et vérifie-les.
Réponds avec un seul objet JSON :
{"question":"la question de départ, 90 caractères maximum","hook":"ce que dit le professeur pour poser cette situation et cette question, 2 phrases, sans saluer","fil":"le fil rouge précis, avec toutes ses valeurs et les résultats exacts qu'on trouvera","rappel":"la seule chose déjà connue dont on a besoin, en 1 ou 2 phrases simples dites à l'élève","props":["1 à 3 objets 3D liés au fil rouge, parmi ${PROP_NAMES.join(', ')} ; conseillés : ${ch.o.join(', ')}"],"env":"un décor parmi ${ENV_NAMES.join(', ')}","parts":[{"t":"titre court","besoin":"pourquoi on en a besoin maintenant","idee":"la seule idée nouvelle de cette partie","regle":"la règle, formule ou définition exacte écrite au tableau","quiz":"ce que vérifie la question de fin"}]}`;

const strip = (st) => JSON.stringify(st);
const SAMPLE = () => { const p = (EN ? MODELS_EN : MODELS)['Maths/Première/Second degré']; return p.parts[2].steps.map(strip).join('\n'); };
const PART = (ch, me, plan, i, told) => `${RULES}
Tu es ${me.teacher}, professeur particulier de ${me.name}. Tu donnes une leçon animée sur « ${ch.t} » (${ch.m}, ${ch.n}).
Cours relu, qui fait foi : ${ch.c}
Question de départ : ${plan.question}
Fil rouge, à garder jusqu'au bout : ${plan.fil}
Plan : ${plan.parts.map((p, j) => `${j + 1}) ${p.t} : ${p.idee || ''}${p.regle ? ` [${p.regle}]` : ''}`).join(' ')}

Déjà dit à l'élève, mot à mot :
« ${told.slice(-5000)} »

Écris maintenant UNIQUEMENT la partie ${i + 1} sur ${plan.parts.length} : « ${plan.parts[i].t} ». Besoin : ${plan.parts[i].besoin || ''}. Idée nouvelle : ${plan.parts[i].idee || ''}. Question de fin : ${plan.parts[i].quiz || ''}.

PÉDAGOGIE, à respecter strictement :
- La première phrase enchaîne avec la dernière phrase déjà dite : elle rappelle où on en est et pourquoi on a besoin de la suite.
- UNE seule idée par étape, et chaque étape part de la précédente (« donc », « mais alors », « il reste à », « vérifions »). Si on peut échanger deux étapes sans que ça gêne, c'est raté.
- Ordre : on observe sur le fil rouge, on se pose la question, on explique avec des mots simples, on écrit la règle, on l'applique au fil rouge avec les vraies valeurs, on vérifie.
- N'ouvre AUCUNE nouvelle image, comparaison ou histoire : reste sur le fil rouge. Une image commencée doit être expliquée et reliée à la notion, jamais abandonnée.
- Aucun mot technique avant d'avoir été expliqué. Aucun calcul sauté : un calcul par étape, dit et écrit.
- Chaque nouveau mot important est défini dans la phrase où il apparaît.
- La partie finit par un "quiz" sur ce qui vient d'être expliqué, rien d'autre.${i === plan.parts.length - 1 ? '\n- Dernière partie : réponds clairement à la question de départ, résume en 3 points ("list"), montre l\'erreur classique, pose un exercice type contrôle en quiz, puis termine par une phrase d\'encouragement sans quiz.' : ''}

FORMAT : 6 à 8 étapes, UNE étape = UN objet JSON sur UNE ligne, rien d'autre.
- "say" : 1 à 3 phrases courtes, naturelles, à dire à voix haute (${L('« x au carré », pas « x² »', '“x squared”, not “x²”')}), 260 caractères maximum.
- "act" : ${ACTS.join(', ')}. "point" quand on lit le tableau, "think" quand on cherche, "fly" seulement si un "plot" est au tableau.
- "prop" : seulement si l'objet change, parmi ${plan.props.join(', ')}.
- "board" : 0 à 2 éléments AJOUTÉS sous les précédents : {"k":"text","t":""} {"k":"accent","t":""} {"k":"formula","t":""} {"k":"list","items":[""]} {"k":"code","t":"ligne1\\nligne2"} {"k":"plot","f":"x^2","min":-3,"max":3,"label":"y = x²"} {"k":"timeline","items":[["1914","attentat"]]} {"k":"bars","items":[["nom",3]]} {"k":"flow","items":["cause","effet"]}. Pas de titre : il est déjà écrit. 45 caractères maximum par texte. Le tableau montre exactement ce qui est dit.
- "quiz" : {"q":"","o":["","",""],"a":index de la bonne réponse,"why":"","n":"notion en 2 à 5 mots"} ; "say" annonce alors la question sans donner la réponse.
Exactitude : n'ajoute un chiffre, une date ou un nom que si tu en es certain, et refais chaque calcul.

Exemple de partie réussie, sur un autre chapitre (imite la progression, pas le contenu) :
${SAMPLE()}`;

const QUIZ = (ch, me, seed) => `${RULES}
Crée un QCM de 7 questions sur « ${ch.t} » (${ch.m}, ${ch.n}).
Cours relu, qui fait foi : ${ch.c}
Niveau estimé de l'élève : ${me.level}. ${me.misses ? `Notions déjà ratées à retravailler : ${me.misses}. ` : ''}Adapte la difficulté : questions de base si le niveau est faible, applications et pièges si le niveau est bon. Va du plus simple au plus difficile. Varie : définition, calcul ou application, situation concrète, erreur classique. Série n° ${seed} : évite de reprendre « ${ch.q} ».
Refais chaque calcul avant d'écrire la réponse. Une seule réponse juste, les autres plausibles.
Réponds uniquement avec un tableau JSON de 7 objets : {"q":"question","o":["4 réponses différentes"],"a":index de la bonne réponse (0 à 3),"why":"pourquoi, en une ou deux phrases","n":"notion testée en 2 à 5 mots"}`;

// A second, separate pass. It never sees which answer the first pass gave.
const SOLVE = (ch, Q) => `Tu corriges des QCM de lycée (${ch.m}, ${ch.n}, « ${ch.t} »). Résous chaque question toi-même, calcul compris, sans supposer qu'elle est bien posée.
Réponds uniquement avec un tableau JSON, un objet par question : {"i":numéro,"a":index de la seule bonne réponse, ou -1 si aucune ou plusieurs réponses conviennent, ou si l'énoncé est faux, ambigu ou hors programme,"why":"explication juste en une ou deux phrases"}.${LANGUE}
${JSON.stringify(Q.map((q, i) => ({ i, q: q.q, o: q.o })))}`;
const REVIEW = (ch, S, plan) => `Tu es l'inspecteur qui relit une leçon de lycée avant diffusion (${ch.m}, ${ch.n}, « ${ch.t} »). Cours de référence : ${ch.c}
Vérifie chaque étape : calculs refaits un par un, formules, unités, signes, dates, noms, définitions, réponse et explication des quiz, accord entre ce qui est dit ("say") et le tableau ("board"). Vérifie aussi la progression : chaque étape suit la précédente, aucun mot technique n'arrive sans explication, aucune image étrangère au fil rouge${plan ? ` (${plan.fil})` : ''} n'est introduite. Garde le style et la mise en scène, et le même nombre d'étapes.${LANGUE}
Réponds uniquement avec un tableau JSON des étapes à corriger, vide si tout est exact : [{"i":numéro,"step":{l'étape entière corrigée, mêmes champs}}]. Si une étape est fausse et irréparable : {"i":numéro,"step":null}.
${JSON.stringify(S.map((s, i) => ({ i, ...s })))}`;

export class AI {
  async connect(serveur) { this.sample = await window.claude?.use?.('sample').catch(() => null) || await serveur?.() || null; return !!this.sample; }
  fail(e) { if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e?.code)) this.sample = null; return e; }

  // Returns the corrected steps. Steps that could not be reviewed are kept and counted.
  async review(ch, S, plan, signal) {
    try { const r = await this.sample.json(REVIEW(ch, S, plan), { signal, cache: false }); if (!Array.isArray(r)) throw { code: 'invalid_json' }; const out = [...S]; for (const f of r) { const i = Number(f?.i); if (!(i >= 0 && i < S.length)) continue; const c = f.step === null ? null : cleanStep(f.step); if (c || f.step === null || S[i].quiz) { out[i] = c; this.fixed += 1; } } return out.filter(Boolean); } catch (e) { if (e?.code !== 'cancelled') { this.fail(e); this.unread += S.length; } return S; }
  }
  async plan(ch, me, signal) {
    const r = await this.sample.json(PLAN(ch, me), { signal, cache: false }); const parts = (Array.isArray(r?.parts) ? r.parts : []).map((p) => ({ t: str(p?.t, 48), besoin: str(p?.besoin, 240), idee: str(p?.idee, 300), regle: str(p?.regle, 200), quiz: str(p?.quiz, 200) })).filter((p) => p.t).slice(0, 5);
    if (parts.length < 3 || !str(r.hook, 420) || !str(r.fil, 900)) throw { code: 'invalid_json' }; const props = (Array.isArray(r.props) ? r.props : []).filter((x) => PROPS[x]).slice(0, 3);
    return { question: str(r.question, 110), hook: str(r.hook, 420), fil: str(r.fil, 900), rappel: str(r.rappel, 300), props: props.length ? props : ch.o, env: ENV_NAMES.includes(r.env) ? r.env : 'campus', parts };
  }
  // One part: written knowing every word already said, then reviewed as a whole.
  async part(ch, me, plan, i, told, signal) {
    const S = []; let rest = ''; const line = (l) => { const s = l.trim().replace(/^[[,\s]+/, '').replace(/}\s*[\],]+$/, '}'); if (!s.startsWith('{')) return; try { const c = cleanStep(JSON.parse(s)); if (c) S.push(c); } catch { /* an unreadable line is skipped */ } };
    const r = await this.sample(PART(ch, me, plan, i, told), { signal, cache: false }); r.text.split('\n').forEach(line); line(rest); if (S.length < 3) throw { code: 'invalid_json' };
    return tidy(await this.review(ch, S, plan, signal), plan, i);
  }
  // Hands over the plan, then each part in order. The next part is prepared while this one plays.
  async lesson(ch, me, { onPlan, onPart }, signal) {
    this.fixed = 0; this.unread = 0; let plan; try { plan = await this.plan(ch, me, signal); } catch (e) { throw this.fail(e); } onPlan(plan); let told = opening(ch, me, plan).map((s) => s.say).join(' ');
    for (let i = 0; i < plan.parts.length; i += 1) { let S; try { S = await this.part(ch, me, plan, i, told, signal); } catch (e) { if (e?.code !== 'invalid_json' || signal?.aborted) throw this.fail(e); S = await this.part(ch, me, plan, i, told, signal).catch((x) => { throw this.fail(x); }); } told += ` ${S.map((s) => s.say + (s.quiz ? ` [Question : ${s.quiz.q} Réponse : ${s.quiz.o[s.quiz.a]}]` : '')).join(' ')}`; onPart(i, S); }
  }
  // Writes a quiz, has every question solved blind, and keeps only those where both agree.
  async quiz(ch, me, signal, onStage = () => {}) {
    try {
      const r = await this.sample.json(QUIZ(ch, me, Math.floor(Math.random() * 900) + 100), { signal, cache: false }); const q = (Array.isArray(r) ? r : r?.questions || []).map(cleanQuiz).filter(Boolean); if (!q.length) throw { code: 'invalid_json' };
      onStage('check'); const v = await this.sample.json(SOLVE(ch, q), { signal, cache: false, modelTier: 'complex' }); if (!Array.isArray(v)) throw { code: 'invalid_json' };
      return q.filter((x, i) => { const k = v.find((y) => Number(y?.i) === i); if (!k || Number(k.a) !== x.a) return false; x.why = str(k.why, 420) || x.why; return true; }).slice(0, 5);
    } catch (e) { throw this.fail(e); }
  }
  async chat(turns, me, ch, onText, signal) {
    const intro = `${RULES}\nTu es ${me.teacher}, le professeur particulier de ${me.name} (classe de ${me.cls}). Ta réponse sera lue à voix haute : 2 à 5 phrases, chaleureuses et claires, sans liste ni symbole Markdown. Explique avec un exemple concret. Si on te demande de faire un devoir noté, guide par étapes au lieu de donner la réponse brute. Exactitude avant tout : refais les calculs avant de répondre, n'invente ni date, ni chiffre, ni citation, et dis clairement quand tu n'es pas sûr.${ch ? `\nChapitre ouvert : ${ch.t} (${ch.m}, ${ch.n}). Cours : ${ch.c}` : ''}${me.refs?.length ? `\nExtraits relus de nos cours, à utiliser en priorité s'ils répondent à la question :\n${me.refs.map((x) => `- ${x.t} (${x.m}, ${x.n}) : ${x.c}`).join('\n')}` : ''}\nTu fais partie de l'application « Mon prof en 3D ». L'élève peut y suivre des leçons animées, faire un QCM sur chaque chapitre, voir son niveau dans Progrès et te poser une question en pleine leçon. Quand c'est utile, conseille-lui une leçon ou un QCM précis parmi les chapitres de sa classe, sans en inventer :\n${me.sommaire || ''}\n${me.summary}`;
    try { const r = await this.sample([{ role: 'user', content: intro }, ...turns.slice(-12)], { onText: ({ text }) => onText(text), signal, cache: false }); return r.text; } catch (e) { throw this.fail(e); }
  }
  // Une question posée en pleine leçon : la réponse est dite et écrite au tableau.
  async ask(question, ch, me, plan, told, signal) {
    try {
      const r = await this.sample.json(`${RULES}\nTu es ${me.teacher}, professeur de ${me.name}. En pleine leçon sur « ${ch.t} » (${ch.m}, ${ch.n}), l'élève lève la main et demande : « ${question.slice(0, 500)} ».\nCe que tu viens de dire : « ${told.slice(-1800)} »\nCours de référence : ${ch.c}\nRéponds précisément à SA question, d'abord la réponse puis l'explication${plan?.fil || plan?.question ? `, en restant si possible sur l'exemple de la leçon (${plan.fil || plan.question})` : ''}. Refais chaque calcul. Si la question sort du cours mais reste scolaire, réponds brièvement. Si tu n'es pas sûr, dis-le. Réponds avec un seul objet JSON : {"say":"2 à 4 phrases à dire à voix haute, 400 caractères maximum","act":"un parmi ${ACTS.join(', ')}","board":[{"k":"accent ou formula","t":"la réponse en 45 caractères"}]}`, { signal, cache: false });
      const s = cleanStep(r); if (!s) throw { code: 'invalid_json' }; delete s.quiz; delete s.prop; delete s.env; delete s.clear; return s;
    } catch (e) { throw this.fail(e); }
  }
  async simpler(text, ch, me, plan) {
    try { const r = await this.sample.json(`${RULES}\nL'élève n'a pas compris cette phrase d'une leçon sur « ${ch.t} » : « ${text} ». Réexplique autrement, plus simplement, en partant de ce qu'il sait déjà${plan ? ` et en restant sur l'exemple de la leçon (${plan.fil || plan.question})` : ''}, sans ouvrir une autre histoire et sans rien dire de faux. Cours de référence : ${ch.c} Réponds avec un seul objet JSON : {"say":"2 phrases, 260 caractères maximum","act":"un parmi ${ACTS.join(', ')}","prop":"un parmi ${PROP_NAMES.join(', ')}","board":[{"k":"accent","t":"l'idée en 50 caractères"}]}`, { cache: false }); return cleanStep(r); } catch (e) { this.fail(e); return null; }
  }
}

// ---- Without the AI ------------------------------------------------------
const mix = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
export function bankQuiz(c) { const o = mix(c.r); return { q: c.q, o, a: o.indexOf(c.r[0]), why: c.c, n: c.t }; }
const ACT_LOOP = ['explain', 'point'];

// Keeps a part on its thread: one title, one board that fills up, the same place, the planned objects.
export function tidy(S, plan, i) {
  return S.map((s, j) => { const { env, clear, ...o } = s; if (o.prop !== undefined && !plan.props.includes(o.prop)) delete o.prop; o.board = (o.board || []).filter((b) => b?.k !== 'title'); if (j === 0) { o.clear = true; o.board = [{ k: 'title', t: plan.parts[i].t }, ...o.board]; if (o.prop === undefined) [o.prop] = plan.props; } o.pt = i; return o; });
}
// Hello, the question of the day, what we already know, the path.
export function opening(ch, me, plan) {
  return [
    { say: L(`${me.first ? `Salut ${me.name} !` : `On y va, ${me.name} !`} Aujourd’hui : ${ch.t}.`, `${me.first ? `Hi ${me.name}!` : `Let’s go, ${me.name}!`} Today: ${ch.t}.`), act: 'wave', env: plan.env, prop: plan.props[0], clear: true, board: [{ k: 'title', t: ch.t }] },
    { say: plan.hook, act: 'explain', board: [{ k: 'accent', t: plan.question }] },
    ...(plan.rappel ? [{ say: plan.rappel, act: 'explain', board: [{ k: 'text', t: L('Ce que tu sais déjà nous suffit', 'What you already know is enough') }] }] : []),
    { say: L('Voici notre chemin. On avance une étape à la fois, et chacune prépare la suivante.', 'Here is our path. We go one step at a time, and each step prepares the next one.'), act: 'point', clear: true, board: [{ k: 'title', t: L('Notre chemin', 'Our path') }, { k: 'list', items: plan.parts.map((p, i) => `${i + 1}. ${p.t}`) }] },
  ];
}
export const modelOf = (ch) => (EN ? MODELS_EN : MODELS)[ch.k || [ch.m, ch.n, ch.t].join('/')] || null;
export function modelParts(m) { return m.parts.map((p, i) => p.steps.map((s, j) => ({ ...s, ...(j === 0 ? { clear: true, board: [{ k: 'title', t: p.t }, ...(s.board || [])], prop: s.prop || m.props[0] } : {}), pt: i }))); }

// No AI and no written lesson: the reviewed summary, point by point, and said to be one.
export function plainLesson(ch) {
  const st = sentences(ch.c); const link = L(['D’abord.', 'Ensuite.', 'Puis.', 'Et enfin.'], ['First.', 'Next.', 'Then.', 'And finally.']); const steps = [{ say: `${ch.t}. ${L('Voici le résumé du cours, point par point.', 'Here is the course summary, point by point.')}`, act: 'explain', prop: ch.o[0], clear: true, board: [{ k: 'title', t: ch.t }] }];
  st.forEach((s, i) => { const f = /[=≤≥<>→∫√]|\d\s*[×+]/.test(s) && s.length < 90; steps.push({ say: `${i === st.length - 1 && i ? link[3] : link[Math.min(i, 2)]} ${s}`, act: ACT_LOOP[i % ACT_LOOP.length], clear: i > 0 && i % 3 === 0, board: [...(i > 0 && i % 3 === 0 ? [{ k: 'title', t: ch.t }] : []), { k: f ? 'formula' : 'text', t: s.replace(/\.$/, '') }] }); });
  steps.push({ say: L('Vérifions que c’est clair.', 'Let’s check that it is clear.'), act: 'think', quiz: bankQuiz(ch) }, { say: L('C’était le résumé. Fais le QCM pour fixer tout ça.', 'That was the summary. Take the quiz to make it stick.'), act: 'cheer' }); return steps;
}
// Sans l'IA, une question trouve sa réponse dans nos cours relus.
const VIDES = new Set('avec pour dans quoi quel quelle quels quelles est sont une des les que qui comment pourquoi faire fait plus moins moi toi mon ton cest quest explique expliquer peux tu donne veut dire cela cette ces aux par sur sous entre tout tous sert servir the what how why who when where which are does did can could you your give tell show explain mean means for with and about this that from into work works used use help want know understand please'.split(' '));
const mots = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !VIDES.has(x)).map((x) => x.replace(/(s|x|es)$/, ''));
export function findCourse(question, bank, ch, cls) {
  const Q = [...new Set(mots(question))]; if (!Q.length) return ch || null; let best = null;
  for (const c of bank) { const T = mots(c.t); const C = mots(c.c); let n = 0; for (const x of Q) n += T.includes(x) ? 4 : C.includes(x) ? 1.5 : 0; if (n && c === ch) n += 2; if (n && cls && c.n.startsWith(cls)) n += 0.5; if (n > (best?.n || 0)) best = { c, n }; }
  return best && best.n >= 3 ? best.c : ch || null;
}
export function findCourses(question, bank, ch, cls, n = 3) {
  const out = []; let reste = bank; while (out.length < n) { const c = findCourse(question, reste, null, cls); if (!c) break; out.push(c); reste = reste.filter((x) => x !== c); } return out;
}
export function plainQuiz(ch, bank) { return [ch, ...mix(bank.filter((c) => c !== ch && c.m === ch.m && c.n === ch.n)).slice(0, 4)].map(bankQuiz); }
