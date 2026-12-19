// The blackboard: a canvas that writes itself, stroke by stroke.
import * as THREE from 'three';

export const BW = 820; export const BH = 577; const R = 1.6;
const INK = { text: '#f4f7ff', title: '#ffd24a', formula: '#7fe3ff', accent: '#ff8fb3', line: '#ffffff55' };
const F = (px, w = 600) => `${w} ${px}px Grandstander, "Trebuchet MS", sans-serif`;

// Small safe evaluator for the curves the AI asks for: numbers, x, + - * / ^, usual functions.
export function compile(src) {
  let s = String(src).toLowerCase().replace(/\s/g, '').replace(/^(y|f\(x\))=/, '').replace(/,/g, '.').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π|pi/g, '(pi)').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt');
  s = s.replace(/(\d|\)|x)(?=[a-z(])/g, (m, c, i) => (c === 'x' && s[i + 1] !== '(' && s[i - 1] === 'e' ? c : `${c}*`)).replace(/e\*?x\*?p/g, 'exp');
  let i = 0; const fn = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs };
  const eat = (c) => (s[i] === c ? (i += 1, true) : false);
  function sum() { let a = prod(); for (;;) { if (eat('+')) { const l = a; const r = prod(); a = (x) => l(x) + r(x); } else if (eat('-')) { const l = a; const r = prod(); a = (x) => l(x) - r(x); } else return a; } }
  function prod() { let a = unary(); for (;;) { if (eat('*')) { const l = a; const r = unary(); a = (x) => l(x) * r(x); } else if (eat('/')) { const l = a; const r = unary(); a = (x) => l(x) / r(x); } else return a; } }
  function unary() { if (eat('-')) { const a = unary(); return (x) => -a(x); } return pow(); }
  function pow() { const b = atom(); if (eat('^')) { const e = unary(); return (x) => b(x) ** e(x); } return b; }
  function atom() {
    if (eat('(')) { const a = sum(); if (!eat(')')) throw Error('parenthèse'); return a; }
    const n = /^\d+(\.\d+)?/.exec(s.slice(i)); if (n) { i += n[0].length; const v = +n[0]; return () => v; }
    const w = /^[a-z]+/.exec(s.slice(i))?.[0]; if (!w) throw Error('expression'); i += w.length;
    if (w === 'x') return (x) => x; if (w === 'pi') return () => Math.PI; if (w === 'e') return () => Math.E;
    if (fn[w] && eat('(')) { const a = sum(); if (!eat(')')) throw Error('parenthèse'); return (x) => fn[w](a(x)); }
    throw Error(w);
  }
  const f = sum(); if (i !== s.length) throw Error('reste'); return f;
}

export class Board {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = BW * R; this.c.height = BH * R; this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.items = []; this.t = 0; this.tip = null; this.curve = null; this.paint();
  }
  clear() { this.items = []; this.curve = null; this.tip = null; this.dirty = true; }
  add(list, { clear = false } = {}) {
    if (clear) this.clear();
    for (const it of (Array.isArray(list) ? list : [])) { const m = this.measure(it); if (m) this.items.push({ ...m, born: 0 }); }
    const title = this.items[0]?.k === 'title' ? this.items[0] : null; // keep the title, drop the oldest lines
    for (const it of this.items) if (it.k === 'plot') it.h = Math.min(400, BH - 41 - (title?.h || 0)); // a two-line title must not push the curve out
    while (this.items.reduce((a, b) => a + b.h, 0) > BH - 40 && this.items.length > (title ? 2 : 1)) this.items.splice(title ? 1 : 0, 1);
    this.curve = this.items.find((x) => x.k === 'plot') || null; this.dirty = true;
  }
  wrap(text, font, width) {
    this.g.font = font; const out = []; let l = '';
    for (const w of String(text).replace(/ ([:;!?»=≈])/g, '\u00a0$1').replace(/« /g, '«\u00a0').split(/[ \n\t]+/)) { if (l && this.g.measureText(`${l} ${w}`).width > width) { out.push(l); l = w; } else l = l ? `${l} ${w}` : w; }
    if (l) out.push(l); return out;
  }
  measure(it) {
    if (!it || typeof it !== 'object') return null; const k = it.k; const W = BW - 110; const s = (v) => String(v ?? '');
    if (k === 'title') { const L = this.wrap(s(it.t).slice(0, 70), F(54, 800), W); return { k, L, px: 54, h: L.length * 60 + 18, c: INK.title, w: 800 }; }
    if (k === 'formula') { let px = 64; this.g.font = F(px, 700); while (this.g.measureText(s(it.t)).width > W - 40 && px > 34) { px -= 4; this.g.font = F(px, 700); } const L = this.wrap(s(it.t).slice(0, 120), F(px, 700), W - 40); return { k, L, px, h: L.length * px * 1.15 + 46, c: INK.formula, w: 700, box: true }; }
    if (k === 'text' || k === 'accent') { const L = this.wrap(s(it.t).slice(0, 170), F(42), W); return { k, L, px: 42, h: L.length * 50 + 12, c: k === 'accent' ? INK.accent : INK.text, w: 600 }; }
    if (k === 'list') { const L = (it.items || []).slice(0, 5).flatMap((x) => this.wrap(s(x).slice(0, 110), F(40), W - 50).map((y, i) => (i ? `    ${y}` : `•  ${y}`))); return L.length ? { k, L, px: 40, h: L.length * 48 + 14, c: INK.text, w: 600 } : null; }
    if (k === 'code') { const L = s(it.t).split('\n').slice(0, 9).map((x) => x.slice(0, 44)); return { k, L, px: 36, h: L.length * 46 + 46, c: '#b9f6ca', mono: true, box: true }; }
    if (k === 'plot') { try { const f = compile(it.f); const a = Number.isFinite(+it.min) ? +it.min : -4; const b = Number.isFinite(+it.max) && +it.max > a ? +it.max : a + 8; const p = Array.from({ length: 161 }, (_, i) => { const x = a + (b - a) * i / 160; return [x, f(x)]; }); const ys = p.map((q) => q[1]).filter(Number.isFinite).sort((m, n) => m - n); if (ys.length < 20) return null; let lo = Math.min(0, ys[Math.floor(ys.length * 0.03)]); let hi = Math.max(0, ys[Math.floor(ys.length * 0.97)]); if (hi - lo < 1e-6) hi = lo + 1; const m = (hi - lo) * 0.08; return { k, p, a, b, lo: lo - m, hi: hi + m, f: s(it.label || `y = ${it.f}`).slice(0, 40), h: 400 }; } catch { return null; } }
    if (k === 'timeline') { const e = (it.items || []).slice(0, 5).map((x) => [s(x?.[0] ?? x?.d).slice(0, 14), s(x?.[1] ?? x?.t).slice(0, 48)]); return e.length ? { k, e, h: 250 } : null; }
    if (k === 'bars') { const e = (it.items || []).slice(0, 6).map((x) => [s(x?.[0]).slice(0, 14), Math.max(0, +x?.[1] || 0)]); return e.length ? { k, e, h: 330 } : null; }
    if (k === 'flow') { const e = (it.items || []).slice(0, 4).map((x) => s(x).slice(0, 30)); return e.length ? { k, e, h: 170 } : null; }
    return null;
  }
  update(dt) {
    const last = this.items.findIndex((x) => x.born < 1); if (last < 0 && !this.dirty) return false;
    if (last >= 0) { const it = this.items[last]; const n = it.L ? it.L.join('').length : 45; it.born = Math.min(1, it.born + dt * Math.max(0.5, 34 / n)); }
    this.dirty = false; this.paint(); this.tex.needsUpdate = true; return true;
  }
  finish() { this.items.forEach((x) => { x.born = 1; }); this.dirty = true; }
  curvePoint(u) { const q = this.curve; if (!q || q.oy == null) return null; const [x, y] = q.p[Math.round(u * 160)]; const j = Math.min(160, Math.round(u * 160) + 2); const X = (v) => q.ox + (v - q.a) / (q.b - q.a) * q.w; const Y = (v) => q.oy - (Math.min(q.hi, Math.max(q.lo, Number.isFinite(v) ? v : 0)) - q.lo) / (q.hi - q.lo) * q.H; return [X(x), Y(y), Math.atan2(Y(y) - Y(q.p[j][1]), X(q.p[j][0]) - X(x) || 1)]; }
  paint() {
    const { g } = this; g.setTransform(R, 0, 0, R, 0, 0); g.fillStyle = '#17463f'; g.fillRect(0, 0, BW, BH); g.fillStyle = '#ffffff08'; for (let i = 0; i < 9; i += 1) g.fillRect(i * 130 - 40, (i * 97) % 400, 210, 26);
    let y = 26; this.tip = null;
    for (const it of this.items) {
      const b = it.born; if (b <= 0) break; const x = 55;
      if (it.L) {
        if (it.box) { g.strokeStyle = it.c; g.globalAlpha = 0.55; g.lineWidth = 4; g.beginPath(); g.roundRect(x - 14, y + 4, BW - 82, it.h - 20, 18); g.stroke(); g.globalAlpha = 1; }
        let n = Math.ceil(b * it.L.reduce((a, l) => a + l.length, 0)); g.fillStyle = it.c; g.textBaseline = 'top'; g.textAlign = 'left'; const lh = it.mono ? 46 : it.px * (it.k === 'formula' ? 1.15 : 1.18);
        it.L.forEach((l, i) => { g.font = it.mono ? `600 ${it.px}px ui-monospace, Menlo, Consolas, monospace` : F(it.px, it.w); const part = l.slice(0, Math.max(0, n)); n -= l.length; const px = x + (it.box ? 14 : 0); const py = y + (it.box ? 20 : 6) + i * lh; g.fillText(part, px, py); if (part && n <= 0 && b < 1 && !this.tip) this.tip = [px + g.measureText(part).width, py + it.px / 2]; });
      } else if (it.k === 'plot') {
        it.ox = x + 20; it.w = BW - 150; it.H = it.h - 60; it.oy = y + it.h - 24; const X = (v) => it.ox + (v - it.a) / (it.b - it.a) * it.w; const Y = (v) => it.oy - (v - it.lo) / (it.hi - it.lo) * it.H;
        g.strokeStyle = INK.line; g.lineWidth = 2; g.font = F(26); g.fillStyle = '#ffffffb0'; g.textAlign = 'center'; g.textBaseline = 'top';
        const st = [0.5, 1, 2, 5, 10, 20, 50, 100].find((q) => (it.b - it.a) / q <= 9) || (it.b - it.a) / 5;
        for (let v = Math.ceil(it.a / st) * st; v <= it.b + 1e-9; v += st) { g.beginPath(); g.moveTo(X(v), it.oy); g.lineTo(X(v), it.oy - it.H); g.globalAlpha = 0.35; g.stroke(); g.globalAlpha = 1; g.fillText(String(+v.toFixed(2)), X(v), Math.min(it.oy - 2, Y(0) + 4)); }
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(it.ox, Y(0)); g.lineTo(it.ox + it.w, Y(0)); if (it.a <= 0 && it.b >= 0) { g.moveTo(X(0), it.oy); g.lineTo(X(0), it.oy - it.H); } g.stroke();
        g.strokeStyle = '#ff5c93'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); let pen = false; const N = Math.floor(b * 160); for (let i = 0; i <= N; i += 1) { const [a, v] = it.p[i]; if (!Number.isFinite(v) || v > it.hi || v < it.lo) { pen = false; continue; } if (pen) g.lineTo(X(a), Y(v)); else g.moveTo(X(a), Y(v)); pen = true; if (i === N && b < 1) this.tip = [X(a), Y(v)]; } g.stroke();
        g.fillStyle = INK.title; g.font = F(38, 700); g.textAlign = 'left'; g.fillText(it.f, it.ox + 8, y + 2);
      } else if (it.k === 'timeline') {
        const n = it.e.length; const w = (BW - 110) / n; const ly = y + 70; g.strokeStyle = INK.formula; g.lineWidth = 7; g.beginPath(); g.moveTo(x, ly); g.lineTo(x + (BW - 110) * b, ly); g.stroke(); if (b < 1) this.tip = [x + (BW - 110) * b, ly];
        it.e.forEach(([d, t], i) => { const cx = x + w * (i + 0.5); if ((i + 0.5) / n > b) return; g.fillStyle = INK.accent; g.beginPath(); g.arc(cx, ly, 15, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillStyle = INK.title; g.font = F(n > 3 ? 32 : 42, 800); g.fillText(d, cx, ly - 20, w - 10); g.textBaseline = 'top'; g.fillStyle = INK.text; const px = n > 3 ? 28 : 34; this.wrap(t, F(px), w - 18).slice(0, 4).forEach((l, j) => { g.font = F(px); g.fillText(l, cx, ly + 26 + j * (px + 6), w - 10); }); });
      } else if (it.k === 'bars') {
        const n = it.e.length; const w = (BW - 110) / n; const max = Math.max(...it.e.map((q) => q[1]), 1e-9); const C = ['#ffd24a', '#7fe3ff', '#ff8fb3', '#b9f6ca', '#c9b6ff', '#ffab73'];
        it.e.forEach(([t, v], i) => { const h = v / max * 220 * Math.min(1, Math.max(0, b * n - i * 0.7)); g.fillStyle = C[i]; g.fillRect(x + i * w + w * 0.16, y + 276 - h, w * 0.68, h); g.textAlign = 'center'; g.font = F(30, 700); g.textBaseline = 'bottom'; if (h > 3) g.fillText(String(v), x + (i + 0.5) * w, y + 270 - h); g.fillStyle = INK.text; g.textBaseline = 'top'; g.font = F(28); g.fillText(t, x + (i + 0.5) * w, y + 284, w - 8); });
      } else if (it.k === 'flow') {
        const n = it.e.length; const w = (BW - 110) / n; it.e.forEach((t, i) => { if (i / n > b) return; const bx = x + i * w; g.strokeStyle = [INK.formula, INK.title, INK.accent, '#b9f6ca'][i]; g.lineWidth = 5; g.beginPath(); g.roundRect(bx, y + 14, w - 40, 124, 20); g.stroke(); g.fillStyle = INK.text; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = this.wrap(t, F(30), w - 60).slice(0, 3); L.forEach((l, j) => { g.font = F(30); g.fillText(l, bx + (w - 40) / 2, y + 76 + (j - (L.length - 1) / 2) * 36, w - 50); }); if (i) { g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(bx - 34, y + 76); g.lineTo(bx - 8, y + 76); g.moveTo(bx - 18, y + 66); g.lineTo(bx - 8, y + 76); g.lineTo(bx - 18, y + 86); g.stroke(); } });
      }
      y += it.h;
    }
  }
}
