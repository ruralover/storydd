// El arnés detecta campos de entrada que el contrato no declara, y la ausencia de los declarados.
// Se parte de una interfaz conforme (la demostración de selección de emplazamiento) y se altera en el navegador.
import { test, expect, type APIRequestContext, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// @ts-expect-error módulo JS compartido con las herramientas
import { walkPath } from '../../tools/conformance/runner.mjs';
import type { Bundle } from '../src/types';

const SITE: Bundle = JSON.parse(readFileSync(fileURLToPath(new URL('../src/generated/site-selection.json', import.meta.url)), 'utf8'));
const STARTER = 'templates/scenespec-starter.yaml';
type Finding = { type: string; severity: string; event?: string };
const audit = async (page: Page, { doc, plan }: Bundle): Promise<Finding[]> => {
  const result = await walkPath(page, doc, plan, { id: 'solo-inicio', steps: [] }, { timeout: 15_000 });
  expect(result.ok, result.detail).toBe(true);
  return result.findings.filter((f: Finding) => f.type.endsWith('-input'));
};
const open = async (page: Page, url = '/?spec=site-selection&mode=demo&test=1') => {
  await page.goto(url);
  await page.locator('[data-testid="scene"]').waitFor();
};
const starterBundle = async (request: APIRequestContext): Promise<Bundle> =>
  ((await (await request.get(`/__storydd/spec?path=${encodeURIComponent(STARTER)}`)).json()) as { bundle: Bundle }).bundle;

test.describe('arnés · campos de entrada', () => {
  test('la interfaz conforme no produce hallazgos de campos', async ({ page }) => {
    await open(page);
    expect(await audit(page, SITE)).toEqual([]);
  });

  test('un campo añadido sin declarar es un error', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.setAttribute('aria-label', 'Pendiente máxima');
      document.querySelector('[data-testid="scene"]')!.appendChild(input);
    });
    const findings = await audit(page, SITE);
    expect(findings).toEqual([expect.objectContaining({ type: 'undeclared-input', severity: 'error', event: 'Pendiente máxima' })]);
  });

  test('un campo marcado con un identificador no declarado es un error', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.setAttribute('data-field', 'slope');
      input.setAttribute('aria-label', 'Pendiente máxima');
      document.querySelector('[data-testid="scene"]')!.appendChild(input);
    });
    const findings = await audit(page, SITE);
    expect(findings).toEqual([expect.objectContaining({ type: 'undeclared-input', severity: 'error', event: 'slope' })]);
  });

  test('un campo declarado que la interfaz no ofrece es un error', async ({ page }) => {
    await open(page);
    await page.evaluate(() => document.querySelector('[data-field="maxRoadKm"]')!.closest('.field')!.remove());
    const findings = await audit(page, SITE);
    expect(findings).toEqual([expect.objectContaining({ type: 'missing-input', severity: 'error', event: 'maxRoadKm' })]);
  });

  test('en un estado que no declara campos, un campo visible solo da aviso', async ({ page, request }) => {
    await open(page, `/?file=${encodeURIComponent(STARTER)}&test=1`);
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.setAttribute('aria-label', 'Comentario');
      document.querySelector('[data-testid="scene"]')!.appendChild(input);
    });
    const findings = await audit(page, await starterBundle(request));
    expect(findings).toEqual([expect.objectContaining({ type: 'untracked-input', severity: 'warning', event: 'Comentario' })]);
  });

  test('los campos dentro de data-storydd-ignore no cuentan', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const box = document.createElement('div');
      box.setAttribute('data-storydd-ignore', '');
      box.innerHTML = '<input aria-label="Depuración">';
      document.querySelector('[data-testid="scene"]')!.appendChild(box);
    });
    expect(await audit(page, SITE)).toEqual([]);
  });
});
