// El reproductor carga un contrato cualquiera del disco (?file=…), sin registrarlo en el prototipo.
import { test, expect } from '@playwright/test';
// @ts-expect-error módulo JS compartido con las herramientas
import { walkPath } from '../../tools/conformance/runner.mjs';
import type { Bundle } from '../src/types';

const STARTER = 'templates/scenespec-starter.yaml';

test('un contrato del disco se recorre completo y es conforme', async ({ page, request }) => {
  const res = await (await request.get(`/__storydd/spec?path=${encodeURIComponent(STARTER)}`)).json() as { ok: boolean; bundle: Bundle };
  expect(res.ok).toBe(true);
  const { doc, plan } = res.bundle;
  expect(plan.paths.length).toBeGreaterThan(0);
  for (const path of plan.paths) {
    await page.goto(`/?file=${encodeURIComponent(STARTER)}`);
    const result = await walkPath(page, doc, plan, path, { timeout: 15_000 });
    expect(result.ok, `${path.id}: ${result.detail}`).toBe(true);
    expect(result.findings.filter((f: { severity: string }) => f.severity === 'error')).toEqual([]);
  }
});

test('un contrato no válido muestra los diagnósticos del validador en lugar del recorrido', async ({ page }) => {
  await page.goto(`/?file=${encodeURIComponent('spec/examples/invalid/02-camino-feliz.yaml')}`);
  const diagnostics = page.getByTestId('diagnostics');
  await expect(diagnostics).toBeVisible();
  await expect(diagnostics).toContainText(/E0\d\d/);
  await expect(diagnostics).toContainText(/línea \d+/);
  await expect(page.getByTestId('scene')).toHaveCount(0);
});

test('solo se cargan archivos YAML', async ({ request }) => {
  const res = await request.get(`/__storydd/spec?path=${encodeURIComponent('package.json')}`);
  expect(res.status()).toBe(400);
});
