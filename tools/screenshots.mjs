#!/usr/bin/env node
// Capturas del prototipo para la documentación (docs/img). Uso: node tools/screenshots.mjs
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'docs', 'img');
mkdirSync(out, { recursive: true });

// Caché propia: así no se invalida la del servidor que usan las pruebas E2E.
const server = await createServer({ configFile: join(root, 'prototype', 'vite.config.ts'), cacheDir: join(root, 'node_modules', '.vite-screenshots'), server: { port: 5198, strictPort: true } });
await server.listen();
const base = 'http://localhost:5198';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
const act = (event) => page.locator(`[data-event="${event}"]`).first().click();
const at = (state) => page.locator(`[data-testid="scene"][data-state="${state}"]`).waitFor();
const shot = (name) => page.screenshot({ path: join(out, name), fullPage: true });

await page.goto(`${base}/`);
await shot('00-inicio.png');

await page.goto(`${base}/?spec=site-selection&mode=demo`);
await act('USE_DEFAULTS');
await at('browsing');
await page.locator('[data-zone="z3"]').click();
await act('EVALUATE_ZONE');
await at('excluded');
await shot('02-zona-excluida.png');

await page.goto(`${base}/?spec=site-selection&mode=player`);
await page.locator('[data-guard="criteriaComplete"]').check();
await act('CONFIRM_CRITERIA');
await at('loading');
await shot('01-guion-ejecutable.png');

await browser.close();
await server.close();
console.log(`Capturas en ${out}`);
