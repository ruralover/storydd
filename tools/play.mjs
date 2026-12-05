#!/usr/bin/env node
// Abre el reproductor sobre un SceneSpec cualquiera del disco.
// Uso: npm run play -- ruta/a/mi-flujo.scenespec.yaml [--no-open]
// Arranca el servidor de desarrollo (o reutiliza el que ya esté en el puerto 5199) e imprime la dirección.
// El archivo se relee cada vez que se pulsa «Volver a leer el archivo» en la página.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import { loadSpec, formatDiagnostics } from './scenespec/load.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
if (!arg) { console.error('Uso: npm run play -- <archivo.scenespec.yaml>'); process.exit(2); }
const file = resolve(process.cwd(), arg);
if (!existsSync(file)) { console.error(`No existe ${file}`); process.exit(2); }

const result = loadSpec(file);
if (result.diagnostics.length) console.log(formatDiagnostics(file, result.diagnostics));
const url = `http://localhost:5199/?file=${encodeURIComponent(relative(root, file).replace(/\\/g, '/'))}`;
const wantOpen = !process.argv.includes('--no-open');
const query = url.slice(url.indexOf('/?'));
// Abre la dirección con el navegador por defecto del sistema, sin depender de quién sirva la página.
function openInBrowser(target) {
  const [cmd, cmdArgs] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', target]]
    : process.platform === 'darwin' ? ['open', [target]] : ['xdg-open', [target]];
  try { spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch { /* sin navegador: basta la dirección impresa */ }
}
try {
  const server = await createServer({ configFile: join(root, 'prototype', 'vite.config.ts'), server: { open: false } });
  await server.listen();
  console.log(`\nReproductor: ${url}\n(Ctrl+C para detenerlo)`);
} catch (err) {
  if (!/Port 5199 is (already )?in use/i.test(String(err.message))) throw err;
  console.log(`\nEl puerto 5199 ya tiene un servidor en marcha (npm run dev u otro play): se reutiliza.\nReproductor: ${url}`);
}
if (wantOpen) openInBrowser(url);
