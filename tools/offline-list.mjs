// Rewrites the file list in sw.js. Run after adding or removing files, and raise VERSION for a release.
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
const walk = d => readdirSync(d).sort().flatMap(f => statSync(`${d}/${f}`).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`]);
const files = ['index.html', 'manifest.webmanifest', ...['assets', 'css', 'js'].flatMap(walk)].filter(f => !/LICENSE|quran\/audio|admin\.|vendor/.test(f));
const s = readFileSync('sw.js', 'utf8');
writeFileSync('sw.js', s.replace(/const FILES = \[[\s\S]*?\n\];/, `const FILES = [\n${files.map(f => `  './${f}',`).join('\n')}\n];`));
