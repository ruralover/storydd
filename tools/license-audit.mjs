#!/usr/bin/env node
// Inventario de licencias de todas las dependencias (directas y transitivas) del package-lock.
// Fuente: el campo `license` de cada package.json instalado y, para los binarios de otras
// plataformas que no se instalan aquí, el que registra package-lock.json.
// Uso: node tools/license-audit.mjs [--out <archivo>]
// Código de salida 1 si aparece alguna licencia fuera de la lista admitida.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ALLOWED = new Set(['MIT', 'ISC', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'MPL-2.0', 'CC0-1.0', 'BlueOak-1.0.0', 'Python-2.0']);
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
const direct = new Set(Object.keys(lock.packages[''].devDependencies ?? {}).concat(Object.keys(lock.packages[''].dependencies ?? {})));

const rows = [];
for (const [path, meta] of Object.entries(lock.packages)) {
  if (!path) continue;
  const name = path.split('node_modules/').pop();
  const file = join(root, path, 'package.json');
  let license = meta.license;
  const installed = existsSync(file);
  if (installed) {
    const pkg = JSON.parse(readFileSync(file, 'utf8'));
    license = typeof pkg.license === 'object' ? pkg.license?.type : pkg.license ?? pkg.licenses?.map((l) => l.type).join(' OR ') ?? license;
  }
  rows.push({ name, version: meta.version, license: license ?? 'SIN DECLARAR', installed, direct: direct.has(name) && path === `node_modules/${name}` });
}
rows.sort((a, b) => a.name.localeCompare(b.name));
const counts = new Map();
for (const r of rows) counts.set(r.license, (counts.get(r.license) ?? 0) + 1);
const bad = rows.filter((r) => !ALLOWED.has(r.license));

const out = [
  'Inventario de licencias de dependencias (directas y transitivas)',
  'Fuente: campo `license` de cada package.json instalado; para binarios de otras plataformas, package-lock.json.',
  'No sustituye a una revisión legal: no se han leído los textos de licencia de cada paquete.',
  '',
  `Paquetes: ${rows.length} (${rows.filter((r) => r.direct).length} directos; ${rows.filter((r) => r.installed).length} instalados en esta máquina)`,
  '',
  ...[...counts].sort((a, b) => b[1] - a[1]).map(([l, n]) => `${String(n).padStart(4)}  ${l}`),
  '',
  bad.length ? `FUERA DE LA LISTA ADMITIDA (${bad.length}): ${bad.map((r) => `${r.name}@${r.version} (${r.license})`).join(', ')}` : `Todas dentro de la lista admitida: ${[...ALLOWED].join(', ')}.`,
  '',
  ...rows.map((r) => `${r.direct ? '*' : ' '} ${r.name}@${r.version}  ${r.license}${r.installed ? '' : '  (no instalado: otra plataforma)'}`),
  '',
  '* = dependencia directa',
].join('\n');
const i = process.argv.indexOf('--out');
if (i !== -1) writeFileSync(process.argv[i + 1], out + '\n');
console.log(out.split('\n').slice(0, 14).join('\n'));
process.exit(bad.length ? 1 : 0);
