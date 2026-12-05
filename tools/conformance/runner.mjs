// Arnés genérico de conformidad: recorre CUALQUIER interfaz que cumpla el contrato de
// spec/conformance-contract.md con el plan de pruebas derivado de su SceneSpec.
// No sabe nada de ningún caso. Recibe una `page` de Playwright ya abierta en la interfaz.
import { buildModel, handledEvents } from '../scenespec/model.mjs';

const SCENE = '[data-testid="scene"]';

async function position(page) {
  const el = page.locator(SCENE).first();
  if (!(await el.count())) return null;
  return { scene: await el.getAttribute('data-scene'), state: await el.getAttribute('data-state') };
}

async function waitFor(page, expect, timeout) {
  try {
    await page.locator(`${SCENE}[data-scene="${expect.scene}"][data-state="${expect.state}"]`).first().waitFor({ state: 'attached', timeout });
    return true;
  } catch { return false; }
}

/** Controles de usuario visibles y habilitados en este momento, por identificador de evento. */
async function visibleUserEvents(page) {
  return page.evaluate(() => {
    const out = new Set();
    // Un diálogo modal abierto deja inerte el resto de la página: lo que queda detrás no está disponible.
    const modal = document.querySelector('dialog[open]:modal');
    for (const el of document.querySelectorAll('[data-event]')) {
      if (el.getAttribute('data-source') === 'system') continue;
      if ((modal && !modal.contains(el)) || el.closest('[inert]')) continue;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const hidden = style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0;
      if (hidden || el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
      out.add(el.getAttribute('data-event'));
    }
    return [...out];
  });
}

/** Compara lo que la interfaz ofrece en un estado con lo que el contrato declara. */
async function auditState(page, model, pos) {
  const findings = [];
  const state = model.scenes.get(pos.scene)?.states?.[pos.state];
  if (!state) return [{ type: 'undeclared-state', severity: 'error', at: pos, detail: `La interfaz muestra «${pos.scene}/${pos.state}», que el contrato no declara.` }];
  const expected = new Set(handledEvents(model, pos.scene, pos.state).filter((e) => model.events.get(e)?.source === 'user'));
  const present = new Set(await visibleUserEvents(page));
  for (const e of present) {
    if (!model.events.has(e)) findings.push({ type: 'undeclared-control', severity: 'error', at: pos, event: e, detail: `Control con data-event="${e}", evento que el contrato no declara.` });
    else if (!expected.has(e)) findings.push({ type: 'undeclared-control', severity: 'error', at: pos, event: e, detail: `La interfaz ofrece «${e}» en un estado en el que el contrato no le asigna ninguna transición.` });
  }
  for (const e of expected) if (!present.has(e)) findings.push({ type: 'missing-control', severity: (state.recovery ?? []).includes(e) ? 'error' : 'warning', at: pos, event: e, detail: `El contrato permite «${e}» aquí y la interfaz no lo ofrece${(state.recovery ?? []).includes(e) ? ' (es una recuperación declarada)' : ' (puede depender de datos)'}.` });
  // Botones y enlaces visibles sin data-event: comportamiento que el contrato no puede ver.
  const untracked = await page.evaluate(() => {
    const labels = [];
    const modal = document.querySelector('dialog[open]:modal');
    for (const el of document.querySelectorAll('button, a[href], [role="button"], input[type="submit"], input[type="button"]')) {
      if (el.hasAttribute('data-event') || el.closest('[data-storydd-ignore]')) continue;
      if ((modal && !modal.contains(el)) || el.closest('[inert]')) continue;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0 || el.disabled) continue;
      labels.push((el.innerText || el.value || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 60));
    }
    return labels;
  });
  for (const label of untracked) findings.push({ type: 'untracked-control', severity: 'warning', at: pos, event: label, detail: `Control visible sin data-event: «${label}».` });
  // Campos de entrada: lo que el usuario puede rellenar aquí frente a lo que el contrato declara.
  const fields = await page.evaluate(() => {
    const out = [];
    const selector = 'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="hidden"]):not([type="image"]), select, textarea, [contenteditable=""], [contenteditable="true"]';
    const modal = document.querySelector('dialog[open]:modal');
    for (const el of document.querySelectorAll(selector)) {
      if (el.closest('[data-storydd-ignore]') || el.hasAttribute('data-guard')) continue;
      if ((modal && !modal.contains(el)) || el.closest('[inert]')) continue;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0 || rect.height === 0 || el.disabled || el.readOnly) continue;
      const byFor = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null;
      const label = el.getAttribute('aria-label') || byFor?.innerText || el.closest('label')?.innerText || el.getAttribute('name') || el.getAttribute('placeholder') || el.tagName.toLowerCase();
      out.push({ field: el.getAttribute('data-field'), label: String(label).replace(/\s+/g, ' ').trim().slice(0, 60) });
    }
    return out;
  });
  const declaresInputs = Array.isArray(state.inputs);
  const declared = new Set((state.inputs ?? []).map((i) => i.id));
  const offered = new Set();
  for (const f of fields) {
    if (f.field && (declaresInputs || declared.has(f.field))) {
      offered.add(f.field);
      if (!declared.has(f.field)) findings.push({ type: 'undeclared-input', severity: 'error', at: pos, event: f.field, detail: `Campo con data-field="${f.field}" («${f.label}») que el contrato no declara en este estado.` });
    } else if (declaresInputs) findings.push({ type: 'undeclared-input', severity: 'error', at: pos, event: f.label, detail: `Campo visible sin data-field («${f.label}») en un estado cuyos campos están declarados (${[...declared].join(', ') || 'ninguno'}).` });
    else findings.push({ type: 'untracked-input', severity: 'warning', at: pos, event: f.label, detail: `Campo visible que el contrato no puede ver: «${f.label}». El estado no declara \`inputs\`.` });
  }
  for (const id of declared) if (!offered.has(id)) findings.push({ type: 'missing-input', severity: 'error', at: pos, event: id, detail: `El contrato declara el campo «${id}» en este estado y la interfaz no lo ofrece (falta un campo visible y habilitado con data-field="${id}").` });
  if (state.feedback) {
    const fb = page.locator('[data-testid="feedback"]').first();
    const text = (await fb.count()) ? (await fb.innerText()).replace(/\s+/g, ' ').trim() : '';
    if (!text.includes(state.feedback.message.replace(/\s+/g, ' ').trim())) findings.push({ type: 'feedback-mismatch', severity: 'error', at: pos, detail: `Se esperaba el mensaje «${state.feedback.message}»; la interfaz muestra «${text || '(nada)'}».` });
  }
  return findings;
}

/**
 * Recorre un recorrido del plan. Devuelve { id, ok, steps, findings }.
 * `ok` es false si algún paso no llegó al estado esperado o no pudo provocarse.
 */
export async function walkPath(page, doc, plan, path, { timeout = 5000, audit = true } = {}) {
  const model = buildModel(doc);
  const findings = [];
  const seen = new Set();
  const auditOnce = async (pos) => {
    const key = `${pos.scene}/${pos.state}`;
    if (!audit || seen.has(key)) return;
    seen.add(key);
    findings.push(...(await auditState(page, model, pos)));
  };
  const fail = (step, detail) => ({ id: path.id, ok: false, events: path.steps.map((s) => s.event), failedAt: step?.event ?? '(inicio)', detail, findings });

  if (!(await waitFor(page, plan.start, timeout))) return fail(null, `La interfaz no arranca en «${plan.start.scene}/${plan.start.state}»; muestra ${JSON.stringify(await position(page))}.`);
  await auditOnce(plan.start);

  const hasHook = await page.evaluate(() => Boolean(window.__storydd && typeof window.__storydd.emit === 'function'));
  for (const step of path.steps) {
    // Las guardas de negocio son entradas del recorrido.
    if (hasHook) await page.evaluate((g) => window.__storydd.setGuards(g), step.guards);
    for (const box of await page.locator('[data-guard]').all()) await box.setChecked(Boolean(step.guards[await box.getAttribute('data-guard')]));

    // Con un diálogo modal abierto, el control válido es el de dentro del diálogo.
    const inModal = page.locator(`dialog[open] [data-event="${step.event}"]`);
    const control = (await inModal.count()) ? inModal.first() : page.locator(`[data-event="${step.event}"]`).first();
    // Un control de usuario puede tardar en aparecer si depende de datos que aún se están cargando.
    if (step.source === 'user') await control.waitFor({ state: 'attached', timeout }).catch(() => {});
    if (await control.count()) {
      try { await control.click({ timeout }); } catch (err) { return fail(step, `No se pudo accionar el control de «${step.event}»: ${String(err.message).split('\n')[0]}`); }
    } else if (step.source === 'system' && hasHook) {
      await page.evaluate((e) => window.__storydd.emit(e), step.event);
    } else {
      return fail(step, step.source === 'user'
        ? `La interfaz no ofrece ningún control con data-event="${step.event}" en ${JSON.stringify(await position(page))}.`
        : `No hay forma de provocar el evento de sistema «${step.event}» (falta window.__storydd.emit).`);
    }
    if (!(await waitFor(page, step.expect, timeout))) return fail(step, `Tras «${step.event}» se esperaba «${step.expect.scene}/${step.expect.state}»; la interfaz muestra ${JSON.stringify(await position(page))}.`);
    await auditOnce(step.expect);
  }
  return { id: path.id, ok: true, events: path.steps.map((s) => s.event), findings };
}

/** Recorre el plan completo. `open` debe dejar la página en el estado inicial. */
export async function runConformance(page, doc, plan, open, options = {}) {
  const paths = [];
  for (const path of plan.paths) {
    await open(page);
    paths.push(await walkPath(page, doc, plan, path, options));
  }
  const all = new Map();
  for (const p of paths) for (const f of p.findings) all.set(`${f.type}|${f.at.scene}/${f.at.state}|${f.event ?? ''}`, f);
  const findings = [...all.values()];
  const count = (type) => findings.filter((f) => f.type === type).length;
  return {
    spec: doc.id,
    summary: {
      paths: paths.length,
      pathsPassed: paths.filter((p) => p.ok).length,
      undeclaredControls: count('undeclared-control'),
      undeclaredStates: count('undeclared-state'),
      missingRecoveries: findings.filter((f) => f.type === 'missing-control' && f.severity === 'error').length,
      missingControls: findings.filter((f) => f.type === 'missing-control' && f.severity === 'warning').length,
      feedbackMismatches: count('feedback-mismatch'),
      untrackedControls: count('untracked-control'),
      undeclaredInputs: count('undeclared-input'),
      missingInputs: count('missing-input'),
      untrackedInputs: count('untracked-input'),
    },
    failedPaths: paths.filter((p) => !p.ok).map(({ findings: _f, ...rest }) => rest),
    findings,
  };
}
