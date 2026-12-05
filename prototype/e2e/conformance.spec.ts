// Conformidad especificación ↔ interfaz, derivada por completo del SceneSpec.
// Usa el arnés genérico (tools/conformance/runner.mjs), que no conoce ningún caso, sobre:
//   · el guion ejecutable (interfaz generada desde el contrato; guardas y sistema por simulador), y
//   · la demostración (interfaz hecha a mano; guardas y sistema fijados por window.__storydd).
// En cada estado alcanzado se audita además que la interfaz ofrezca los controles que el contrato
// declara y ninguno más, y que comunique el mensaje declarado.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// @ts-expect-error módulo JS compartido con las herramientas
import { walkPath } from '../../tools/conformance/runner.mjs';
import type { Bundle } from '../src/types';

const load = (id: string): Bundle => JSON.parse(readFileSync(fileURLToPath(new URL(`../src/generated/${id}.json`, import.meta.url)), 'utf8'));

const TARGETS = [
  { id: 'site-selection', mode: 'player' },
  { id: 'site-selection', mode: 'demo' },
];

for (const { id, mode } of TARGETS) {
  const { doc, plan } = load(id);
  test.describe(`conformidad · ${id} · ${mode === 'player' ? 'guion ejecutable' : 'interfaz hecha a mano'}`, () => {
    for (const path of plan.paths) {
      test(`${path.id}: ${path.steps.map((s) => s.event).join(' → ')}`, async ({ page }) => {
        await page.goto(`/?spec=${id}&mode=${mode}${mode === 'demo' ? '&test=1' : ''}`);
        const result = await walkPath(page, doc, plan, path, { timeout: 15_000 });
        expect(result.ok, result.detail).toBe(true);
        const errors = result.findings.filter((f: { severity: string }) => f.severity === 'error').map((f: { type: string; at: { scene: string; state: string }; detail: string }) => `${f.type} — ${f.at.scene}/${f.at.state}: ${f.detail}`);
        expect(errors).toEqual([]);
      });
    }
  });
}
