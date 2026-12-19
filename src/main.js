import * as THREE from 'three';
import { Teacher } from './teacher.js';
import { Voice } from './voice.js';
import { Compte, iaServeur } from './compte.js';
import { pwa, startPwa, installer, garder, manquants } from './pwa.js';
import { Stage } from './stage.js';
import { PROP_NAMES } from './props.js';
import { AI, opening, modelOf, modelParts, plainLesson, plainQuiz, findCourse, findCourses } from './ai.js';
import { Store, keyOf, levelName } from './store.js';
import { ExponentialLesson, TEXT } from './flight.js';
import { icone } from './icones.js';
import { illustration } from './illustrations.js';

const $ = (i) => document.getElementById(i);
function h(tag, p = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) { if (v == null || v === false) continue; if (k === 'on') e.onclick = v; else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v); } e.append(...kids.flat(9).filter((x) => x != null && x !== false)); return e; }
const AVATARS = [{ id: 'leo', name: 'Léo', bio: 'Calme et précis' }, { id: 'mila', name: 'Mila', bio: 'Curieuse de tout' }, { id: 'kai', name: 'Kai', bio: 'Direct et motivant' }, { id: 'ivy', name: 'Ivy', bio: 'Douce et patiente' }, { id: 'ruby', name: 'Ruby', bio: 'Pleine d’énergie' }, { id: 'rose', name: 'Rose', bio: 'Rêveuse et créative' }];
const CLASSES = ['Seconde', 'Première', 'Terminale']; const ICONS = { Maths: 'calculator', 'Physique-Chimie': 'flask-conical', SVT: 'leaf', Informatique: 'monitor', 'Histoire-Géo': 'landmark' }; const SUBJECTS = { Maths: '#d93a2b', 'Physique-Chimie': '#6b46d6', SVT: '#1f8a4c', Informatique: '#1673c4', 'Histoire-Géo': '#b4560b' };
const store = new Store(); const voice = new Voice(); const ai = new AI(); const compte = new Compte(); let bank = []; let has = { ai: false, voice: false, account: false };

// ---- 3D ------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, preserveDrawingBuffer: !!window.TEST }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 1200); const stage = new Stage(camera); let teacher = null; let flight = null; let size = [0, 0]; const cache = {};
function fit() { const b = $('stage').getBoundingClientRect(); const w = Math.max(1, Math.round(b.width)); const g = Math.max(1, Math.round(b.height)); if (w === size[0] && g === size[1]) return; size = [w, g]; renderer.setSize(w, g, false); camera.aspect = w / g; camera.updateProjectionMatrix(); }
function frame(dt) {
  fit(); const ch = voice.update(dt); if (!teacher) return; teacher.say(/[a-zàâéèêîôùû]/.test(ch) ? ch : ''); teacher.speaking = voice.talking;
  if (flight) { flight.update(dt, camera.aspect < 1); const u = flight.hud(); $('hud').hidden = !u; if (u) { $('hx').textContent = u.x; $('hy').textContent = u.y; } teacher.update(dt, camera.position); renderer.render(flight.scene, camera); return; }
  stage.update(dt, camera.aspect); teacher.update(dt, camera.position); renderer.render(stage.scene, camera);
}
let wanted = null;
async function setAvatar(id) {
  wanted = id; $('busy').hidden = !!cache[id]; $('busyt').textContent = `${AVATARS.find((a) => a.id === id)?.name || 'Ton prof'} arrive…`;
  try { const t = cache[id] || (cache[id] = await Teacher.load(`avatars/${id}.${window.AVATAR_EXT || 'glb'}`, ({ loaded, total }) => { if (wanted === id) $('busyb').style.width = `${Math.min(100, loaded / total * 100)}%`; })); if (wanted !== id) return; teacher = t; stage.setTeacher(t); stage.setAct('wave'); $('busy').hidden = true; } catch (e) { console.error(e); $('busyt').textContent = 'Ce personnage n’a pas pu se charger. Vérifie ta connexion et choisis-le à nouveau.'; }
}

// ---- helpers ---------------------------------------------------------------
const MALE = ['leo', 'kai']; const me = () => store.me; const teacherName = () => AVATARS.find((a) => a.id === me()?.avatar)?.name || 'Léo';
const about = (c) => ({ name: me().name, cls: me().cls, teacher: teacherName(), level: c ? `${store.chapter(c)?.m ?? 'inconnu'}${store.chapter(c)?.m != null ? ' sur 100' : ''}` : '', misses: c ? store.misses(c) : '', first: c && !store.chapter(c)?.done, summary: summary() });
function summary() { const w = weak().slice(0, 4).map((c) => `${c.t} (${store.chapter(c).m}/100)`); return w.length ? `Ses chapitres les plus fragiles : ${w.join(', ')}.` : ''; }
const weak = () => bank.filter((c) => store.chapter(c)?.m != null && store.chapter(c).m < 75).sort((a, b) => store.chapter(a).m - store.chapter(b).m);
const list = (m, cls) => bank.filter((c) => c.m === m && c.n.startsWith(cls));
const byKey = (k) => bank.find((c) => keyOf(c) === k);
const say = (t, act) => { if (act) stage.setAct(act); voice.speak(t); };
const color = (m) => document.body.style.setProperty('--c', SUBJECTS[m] || '#1673c4');
const ring = (m) => { const e = h('span', { cls: 'ring', 'aria-hidden': 'true' }, m == null ? '' : String(m)); e.style.setProperty('--p', m ?? 0); if (m != null) e.dataset.l = m < 40 ? 'low' : m < 75 ? 'mid' : 'top'; return e; };
let back = null; let run = null;
let salut = null;
function show(view, { onBack, title, mode = 'home', nav, env = 'campus', theme = '' } = {}) { stopAll(); clearInterval(salut); salut = null; stage.mode = mode; stage.act === 'fly' && stage.setAct('idle'); document.body.className = theme ? `browse ${theme}` : 'browse'; if (theme !== 'accueil') $('bulle').replaceChildren(); if (mode !== 'lesson') stage.setEnv(env); back = onBack || null; $('back').hidden = !onBack; $('title').textContent = title || ''; $('tabs').hidden = !me(); document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.go === nav ? 'page' : 'false')); $('panel').replaceChildren(h('div', { cls: 'in' }, view)); $('panel').scrollTop = 0; scrollTo(0, 0); }
function stopAll() { run?.cancel(); run = null; voice.stop(); if (flight) endFlight(); $('hud').hidden = true; }
const notice = (t) => h('p', { cls: 'note' }, t);

// ---- account ---------------------------------------------------------------
const goHome = () => { if (me()) { setAvatar(me().avatar); home(); } else onboarding(compte.prenom ? 1 : 0, { name: compte.prenom || '', avatar: 'kai', cls: 'Seconde' }); };
async function connected() { await store.attach(compte.doc(), compte.user.id, true); has.account = true; turns.length = 0; ai.connect(() => iaServeur(compte)).then((v) => { has.ai = v; }); goHome(); }
// Première page : créer un compte, se connecter, ou essayer.
function welcome() {
  if (wanted !== 'kai') setAvatar('kai'); else stage.setAct('wave'); const other = h('div', { cls: 'stack' }); const err = h('p', { cls: 'note', role: 'alert', hidden: true });
  const draw = () => other.replaceChildren(...compte.avec.map((p) => h('button', { cls: 'alt via', on: () => { err.hidden = true; compte.via(p).catch((e) => { err.hidden = false; err.textContent = e.message; }); } }, p === 'google' ? 'Continuer avec Google' : 'Continuer avec Apple'))); compte.onAvec = () => { if (other.isConnected) draw(); }; draw();
  show([h('h1', {}, 'Un prof rien que pour ', h('span', { cls: 'trait jaune' }, 'toi')), h('p', { cls: 'core' }, 'Il explique, il dessine au tableau, il répond à tes questions et il suit tes progrès, de la seconde à la terminale.'), err, other,
    h('button', { cls: 'go ouvre', on: () => acces('creer') }, icone('play', 24), h('span', {}, 'Créer un compte'), icone('chevron-right', 24)), h('button', { cls: 'alt', on: () => acces('entrer') }, icone('user', 24), h('span', {}, 'J’ai déjà un compte')), h('button', { cls: 'lien', on: () => onboarding() }, 'Essayer sans compte')], { mode: 'bust', env: 'chambre', theme: 'nuit' });
  salut = setInterval(() => { if (!voice.talking && stage.act !== 'wave') stage.setAct('wave'); }, 9000);
}
function acces(mode, retour = welcome) {
  const neuf = mode === 'creer'; const id = h('input', { id: 'ident', maxlength: '24', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true }); const p = h('input', { id: 'mdp', type: 'password', maxlength: '72', autocomplete: neuf ? 'new-password' : 'current-password', required: true }); const err = h('p', { cls: 'note', role: 'alert', hidden: true }); const b = h('button', { cls: 'go', type: 'submit' }, neuf ? 'Créer mon compte' : 'Me connecter');
  const voir = h('button', { type: 'button', cls: 'lien', 'aria-pressed': 'false', on: () => { const on = p.type === 'password'; p.type = on ? 'text' : 'password'; voir.textContent = on ? 'Cacher le mot de passe' : 'Afficher le mot de passe'; voir.setAttribute('aria-pressed', on ? 'true' : 'false'); } }, 'Afficher le mot de passe');
  const f = h('form', {}, h('label', { for: 'ident' }, 'Identifiant'), id, neuf ? h('small', {}, 'Sans espace ni accent. Pas besoin d’adresse e-mail.') : null, h('label', { for: 'mdp' }, 'Mot de passe'), p, voir, neuf ? notice('Note bien ton mot de passe : sans adresse e-mail, il ne peut pas être récupéré.') : null, err, b);
  f.onsubmit = async (e) => { e.preventDefault(); if (b.disabled) return; b.disabled = true; err.hidden = true; const t = b.textContent; b.textContent = 'Un instant…'; try { await (neuf ? compte.creer(id.value.trim(), p.value) : compte.entrer(id.value, p.value)); await connected(); } catch (x) { err.hidden = false; err.textContent = x.message; b.disabled = false; b.textContent = t; } };
  show([h('h1', {}, neuf ? 'Crée ton compte' : 'Content de te revoir'), f, h('button', { cls: 'lien', on: () => acces(neuf ? 'entrer' : 'creer', retour) }, neuf ? 'J’ai déjà un compte' : 'Créer un compte')], { onBack: retour, mode: 'bust', env: 'chambre', theme: 'nuit' });
}
function onboarding(step = 0, d = { name: '', avatar: 'kai', cls: 'Seconde' }) {
  const nuit = { theme: 'nuit', env: 'chambre', mode: 'bust' };
  const next = () => onboarding(step + 1, d);
  if (step === 0) {
    const i = h('input', { id: 'name', maxlength: '24', autocomplete: 'given-name', placeholder: 'Ton prénom' }); i.value = d.name; const b = h('button', { cls: 'go', type: 'submit' }, 'Continuer'); b.disabled = !d.name.trim(); i.oninput = () => { d.name = i.value; b.disabled = !i.value.trim(); };
    const f = h('form', {}, h('label', { for: 'name' }, 'Comment tu t’appelles ?'), i, b); f.onsubmit = (e) => { e.preventDefault(); if (d.name.trim()) { d.name = d.name.trim(); next(); } };
    show([h('h1', {}, 'On fait connaissance'), h('p', { cls: 'core' }, 'Ton prof t’appellera par ton prénom.'), f], { ...nuit, onBack: compte.sb && !compte.user ? welcome : null }); if (wanted !== d.avatar) setAvatar(d.avatar);
  } else if (step === 1) {
    if (wanted !== d.avatar) setAvatar(d.avatar); const g = h('div', { cls: 'faces', role: 'group', 'aria-label': 'Choix du prof' }, AVATARS.map((a) => h('button', { 'aria-pressed': a.id === d.avatar ? 'true' : 'false', on: (e) => { d.avatar = a.id; g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget ? 'true' : 'false')); setAvatar(a.id); } }, h('img', { src: `avatars/${a.id}.jpg`, alt: '', loading: 'lazy' }), h('b', {}, a.name), h('small', {}, a.bio))));
    show([h('h1', {}, `${d.name}, choisis ton prof`), h('p', { cls: 'core' }, 'C’est lui qui t’expliquera tout. Tu pourras en changer dans les réglages.'), g, h('button', { cls: 'go', on: next }, 'C’est mon prof')], { ...nuit, mode: 'pick', onBack: () => onboarding(0, d) });
  } else if (step === 2) {
    show([h('h1', {}, 'Tu es en quelle classe ?'), h('div', { cls: 'stack' }, CLASSES.map((c) => h('button', { cls: 'big', on: () => { store.s.profile = { name: d.name, avatar: d.avatar, cls: c, voice: 'rounded', rate: 1, muted: false }; store.save(); home(); say(`Enchanté ${d.name} ! Je suis ${teacherName()}, et je vais t’aider toute l’année. Choisis une matière.`, 'wave'); } }, c)))], { ...nuit, onBack: () => onboarding(1, d) });
  }
}

// ---- home, subject, chapter --------------------------------------------------
const GOALS = [1, 3, 5]; let cherche = '';
function confort() { const p = me() || {}; document.documentElement.dataset.texte = p.texte || 'normal'; document.documentElement.dataset.sous = p.sous === false ? 'non' : 'oui'; document.documentElement.dataset.calme = p.calme ? 'oui' : 'non'; document.documentElement.dataset.theme = p.theme === 'clair' ? 'clair' : 'sombre'; }
const ligne = (c, t, s) => h('button', { cls: 'row', on: () => chapter(c) }, ring(store.chapter(c)?.m), h('span', {}, h('b', {}, t), h('small', {}, s)), icone('chevron-right', 22));
function home() {
  const p = me(); confort(); Object.assign(voice.opt, { voice: p.voice, rate: p.rate, muted: p.muted, name: p.name, male: MALE.includes(p.avatar) }); const last = byKey(store.s.last); const w = weak()[0]; const st = store.streak(); const but = p.but || 3; const n = Math.min(store.today(), but);
  const cls = h('div', { cls: 'seg classe', role: 'group', 'aria-label': 'Classe' }, CLASSES.map((c) => h('button', { 'aria-pressed': c === p.cls ? 'true' : 'false', on: () => { p.cls = c; store.save(); home(); } }, c)));
  const sub = h('div', { cls: 'subs' }, Object.entries(SUBJECTS).map(([m, c]) => { const s = store.subject(list(m, p.cls)); const b = h('button', { cls: last?.m === m ? 'actif' : null, on: () => subject(m) }, icone(ICONS[m], 32), h('b', {}, m), h('span', {}, s.tested ? `Niveau ${s.m} sur 100` : `${s.total} chapitres`), h('i', {}, h('u', { style: `width:${s.m || 0}%` }))); b.style.setProperty('--c', c); return b; }));
  const voir = h('button', { cls: 'voir', 'aria-expanded': 'false', on: () => { const t = sub.classList.toggle('tout'); voir.setAttribute('aria-expanded', t ? 'true' : 'false'); voir.firstChild.textContent = t ? 'Voir moins' : 'Voir tout'; } }, h('span', {}, 'Voir tout'), icone('arrow-right', 20));
  const jour = h('div', { cls: 'jour' }, h('div', { cls: 'pts', role: 'img', 'aria-label': `${n} sur ${but}` }, Array.from({ length: but }, (_, i) => h('i', { cls: i < n ? 'f' : '' }, i < n ? icone('check', 18) : null))), h('p', {}, n >= but ? 'Objectif du jour atteint, bravo !' : `Objectif du jour : encore ${but - n} leçon${but - n > 1 ? 's' : ''} ou QCM`, st > 1 ? h('small', {}, `${st} jours de suite`) : null), icone(n >= but ? 'trophy' : 'target', 34));
  const suite = last ? h('button', { cls: 'suite', on: () => lesson(last) }, illustration(last.m), h('span', {}, h('span', { cls: 'k' }, icone('play', 18), store.chapter(last)?.done ? 'Revoir' : 'Continuer'), h('b', {}, last.t), h('small', {}, icone('book-open', 18), `${last.m}, ${last.n}`)), h('span', { cls: 'fl', 'aria-hidden': 'true' }, icone('chevron-right', 26))) : null; if (suite) suite.style.setProperty('--c', SUBJECTS[last.m] || '#1673c4');
  const res = h('div', { 'aria-live': 'polite' }); const normes = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const i = h('input', { type: 'search', placeholder: 'Chercher un chapitre, une notion…', 'aria-label': 'Chercher un chapitre' }); i.value = cherche;
  const find = () => { cherche = i.value; const q = normes(cherche.trim()); const R = q.length < 2 ? [] : bank.filter((c) => normes(c.t).includes(q) || (q.length > 3 && normes(c.c).includes(q))).sort((a, b) => normes(b.t).includes(q) - normes(a.t).includes(q) || b.n.startsWith(p.cls) - a.n.startsWith(p.cls)).slice(0, 8); rest.hidden = q.length >= 2; res.replaceChildren(...(q.length < 2 ? [] : R.length ? R.map((c) => ligne(c, c.t, `${c.m}, ${c.n}`)) : [h('p', {}, 'Aucun chapitre trouvé. Essaie un autre mot, ou demande à ton prof.')])); };
  const rest = h('div', {}, jour, suite, h('div', { cls: 'tete' }, h('h2', {}, h('span', { cls: 'trait' }, 'Matières')), voir), cls, sub, w ? [h('h2', {}, 'À revoir en premier'), ligne(w, w.t, `${w.m}, ${w.n}`)] : null); i.oninput = find;
  $('bulle').replaceChildren(h('b', {}, `Salut ${p.name} !`), last ? 'Prêt à reprendre un cours ?' : 'Prêt à commencer ?');
  show([h('div', { cls: 'salut' }, h('h1', {}, h('span', { cls: 'trait' }, 'Salut'), ` ${p.name}`), h('span', { cls: 'main', 'aria-hidden': 'true' }, '👋')), h('div', { cls: 'cherche' }, icone('search', 22), i), res, rest], { nav: 'home', theme: 'accueil' }); if (cherche) find();
  document.body.style.setProperty('--c', '#1673c4'); if (teacher && !voice.talking) stage.setAct('wave');
}
function subject(m) {
  color(m); const L = list(m, me().cls); const X = m === 'Informatique' ? bank.filter((c) => c.n === 'Choisir son langage') : []; const row = (c) => { const x = store.chapter(c); return h('button', { cls: 'row', on: () => chapter(c) }, ring(x?.m), h('span', {}, h('b', {}, c.t), h('small', {}, x?.m != null ? levelName(x.m) : x?.done ? 'Leçon vue, QCM à faire' : 'Nouveau')), icone('chevron-right', 22)); };
  show([h('div', { cls: 'salut' }, h('span', { cls: 'pastille', style: `--c:${SUBJECTS[m]}` }, icone(ICONS[m], 28)), h('h1', {}, m)), h('p', {}, `${me().cls}, ${L.length} chapitres`), L.map(row), X.length ? [h('h2', {}, 'Programmation : choisis ton langage'), X.map(row)] : null], { onBack: home, title: m, nav: 'home' });
}
function chapter(c) {
  color(c.m); store.seen(c); const x = store.chapter(c); const log = store.s.log.filter((l) => l.k === keyOf(c)).slice(-8);
  show([h('h1', {}, c.t), h('p', {}, `${c.m}, ${c.n}`), h('div', { cls: 'duo' }, h('button', { cls: 'go', on: () => lesson(c) }, icone('play', 22), h('span', {}, x?.done ? 'Revoir la leçon' : 'Commencer')), h('button', { cls: 'alt', on: () => quiz(c) }, icone('list-checks', 22), h('span', {}, 'Faire un QCM'))), ai.sample && !window.claude && !modelOf(c) ? h('button', { cls: 'lien', on: () => lesson(c, true) }, 'Leçon détaillée écrite par l’IA (essai)') : null,
    h('div', { cls: 'lvl' }, ring(x?.m), h('span', {}, h('b', {}, levelName(x?.m)), h('small', {}, x?.tries ? `${x.tries} QCM fait${x.tries > 1 ? 's' : ''}` : 'Fais un QCM pour connaître ton niveau')), log.length > 1 ? spark(log.map((l) => l.p)) : null),
    h('section', { cls: 'essentiel' }, h('h2', {}, h('span', { cls: 'trait' }, 'L’essentiel')), h('p', { cls: 'core' }, c.c)), h('button', { cls: 'row', on: () => chat(c) }, h('span', { cls: 'pastille' }, icone('message-circle', 24)), h('span', {}, h('b', {}, `Poser une question à ${teacherName()}`), h('small', {}, 'Sur ce chapitre ou autre chose')), icone('chevron-right', 22))], { onBack: () => (c.n === 'Choisir son langage' || c.n.startsWith(me().cls) ? subject(c.m) : home()), title: c.m, nav: 'home' });
}
function spark(v, w = 120, g = 44) { const n = 'http://www.w3.org/2000/svg'; const s = document.createElementNS(n, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${g}`); s.setAttribute('class', 'spark'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `Scores : ${v.join(', ')}`); const X = (i) => 6 + i * (w - 12) / Math.max(1, v.length - 1); const Y = (q) => g - 6 - q / 100 * (g - 12); const l = document.createElementNS(n, 'polyline'); l.setAttribute('points', v.map((q, i) => `${X(i)},${Y(q)}`).join(' ')); const c = document.createElementNS(n, 'circle'); c.setAttribute('cx', X(v.length - 1)); c.setAttribute('cy', Y(v[v.length - 1])); c.setAttribute('r', 5); s.append(l, c); return s; }

// ---- a run: one lesson being played ------------------------------------------
class Run { constructor() { this.on = true; this.ctl = new AbortController(); this.ends = new Set(); } cancel() { this.on = false; this.ctl.abort(); this.ends.forEach((f) => f()); } wait(p) { return new Promise((r, x) => { const f = () => x(Run.STOP); this.ends.add(f); Promise.resolve(p).then((v) => { this.ends.delete(f); if (this.on) r(v); }); }); } sleep(s) { return this.wait(new Promise((r) => { let left = s; const tick = () => { if (!this.on) return; if (!voice.paused) left -= 0.1; if (left <= 0) r(); else setTimeout(tick, 100); }; tick(); })); } }
Run.STOP = Symbol('stop');
function quizBox(q, done) { // shared by lessons and quizzes
  const ord = q.o.map((t, i) => [Math.random(), t, i]).sort((a, b) => a[0] - b[0]); const why = h('p', { cls: 'why', hidden: true }); const o = h('div', { cls: 'ans' }, ord.map(([, t, i]) => h('button', { 'data-i': String(i), on: (e) => { o.querySelectorAll('button').forEach((b) => { b.disabled = true; if (+b.dataset.i === q.a) b.className = 'good'; }); const ok = i === q.a; if (!ok) e.currentTarget.className = 'bad'; why.hidden = false; why.textContent = q.why || ''; done(ok, box); } }, t))); const box = h('div', { cls: 'q' }, h('h2', {}, nb(q.q)), o, why); return box;
}
const YES = ['Exact, bien joué !', 'Oui, c’est ça !', 'Parfait !', 'Bravo, tu as compris !']; const pick = (a) => a[Math.floor(Math.random() * a.length)];
const nb = (t) => t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
function pauseLabel(p) { $('pause').replaceChildren(icone(p ? 'play' : 'pause', 20), h('span', {}, p ? 'Reprendre' : 'Pause')); }
function caption(t) { $('cap').textContent = nb(t); }

async function lesson(c, parIA = false) {
  stopAll(); color(c.m); const r = new Run(); run = r; document.body.className = 'lesson'; $('bulle').replaceChildren(); stage.mode = 'lesson'; stage.clear(); $('back').hidden = false; back = () => chapter(c); $('title').textContent = c.t; $('ask').replaceChildren(); pauseLabel(false); $('lost').hidden = !ai.sample; $('prog').style.width = '2%'; $('part').hidden = true;
  const q = []; let closed = false; let failed = null; let wake = () => {}; let total = 5; const push = (S) => { q.push(...S); wake(); }; const M = modelOf(c); let plan = M; let mode = M ? 'model' : ai.sample && (window.claude || parIA) ? 'ai' : 'plain'; ai.unread = 0; let given = 0;
  const open = (p) => { plan = p; total = p.parts.length; push(opening(c, about(c), p)); };
  if (mode === 'model') { open(M); modelParts(M).forEach(push); closed = true; } else if (mode === 'ai') ai.lesson(c, about(c), { onPlan: (p) => { if (r.on) open(p); }, onPart: (i, S) => { given += 1; if (r.on) push(S); } }, r.ctl.signal).catch((e) => { failed = e; }).finally(() => { closed = true; wake(); }); else { push(plainLesson(c)); closed = true; }
  let cur = null; let good = 0; let asked = 0; let seen = -1; let inPart = 0;
  let extra = null; $('lost').onclick = async () => { if (!cur || $('lost').disabled) return; $('lost').disabled = true; const t = cur.say; extra = ai.simpler(t, c, about(c), plan); voice.stop(); stage.setAct('think'); caption('D’accord, je te le dis autrement…'); await extra; $('lost').disabled = false; };
  let told = ''; let enQuiz = false;
  $('askme').disabled = true; $('askme').onclick = () => {
    if (!cur || extra || $('askme').disabled) return; $('askme').disabled = true; $('lost').disabled = true; const s0 = cur; const avant = [...$('ask').childNodes]; let fini; if (!enQuiz) extra = new Promise((res) => { fini = res; }); voice.stop(); stage.setAct('think');
    const box = h('div', { cls: 'q' }); const fin = () => { voice.stop(); $('ask').replaceChildren(...(enQuiz ? avant : [])); $('askme').disabled = false; $('lost').disabled = false; caption(s0.say); fini?.({ say: `On reprend. ${s0.say}`, act: s0.act || 'explain' }); };
    const rep = h('p', { cls: 'why', hidden: true, 'aria-live': 'polite' }); const i = h('input', { 'aria-label': 'Ta question', placeholder: 'Ta question', maxlength: '300', autocomplete: 'off' }); const b = h('button', { cls: 'go', type: 'submit' }, 'Demander');
    const f = h('form', { cls: 'ask' }, i, micro(i, () => f.requestSubmit()), b); f.onsubmit = async (e) => { e.preventDefault(); const q = i.value.trim(); if (!q || b.disabled) return; b.disabled = true; rep.hidden = false; rep.textContent = 'Je réfléchis…'; rep.classList.add('pense'); stage.setAct('think'); let a; try { a = ai.sample ? await ai.ask(q, c, about(c), plan, told, r.ctl.signal) : null; } catch { a = null; } if (!r.on) return; if (!a) { const t = reponseCours(q, c); a = { say: t, act: 'explain' }; } stage.apply(a); rep.classList.remove('pense'); rep.textContent = a.say; i.value = ''; b.disabled = false; voice.speak(a.say); };
    box.append(h('h2', {}, `Pose ta question à ${teacherName()}`), f, rep, h('button', { cls: 'alt', type: 'button', on: fin }, 'Reprendre la leçon')); $('ask').replaceChildren(box); i.focus();
  };
  const play = async (s) => { if (!$('ask').childNodes.length) $('askme').disabled = false; told += ` ${s.say}`; cur = s; stage.apply(s); caption(s.say); await r.wait(Promise.all([voice.speak(s.say), r.sleep(Math.min(5, 1.4 + (s.board?.length || 0) * 1.1)).catch(() => {})])); while (extra) { const e = await r.wait(extra); extra = null; if (e) { delete e.prop; delete e.env; delete e.clear; stage.apply(e); caption(e.say); await r.wait(voice.speak(e.say)); } } await r.sleep(0.45); };
  const ask = async (s) => { if (!s.quiz) return; asked += 1; enQuiz = true; const ok = await r.wait(new Promise((res) => { $('ask').replaceChildren(quizBox(s.quiz, (v) => res(v))); if (!s.say.includes('?')) voice.speak(s.quiz.q); })); enQuiz = false; if (ok) { good += 1; stage.celebrate(); caption(s.quiz.why || 'Exact !'); await r.wait(voice.speak(`${pick(YES)} ${s.quiz.why || ''}`)); } else { stage.setAct('explain'); const t = `Pas tout à fait, on regarde ensemble. La bonne réponse est : ${s.quiz.o[s.quiz.a]}. ${s.quiz.why || ''}`; caption(t); await r.wait(voice.speak(t)); if (ai.sample) { caption('Je te le montre autrement avant de continuer…'); const e = await r.wait(ai.simpler(`${s.quiz.q} Réponse : ${s.quiz.o[s.quiz.a]}. ${s.quiz.why}`, c, about(c), plan)); if (e) { delete e.prop; delete e.env; delete e.clear; stage.apply(e); caption(e.say); await r.wait(voice.speak(e.say)); } } } $('ask').replaceChildren(); };
  try {
    if (keyOf(c) === 'Maths/Première/Fonction exponentielle') { await fly(r); q.shift(); }
    for (;;) {
      if (!q.length) { if (closed) break; stage.setAct('think'); caption(!plan ? `Je prépare ta leçon : ${c.t}. Je cherche le meilleur exemple…` : 'J’écris et je relis la suite, un instant…'); await r.wait(new Promise((w) => { wake = w; })); continue; }
      const s = q.shift(); if (s.pt != null && s.pt !== seen) { seen = s.pt; inPart = 0; $('part').hidden = false; $('part').textContent = `Étape ${s.pt + 1} sur ${total} : ${plan.parts[s.pt].t}`; } inPart += 1;
      $('prog').style.width = `${seen < 0 ? 3 : Math.min(98, (seen + Math.min(0.95, inPart / 7)) / total * 100)}%`; await play(s); await ask(s);
    }
    if (failed && given < total) { caption(aiMessage(failed)); await r.sleep(3.5); $('part').hidden = true; for (const s of plainLesson(c)) { await play(s); await ask(s); } }
    $('prog').style.width = '100%'; store.lessonDone(c); r.on = false; run = null; end(c, good, asked, ai.unread);
  } catch (e) { if (e !== Run.STOP) { console.error(e); chapter(c); } }
}
function end(c, good, asked, unread) { show([h('h1', {}, 'Leçon terminée'), h('p', {}, asked ? `${good} bonne${good > 1 ? 's' : ''} réponse${good > 1 ? 's' : ''} sur ${asked} pendant la leçon.` : c.t), unread ? notice('Une partie de cette leçon n’a pas pu être relue par l’IA de contrôle. Vérifie les points importants avec ton cours.') : null, h('div', { cls: 'duo' }, h('button', { cls: 'go', on: () => quiz(c) }, 'Faire un QCM'), h('button', { cls: 'alt', on: () => chapter(c) }, 'Retour au chapitre'))], { onBack: () => chapter(c), title: c.m, nav: 'home' }); color(c.m); stage.celebrate(); say(`Bravo ${me().name} ! On vérifie avec un petit QCM ?`); }
async function fly(r) { flight = new ExponentialLesson(new THREE.Scene(), teacher, camera); camera.fov = camera.aspect < 1 ? 46 : 38; camera.updateProjectionMatrix(); for (let i = 0; i < 8; i += 1) { flight.start(i); caption(TEXT.fr[i]); $('prog').style.width = `${(i + 1) * 2}%`; await r.wait(Promise.all([voice.speak(TEXT.fr[i]), r.sleep(flight.minTime).catch(() => {})])); } endFlight(); }
function endFlight() { flight = null; $('hud').hidden = true; camera.fov = 36; camera.updateProjectionMatrix(); teacher.root.rotation.set(0, 0, 0); stage.setTeacher(teacher); stage.snap = true; }
const aiMessage = (e) => ({ not_granted: 'L’IA n’est pas autorisée sur cette page. On continue avec le résumé du cours.', rate_limited: 'L’IA est très demandée en ce moment. On continue avec le résumé du cours.' }[e?.code] || 'L’IA ne répond pas. On continue avec le résumé du cours.');

// ---- quiz ---------------------------------------------------------------------
async function quiz(c) {
  const box = h('div', {}, h('h1', {}, 'QCM'), h('p', { cls: 'load' }, ai.sample ? `${teacherName()} écrit 5 questions pour ton niveau…` : 'Je prépare tes questions…')); show(box, { onBack: () => chapter(c), title: c.t, nav: 'home' }); color(c.m); const r = new Run(); run = r; stage.setAct('think'); let Q; let info = null;
  try { if (ai.sample) { try { Q = await r.wait(ai.quiz(c, about(c), r.ctl.signal, () => { const l = box.querySelector('.load'); if (l) l.textContent = 'Je vérifie chaque réponse…'; }).catch((e) => ({ e }))); if (Q.e) { info = aiMessage(Q.e).replace('le résumé du cours', 'les questions enregistrées'); Q = null; } else if (Q.length < 5) { const own = plainQuiz(c, bank); Q = [...Q, ...own.slice(0, 1), ...own.slice(1)].slice(0, 5); } } catch (e) { if (e === Run.STOP) throw e; } } if (!Q) Q = plainQuiz(c, bank); let good = 0; const miss = [];
    for (let i = 0; i < Q.length; i += 1) {
      const q = Q[i]; let answered; const wait = new Promise((res) => { answered = res; }); const bar = h('div', { cls: 'steps', role: 'img', 'aria-label': `Question ${i + 1} sur ${Q.length}` }, Q.map((_, j) => h('i', { cls: j < i ? 'f' : j === i ? 'n' : '' }))); const nx = h('button', { cls: 'go', hidden: true }, i + 1 < Q.length ? 'Question suivante' : 'Voir mon résultat'); const go = new Promise((res) => { nx.onclick = res; });
      box.replaceChildren(...[bar, info && !i ? notice(info) : null, quizBox(q, (ok) => answered(ok)), nx].filter(Boolean)); $('panel').scrollTop = 0; stage.setAct('explain'); voice.speak(q.q);
      const ok = await r.wait(wait); voice.stop(); if (ok) { good += 1; stage.celebrate(); say(pick(YES)); } else { miss.push(q.n); stage.setAct('shock'); say(`Non. ${q.why || ''}`); } nx.hidden = false; nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await r.wait(go); voice.stop();
    }
    const s = store.quizDone(c, good, Q.length, miss); run = null; const d = s.before == null ? null : s.m - s.before; const line = good === Q.length ? 'Sans faute !' : good >= Q.length * 0.6 ? 'Bien, tu tiens le bon bout.' : 'On va reprendre ça ensemble.';
    show([h('h1', {}, `${good} sur ${Q.length}`), h('p', {}, line), h('div', { cls: 'lvl' }, ring(s.m), h('span', {}, h('b', {}, levelName(s.m)), h('small', {}, d == null ? 'Ton premier niveau sur ce chapitre' : d > 0 ? `${d} points de plus qu’avant` : d < 0 ? `${-d} points de moins qu’avant` : 'Même niveau qu’avant'))), miss.filter(Boolean).length ? [h('h2', {}, 'À retravailler'), h('ul', {}, [...new Set(miss.filter(Boolean))].map((x) => h('li', {}, x)))] : null, h('div', { cls: 'duo' }, h('button', { cls: 'go', on: () => (good < Q.length * 0.6 ? lesson(c) : quiz(c)) }, good < Q.length * 0.6 ? 'Revoir la leçon' : 'Un autre QCM'), h('button', { cls: 'alt', on: () => chapter(c) }, 'Retour au chapitre'))], { onBack: () => chapter(c), title: c.t, nav: 'home' }); color(c.m);
    if (good >= Q.length * 0.6) stage.celebrate(); else stage.setAct('think'); say(`${good} sur ${Q.length}. ${line}`);
  } catch (e) { if (e !== Run.STOP) { console.error(e); chapter(c); } }
}

// ---- assistant ------------------------------------------------------------------
const turns = []; let mic = null;
// Ce que l'assistant doit savoir de l'application et de la classe de l'élève.
const sommaire = () => Object.keys(SUBJECTS).map((m) => `${m} : ${list(m, me().cls).map((x) => x.t).join(', ')}`).join('\n');
// Réponse tirée de nos cours quand l'IA n'est pas là.
function reponseCours(q, c) { const f = findCourse(q, bank, c, me().cls); return f ? `${f.t}. Voici le résumé du cours, point par point. ${f.c}` : 'Je n’ai pas trouvé ce sujet dans mes cours. Essaie avec le nom du chapitre.'; }
// Dicter sa question, avec le micro du navigateur.
function micro(input, send) {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; const b = h('button', { type: 'button', cls: 'mic', 'aria-pressed': 'false' }, 'Parler'); if (!R || window.claude) { b.hidden = true; return b; } let rec = null;
  b.onclick = () => { if (rec) { rec.stop(); return; } voice.stop(); rec = new R(); rec.lang = window.LANGUE === 'en' ? 'en-US' : 'fr-FR'; rec.interimResults = true; let ok = false; rec.onresult = (e) => { input.value = [...e.results].map((x) => x[0].transcript).join(' ').trim(); ok = e.results[e.results.length - 1].isFinal; }; rec.onerror = (e) => { if (e.error === 'not-allowed') input.placeholder = 'Autorise le micro pour parler'; }; rec.onend = () => { rec = null; b.textContent = 'Parler'; b.setAttribute('aria-pressed', 'false'); if (ok && input.value) send(); }; rec.start(); b.textContent = 'J’écoute…'; b.setAttribute('aria-pressed', 'true'); };
  return b;
}
function chat(c) {
  const log = h('div', { cls: 'log', 'aria-live': 'polite' }); const add = (who, t) => { const b = h('p', { cls: who }, t); log.append(b); $('panel').scrollTop = 1e6; return b; }; const i = h('input', { id: 'msg', placeholder: 'Écris ta question', 'aria-label': 'Ta question', autocomplete: 'off', maxlength: '600' }); const b = h('button', { cls: 'go', type: 'submit' }, icone('send', 20), h('span', {}, 'Envoyer')); const m = h('button', { type: 'button', hidden: true, cls: 'mic' }, 'Parler');
  const send = async (t) => { t = t.trim(); if (!t || b.disabled) return; i.value = ''; b.disabled = true; document.querySelector('.ideas')?.remove(); add('you', t); turns.push({ role: 'user', content: t }); const a = add('prof', 'Je réfléchis…'); a.classList.add('pense'); stage.setAct('think'); voice.stop(); if (!ai.sample) { const r = reponseCours(t, c); turns.push({ role: 'assistant', content: r }); a.classList.remove('pense'); a.textContent = r; say(r, 'explain'); b.disabled = false; return; } try { const refs = findCourses(t, bank, c, me().cls); const r = await ai.chat(turns, { ...about(c), refs, sommaire: sommaire() }, c, (x) => { a.classList.remove('pense'); a.textContent = x; $('panel').scrollTop = 1e6; }, undefined); a.classList.remove('pense'); turns.push({ role: 'assistant', content: r }); a.textContent = r; const lien = refs[0]; if (lien && lien !== c) a.after(h('button', { cls: 'lien', on: () => chapter(lien) }, `Ouvrir le chapitre « ${lien.t} »`)); if (a.isConnected) say(r, 'explain'); } catch (e) { turns.pop(); a.classList.remove('pense'); a.textContent = e?.code === 'rate_limited' ? 'Trop de questions d’un coup. Réessaie dans une minute.' : 'Je n’arrive pas à répondre pour l’instant. Réessaie.'; } b.disabled = false; };
  const f = h('form', { cls: 'ask' }, i, m, micro(i, () => send(i.value)), b); f.onsubmit = (e) => { e.preventDefault(); send(i.value); }; const ideas = c ? ['Explique-moi avec un exemple', 'À quoi ça sert dans la vie ?', 'Donne-moi un exercice'] : ['Fais-moi un planning de révision', 'Par quoi je commence ?', 'Donne-moi une astuce pour mémoriser'];
  show([h('h1', {}, `Parle à ${teacherName()}`), ai.sample ? null : notice('L’IA n’est pas disponible pour l’instant. Je te réponds avec le résumé de mes cours.'), log, !turns.length ? h('div', { cls: 'ideas' }, (ai.sample ? ideas : c ? ['Explique-moi ce chapitre'] : ['C’est quoi une dérivée ?', 'La photosynthèse', 'La Première Guerre mondiale']).map((t) => h('button', { on: (e) => { e.currentTarget.parentNode.remove(); send(t); } }, t))) : null, f], { nav: 'chat', onBack: c ? () => chapter(c) : null, title: c?.t }); turns.forEach((t) => add(t.role === 'user' ? 'you' : 'prof', t.content));
  if (mic) { m.hidden = false; let live = false; const base = { t: '' }; mic.onState?.(({ state }) => { live = state === 'listening'; m.textContent = live ? 'J’écoute…' : 'Parler'; m.setAttribute('aria-pressed', live ? 'true' : 'false'); }); mic.onPartial?.(({ text }) => { i.value = `${base.t} ${text}`.trim(); }); mic.onFinal?.(({ text }) => { base.t = `${base.t} ${text}`.trim(); i.value = base.t; }); m.onclick = () => { if (live) { mic.stop().then(() => { send(i.value); base.t = ''; }).catch(() => {}); } else { voice.stop(); base.t = ''; mic.start().catch((e) => { if (e?.code === 'not_granted') m.hidden = true; }); } }; }
}

// ---- progress and settings ---------------------------------------------------------
function progress() {
  const L = store.s.log; const avg = L.length ? Math.round(L.slice(-10).reduce((a, l) => a + l.p, 0) / Math.min(10, L.length)) : null; const W = weak().slice(0, 5);
  show([h('h1', {}, 'Ma progression'), L.length ? [h('div', { cls: 'nums' }, h('p', {}, h('b', {}, `${avg} %`), 'de réussite récente'), h('p', {}, h('b', {}, String(L.length)), L.length > 1 ? 'QCM faits' : 'QCM fait'), h('p', {}, h('b', {}, String(store.streak())), store.streak() > 1 ? 'jours de suite' : 'jour de suite')), L.length > 1 ? h('div', { cls: 'chart' }, h('h2', {}, 'Tes scores, QCM après QCM'), spark(L.slice(-30).map((l) => l.p), 320, 120)) : null] : h('p', {}, 'Fais un premier QCM et ton niveau apparaîtra ici.'),
    CLASSES.filter((k) => k === me().cls).map((k) => [h('h2', {}, `Niveau en ${k.toLowerCase()}`), Object.entries(SUBJECTS).map(([m, c]) => { const s = store.subject(list(m, k)); return h('button', { cls: 'lv', on: () => subject(m), style: `--c:${c}` }, h('b', {}, m), h('i', {}, h('u', { style: `width:${s.m || 0}%` })), h('span', {}, s.m == null ? 'non évalué' : `${s.m} sur 100`)); })]),
    W.length ? [h('h2', {}, 'À travailler en priorité'), W.map((c) => h('button', { cls: 'row', on: () => chapter(c) }, ring(store.chapter(c).m), h('span', {}, h('b', {}, c.t), h('small', {}, store.misses(c) || `${c.m}, ${c.n}`))))] : null], { nav: 'stats' });
}
function settings() {
  const p = me(); const set = (k, v) => { p[k] = v; voice.opt[k] = v; store.save(); confort(); }; const seg = (opts, cur, on) => { const g = h('div', { cls: 'seg wrap', role: 'group' }, opts.map(([v, t]) => h('button', { 'aria-pressed': v === cur ? 'true' : 'false', on: (e) => { g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget ? 'true' : 'false')); on(v); } }, t))); return g; }; const test = () => say(`Salut ${p.name}, c’est ${teacherName()}. Est-ce que ma voix te plaît ?`, 'wave');
  const bloc = (t, ...x) => h('section', { cls: 'bloc' }, h('h2', {}, t), ...x); const champ = (t, e) => [h('h3', {}, t), e]; const deuxFois = (t, t2, f) => { let sur = false; const b = h('button', { cls: 'alt', on: async () => { if (!sur) { sur = true; b.textContent = t2; return; } b.disabled = true; try { await f(); } catch (e) { b.disabled = false; b.textContent = e.message; sur = false; } } }, t); return b; };
  const nom = h('input', { maxlength: '24', autocomplete: 'given-name', 'aria-label': 'Ton prénom' }); nom.value = p.name; nom.onchange = () => { if (nom.value.trim()) set('name', nom.value.trim()); else nom.value = p.name; };
  const V = voice.list(); const voix = h('div', {}); const dessineVoix = () => voix.replaceChildren(seg(V.map((v) => [v.id, v.name]), voice.current()?.id, (v) => { set('voice', v); test(); })); dessineVoix();
  const moi = compte.user ? [h('p', {}, 'Connecté : ', h('b', {}, compte.nom), '. Tes progrès te suivent sur tous tes appareils.'), h('button', { cls: 'alt', on: async () => { await store.detach(); await compte.sortir(); has.account = false; turns.length = 0; welcome(); } }, 'Me déconnecter')] : [h('p', {}, has.account ? 'Tes progrès sont enregistrés dans ton compte Claude.' : 'Tes progrès sont enregistrés sur cet appareil seulement.'), compte.sb ? h('div', { cls: 'duo' }, h('button', { cls: 'go', on: () => acces('creer', settings) }, 'Créer un compte'), h('button', { cls: 'alt', on: () => acces('entrer', settings) }, 'Me connecter')) : null];
  const hors = h('div', {}); const v = voice.current(); const urls = [`avatars/${p.avatar}.glb`, 'voix/index.json', ...[...(v?.keys || [])].map((k) => `voix/${v.dir}/${k}.mp3`)];
  const dessineHors = async () => { if (!pwa.actif) return; const reste = await manquants(urls); const b = h('button', { cls: 'alt', disabled: reste === 0, on: async () => { b.disabled = true; const ok = await garder(urls, (a, t) => { b.textContent = `Téléchargement : ${Math.round(a / t * 100)} %`; }).catch(() => false); if (ok) dessineHors(); else { b.disabled = false; b.textContent = 'Interrompu. Reprendre le téléchargement'; } } }, reste ? 'Télécharger les cours pour les écouter sans Internet' : 'Cours disponibles sans Internet'); hors.replaceChildren(b); };
  const inst = h('div', {}); const dessineInst = () => inst.replaceChildren(...(pwa.installed ? [h('p', {}, 'L’application est installée.')] : pwa.prompt ? [h('button', { cls: 'go', on: installer }, 'Installer l’application')] : pwa.ios ? [h('p', {}, 'Dans Safari, touche Partager puis « Sur l’écran d’accueil ».')] : [h('p', {}, 'Dans le menu de ton navigateur, choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».')])); pwa.onChange = () => { if (inst.isConnected) { dessineInst(); dessineHors(); } }; dessineInst(); dessineHors();
  show([h('h1', {}, 'Réglages'),
    bloc('Mon compte', ...moi),
    bloc('Mon profil', champ('Prénom', nom), champ('Classe', seg(CLASSES.map((c) => [c, c]), p.cls, (x) => { p.cls = x; store.save(); })), champ('Objectif par jour', seg(GOALS.map((g) => [g, g === 1 ? '1 leçon ou QCM' : `${g} leçons ou QCM`]), p.but || 3, (x) => set('but', x)))),
    bloc('Mon prof', h('div', { cls: 'faces' }, AVATARS.map((a) => h('button', { 'aria-pressed': a.id === p.avatar ? 'true' : 'false', on: (e) => { p.avatar = a.id; p.voice = 'rounded'; voice.opt.voice = p.voice; voice.opt.male = MALE.includes(a.id); store.save(); e.currentTarget.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget ? 'true' : 'false')); dessineVoix(); setAvatar(a.id); } }, h('img', { src: `avatars/${a.id}.jpg`, alt: '', loading: 'lazy' }), h('b', {}, a.name))))),
    bloc('Voix et son', champ('Voix du prof', voix), champ('Vitesse', seg([[0.85, 'Lente'], [1, 'Normale'], [1.2, 'Rapide']], p.rate, (x) => { set('rate', x); test(); })), champ('Son', seg([[false, 'Activé'], [true, 'Coupé']], p.muted, (x) => { set('muted', x); voice.stop(); })), h('button', { cls: 'alt', on: test }, 'Écouter la voix')),
    bloc('Confort', champ('Taille du texte', seg([['normal', 'Normale'], ['grand', 'Grande'], ['max', 'Très grande']], p.texte || 'normal', (x) => set('texte', x))), champ('Texte de ce que dit le prof', seg([[true, 'Affiché'], [false, 'Caché']], p.sous !== false, (x) => set('sous', x))), champ('Apparence', seg([['sombre', [icone('moon', 20), ' Sombre']], ['clair', [icone('sun', 20), ' Clair']]], p.theme === 'clair' ? 'clair' : 'sombre', (x) => set('theme', x))), champ('Animations de l’interface', seg([[false, 'Normales'], [true, 'Réduites']], !!p.calme, (x) => set('calme', x)))),
    window.claude ? null : bloc('Application', inst, hors),
    bloc('Mes données', deuxFois('Effacer mes progrès', 'Appuie encore pour tout effacer', () => { store.wipe(); turns.length = 0; onboarding(); }), compte.user ? deuxFois('Supprimer mon compte', 'Appuie encore : le compte sera supprimé pour toujours', async () => { await compte.supprimer(); clearTimeout(store.timer); store.remote = null; await store.detach(); has.account = false; welcome(); }) : null),
    h('p', { cls: 'cred' }, 'Personnages : modèles VRoid par pixiv (CC0 et licence AvatarSample). Voix enregistrées avec Pocket TTS de Kyutai (CC BY 4.0). Ce sont des voix de synthèse. L’essentiel de chaque chapitre est relu. Les réponses, leçons et QCM écrits par l’IA peuvent contenir des erreurs : vérifie un point important avec ton cours.')], { nav: 'set' });
}

// ---- start ---------------------------------------------------------------------------
$('back').prepend(icone('arrow-left', 20)); [['home', 'graduation-cap'], ['chat', 'bot'], ['stats', 'chart-column'], ['set', 'settings']].forEach(([k, n]) => { const b = document.querySelector(`#tabs [data-go=${k}]`); b.prepend(icone(n, 24)); }); [['askme', 'hand'], ['lost', 'circle-help'], ['skip', 'skip-forward']].forEach(([k, n]) => { $(k).replaceChildren(icone(n, 20), h('span', {}, $(k).textContent)); }); pauseLabel(false);
$('back').onclick = () => back?.(); document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => ({ home, chat: () => chat(null), stats: progress, set: settings })[b.dataset.go](); });
$('pause').onclick = () => { const p = !voice.paused; voice.pause(p); pauseLabel(p); }; $('skip').onclick = () => voice.stop();
addEventListener('keydown', (e) => { if (document.body.className === 'lesson' && e.key === ' ' && e.target === document.body) { e.preventDefault(); $('pause').click(); } });
(async () => {
  let last = performance.now(); if (!window.TEST) renderer.setAnimationLoop((t) => { frame(Math.min((t - last) / 1000, 0.1)); last = t; });
  document.fonts.load('700 60px Grandstander').then(() => { stage.board.dirty = true; }).catch(() => {}); bank = await (await fetch('programme.json')).json();
  voice.connect().then((v) => { has.voice = v; voice.listen(); }); window.claude?.use?.('dictation').then((d) => { mic = d; }).catch(() => {}); startPwa(); confort();
  const known = !!me(); if (known) goHome(); const slow = new Promise((r) => { setTimeout(r, 6000, false); });
  if (window.claude) { const acc = store.connect().then((v) => { has.account = v; return v; }); if (!known) await Promise.race([acc, slow]); } else if (await compte.start()) { const acc = store.attach(compte.doc(), compte.user.id, false); has.account = true; await Promise.race([acc, slow]); if (known && me() && !document.body.classList.contains('lesson')) home(); }
  ai.connect(() => iaServeur(compte)).then((v) => { has.ai = v; });
  if (!known || !me()) { if (me() || compte.user || !compte.sb) goHome(); else welcome(); }
  const vue = new URLSearchParams(location.search).get('ouvrir'); if (me() && vue) { ({ chat: () => chat(null), stats: progress })[vue]?.(); }
})().catch((e) => { console.error(e); $('panel').textContent = 'L’application n’a pas pu démarrer. Recharge la page.'; });
window.app = { frame, render: (c) => renderer.render(stage.scene, c), props: PROP_NAMES, stage, voice, store, ai, setAvatar, get teacher() { return teacher; }, get bank() { return bank; }, go: { home, subject, chapter, lesson, quiz, chat, progress, settings }, set has(v) { has = v; } };
