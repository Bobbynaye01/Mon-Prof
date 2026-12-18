import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
fs.mkdirSync('.tmp', { recursive: true });
await build({ entryPoints: ['tests/unitaires.js'], bundle: true, platform: 'node', format: 'cjs', outfile: '.tmp/unitaires.cjs', logLevel: 'error' });
process.exit(spawnSync(process.execPath, ['.tmp/unitaires.cjs'], { stdio: 'inherit' }).status ?? 1);
