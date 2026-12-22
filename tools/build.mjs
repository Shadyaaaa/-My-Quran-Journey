// Builds the online version into dist/: accounts on, recitation left out (no permission to publish it yet).
import { cp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';

await mkdir('dist', { recursive: true });
for (const f of ['index.html', 'admin.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'assets'])
  await cp(f, `dist/${f}`, { recursive: true, force: true, filter: src => !src.includes('quran/audio') });
await build({ stdin: { contents: "export { getUser, getSettings, login, signup, logout, oauthLogin, handleAuthCallback, requestPasswordRecovery, updateUser } from '@netlify/identity';", resolveDir: '.' },
  bundle: true, format: 'esm', platform: 'browser', target: 'es2022', outfile: 'dist/js/vendor/identity.js', logLevel: 'warning' });

await writeFile('dist/index.html', (await readFile('index.html', 'utf8')).replace('<meta name="theme-color"', '<meta name="accounts" content="on">\n<meta name="theme-color"'));
const hash = createHash('sha256');
for (const f of (await readdir('dist', { recursive: true, withFileTypes: true })).filter(f => f.isFile() && f.name !== 'sw.js').map(f => `${f.parentPath}/${f.name}`).sort()) hash.update(f).update(await readFile(f));
const sw = (await readFile('sw.js', 'utf8')).replace(/'journey-\d+'/, `'journey-${hash.digest('hex').slice(0, 12)}'`).replace("  './index.html',", "  './index.html',\n  './js/vendor/identity.js',").replace(/const RECITATION = \[.*?\]\.map/, 'const RECITATION = [].map');
await writeFile('dist/sw.js', sw);
console.log('dist ready');
