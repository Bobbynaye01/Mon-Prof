// npm run dev          : serveur local avec rechargement à chaque requête, http://localhost:5173
// npm run build        : site prêt à déployer dans dist/
// npm run build:claude : version pour un artifact Claude dans dist-claude/ (avatars en .json)
import { build, context } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const dev = process.argv.includes('--dev');
const claude = process.argv.includes('--claude');
const common = { define: { 'process.env.NODE_ENV': '"production"' }, entryPoints: ['src/main.js'], bundle: true, format: 'iife', logLevel: 'info' };

if (dev) {
  const ctx = await context({ ...common, outfile: 'public/app.js', sourcemap: true });
  const { port } = await ctx.serve({ servedir: 'public', port: 5173, host: 'localhost' });
  console.log(`\n  Ouvre http://localhost:${port}\n  Faux Claude (IA et voix simulées) : npm run test:parcours\n`);
} else {
  const out = claude ? 'dist-claude' : 'dist';
  fs.mkdirSync(out, { recursive: true });
  fs.cpSync('public', out, { recursive: true, filter: (f) => !/app\.js(\.map)?$/.test(f) && !(claude && f.endsWith('.glb')) });
  await build({ ...common, outfile: `${out}/app.js`, minify: true });
  if (claude) {
    for (const f of fs.readdirSync('public/avatars').filter((x) => x.endsWith('.glb'))) {
      const base64 = fs.readFileSync(path.join('public/avatars', f)).toString('base64');
      fs.writeFileSync(path.join(out, 'avatars', f.replace('.glb', '.json')), JSON.stringify([{ format: 'glb', base64 }]));
    }
    const page = path.join(out, 'index.html');
    fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<script src="app.js">', '<script>window.AVATAR_EXT="json"</script>\n<script src="app.js">'));
  }
  if (!claude) { const sw = path.join(out, 'sw.js'); fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace('__VERSION__', Date.now().toString(36))); }
  console.log(`Prêt dans ${out}/`);
}
