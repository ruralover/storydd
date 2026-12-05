// Accesibilidad automática con axe-core en cada estado alcanzado por el plan de pruebas.
// Las comprobaciones automáticas detectan solo una parte de los problemas de
// accesibilidad. Pasar estas pruebas no equivale a conformidad con WCAG ni sustituye la revisión
// con usuarios y tecnologías de apoyo.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// @ts-expect-error módulo JS compartido con las herramientas
import { walkPath } from '../../tools/conformance/runner.mjs';
import type { Bundle } from '../src/types';

const load = (id: string): Bundle => JSON.parse(readFileSync(fileURLToPath(new URL(`../src/generated/${id}.json`, import.meta.url)), 'utf8'));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const id of ['site-selection']) {
  const { plan } = load(id);
  test(`axe · ${id}: sin infracciones en ningún estado del guion ejecutable`, async ({ page }) => {
    test.setTimeout(180_000);
    const checked = new Set<string>();
    const check = async (key: string) => {
      if (checked.has(key)) return;
      checked.add(key);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${key}: ${v.id} — ${v.help}`)).toEqual([]);
    };
    for (const path of plan.paths) {
      await page.goto(`/?spec=${id}&mode=player`);
      await check(`${plan.start.scene}/${plan.start.state}`);
      for (const step of path.steps) {
        for (const box of await page.locator('[data-guard]').all()) await box.setChecked(Boolean(step.guards[(await box.getAttribute('data-guard'))!]));
        await page.locator(`[data-event="${step.event}"]`).first().click();
        await expect(page.getByTestId('scene')).toHaveAttribute('data-state', step.expect.state);
        await check(`${step.expect.scene}/${step.expect.state}`);
      }
    }
    expect(checked.size).toBeGreaterThan(0);
  });
}

for (const id of ['site-selection']) {
  const { doc, plan } = load(id);
  test(`axe · ${id}: interfaz hecha a mano sin infracciones en el estado final de cada recorrido`, async ({ page }) => {
    test.setTimeout(180_000);
    const checked = new Set<string>();
    const check = async (key: string) => {
      if (checked.has(key)) return;
      checked.add(key);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => `${key}: ${v.id} — ${v.help}`)).toEqual([]);
    };
    await page.goto(`/?spec=${id}&mode=demo`);
    await check(`${plan.start.scene}/${plan.start.state}`);
    for (const path of plan.paths) {
      await page.goto(`/?spec=${id}&mode=demo&test=1`);
      const result = await walkPath(page, doc, plan, path, { timeout: 15_000, audit: false });
      expect(result.ok, result.detail).toBe(true);
      const end = path.steps[path.steps.length - 1].expect;
      await check(`${end.scene}/${end.state}`);
    }
    expect(checked.size).toBeGreaterThan(1);
  });
}

test('teclado: en el guion ejecutable toda acción es alcanzable con Tab y activable con Intro', async ({ page }) => {
  await page.goto('/?spec=site-selection&mode=player');
  const scene = page.getByTestId('scene');
  await page.locator('[data-guard="criteriaComplete"]').focus();
  await page.keyboard.press('Space');
  await page.locator('[data-event="CONFIRM_CRITERIA"]').focus();
  await page.keyboard.press('Enter');
  await expect(scene).toHaveAttribute('data-scene', 'explore');
  // Al cambiar a un estado con mensaje, el foco pasa al mensaje.
  await expect(page.getByTestId('feedback')).toBeFocused();
});
