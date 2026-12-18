// Joue tout le parcours dans un vrai navigateur, avec une IA et une voix simulées (faux-claude.js).
// Première fois : npx playwright install chromium
// Les captures vont dans .tmp/captures/
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';

if (!fs.existsSync('dist/app.js')) { console.log('Lance d’abord : npm run build'); process.exit(1); }
const types = { html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const u = q.url.split('?')[0]; const f = `dist${u === '/' ? '/index.html' : u}`; fs.readFile(f, (e, b) => { if (e) { r.statusCode = 404; r.end(); } else { r.setHeader('content-type', types[f.split('.').pop()] || 'application/octet-stream'); r.end(b); } }); }).listen(0);
await new Promise((ok) => { server.once('listening', ok); });
fs.mkdirSync('.tmp/captures', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await browser.newPage({ viewport: { width: 390, height: 800 } }); p.setDefaultTimeout(60000);
let errors = 0; p.on('pageerror', (e) => { errors += 1; console.log('ERREUR', e.message); });
let n = 0; const photo = (x) => p.screenshot({ path: `.tmp/captures/${String(n++).padStart(2, '0')}_${x}.png` });
await p.addInitScript(() => { window.FAST = 1; }); await p.addInitScript(fs.readFileSync('tests/faux-claude.js', 'utf8'));
await p.goto(`http://localhost:${server.address().port}/`);
await p.waitForSelector('#name'); await p.waitForFunction(() => window.app.teacher); await p.fill('#name', 'Awa'); await photo('compte'); await p.click('text=Continuer');
await p.click('.faces button:nth-child(3)'); await p.waitForTimeout(2500); await photo('avatar'); await p.click('text=C’est mon prof'); await p.click('text=Première'); await p.waitForSelector('.subs'); await photo('accueil');
for (const titre of ['Second degré', 'Suites numériques']) {
  await p.evaluate((t) => { window.app.go.chapter(window.app.bank.find((c) => c.t === t)); }, titre); await p.click('text=Commencer');
  for (let i = 0; i < 400 && await p.evaluate(() => document.body.className === 'lesson'); i += 1) { if (await p.locator('#ask .ans button:not(:disabled)').count()) { if (i % 2) await photo('question'); await p.click('#ask .ans [data-i="0"]').catch(() => {}); } await p.waitForTimeout(300); }
  console.log('ok  ', titre, ':', await p.textContent('.in h1'));
}
await p.click('text=Faire un QCM'); for (let i = 0; i < 5; i += 1) { await p.waitForSelector('.in .ans button:not(:disabled)'); await p.click('.in .ans [data-i="0"]'); await p.click('.in .go'); } await p.waitForSelector('.lvl'); console.log('ok   QCM :', await p.textContent('.in h1')); await photo('resultat');
await p.click('#tabs [data-go=stats]'); await photo('progres'); await p.reload(); await p.waitForSelector('.subs'); console.log('ok   compte retrouvé :', await p.textContent('.in h1'));
await browser.close(); server.close(); console.log(errors ? `${errors} erreur(s)` : 'Parcours complet sans erreur. Captures dans .tmp/captures/'); process.exit(errors ? 1 : 0);
