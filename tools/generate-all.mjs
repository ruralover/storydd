#!/usr/bin/env node
// Regenera los derivados del caso de referencia a partir de su SceneSpec.
// Los archivos generados no se editan a mano: se corrige la especificación y se vuelve a generar.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadSpec, formatDiagnostics } from './scenespec/load.mjs';
import { toXState, toMermaid, toGherkin, testPlan, traceMarkdown } from './scenespec/generate.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CASES = [
  ['site-selection', 'site-selection'],
];

let failed = false;
for (const [id, folder] of CASES) {
  const file = join(root, 'spec', 'examples', `${id}.scenespec.yaml`);
  const res = loadSpec(file);
  if (!res.ok) { console.error(formatDiagnostics(file, res.diagnostics)); failed = true; continue; }
  const { model, doc } = res;
  const machine = toXState(model);
  const plan = testPlan(model);
  const out = join(root, 'examples', folder, 'generated');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'machine.xstate.json'), JSON.stringify(machine, null, 2) + '\n');
  writeFileSync(join(out, 'storyflow.mmd'), toMermaid(model));
  writeFileSync(join(out, 'acceptance.feature'), toGherkin(model));
  writeFileSync(join(out, 'test-plan.json'), JSON.stringify(plan, null, 2) + '\n');
  writeFileSync(join(out, 'traceability.md'), traceMarkdown(model, file));
  const bundleDir = join(root, 'prototype', 'src', 'generated');
  mkdirSync(bundleDir, { recursive: true });
  writeFileSync(join(bundleDir, `${id}.json`), JSON.stringify({ doc, machine, plan }) + '\n');
  console.log(`${id}: ${doc.scenes.length} escenas, ${plan.coverage.transitions} transiciones, ${plan.paths.length} recorridos → examples/${folder}/generated/`);
}
process.exit(failed ? 1 : 0);
