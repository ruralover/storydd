// Derivados de un SceneSpec válido: máquina XState, diagrama Mermaid, Gherkin,
// plan de pruebas por recorridos y matriz de trazabilidad.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  asBranches, candidates, handledEvents, step, initialConfig, businessGuardsFor,
} from './model.mjs';

import { HISTORY } from './constants.mjs';
export { HISTORY };

// ---------------------------------------------------------------- XState v5
/** Configuración JSON para `createMachine` de XState v5. Guardas y acciones quedan como nombres. */
export function toXState(model) {
  const { doc } = model;
  const rootId = doc.id;
  const mapTransitions = (on, level) => {
    const out = {};
    for (const [eventId, t] of Object.entries(on ?? {})) {
      const list = asBranches(t).map((b) => {
        const tr = {};
        if (b.to) tr.target = level === 'scene' ? `.${b.to}` : b.to;
        else tr.target = `#${rootId}.${b.toScene}${b.state ? `.${b.state}` : b.resume === 'last' ? `.${HISTORY}` : ''}`;
        if (b.guard) tr.guard = b.guard;
        if (b.actions?.length) tr.actions = [...b.actions];
        if (level === 'scene' && b.to) tr.reenter = false;
        return tr;
      });
      out[eventId] = list.length === 1 ? list[0] : list;
    }
    return out;
  };
  const states = {};
  for (const scene of doc.scenes) {
    const children = {};
    for (const [stateId, state] of Object.entries(scene.states)) {
      children[stateId] = { tags: [state.kind, ...(state.resolves ? ['resolves'] : [])], on: mapTransitions(state.on, 'state') };
    }
    children[HISTORY] = { type: 'history', history: 'shallow', target: scene.initial };
    states[scene.id] = { initial: scene.initial, on: mapTransitions(scene.on, 'scene'), states: children };
  }
  const context = {};
  for (const c of doc.context ?? []) context[c.id] = c.initial ?? null;
  return { id: rootId, initial: model.entryScene, context, on: mapTransitions(doc.global?.on, 'global'), states };
}

// ---------------------------------------------------------------- Mermaid
const mid = (s) => s.replace(/[^a-zA-Z0-9]/g, '_');

export function toMermaid(model) {
  const { doc } = model;
  const lines = ['stateDiagram-v2', `  [*] --> ${mid(model.entryScene)}`];
  const label = (eventId, b) => `${eventId}${b.guard ? ` [${b.guard}]` : ''}`;
  const cross = [];
  for (const scene of doc.scenes) {
    const s = mid(scene.id);
    lines.push(`  state "${scene.title}" as ${s} {`);
    lines.push(`    [*] --> ${s}__${scene.initial}`);
    for (const [stateId, state] of Object.entries(scene.states)) {
      const tag = state.resolves ? `${state.kind}, desenlace` : state.kind;
      lines.push(`    ${s}__${stateId}: ${stateId} (${tag})`);
      for (const [eventId, t] of Object.entries(state.on ?? {}))
        for (const b of asBranches(t)) {
          if (b.to) lines.push(`    ${s}__${stateId} --> ${s}__${b.to}: ${label(eventId, b)}`);
          else cross.push(`  ${s}__${stateId} --> ${mid(b.toScene)}${b.state ? `__${b.state}` : ''}: ${label(eventId, b)}${b.resume === 'last' ? ' (retoma)' : ''}`);
        }
    }
    lines.push('  }');
    for (const [eventId, t] of Object.entries(scene.on ?? {}))
      for (const b of asBranches(t))
        cross.push(`  ${s} --> ${b.to ? `${s}__${b.to}` : `${mid(b.toScene)}${b.state ? `__${b.state}` : ''}`}: ${label(eventId, b)}${b.resume === 'last' ? ' (retoma)' : ''}`);
  }
  lines.push(...cross);
  const globals = Object.entries(doc.global?.on ?? {});
  if (globals.length) {
    const txt = globals.flatMap(([e, t]) => asBranches(t).map((b) => `${label(e, b)} → ${b.toScene}`)).join('<br/>');
    lines.push(`  note right of ${mid(model.entryScene)}`, `    Desde cualquier escena:<br/>${txt}`, '  end note');
  }
  return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------- Gherkin
export function toGherkin(model) {
  const { doc } = model;
  const out = ['# language: es', `# Generado desde SceneSpec «${doc.id}». No editar a mano: corrige la especificación.`, `Característica: ${doc.title}`, `  ${doc.brief.outcome}`, ''];
  for (const scene of doc.scenes) {
    for (const c of scene.acceptance) {
      const tags = [`@${c.id}`, ...c.covers.map((r) => `@${r}`), `@escena-${scene.id}`];
      if (!c.given) {
        out.push(`  ${tags.join(' ')} @observacional @${c.method}`, `  Escenario: ${c.id} — ${c.observe}`, `    Dado que la persona está en la escena "${scene.title}"`, `    Entonces se constata: ${c.observe}`, '');
        continue;
      }
      const ev = model.events.get(c.when);
      const actor = ev.source === 'user' ? `la persona elige "${ev.label}"` : `el sistema emite ${ev.id}`;
      out.push(`  ${tags.join(' ')}`, `  Escenario: ${c.id} — ${scene.title}: ${c.when} desde ${c.given.state}`);
      out.push(`    Dado que la escena "${scene.id}" está en el estado "${c.given.state}"`);
      for (const [g, v] of Object.entries(c.given.guards ?? {})) out.push(`    Y la condición "${model.guards.get(g).description}" ${v ? 'se cumple' : 'no se cumple'}`);
      for (const [k, v] of Object.entries(c.given.context ?? {})) out.push(`    Y el dato "${k}" vale ${JSON.stringify(v)}`);
      out.push(`    Cuando ${actor}`);
      const target = model.scenes.get(c.then.scene ?? scene.id);
      out.push(`    Entonces la escena "${target.id}" queda en el estado "${c.then.state}"`);
      const fb = target.states[c.then.state]?.feedback?.message;
      if (fb) out.push(`    Y se comunica: "${fb}"`);
      out.push('');
    }
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- Plan de pruebas
const configKey = (c) => JSON.stringify([c.scene, c.state, c.ctx, c.last]);

function guardCombos(ids) {
  const combos = [{}];
  for (const id of ids) for (const c of [...combos]) { combos.push({ ...c, [id]: true }); }
  return combos;
}

/**
 * Recorridos que cubren todas las transiciones alcanzables.
 * Las guardas de negocio se tratan como entradas elegibles del recorrido (el probador las fija);
 * las guardas UX se evalúan de verdad sobre el contexto.
 */
export function testPlan(model, { maxConfigs = 50000 } = {}) {
  const start = initialConfig(model);
  const parent = new Map([[configKey(start), null]]);
  const queue = [start];
  const firstFiring = new Map(); // key de transición -> {from, stepInfo}
  let explored = 0;
  while (queue.length && explored < maxConfigs) {
    const config = queue.shift();
    explored++;
    for (const eventId of handledEvents(model, config.scene, config.state)) {
      for (const guards of guardCombos(businessGuardsFor(model, config.scene, config.state, eventId))) {
        const r = step(model, config, eventId, guards);
        if (!r) continue;
        const info = { event: eventId, source: model.events.get(eventId).source, guards, expect: { scene: r.config.scene, state: r.config.state }, transition: r.fired.key };
        if (!firstFiring.has(r.fired.key)) firstFiring.set(r.fired.key, { from: configKey(config), info });
        const k = configKey(r.config);
        if (!parent.has(k)) { parent.set(k, { from: configKey(config), info }); queue.push(r.config); }
      }
    }
  }
  const pathTo = (key) => { const steps = []; for (let p = parent.get(key); p; p = parent.get(p.from)) steps.unshift(p.info); return steps; };
  let paths = [...firstFiring.values()].map(({ from, info }) => [...pathTo(from), info]);
  // descarta recorridos que son prefijo de otro
  const sig = (p) => p.map((s) => `${s.transition}|${JSON.stringify(s.guards)}`).join('>');
  const sigs = paths.map(sig);
  paths = paths.filter((_, i) => !sigs.some((other, j) => j !== i && other.startsWith(sigs[i] + '>')));

  const all = [];
  for (const scene of model.doc.scenes) for (const stateId of Object.keys(scene.states)) for (const ev of handledEvents(model, scene.id, stateId)) for (const c of candidates(model, scene.id, stateId, ev)) all.push(c.key);
  const allKeys = [...new Set(all)];
  const uncovered = allKeys.filter((k) => !firstFiring.has(k));
  return {
    spec: model.doc.id,
    start: { scene: start.scene, state: start.state },
    paths: paths.map((steps, i) => ({ id: `P${String(i + 1).padStart(2, '0')}`, steps })),
    coverage: { transitions: allKeys.length, covered: allKeys.length - uncovered.length, uncovered, truncated: queue.length > 0 },
  };
}

// ---------------------------------------------------------------- Trazabilidad
/** requisito → arco → escena → criterio → estado/evento → componente → test → métrica */
export function traceMatrix(model, specFile) {
  const { doc } = model;
  const base = specFile ? dirname(resolve(specFile)) : null;
  const exists = (p) => (base && p ? existsSync(resolve(base, p)) : null);
  const rows = [];
  for (const req of doc.requirements) {
    const arcs = doc.arcs.filter((a) => a.requirements.includes(req.id)).map((a) => a.id);
    let any = false;
    for (const scene of doc.scenes) {
      const metricsOf = [...new Set((scene.analytics ?? []).map((a) => a.metric).filter(Boolean))];
      for (const c of scene.acceptance.filter((x) => x.covers.includes(req.id))) {
        any = true;
        rows.push({
          requirement: req.id, arcs, scene: scene.id, criterion: c.id,
          behaviour: c.given ? `${c.given.state} + ${c.when} → ${(c.then.scene ?? scene.id)}/${c.then.state}` : `observacional (${c.method})`,
          component: scene.implementation?.component ?? null,
          componentExists: exists(scene.implementation?.component),
          tests: (scene.implementation?.tests ?? []).map((t) => ({ path: t, exists: exists(t) })),
          metrics: metricsOf,
        });
      }
    }
    if (!any) rows.push({ requirement: req.id, arcs, scene: null, criterion: null, behaviour: null, component: null, componentExists: null, tests: [], metrics: [] });
  }
  return rows;
}

export function traceMarkdown(model, specFile) {
  const rows = traceMatrix(model, specFile);
  const mark = (v) => (v === true ? ' ✔' : v === false ? ' ✖ (no existe)' : '');
  const out = [`# Trazabilidad — ${model.doc.title}`, '', '| Requisito | Arco | Escena | Criterio | Comportamiento | Componente | Tests | Métrica |', '|---|---|---|---|---|---|---|---|'];
  for (const r of rows)
    out.push(`| ${r.requirement} | ${r.arcs.join(', ') || '—'} | ${r.scene ?? '**sin cobertura**'} | ${r.criterion ?? '—'} | ${r.behaviour ?? '—'} | ${r.component ? r.component + mark(r.componentExists) : '—'} | ${r.tests.map((t) => t.path + mark(t.exists)).join('<br/>') || '—'} | ${r.metrics.join(', ') || '—'} |`);
  return out.join('\n') + '\n';
}
