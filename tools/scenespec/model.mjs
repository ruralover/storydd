// Modelo en memoria de un documento SceneSpec y su semántica de ejecución de referencia.
// La semántica replica la de un statechart: se busca la transición en el estado,
// después en la escena y por último en `global`; gana la primera rama habilitada.

export const RECOVERABLE_KINDS = ['empty', 'partial', 'error', 'blocked'];

export function buildModel(doc) {
  const byId = (list) => new Map((list ?? []).map((x) => [x.id, x]));
  const model = {
    doc,
    events: byId(doc.events),
    guards: byId(doc.guards),
    actions: byId(doc.actions),
    requirements: byId(doc.requirements),
    evidence: byId(doc.evidence),
    context: byId(doc.context),
    arcs: byId(doc.arcs),
    scenes: byId(doc.scenes),
  };
  model.entryScene = doc.arcs?.[0]?.entry;
  return model;
}

export const asBranches = (t) => (Array.isArray(t) ? t : [t]);

/** Niveles en los que puede resolverse un evento, del más específico al más general. */
export function levels(model, sceneId, stateId) {
  const scene = model.scenes.get(sceneId);
  const state = scene?.states?.[stateId];
  return [
    { level: 'state', owner: `scenes[${sceneId}].states.${stateId}`, on: state?.on ?? {} },
    { level: 'scene', owner: `scenes[${sceneId}]`, on: scene?.on ?? {} },
    { level: 'global', owner: 'global', on: model.doc.global?.on ?? {} },
  ];
}

/** Todas las ramas candidatas para un evento desde (escena, estado), en orden de evaluación. */
export function candidates(model, sceneId, stateId, eventId) {
  const out = [];
  for (const lv of levels(model, sceneId, stateId)) {
    const t = lv.on[eventId];
    if (!t) continue;
    asBranches(t).forEach((branch, index) =>
      out.push({ ...lv, eventId, branch, index, key: `${lv.owner}.on.${eventId}[${index}]` }),
    );
  }
  return out;
}

/** Eventos que tienen alguna transición definida desde (escena, estado). */
export function handledEvents(model, sceneId, stateId) {
  const ids = new Set();
  for (const lv of levels(model, sceneId, stateId)) Object.keys(lv.on).forEach((e) => ids.add(e));
  return [...ids];
}

export function evalExpr(expr, ctx) {
  const v = ctx[expr.ref];
  switch (expr.op) {
    case 'set': return v !== undefined && v !== null && v !== false && v !== '';
    case 'unset': return v === undefined || v === null || v === false || v === '';
    case 'eq': return v === expr.value;
    case 'neq': return v !== expr.value;
    case 'gte': return typeof v === 'number' && v >= expr.value;
    case 'lte': return typeof v === 'number' && v <= expr.value;
    default: return false;
  }
}

/** Evalúa una referencia de guarda. Las guardas de negocio se leen de `guardValues` (por defecto, false). */
export function evalGuard(model, ref, ctx, guardValues = {}) {
  if (!ref) return true;
  const negated = ref.startsWith('!');
  const id = negated ? ref.slice(1) : ref;
  const guard = model.guards.get(id);
  let value;
  if (!guard) value = false;
  else if (guard.kind === 'ux') value = evalExpr(guard.expr, ctx);
  else value = Boolean(guardValues[id]);
  return negated ? !value : value;
}

export function initialContext(model) {
  const ctx = {};
  for (const c of model.doc.context ?? []) if (c.initial !== undefined) ctx[c.id] = c.initial;
  return ctx;
}

export function initialConfig(model) {
  const scene = model.scenes.get(model.entryScene);
  return { scene: scene.id, state: scene.initial, ctx: initialContext(model), last: {} };
}

/** Destino de una rama desde una configuración, sin evaluar guardas. */
export function targetOf(model, config, branch) {
  if (branch.to) return { scene: config.scene, state: branch.to };
  const target = model.scenes.get(branch.toScene);
  if (!target) return null;
  const last = branch.resume === 'last' ? config.last?.[target.id] : undefined;
  return { scene: target.id, state: branch.state ?? last ?? target.initial };
}

/** Ejecuta un evento. Devuelve la nueva configuración y la rama disparada, o null si el evento se ignora. */
export function step(model, config, eventId, guardValues = {}) {
  for (const cand of candidates(model, config.scene, config.state, eventId)) {
    if (!evalGuard(model, cand.branch.guard, config.ctx, guardValues)) continue;
    const target = targetOf(model, config, cand.branch);
    if (!target) return null;
    let ctx = config.ctx;
    for (const actionId of cand.branch.actions ?? []) {
      const action = model.actions.get(actionId);
      if (action?.kind === 'ux' && action.set) ctx = { ...ctx, ...action.set };
    }
    const last = { ...config.last, [config.scene]: config.state };
    return { config: { ...target, ctx, last }, fired: cand };
  }
  return null;
}

/** Guardas de negocio que intervienen al resolver un evento desde (escena, estado). */
export function businessGuardsFor(model, sceneId, stateId, eventId) {
  const ids = new Set();
  for (const cand of candidates(model, sceneId, stateId, eventId)) {
    const ref = cand.branch.guard;
    if (!ref) continue;
    const id = ref.replace(/^!/, '');
    if (model.guards.get(id)?.kind === 'business') ids.add(id);
  }
  return [...ids];
}

/** Aristas (sin evaluar guardas) desde un nodo escena/estado. */
export function edgesFrom(model, sceneId, stateId) {
  const edges = [];
  for (const eventId of handledEvents(model, sceneId, stateId)) {
    for (const cand of candidates(model, sceneId, stateId, eventId)) {
      const b = cand.branch;
      const targetScene = b.to ? sceneId : b.toScene;
      const scene = model.scenes.get(targetScene);
      if (!scene) continue;
      const targetState = b.to ?? b.state ?? scene.initial;
      edges.push({ ...cand, from: { scene: sceneId, state: stateId }, to: { scene: targetScene, state: targetState } });
    }
  }
  return edges;
}

export const nodeKey = (n) => `${n.scene}/${n.state}`;

/** Nodos alcanzables desde un conjunto de nodos iniciales, ignorando guardas. */
export function reachable(model, starts) {
  const seen = new Set(starts.map(nodeKey));
  const queue = [...starts];
  while (queue.length) {
    const n = queue.shift();
    for (const e of edgesFrom(model, n.scene, n.state)) {
      const k = nodeKey(e.to);
      if (!seen.has(k) && model.scenes.get(e.to.scene)?.states?.[e.to.state]) {
        seen.add(k);
        queue.push(e.to);
      }
    }
  }
  return seen;
}

export function allNodes(model) {
  const nodes = [];
  for (const scene of model.doc.scenes ?? [])
    for (const stateId of Object.keys(scene.states ?? {})) nodes.push({ scene: scene.id, state: stateId });
  return nodes;
}
