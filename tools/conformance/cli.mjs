#!/usr/bin/env node
// Conformidad de una interfaz cualquiera contra su SceneSpec.
// Uso: node tools/conformance/cli.mjs --spec <archivo.yaml> --url <url> [--out informe.json] [--timeout 5000]
// La URL puede ser http(s):// o file://. La interfaz debe cumplir spec/conformance-contract.md.
// Código de salida: 0 si todos los recorridos pasan y no hay hallazgos de severidad error; 1 si no; 2 si falla la orden.
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { loadSpec, formatDiagnostics } from '../scenespec/load.mjs';
import { testPlan } from '../scenespec/generate.mjs';
import { runConformance } from './runner.mjs';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i === -1 ? fallback : args[i + 1]; };
const specFile = opt('--spec');
const url = opt('--url');
const out = opt('--out');
const timeout = Number(opt('--timeout', '5000'));
if (!specFile || !url) { console.error('Uso: node tools/conformance/cli.mjs --spec <archivo.yaml> --url <url> [--out informe.json] [--timeout ms]'); process.exit(2); }

const res = loadSpec(specFile);
if (!res.ok) { console.error(formatDiagnostics(specFile, res.diagnostics)); process.exit(2); }
const plan = testPlan(res.model);

const browser = await chromium.launch();
let report;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message)));
  report = await runConformance(page, res.doc, plan, (p) => p.goto(url), { timeout });
  report.pageErrors = [...new Set(errors)];
} finally {
  await browser.close();
}
report.url = url;
const s = report.summary;
const errorsFound = report.findings.filter((f) => f.severity === 'error').length;
report.ok = s.pathsPassed === s.paths && errorsFound === 0;
if (out) writeFileSync(out, JSON.stringify(report, null, 2) + '\n');

console.log(`${report.ok ? '✔' : '✖'} ${report.spec} @ ${url}`);
console.log(`  recorridos: ${s.pathsPassed}/${s.paths} · controles no declarados: ${s.undeclaredControls} · estados no declarados: ${s.undeclaredStates} · recuperaciones ausentes: ${s.missingRecoveries} · mensajes distintos: ${s.feedbackMismatches} · controles ausentes (aviso): ${s.missingControls}`);
console.log(`  campos no declarados: ${s.undeclaredInputs} · campos ausentes: ${s.missingInputs} · campos que el contrato no ve (aviso): ${s.untrackedInputs}`);
for (const p of report.failedPaths) console.log(`  ✖ ${p.id} [${p.events.join(' → ')}] en ${p.failedAt}: ${p.detail}`);
for (const f of report.findings.filter((x) => x.severity === 'error')) console.log(`  ✖ ${f.type} — ${f.at.scene}/${f.at.state}: ${f.detail}`);
if (report.pageErrors.length) console.log(`  errores de página: ${report.pageErrors.join(' | ')}`);
process.exit(report.ok ? 0 : 1);
