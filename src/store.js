// The pupil's account: profile, level on each chapter, history.
// Saved on the device at once, and in the private space of the signed-in person when there is one.
const KEY = 'zerda-1'; const EMPTY = () => ({ v: 1, at: 0, profile: null, ch: {}, log: [], miss: [] });
export const keyOf = (c) => c.k || [c.m, c.n, c.t].join('/'); // same key in both languages
export class Store {
  constructor() { this.s = EMPTY(); this.remote = null; this.ready = false; try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.v === 1) this.s = { ...EMPTY(), ...x }; } catch { /* private mode */ } }
  async connect() {
    try {
      const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); const id = await user?.id?.(); if (!db || !id) return false;
      const doc = db.doc(`data/users/${id}/state`); const snap = await doc.get(); if (snap.metadata?.fromCache && !snap.exists) return false;
      if (snap.exists) { const r = structuredClone(snap.data()); if (r?.v === 1 && (r.at || 0) >= (this.s.at || 0)) { this.s = { ...EMPTY(), ...r }; this.local(); } }
      this.remote = doc; if (this.s.at && (!snap.exists || snap.data().at !== this.s.at)) this.push(); return true;
    } catch { return false; }
  }
  // Connexion à un compte : ses progrès l'emportent, sinon ceux de l'appareil y sont copiés.
  async attach(doc, uid, choisi) {
    if (this.s.uid && this.s.uid !== uid) this.s = EMPTY();
    try {
      const snap = await doc.get(); if (snap.exists) { const r = snap.data(); if (r?.v === 1 && (choisi || (r.at || 0) >= (this.s.at || 0))) this.s = { ...EMPTY(), ...r }; }
      this.s.uid = uid; this.local(); this.remote = doc; if (this.s.at && (!snap.exists || snap.data().at !== this.s.at)) this.push(); return true;
    } catch { if (this.s.uid !== uid && choisi) this.s = { ...EMPTY(), uid }; this.remote = doc; return false; }
  }
  async detach() { clearTimeout(this.timer); await this.push(); this.remote = null; this.s = EMPTY(); this.local(); }
  local() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch { /* private mode */ } }
  save() { this.s.at = Date.now(); this.local(); clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 700); }
  async push() { if (!this.remote) return; if (this.busy) { this.again = true; return; } this.busy = true; try { await this.remote.set(structuredClone(this.s)); this.synced = true; } catch { this.synced = false; } this.busy = false; if (this.again) { this.again = false; this.push(); } }
  get me() { return this.s.profile; }
  chapter(c) { return this.s.ch[keyOf(c)] || null; }
  seen(c) { const k = keyOf(c); this.s.ch[k] = { ...this.s.ch[k], seen: Date.now() }; this.s.last = k; this.save(); }
  lessonDone(c) { const k = keyOf(c); const x = this.s.ch[k] || {}; this.s.ch[k] = { ...x, done: (x.done || 0) + 1 }; const j = new Date().toDateString(); this.s.jour = { j, n: (this.s.jour?.j === j ? this.s.jour.n : 0) + 1 }; this.save(); }
  quizDone(c, good, total, misses) {
    const k = keyOf(c); const x = this.s.ch[k] || {}; const p = Math.round(good / total * 100); const before = x.m ?? null; const m = before == null ? p : Math.round(before * 0.45 + p * 0.55);
    this.s.ch[k] = { ...x, m, tries: (x.tries || 0) + 1 }; this.s.log = [...this.s.log, { d: Date.now(), k, p }].slice(-400); this.s.miss = [...this.s.miss.filter((q) => q.k !== k || before == null || p < 100), ...misses.filter(Boolean).map((n) => ({ k, n }))].slice(-120); this.save(); return { before, m, p };
  }
  misses(c) { const k = keyOf(c); return [...new Set(this.s.miss.filter((q) => q.k === k).map((q) => q.n))].slice(-4).join(', '); }
  subject(list) { const v = list.map((c) => this.chapter(c)?.m).filter((x) => x != null); return { tested: v.length, total: list.length, m: v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null }; }
  streak() { const d = new Set(this.s.log.map((l) => new Date(l.d).toDateString())); let n = 0; const t = new Date(); if (!d.has(t.toDateString())) t.setDate(t.getDate() - 1); while (d.has(t.toDateString())) { n += 1; t.setDate(t.getDate() - 1); } return n; }
  wipe() { const { uid } = this.s; this.s = { ...EMPTY(), ...(uid ? { uid } : {}) }; this.save(); }
  // Objectif du jour : leçons finies et QCM faits.
  today() { const j = new Date().toDateString(); return this.s.log.filter((l) => new Date(l.d).toDateString() === j).length + (this.s.jour?.j === j ? this.s.jour.n : 0); }
}
export const levelName = (m) => (m == null ? 'Pas encore évalué' : m < 40 ? 'À revoir' : m < 75 ? 'En progrès' : 'Maîtrisé');
