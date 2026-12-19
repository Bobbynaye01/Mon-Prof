// The teacher's voice, best one first: Claude's natural voice when the host offers it,
// recorded sentences (public/voix) or the local voice server (npm run voix), then the device voice.
// Keeps the same rhythm in silence if sound is off.
import { SERVEUR_VOIX } from './config.js';
import { LANG, tr } from './lang.js';
import { speakable, breaths, soundKey, withoutName } from './speech.js';

const CLAUDE = [{ id: 'rounded', name: 'Ronde' }, { id: 'buttery', name: 'Veloutée' }, { id: 'airy', name: 'Aérienne' }, { id: 'glassy', name: 'Claire' }];
const DEVICE = { id: 'device', name: 'Voix de l’appareil' };
export const LIVE = SERVEUR_VOIX || 'http://localhost:5174';
const read = async (url, ms) => { try { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); const r = await fetch(url, { signal: c.signal }); clearTimeout(t); return r.ok ? await r.json() : null; } catch { return null; } };

export class Voice {
  constructor() { this.tts = null; this.files = []; this.opt = { voice: 'rounded', rate: 1, muted: false }; this.line = null; }
  async connect() {
    const local = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname);
    const [tts, kept, live] = await Promise.all([Promise.resolve(window.claude?.use?.('tts')).catch(() => null), read('voix/index.json', 8000), !window.claude && (local || SERVEUR_VOIX) ? read(`${LIVE}/voix`, local ? 1500 : 5000) : null]);
    this.tts = tts || null; const all = new Map();
    for (const v of kept?.voix || []) if ((v.langue || 'fr') === LANG) all.set(v.id, { id: `f:${v.id}`, dir: v.id, name: v.nom, male: v.genre === 'm', keys: new Set(v.phrases) });
    for (const v of live?.voix || []) if ((v.langue || 'fr') === LANG) all.set(v.id, { id: `f:${v.id}`, dir: v.id, name: v.nom, male: v.genre === 'm', keys: new Set(), ...all.get(v.id), live: true });
    this.files = [...all.values()]; return !!this.tts || this.files.length > 0;
  }
  // With recorded voices, they are the only choice: the others stay as a silent safety net.
  list() { return this.files.length ? this.files : [...(this.tts ? CLAUDE : []), DEVICE]; }
  // The chosen voice, or the one that suits the teacher.
  current() { const all = this.list(); return all.find((v) => v.id === this.opt.voice) || this.files.find((v) => v.male === !!this.opt.male) || all[0]; }
  get natural() { return !!this.tts && CLAUDE.some((v) => v.id === this.current().id); }

  // Resolves when the sentence is finished, whatever happens to the audio.
  speak(words) {
    this.stop(); const text = tr(words);
    return new Promise((resolve) => {
      const line = { text, at: 0, t: 0, audio: false, over: false, speed: 15 * this.opt.rate };
      line.end = () => { if (!line.over) { line.over = true; if (this.line === line) this.line = null; resolve(); } };
      this.line = line;
      if (this.opt.muted) return;
      const v = this.current();
      if (v.keys) { this.play(line, v); return; }
      const say = speakable(text).slice(0, 1900);
      if (this.natural) {
        line.audio = true; line.wait = true;
        this.tts.speak(say, { voice: v.id, rate: this.opt.rate, language: LANG }).then(line.end).catch((e) => {
          if (line.over) return;
          if (['not_granted', 'capability_disabled', 'not_declared'].includes(e?.code)) this.tts = null;
          this.lastError = e?.code; line.audio = false; line.wait = false;
          if (e?.code === 'viewer_stopped') return;
          const f = this.tts ? null : this.current(); if (f?.keys) this.play(line, f); else this.device(line, say);
        });
      } else this.device(line, say);
    });
  }
  // Recorded file, else the local server, else the same sentence without the pupil's name.
  source(v, t) {
    const file = (x) => { const k = soundKey(speakable(x)); return v.keys.has(k) ? `voix/${v.dir}/${k}.mp3` : null; };
    return file(t) || (v.live ? `${LIVE}/dire?voix=${encodeURIComponent(v.dir)}&texte=${encodeURIComponent(speakable(t))}` : null) || file(withoutName(t, this.opt.name));
  }
  async play(line, v) {
    const parts = breaths(line.text); const urls = parts.map((t) => this.source(v, t)); const ready = [];
    const load = (i) => { if (!urls[i] || ready[i]) return; const a = new Audio(); a.preload = 'auto'; a.src = urls[i]; ready[i] = a; };
    line.audio = true; line.wait = true; line.patience = v.live ? 40 : 6;
    let base = 0;
    for (let i = 0; i < parts.length; i += 1) {
      load(i); load(i + 1); const a = ready[i];
      const done = a && await new Promise((ok) => {
        line.cut = () => { a.pause(); ok(false); }; line.el = a; line.base = base; line.size = parts[i].length;
        a.playbackRate = this.opt.rate; a.onplaying = () => { line.wait = false; line.t = 0; }; a.onended = () => ok(true); a.onerror = () => ok(false);
        if (!this.paused) a.play().catch((e) => { if (e?.name !== 'AbortError') ok(false); }); // AbortError: paused before the first sound
      });
      if (line.over) return;
      if (!done) { line.el = null; line.cut = null; line.wait = false; line.t = 0; line.at = base; line.audio = false; this.device(line, speakable(parts.slice(i).join(' ')), base); return; }
      base += parts[i].length + 1; line.wait = true; line.t = 0;
    }
    line.end();
  }
  device(line, say, from = 0) {
    if (this.files.length) return; // Estelle et Victor seulement : une phrase sans enregistrement s'affiche, sans voix robot
    const s = window.speechSynthesis; const v = (s?.getVoices() || []).filter((x) => x.lang.toLowerCase().startsWith(LANG));
    const voice = v.find((x) => /natural|premium|enhanced|siri/i.test(x.name)) || v.find((x) => /google/i.test(x.name)) || v[0];
    if (!voice) return;
    const u = new SpeechSynthesisUtterance(say); u.voice = voice; u.lang = voice.lang; u.rate = this.opt.rate; line.u = u; line.audio = true;
    u.onboundary = (e) => { line.at = Math.max(line.at, from + e.charIndex); }; u.onend = line.end; u.onerror = () => { line.audio = false; }; s.speak(u);
  }
  listen() { // real playback position and start, for the lips
    this.tts?.onState?.(({ state }) => { if (state === 'speaking' && this.line) this.line.wait = false; });
    this.tts?.onPosition?.(({ ms }) => { if (this.line) { this.line.wait = false; this.line.at = ms / 1000 * this.line.speed; } });
  }
  update(dt) {
    const l = this.line; if (!l || this.paused) return '';
    l.t += dt; if (l.wait && l.t < (l.patience || 4)) return '';
    if (l.el && l.wait) { l.cut(); return ''; } // the sound never came
    if (l.el) l.at = l.base + (l.el.duration > 0 ? l.el.currentTime / l.el.duration : 0) * l.size; else l.at += dt * l.speed;
    if (!l.audio && l.at > l.text.length + 6) { l.end(); return ''; }
    if (l.audio && l.t > l.text.length / 5 + 14) { l.el?.pause(); l.end(); return ''; } // some phones never send "end"
    return (l.text[Math.floor(l.at)] || '').toLowerCase();
  }
  get talking() { return !!this.line && !this.line.wait && this.line.at < this.line.text.length; }
  pause(on) {
    this.paused = on; const l = this.line;
    if (l?.el) { if (on) l.el.pause(); else l.el.play().catch((e) => { if (e?.name !== 'AbortError') l.cut?.(); }); } else if (this.natural) { if (on) this.tts.pause?.(); else this.tts.resume?.(); } else if (on) window.speechSynthesis?.pause(); else window.speechSynthesis?.resume();
  }
  stop() { const l = this.line; this.line = null; this.paused = false; if (l) { l.end(); if (l.cut) l.cut(); if (l.u) speechSynthesis.cancel(); else if (l.audio && !l.el) this.tts?.stop?.(); } }
}
