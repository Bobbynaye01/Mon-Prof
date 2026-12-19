// Parcourt la version anglaise et signale tout texte resté en français.
// Lancer d'abord : npm run build
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';

const types = { html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', png: 'image/png', webmanifest: 'application/manifest+json' };
const server = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(`dist${u === '/' ? '/index.html' : u}`, (e, b) => { if (e) { r.statusCode = 404; r.end(); } else { r.setHeader('content-type', types[(u === '/' ? 'html' : u.split('.').pop())] || 'application/octet-stream'); r.end(b); } }); }).listen(0); await new Promise((ok) => { server.once('listening', ok); });
fs.mkdirSync('.tmp/captures', { recursive: true }); const url = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, locale: 'en-US', serviceWorkers: 'block' }); const p = await ctx.newPage(); p.setDefaultTimeout(40000); let faux = 0; p.on('pageerror', (e) => { faux += 1; console.log('FAUX erreur', e.message); });
await ctx.route('http://localhost:5174/**', (r) => r.abort()); await ctx.route('https://*.supabase.co/**', (r) => r.fulfill({ status: 200, json: { external: {}, pret: false }, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }));
const FR = /\b(le|la|les|des|une|est|dans|pour|avec|sur|que|qui|pas|ton|tes|mon|mes|leçons?|niveau|chapitres?|réponse|aucun|encore|jour|voix|prof|cours|choisis|commencer|retour|réglages)\b|[àâçèêîôûœ]/i; const vus = new Set();
const fouille = async (ou) => { for (const t of await p.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (n.parentElement.closest('script,style,[data-brut],.you') || !n.data.trim()) continue; out.push(n.data.trim()); } document.querySelectorAll('[placeholder],[aria-label]').forEach((e) => { if (!e.closest('[data-brut]')) out.push(e.getAttribute('placeholder') || '', e.getAttribute('aria-label') || ''); }); return out; })) if (FR.test(t.replace(/Encyclopédie|Louis-Napoléon|lycées|Léo|^Mon$|^Prof$|Sur /g, '')) && !vus.has(t)) { vus.add(t); faux += 1; console.log('FAUX', ou, '→', t.slice(0, 140)); } };
const photo = (n) => p.screenshot({ path: `.tmp/captures/en_${n}.png` });
await p.goto(url); await p.waitForSelector('text=Try without an account'); await p.waitForFunction(() => window.app.teacher); await p.waitForTimeout(1200); await fouille('bienvenue'); await photo('1');
await p.click('text=Create an account'); await fouille('compte'); await p.click('#back'); await p.click('text=Try without an account'); await p.fill('#name', 'Sam'); await fouille('prénom'); await p.click('text=Continue'); await fouille('prof'); await p.click('text=That\'s my teacher'); await fouille('classe'); await p.click('.big >> text=Grade 11'); await p.waitForSelector('.subs'); await p.waitForTimeout(1500); await fouille('accueil'); await photo('2');
await p.fill('input[type=search]', 'quadratic'); await p.waitForTimeout(300); if (!/Quadratic/.test(await p.textContent('.in .row b'))) { faux += 1; console.log('FAUX recherche'); } await p.fill('input[type=search]', '');
for (const m of await p.evaluate(() => [...new Set(window.app.bank.map((c) => c.m))])) { await p.evaluate((x) => window.app.go.subject(x), m); await fouille(m); } await photo('3');
await p.evaluate(() => { window.MISS = []; window.app.store.s.profile.rate = 1.2; window.app.go.chapter(window.app.bank.find((c) => /Second degré/.test(c.k))); }); await fouille('chapitre'); await photo('4');
for (const k of ['Second degré', 'Fonction exponentielle', 'embrasement', 'Enzymes']) {
  await p.evaluate((x) => window.app.go.lesson(window.app.bank.find((c) => c.k.endsWith(x))), k); let photoFaite = false;
  for (let i = 0; i < 700 && await p.evaluate(() => document.body.className === 'lesson'); i += 1) { await fouille(k); if (await p.locator('#ask .ans button:not(:disabled)').count()) { if (!photoFaite) { await photo(`5_${k.slice(0, 5)}`); photoFaite = true; } await p.click(`#ask .ans [data-i="${i % 2}"]`).catch(() => {}); } await p.click('#skip').catch(() => {}); await p.waitForTimeout(130); }
  await fouille(`fin ${k}`); console.log('ok  ', k, '→', await p.textContent('.in h1'));
}
await p.evaluate(() => window.app.go.quiz(window.app.bank.find((c) => /Second degré/.test(c.k)))); for (let i = 0; i < 5; i += 1) { await p.waitForSelector('.in .ans button:not(:disabled)'); await fouille('qcm'); await p.click('.in .ans [data-i="0"]'); await p.waitForTimeout(150); await fouille('qcm'); await p.click('.in .go'); } await p.waitForSelector('.lvl'); await fouille('résultat'); await photo('6');
await p.click('#tabs [data-go=chat]'); await fouille('assistant'); await p.fill('#msg', 'what is photosynthesis?'); await p.click('text=Send'); await p.waitForSelector('.log .prof >> text=course summary'); await fouille('assistant'); await photo('7');
await p.click('#tabs [data-go=stats]'); await fouille('progrès'); await photo('8'); await p.click('#tabs [data-go=set]'); await p.waitForTimeout(300); await fouille('réglages'); await photo('9');
await p.click('.langue >> text=Français'); await p.waitForSelector('text=Salut'); const niv = await p.evaluate(() => Object.keys(window.app.store.s.ch)); console.log(niv.every((k) => /Première/.test(k)) && niv.length >= 4 ? 'ok   progrès communs aux deux langues' : 'FAUX progrès', niv.length);
await browser.close(); server.close(); console.log(faux ? `${faux} problème(s)` : 'Version anglaise complète.'); process.exit(faux ? 1 : 0);
