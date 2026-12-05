// Diff semántico entre dos versiones de un SceneSpec.
// Clasifica cada cambio según method/07-roles-and-governance.md:
//   aclaracion · ampliacion · comportamiento · relajacion
// para que la revisión de código vea qué cambia en el comportamiento acordado y quién debe aprobarlo.
import { asBranches, RECOVERABLE_KINDS } from './model.mjs';

export const CLASS_LABEL = {
  relajacion: 'Relajación (requiere aprobación de producto, con motivo)',
  comportamiento: 'Cambio de comportamiento (requiere aprobación de producto)',
  ampliacion: 'Ampliación (diseño + ingeniería)',
  aclaracion: 'Aclaración (revisión normal)',
};
const ORDER = ['relajacion', 'comportamiento', 'ampliacion', 'aclaracion'];

const byId = (list) => new Map((list ?? []).map((x) => [x.id, x]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const norm = (b) => ({ to: b.to ?? null, toScene: b.toScene ?? null, resume: b.toScene ? (b.resume ?? 'initial') : null, state: b.state ?? null, guard: b.guard ?? null, actions: b.actions ?? [] });
const showBranch = (b) => `${b.guard ? `[${b.guard}] ` : ''}→ ${b.to ?? `escena ${b.toScene}${b.state ? `/${b.state}` : ''}${b.resume === 'last' ? ' (retoma)' : ''}`}${b.actions?.length ? ` / ${b.actions.join(', ')}` : ''}`;
const showT = (t) => asBranches(t).map((b) => showBranch(norm(b))).join(' | ');

function transitions(doc) {
  const out = new Map();
  const put = (owner, on) => { for (const [ev, t] of Object.entries(on ?? {})) out.set(`${owner} · ${ev}`, { owner, event: ev, t: asBranches(t).map(norm) }); };
  put('global', doc.global?.on);
  for (const s of doc.scenes ?? []) {
    put(`${s.id}`, s.on);
    for (const [id, st] of Object.entries(s.states ?? {})) put(`${s.id}/${id}`, st.on);
  }
  return out;
}

export function diffSpecs(before, after) {
  const changes = [];
  const add = (cls, path, text) => changes.push({ class: cls, path, text });

  // ----- requisitos y cobertura
  const reqA = byId(before.requirements), reqB = byId(after.requirements);
  for (const [id, r] of reqA) if (!reqB.has(id)) add('relajacion', `requirements[${id}]`, `Se elimina el requisito: «${r.text}»`);
  for (const [id, r] of reqB) {
    if (!reqA.has(id)) add('ampliacion', `requirements[${id}]`, `Requisito nuevo: «${r.text}»`);
    else if (reqA.get(id).text !== r.text) add('comportamiento', `requirements[${id}]`, `Cambia el texto del requisito: «${reqA.get(id).text}» → «${r.text}»`);
  }
  const criteria = (doc) => new Map((doc.scenes ?? []).flatMap((s) => (s.acceptance ?? []).map((c) => [c.id, { scene: s.id, c }])));
  const acA = criteria(before), acB = criteria(after);
  const describe = ({ scene, c }) => (c.given ? `${scene}/${c.given.state} + ${c.when} → ${c.then.scene ?? scene}/${c.then.state}` : `observacional (${c.method}): ${c.observe}`);
  for (const [id, x] of acA) if (!acB.has(id)) add('relajacion', `acceptance[${id}]`, `Se elimina el criterio (${describe(x)}); cubría ${x.c.covers.join(', ')}`);
  for (const [id, x] of acB) {
    if (!acA.has(id)) add('ampliacion', `acceptance[${id}]`, `Criterio nuevo: ${describe(x)}`);
    else if (!same(acA.get(id).c, x.c)) add('comportamiento', `acceptance[${id}]`, `Cambia el criterio: ${describe(acA.get(id))}  ⇒  ${describe(x)}`);
  }
  const coverage = (doc) => { const m = new Map(); for (const s of doc.scenes ?? []) for (const c of s.acceptance ?? []) for (const r of c.covers) m.set(r, (m.get(r) ?? 0) + 1); return m; };
  const covA = coverage(before), covB = coverage(after);
  for (const [id] of reqB) if (reqA.has(id) && (covB.get(id) ?? 0) < (covA.get(id) ?? 0)) add('relajacion', `requirements[${id}]`, `Pierde cobertura: de ${covA.get(id)} criterio(s) a ${covB.get(id) ?? 0}`);

  // ----- eventos, guardas, acciones
  const evA = byId(before.events), evB = byId(after.events);
  for (const [id] of evA) if (!evB.has(id)) add('comportamiento', `events[${id}]`, 'Se elimina el evento');
  for (const [id, e] of evB) {
    if (!evA.has(id)) add('ampliacion', `events[${id}]`, `Evento nuevo (${e.source})`);
    else {
      if (evA.get(id).source !== e.source) add('comportamiento', `events[${id}]`, `Cambia quién lo emite: ${evA.get(id).source} → ${e.source}`);
      if ((evA.get(id).label ?? '') !== (e.label ?? '')) add('aclaracion', `events[${id}]`, `Cambia el texto de la acción: «${evA.get(id).label ?? ''}» → «${e.label ?? ''}»`);
    }
  }
  for (const key of ['guards', 'actions']) {
    const a = byId(before[key]), b = byId(after[key]);
    for (const [id] of a) if (!b.has(id)) add('comportamiento', `${key}[${id}]`, 'Se elimina');
    for (const [id, x] of b) {
      if (!a.has(id)) add('ampliacion', `${key}[${id}]`, `Nueva (${x.kind})`);
      else if (a.get(id).kind !== x.kind) add(x.kind === 'ux' ? 'relajacion' : 'comportamiento', `${key}[${id}]`, `Cambia de autoridad: ${a.get(id).kind} → ${x.kind}${x.kind === 'ux' ? ' (una regla de negocio pasa a decidirse en la especificación)' : ''}`);
      else if (!same(a.get(id).expr ?? a.get(id).set, x.expr ?? x.set)) add('comportamiento', `${key}[${id}]`, 'Cambia su definición');
    }
  }

  // ----- escenas y estados
  const scA = byId(before.scenes), scB = byId(after.scenes);
  for (const [id] of scA) if (!scB.has(id)) add('comportamiento', `scenes[${id}]`, 'Se elimina la escena');
  for (const [id, s] of scB) {
    if (!scA.has(id)) { add('ampliacion', `scenes[${id}]`, `Escena nueva: «${s.title}» (${Object.keys(s.states).length} estados)`); continue; }
    const a = scA.get(id);
    if (a.purpose !== s.purpose) add('aclaracion', `scenes[${id}].purpose`, `«${a.purpose}» → «${s.purpose}»`);
    if (a.initial !== s.initial) add('comportamiento', `scenes[${id}].initial`, `Estado inicial: ${a.initial} → ${s.initial}`);
    if (!same(a.accessibility, s.accessibility)) add('aclaracion', `scenes[${id}].accessibility`, 'Cambia la accesibilidad declarada');
    for (const [st, x] of Object.entries(a.states)) {
      if (!s.states[st]) add(RECOVERABLE_KINDS.includes(x.kind) || x.kind === 'waiting' ? 'relajacion' : 'comportamiento', `scenes[${id}].states.${st}`, `Se elimina el estado (${x.kind})`);
    }
    for (const [st, x] of Object.entries(s.states)) {
      const p = `scenes[${id}].states.${st}`;
      const old = a.states[st];
      if (!old) { add('ampliacion', p, `Estado nuevo (${x.kind})`); continue; }
      if (old.kind !== x.kind) {
        const relax = (RECOVERABLE_KINDS.includes(old.kind) || old.kind === 'waiting') && !(RECOVERABLE_KINDS.includes(x.kind) || x.kind === 'waiting');
        add(relax ? 'relajacion' : 'comportamiento', p, `Cambia el tipo: ${old.kind} → ${x.kind}${relax ? ' (deja de tener las obligaciones de su tipo anterior)' : ''}`);
      }
      if (Boolean(old.resolves) !== Boolean(x.resolves)) add('comportamiento', p, x.resolves ? 'Pasa a ser desenlace' : 'Deja de ser desenlace');
      if ((old.feedback?.message ?? '') !== (x.feedback?.message ?? '')) add('aclaracion', `${p}.feedback`, `Mensaje: «${old.feedback?.message ?? ''}» → «${x.feedback?.message ?? ''}» (afecta a la conformidad)`);
      const ra = new Set(old.recovery ?? []), rb = new Set(x.recovery ?? []);
      for (const e of ra) if (!rb.has(e)) add('relajacion', `${p}.recovery`, `Se retira la recuperación «${e}»`);
      for (const e of rb) if (!ra.has(e)) add('ampliacion', `${p}.recovery`, `Recuperación nueva «${e}»`);
      // Campos de entrada: declararlos por primera vez acota la interfaz; quitarlos o añadirlos cambia lo que el usuario puede hacer.
      if (old.inputs === undefined && x.inputs !== undefined) add('ampliacion', `${p}.inputs`, `Se declaran los campos de entrada (${x.inputs.map((i) => i.id).join(', ') || 'ninguno'}); la interfaz ya no puede ofrecer otros en este estado`);
      else if (old.inputs !== undefined && x.inputs === undefined) add('relajacion', `${p}.inputs`, 'Se deja de declarar los campos de entrada; la interfaz puede ofrecer cualquiera');
      else if (old.inputs !== undefined) {
        const ia = byId(old.inputs), ib = byId(x.inputs);
        for (const [f] of ia) if (!ib.has(f)) add('comportamiento', `${p}.inputs`, `Se retira el campo «${f}»`);
        for (const [f, i] of ib) {
          if (!ia.has(f)) add('comportamiento', `${p}.inputs`, `Campo nuevo «${f}» (${i.label})`);
          else if (ia.get(f).label !== i.label) add('aclaracion', `${p}.inputs`, `Cambia la etiqueta del campo «${f}»: «${ia.get(f).label}» → «${i.label}»`);
        }
      }
    }
  }

  // ----- transiciones
  const tA = transitions(before), tB = transitions(after);
  for (const [key, x] of tA) {
    if (tB.has(key)) continue;
    const [scene, state] = x.owner.split('/');
    const stillThere = after.scenes?.find((s) => s.id === scene)?.states?.[state] || x.owner === 'global' || (!state && scB.has(scene));
    if (!stillThere) continue;
    // Quitar una salida de una espera (cancelar, o el desenlace de fallo) relaja el contrato.
    const kind = before.scenes?.find((s) => s.id === scene)?.states?.[state]?.kind;
    add(kind === 'waiting' ? 'relajacion' : 'comportamiento', key, `Se elimina la transición (${showT(x.t)})${kind === 'waiting' ? ' de un estado de espera' : ''}`);
  }
  for (const [key, x] of tB) {
    if (!tA.has(key)) add('ampliacion', key, `Transición nueva (${showT(x.t)})`);
    else if (!same(tA.get(key).t, x.t)) add('comportamiento', key, `${showT(tA.get(key).t)}  ⇒  ${showT(x.t)}`);
  }

  changes.sort((a, b) => ORDER.indexOf(a.class) - ORDER.indexOf(b.class) || a.path.localeCompare(b.path));
  const summary = Object.fromEntries(ORDER.map((c) => [c, changes.filter((x) => x.class === c).length]));
  return { summary, changes };
}

export function formatDiff({ summary, changes }, a, b) {
  if (!changes.length) return `Sin cambios semánticos entre ${a} y ${b}.`;
  const out = [`Cambios de ${a} a ${b}: ${ORDER.filter((c) => summary[c]).map((c) => `${summary[c]} ${c}`).join(' · ')}`];
  for (const cls of ORDER) {
    const list = changes.filter((c) => c.class === cls);
    if (!list.length) continue;
    out.push('', `${CLASS_LABEL[cls]}`);
    for (const c of list) out.push(`  • ${c.path}\n      ${c.text}`);
  }
  return out.join('\n');
}
