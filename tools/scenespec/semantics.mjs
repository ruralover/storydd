// Invariantes semánticos de SceneSpec 0.2: lo que JSON Schema no puede comprobar.
// Cada diagnóstico lleva código estable, ruta, mensaje y sugerencia de corrección.
import {
  buildModel, asBranches, candidates, handledEvents, edgesFrom, reachable, allNodes, nodeKey,
  step, initialContext, RECOVERABLE_KINDS,
} from './model.mjs';

export const RULES = {
  S000: 'Sintaxis: el archivo no puede leerse',
  S001: 'Estructura: el documento no cumple el esquema',
  E001: 'Identificador duplicado',
  E002: 'Referencia sin resolver',
  E003: 'Estado inicial inexistente',
  E004: 'Arco y escena no concuerdan',
  E005: 'Escena inalcanzable',
  E006: 'Estado inalcanzable',
  E007: 'Estado sin salida',
  E008: 'Espera sin respuesta del sistema',
  E009: 'Espera sin desenlace de fallo',
  E010: 'Espera sin salida para la persona',
  E011: 'Estado problemático sin recuperación válida',
  E012: 'Requisito sin cobertura',
  E013: 'Criterio de aceptación incoherente con el modelo',
  E014: 'Arco sin desenlace',
  E015: 'Estado trampa: el desenlace es inalcanzable',
  E016: 'Rama inalcanzable',
  E017: 'Dependencia de datos mal resuelta',
  E018: 'La especificación UX invade la lógica de negocio',
  E019: 'Escena sin salida voluntaria',
  E020: 'Transición global con destino local',
  W101: 'Evento ignorable en silencio',
  W102: 'Elemento declarado y no usado',
  W103: 'Supuesto sin evidencia',
  W104: 'Requisito fuera de todo arco',
  W105: 'Criterio de aceptación solo observacional',
  W106: 'El mensaje parece una instrucción de diseño',
  W107: 'Dos opciones con el mismo efecto',
  W108: 'Dejar de esperar devuelve al punto de partida',
  W109: 'Retorno sin comprobar qué se conserva',
};

export function checkSemantics(doc) {
  const model = buildModel(doc);
  const diags = [];
  const add = (code, path, message, hint) =>
    diags.push({ code, severity: code.startsWith('E') ? 'error' : 'warning', rule: RULES[code], path, message, hint });

  // ---------- E001 duplicados ----------
  const dup = (list, where) => {
    const seen = new Set();
    for (const item of list ?? []) {
      if (seen.has(item.id)) add('E001', `${where}[${item.id}]`, `El identificador «${item.id}» aparece más de una vez en ${where}.`, 'Cada identificador debe ser único y estable: renombra uno de los dos.');
      seen.add(item.id);
    }
  };
  for (const key of ['events', 'guards', 'actions', 'requirements', 'evidence', 'context', 'arcs', 'scenes']) dup(doc[key], key);
  dup(doc.brief?.successMetrics, 'brief.successMetrics');
  dup((doc.scenes ?? []).flatMap((s) => s.acceptance ?? []), 'acceptance');
  for (const s of doc.scenes ?? []) dup(s.beats, `scenes[${s.id}].beats`);

  // ---------- E002 referencias ----------
  const metrics = new Set((doc.brief?.successMetrics ?? []).map((m) => m.id));
  const ref = (map, id, path, what) => {
    const ok = map instanceof Set ? map.has(id) : map.has(id);
    if (!ok) add('E002', path, `${what} «${id}» no está declarado.`, `Decláralo en la sección correspondiente o corrige el nombre.`);
    return ok;
  };
  const used = { events: new Set(), guards: new Set(), actions: new Set(), context: new Set() };

  for (const id of doc.brief?.evidence ?? []) ref(model.evidence, id, 'brief.evidence', 'La evidencia');
  for (const r of doc.requirements ?? []) for (const id of r.evidence ?? []) ref(model.evidence, id, `requirements[${r.id}].evidence`, 'La evidencia');
  for (const g of doc.guards ?? []) if (g.expr) { ref(model.context, g.expr.ref, `guards[${g.id}].expr.ref`, 'El dato de contexto'); used.context.add(g.expr.ref); }
  for (const a of doc.actions ?? [])
    for (const key of Object.keys(a.set ?? {})) {
      used.context.add(key);
      if (ref(model.context, key, `actions[${a.id}].set.${key}`, 'El dato de contexto') && model.context.get(key).owner === 'business')
        add('E018', `actions[${a.id}].set.${key}`, `La acción UX «${a.id}» asigna «${key}», cuya autoridad es la lógica de negocio.`, 'Declara la acción como kind: business (sin `set`) o cambia el owner del dato.');
    }

  const checkMap = (on, owner, sceneId, isGlobal) => {
    for (const [eventId, t] of Object.entries(on ?? {})) {
      ref(model.events, eventId, `${owner}.on.${eventId}`, 'El evento');
      used.events.add(eventId);
      const branches = asBranches(t);
      branches.forEach((b, i) => {
        const p = `${owner}.on.${eventId}[${i}]`;
        if (b.guard) { const id = b.guard.replace(/^!/, ''); ref(model.guards, id, p, 'La guarda'); used.guards.add(id); }
        for (const a of b.actions ?? []) { ref(model.actions, a, p, 'La acción'); used.actions.add(a); }
        if (b.toScene) ref(model.scenes, b.toScene, p, 'La escena destino');
        if (b.toScene && b.state && model.scenes.get(b.toScene) && !model.scenes.get(b.toScene).states?.[b.state]) add('E002', p, `El estado destino «${b.state}» no existe en la escena «${b.toScene}».`, 'Corrige `state` o quítalo para entrar por el estado inicial.');
        if (b.to) {
          if (isGlobal) add('E020', p, `Una transición global no puede usar «to: ${b.to}»: no hay escena de referencia.`, 'Usa toScene en las transiciones de `global`.');
          else if (!model.scenes.get(sceneId)?.states?.[b.to]) add('E002', p, `El estado destino «${b.to}» no existe en la escena «${sceneId}».`, 'Corrige el nombre o usa toScene si el destino está en otra escena.');
        }
        if (!b.guard && i < branches.length - 1) add('E016', p, `La rama ${i} de «${eventId}» no tiene guarda, así que las ramas siguientes nunca se evalúan.`, 'Deja sin guarda solo la última rama (la alternativa por defecto).');
      });
      if (branches.every((b) => b.guard) && branches.length > 0) {
        // ¿hay un nivel superior que recoja el evento?
        const complementary = branches.length === 2 && branches[0].guard.replace(/^!/, '') === branches[1].guard.replace(/^!/, '') && branches[0].guard !== branches[1].guard;
        if (!complementary) add('W101', `${owner}.on.${eventId}`, `Todas las ramas de «${eventId}» tienen guarda: si ninguna se cumple, el evento puede ignorarse sin respuesta visible.`, 'Añade una rama final sin guarda que explique a la persona por qué no ocurre nada, o confirma que un nivel superior recoge el evento.');
      }
    }
  };
  checkMap(doc.global?.on, 'global', null, true);

  // ---------- arcos y escenas ----------
  for (const arc of doc.arcs ?? []) {
    for (const r of arc.requirements ?? []) ref(model.requirements, r, `arcs[${arc.id}].requirements`, 'El requisito');
    for (const s of arc.scenes ?? []) ref(model.scenes, s, `arcs[${arc.id}].scenes`, 'La escena');
    if (!arc.scenes?.includes(arc.entry)) add('E004', `arcs[${arc.id}].entry`, `La escena de entrada «${arc.entry}» no figura en las escenas del arco.`, 'Añádela a arcs[].scenes o corrige entry.');
  }
  const criteria = [];
  for (const scene of doc.scenes ?? []) {
    const sp = `scenes[${scene.id}]`;
    const arc = model.arcs.get(scene.arc);
    if (!arc) add('E002', `${sp}.arc`, `El arco «${scene.arc}» no está declarado.`, 'Declara el arco o corrige el nombre.');
    else if (!arc.scenes.includes(scene.id)) add('E004', `${sp}.arc`, `La escena dice pertenecer al arco «${scene.arc}», pero el arco no la incluye.`, 'Añade la escena a arcs[].scenes.');
    if (!scene.states?.[scene.initial]) add('E003', `${sp}.initial`, `El estado inicial «${scene.initial}» no existe en la escena.`, 'Corrige initial o añade el estado.');
    checkMap(scene.on, sp, scene.id, false);
    for (const [stateId, state] of Object.entries(scene.states ?? {})) {
      checkMap(state.on, `${sp}.states.${stateId}`, scene.id, false);
      if (/\bse (muestran?|indican?|enumeran?|listan?|describen?|explican?)\b/i.test(state.feedback?.message ?? '')) add('W106', `${sp}.states.${stateId}.feedback`, `«${state.feedback.message}» describe lo que la interfaz debe mostrar en lugar de decírselo a la persona.`, 'Deja en `message` solo el texto que leerá la persona y pasa la indicación a description o a un beat.');
      for (const ev of state.recovery ?? []) { ref(model.events, ev, `${sp}.states.${stateId}.recovery`, 'El evento'); used.events.add(ev); }
      // Operación que puede haberse hecho: la salida de la espera vuelve al estado que la lanzó.
      if (state.kind === 'waiting' && state['x-idempotent'] !== true) {
        for (const [ev, t] of Object.entries(state.on ?? {})) {
          if (model.events.get(ev)?.source !== 'user') continue;
          for (const b of asBranches(t)) {
            const origin = b.to && scene.states?.[b.to];
            if (!origin || origin.kind !== 'interactive') continue; // volver a un estado de resultado incierto (partial, error) no produce aviso
            const launcher = Object.entries(origin.on ?? {}).find(([e2, t2]) => model.events.get(e2)?.source === 'user' && asBranches(t2).some((x) => x.to === stateId));
            if (launcher) add('W108', `${sp}.states.${stateId}.on.${ev}`, `«${ev}» devuelve de la espera «${stateId}» a «${b.to}», desde donde «${launcher[0]}» la lanza otra vez. Si la operación cambia algo (un envío, un pago, una reserva), puede haberse hecho aunque la persona deje de esperar, y repetirla la duplica.`, 'Lleva la salida a un estado de resultado incierto y permite reintentar solo tras comprobarlo (method/06-patterns.md, patrón 7). Si la espera es una consulta que puede repetirse sin efecto, márcala con `x-idempotent: true`.');
          }
        }
      }
      // Bifurcación decorativa: dos eventos de usuario, en el mismo estado, con transiciones idénticas.
      const effects = new Map();
      for (const [ev, t] of Object.entries(state.on ?? {})) {
        if (model.events.get(ev)?.source !== 'user') continue;
        const key = JSON.stringify(asBranches(t).map((b) => [b.to ?? null, b.toScene ?? null, b.toScene ? (b.state ?? b.resume ?? 'initial') : null, b.guard ?? null, b.actions ?? []]));
        if (effects.has(key)) add('W107', `${sp}.states.${stateId}.on.${ev}`, `«${effects.get(key)}» y «${ev}» llevan al mismo sitio con las mismas condiciones y acciones: para el contrato son la misma opción.`, 'Si la elección cambia lo que ocurre después, exprésalo con una guarda, una acción o un destino distinto. Si la diferencia está solo en datos que el contrato no modela, acéptalo; si no hay ninguna, sobra una opción.');
        else effects.set(key, ev);
      }
    }
    for (const d of scene.data ?? []) {
      ref(model.context, d.id, `${sp}.data[${d.id}]`, 'El dato de contexto'); used.context.add(d.id);
      if (d.onMissing) {
        const st = scene.states?.[d.onMissing];
        if (!st) add('E017', `${sp}.data[${d.id}].onMissing`, `El estado «${d.onMissing}» no existe en la escena.`, 'Indica un estado de la propia escena.');
        else if (!RECOVERABLE_KINDS.includes(st.kind)) add('E017', `${sp}.data[${d.id}].onMissing`, `Si falta «${d.id}» se muestra «${d.onMissing}», que es de tipo ${st.kind}.`, 'El estado para un dato ausente debe ser empty, partial, error o blocked.');
      }
    }
    for (const b of scene.beats ?? []) if (b.state && !scene.states?.[b.state]) add('E002', `${sp}.beats[${b.id}].state`, `El estado «${b.state}» no existe en la escena.`, 'Corrige el nombre del estado.');
    for (const a of scene.analytics ?? []) {
      if (a.onEvent) { ref(model.events, a.onEvent, `${sp}.analytics[${a.id}]`, 'El evento'); }
      if (a.onState && !scene.states?.[a.onState]) add('E002', `${sp}.analytics[${a.id}]`, `El estado «${a.onState}» no existe en la escena.`, 'Corrige el nombre del estado.');
      if (a.metric) ref(metrics, a.metric, `${sp}.analytics[${a.id}].metric`, 'La métrica');
    }
    for (const c of scene.acceptance ?? []) {
      criteria.push({ scene, c });
      for (const r of c.covers ?? []) ref(model.requirements, r, `${sp}.acceptance[${c.id}].covers`, 'El requisito');
    }
  }

  // Retornos con `resume: last` a escenas con datos del usuario: el contrato devuelve el estado, no los datos.
  const resumed = new Set();
  const collect = (on) => { for (const t of Object.values(on ?? {})) for (const b of asBranches(t)) if (b.toScene && b.resume === 'last') resumed.add(b.toScene); };
  collect(doc.global?.on);
  for (const scene of doc.scenes ?? []) { collect(scene.on); for (const st of Object.values(scene.states ?? {})) collect(st.on); }
  for (const scene of doc.scenes ?? []) {
    if (!resumed.has(scene.id)) continue;
    const holdsData = Object.values(scene.states ?? {}).some((st) => (st.inputs ?? []).length) || (scene.data ?? []).length;
    const checked = (scene.acceptance ?? []).some((c) => c.observe && c.method === 'automatic');
    if (holdsData && !checked) add('W109', `scenes[${scene.id}]`, `A esta escena se vuelve con «resume: last» y tiene datos de la persona o del servicio, pero ningún criterio comprueba qué reaparece al volver. «resume: last» devuelve el estado, no los datos.`, 'Añade a la escena un criterio `observe` con `method: automatic` que diga qué debe seguir ahí (la selección, lo escrito, lo guardado) y pruébalo sobre la interfaz.');
  }

  // Si las referencias básicas fallan, el análisis de grafo daría ruido: se devuelve lo encontrado.
  if (diags.some((d) => ['E002', 'E003', 'E004', 'E020'].includes(d.code))) return finish(diags, model);

  // ---------- E005/E006 alcanzabilidad ----------
  const entry = model.scenes.get(model.entryScene);
  const start = { scene: entry.id, state: entry.initial };
  const seen = reachable(model, [start]);
  for (const scene of doc.scenes) {
    const states = Object.keys(scene.states);
    if (!states.some((s) => seen.has(`${scene.id}/${s}`))) {
      add('E005', `scenes[${scene.id}]`, `Ningún recorrido desde la escena de entrada «${entry.id}» llega a esta escena.`, 'Añade una transición con toScene hacia ella o elimínala.');
      continue;
    }
    for (const s of states)
      if (!seen.has(`${scene.id}/${s}`)) add('E006', `scenes[${scene.id}].states.${s}`, `Ninguna transición conduce al estado «${s}».`, 'Añade la transición que falta o elimina el estado.');
  }

  // ---------- por estado: E007-E011, E014, E015, E019 ----------
  const resolving = allNodes(model).filter((n) => model.scenes.get(n.scene).states[n.state].resolves);
  for (const arc of doc.arcs)
    if (!resolving.some((n) => arc.scenes.includes(n.scene)))
      add('E014', `arcs[${arc.id}]`, `Ningún estado de las escenas del arco está marcado con resolves: true.`, 'Marca el estado en el que la persona ha logrado el objetivo del arco.');

  const canResolve = new Set();
  if (resolving.length) {
    // búsqueda hacia atrás: nodos desde los que se alcanza algún desenlace
    const incoming = new Map();
    for (const n of allNodes(model))
      for (const e of edgesFrom(model, n.scene, n.state)) {
        const k = nodeKey(e.to);
        if (!incoming.has(k)) incoming.set(k, []);
        incoming.get(k).push(nodeKey(n));
      }
    const queue = resolving.map(nodeKey);
    queue.forEach((k) => canResolve.add(k));
    while (queue.length) for (const p of incoming.get(queue.shift()) ?? []) if (!canResolve.has(p)) { canResolve.add(p); queue.push(p); }
  }

  for (const scene of doc.scenes) {
    let voluntaryExit = false;
    for (const [stateId, state] of Object.entries(scene.states)) {
      const p = `scenes[${scene.id}].states.${stateId}`;
      const edges = edgesFrom(model, scene.id, stateId);
      const src = (e) => model.events.get(e.eventId)?.source;
      const kindOf = (n) => model.scenes.get(n.scene)?.states?.[n.state]?.kind;
      const userEdges = edges.filter((e) => src(e) === 'user');
      const systemEdges = edges.filter((e) => src(e) === 'system');
      if (userEdges.some((e) => e.to.scene !== scene.id)) voluntaryExit = true;

      if (edges.length === 0 && !state.resolves)
        add('E007', p, `El estado «${stateId}» no tiene ninguna transición de salida y no es un desenlace.`, 'Añade una salida (continuar, volver, cancelar) o márcalo con resolves: true.');

      if (state.kind === 'waiting') {
        if (systemEdges.length === 0) add('E008', p, `La espera «${stateId}» no declara ningún evento de sistema que la termine.`, 'Añade la respuesta del sistema (éxito y fallo) como eventos con source: system.');
        else if (!systemEdges.some((e) => ['error', 'partial', 'empty', 'blocked'].includes(kindOf(e.to))))
          add('E009', p, `La espera «${stateId}» solo contempla el caso favorable.`, 'Añade al menos un evento de sistema que lleve a un estado error, partial, empty o blocked.');
        if (userEdges.length === 0) add('E010', p, `Durante la espera «${stateId}» la persona no puede cancelar ni salir.`, 'Añade un evento de usuario (cancelar, volver) en el estado, en la escena o en `global`.');
      }

      if (RECOVERABLE_KINDS.includes(state.kind)) {
        if (!state.recovery?.length) add('E011', p, `El estado «${stateId}» (${state.kind}) no declara recuperación.`, 'Añade `recovery` con los eventos de usuario que permiten salir del problema.');
        for (const ev of state.recovery ?? []) {
          if (model.events.get(ev)?.source !== 'user') add('E011', `${p}.recovery`, `«${ev}» no es un evento de usuario: la recuperación debe estar en manos de la persona.`, 'Usa un evento con source: user.');
          else if (!candidates(model, scene.id, stateId, ev).length) add('E011', `${p}.recovery`, `La recuperación «${ev}» no tiene ninguna transición desde este estado.`, 'Añade la transición en el estado, en la escena o en `global`.');
        }
      }

      if (resolving.length && seen.has(`${scene.id}/${stateId}`) && !canResolve.has(`${scene.id}/${stateId}`))
        add('E015', p, `Desde «${stateId}» no existe ningún recorrido que llegue a un desenlace.`, 'Añade una salida que permita retomar el recorrido.');
    }
    if (doc.scenes.length > 1 && !voluntaryExit)
      add('E019', `scenes[${scene.id}]`, `La persona no puede salir de esta escena por decisión propia: ninguna transición de usuario lleva a otra escena.`, 'Añade una salida voluntaria en la escena o una transición en `global`. Cerrar la aplicación no cuenta: si la salida real es «guardar y volver otro día», modela a dónde se vuelve.');
  }

  // ---------- E012/E013 cobertura y coherencia de criterios ----------
  const covered = new Set();
  for (const { scene, c } of criteria) {
    const p = `scenes[${scene.id}].acceptance[${c.id}]`;
    c.covers.forEach((r) => covered.add(r));
    if (!c.given) continue;
    if (!scene.states[c.given.state]) { add('E013', `${p}.given.state`, `El estado «${c.given.state}» no existe en la escena «${scene.id}».`, 'Corrige el estado de partida.'); continue; }
    if (!model.events.has(c.when)) { add('E013', `${p}.when`, `El evento «${c.when}» no está declarado.`, 'Corrige el evento.'); continue; }
    for (const g of Object.keys(c.given.guards ?? {})) if (!model.guards.has(g)) add('E013', `${p}.given.guards`, `La guarda «${g}» no está declarada.`, 'Corrige el nombre de la guarda.');
    for (const [sc, st] of Object.entries(c.given.last ?? {})) if (!model.scenes.get(sc)?.states?.[st]) add('E013', `${p}.given.last`, `«${sc}/${st}» no existe.`, 'Corrige la escena o el estado.');
    const config = { scene: scene.id, state: c.given.state, ctx: { ...initialContext(model), ...(c.given.context ?? {}) }, last: { ...(c.given.last ?? {}) } };
    const result = step(model, config, c.when, c.given.guards ?? {});
    const expected = { scene: c.then.scene ?? scene.id, state: c.then.state };
    if (!result) add('E013', p, `Según el modelo, «${c.when}» no produce ningún cambio desde «${scene.id}/${c.given.state}» con las guardas indicadas; el criterio espera «${expected.scene}/${expected.state}».`, 'Añade la transición al modelo o corrige el criterio: uno de los dos no refleja lo acordado.');
    else if (result.config.scene !== expected.scene || result.config.state !== expected.state)
      add('E013', p, `El criterio espera «${expected.scene}/${expected.state}», pero el modelo lleva a «${result.config.scene}/${result.config.state}».`, 'Decide cuál es el comportamiento acordado y corrige el otro.');
    else for (const [k, v] of Object.entries(c.then.context ?? {}))
      if (result.config.ctx[k] !== v) add('E013', `${p}.then.context.${k}`, `El criterio espera ${k} = ${JSON.stringify(v)}, pero el modelo deja ${JSON.stringify(result.config.ctx[k])}.`, 'Revisa las acciones de la transición.');
  }
  const inArc = new Set(doc.arcs.flatMap((a) => a.requirements));
  for (const r of doc.requirements) {
    if (!covered.has(r.id)) add('E012', `requirements[${r.id}]`, `Ningún criterio de aceptación cubre el requisito «${r.id}».`, 'Añade un criterio con covers: [' + r.id + '] o retira el requisito.');
    else if (!criteria.some(({ c }) => c.given && c.covers.includes(r.id))) add('W105', `requirements[${r.id}]`, `El requisito solo está cubierto por criterios observacionales; no hay comprobación automática derivable.`, 'Es aceptable si el requisito depende de la percepción de personas; si no, añade un criterio given/when/then.');
    if (!inArc.has(r.id)) add('W104', `requirements[${r.id}]`, `El requisito no pertenece a ningún arco.`, 'Asígnalo a un arco para mantener la trazabilidad.');
  }

  // ---------- avisos ----------
  for (const e of doc.events) if (!used.events.has(e.id)) add('W102', `events[${e.id}]`, `El evento «${e.id}» no se usa en ninguna transición.`, 'Elimínalo o añade la transición.');
  for (const g of doc.guards ?? []) if (!used.guards.has(g.id)) add('W102', `guards[${g.id}]`, `La guarda «${g.id}» no se usa.`, 'Elimínala o úsala.');
  for (const a of doc.actions ?? []) if (!used.actions.has(a.id)) add('W102', `actions[${a.id}]`, `La acción «${a.id}» no se usa.`, 'Elimínala o úsala.');
  for (const ev of doc.evidence ?? []) if (ev.kind === 'assumption') add('W103', `evidence[${ev.id}]`, `«${ev.id}» es un supuesto sin evidencia.`, 'Sustitúyelo por investigación o datos cuando existan.');

  return finish(diags, model);
}

function finish(diags, model) {
  const order = { error: 0, warning: 1 };
  diags.sort((a, b) => order[a.severity] - order[b.severity] || a.code.localeCompare(b.code));
  return { diagnostics: diags, model };
}
