// Caso de referencia en modo demostración (datos sintéticos): recorrido completo y criterios observacionales
// marcados como automáticos en la especificación (AC-S7, AC-S19, AC-S21).
import { test, expect, type Page } from '@playwright/test';

const url = '/?spec=site-selection&mode=demo';
const scene = (page: Page) => page.getByTestId('scene');
const act = (page: Page, event: string) => page.locator(`[data-event="${event}"]`).first().click();
const at = async (page: Page, s: string, st: string) => {
  await expect(scene(page)).toHaveAttribute('data-scene', s);
  await expect(scene(page)).toHaveAttribute('data-state', st);
};

async function evaluate(page: Page, zone: string, expected: string) {
  await page.locator(`[data-zone="${zone}"]`).click();
  await at(page, 'explore', 'zoneFocused');
  await act(page, 'EVALUATE_ZONE');
  await at(page, 'evaluate', expected);
}

test('recorrido completo: criterios → explorar → evaluar → comparar → decisión guardada', async ({ page }) => {
  await page.goto(url);
  await act(page, 'CONFIRM_CRITERIA');
  await at(page, 'criteria', 'incomplete'); // AC-S2
  await act(page, 'USE_DEFAULTS');
  await at(page, 'explore', 'browsing');

  // AC-S7: la lista equivale al mapa (mismas zonas que cumplen los criterios por defecto).
  await expect(page.getByTestId('zone-list').getByRole('listitem')).toHaveCount(5);
  await expect(page.getByRole('img')).toHaveAttribute('aria-label', /5 zonas candidatas/);

  await evaluate(page, 'z1', 'compatible');
  await act(page, 'ADD_TO_SHORTLIST');
  await act(page, 'COMPARE');
  await at(page, 'evaluate', 'needMore'); // AC-S12: con una sola candidata no se compara
  await act(page, 'BACK_TO_MAP');
  await at(page, 'explore', 'zoneFocused'); // AC-S11: la exploración se conserva
  await expect(page.locator('[data-zone="z1"]')).toHaveAttribute('aria-pressed', 'true');

  // AC-S8 / AC-S13 (parte automática): la exclusión muestra motivo y fuente.
  await evaluate(page, 'z3', 'excluded');
  await expect(page.getByTestId('reasons')).toContainText('espacio protegido');
  await expect(page.getByTestId('reasons')).toContainText('Fuente:');
  await act(page, 'BACK_TO_MAP');

  await evaluate(page, 'z2', 'conditioned');
  await act(page, 'ADD_TO_SHORTLIST');
  await act(page, 'COMPARE');
  await at(page, 'compare', 'comparing');
  await expect(page.getByTestId('compare-table').getByRole('columnheader')).toHaveCount(3);

  await page.locator('[data-event="CHOOSE_SITE"][data-zone="z1"]').click();
  await at(page, 'resolve', 'reviewing');
  await page.getByTestId('fail-first-save').check();
  await act(page, 'SAVE_DECISION');
  await at(page, 'resolve', 'saveError');
  await act(page, 'RETRY_SAVE');
  await at(page, 'resolve', 'saved');

  // AC-S19: la decisión incluye elegida, descartadas y motivo + fuente.
  const decision = page.getByTestId('decision');
  await expect(decision).toContainText('Zona A');
  await expect(page.getByTestId('discarded').getByRole('listitem')).toHaveCount(2);
  await expect(page.getByTestId('discarded')).toContainText('espacio protegido');
  await expect(page.getByTestId('discarded')).toContainText('Fuente:');
});

test('AC-S9/AC-S10: con datos incompletos se dice cuáles faltan y se puede continuar asumiéndolo', async ({ page }) => {
  await page.goto(url);
  await act(page, 'USE_DEFAULTS');
  await evaluate(page, 'z4', 'incomplete');
  await expect(page.getByTestId('reasons')).toContainText('No hay dato de capacidad de la red eléctrica');
  await act(page, 'CONTINUE_WITH_GAPS');
  await at(page, 'evaluate', 'conditioned');
});

test('sin zonas que cumplan los criterios, la persona puede volver a ellos', async ({ page }) => {
  await page.goto(url);
  await page.getByLabel('Superficie mínima (ha)').fill('500');
  await page.getByLabel('Distancia máxima a carretera (km)').fill('1');
  await act(page, 'CONFIRM_CRITERIA');
  await at(page, 'explore', 'noResults');
  await act(page, 'GO_CRITERIA');
  await at(page, 'criteria', 'editing');
  await expect(page.getByLabel('Superficie mínima (ha)')).toHaveValue('500');
});

test('el mapa permanece visible en todas las escenas', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('img')).toBeVisible();
  await act(page, 'USE_DEFAULTS');
  await at(page, 'explore', 'browsing');
  await expect(page.getByRole('img')).toBeVisible();
  await evaluate(page, 'z5', 'compatible');
  await expect(page.getByRole('img')).toBeVisible();
});

test('AC-S21: al volver a los criterios desde el mapa, lo introducido sigue en sus campos', async ({ page }) => {
  await page.goto(url);
  await page.locator('[data-field="minArea"]').fill('3');
  await page.locator('[data-field="maxRoadKm"]').fill('4');
  await act(page, 'CONFIRM_CRITERIA');
  await at(page, 'explore', 'browsing');
  await act(page, 'GO_CRITERIA');
  await at(page, 'criteria', 'editing');
  await expect(page.locator('[data-field="minArea"]')).toHaveValue('3');
  await expect(page.locator('[data-field="maxRoadKm"]')).toHaveValue('4');
});
