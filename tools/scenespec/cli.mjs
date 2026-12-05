#!/usr/bin/env node
// CLI de SceneSpec. Uso: node tools/scenespec/cli.mjs <orden> <archivo...> [--json] [--out <ruta>]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { loadSpec, formatDiagnostics } from './load.mjs';
import { toXState, toMermaid, toGherkin, testPlan, traceMarkdown, traceMatrix } from './generate.mjs';
import { RULES } from './semantics.mjs';
import { diffSpecs, formatDiff } from './diff.mjs';
import { buildModel, asBranches } from './model.mjs';

const HELP = `SceneSpec 0.2 — herramientas de referencia

  validate <archivo...>   Valida estructura e invariantes. Código de salida 1 si hay errores.
  xstate   <archivo>      Emite la configuración JSON de una máquina XState v5.
  mermaid  <archivo>      Emite el storyflow como diagrama Mermaid (stateDiagram-v2).
  gherkin  <archivo>      Emite los criterios de aceptación como escenarios Gherkin.
  paths    <archivo>      Emite un plan de pruebas: recorridos que cubren todas las transiciones.
  trace    <archivo>      Emite la matriz de trazabilidad requisito → … → test.
  criteria <archivo>      Propone los criterios given/when/then de las transiciones que ningún criterio cubre.
  diff     <antes> <después>  Diff semántico: qué cambia en el comportamiento acordado y quién debe aprobarlo.
  rules                   Lista los códigos de diagnóstico.

Opciones: --json (salida estructurada) · --out <ruta> (escribe en archivo) · --strict (los avisos cuentan como error)
          --fail-on-relaxation (diff: código de salida 1 si algún cambio relaja el contrato)`;

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i === -1) return false; args.splice(i, 1); return true; };
const option = (name) => { const i = args.indexOf(name); if (i === -1) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const json = flag('--json');
const strict = flag('--strict');
const failOnRelaxation = flag('--fail-on-relaxation');
const out = option('--out');
const [command, ...files] = args;

const emit = (text) => {
  if (out) { mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, text); console.error(`Escrito: ${out}`); }
  else process.stdout.write(text.endsWith('\n') ? text : text + '\n');
};

function requireValid(file) {
  const res = loadSpec(file);
  if (!res.ok) { console.error(formatDiagnostics(file, res.diagnostics)); console.error('\nLa especificación no es válida: no se genera nada a partir de ella.'); process.exit(1); }
  return res;
}

switch (command) {
  case 'validate': {
    if (!files.length) { console.error('Indica al menos un archivo.'); process.exit(2); }
    let failed = false;
    const results = files.map((file) => {
      const res = loadSpec(file);
      const bad = !res.ok || (strict && res.diagnostics.length > 0);
      failed ||= bad;
      return { file, ok: !bad, diagnostics: res.diagnostics };
    });
    if (json) emit(JSON.stringify(results, null, 2));
    else emit(results.map((r) => formatDiagnostics(r.file, r.diagnostics)).join('\n\n'));
    process.exit(failed ? 1 : 0);
    break;
  }
  case 'xstate': emit(JSON.stringify(toXState(requireValid(files[0]).model), null, 2)); break;
  case 'mermaid': emit(toMermaid(requireValid(files[0]).model)); break;
  case 'gherkin': emit(toGherkin(requireValid(files[0]).model)); break;
  case 'paths': emit(JSON.stringify(testPlan(requireValid(files[0]).model), null, 2)); break;
  case 'trace': {
    const { model } = requireValid(files[0]);
    emit(json ? JSON.stringify(traceMatrix(model, files[0]), null, 2) : traceMarkdown(model, files[0]));
    break;
  }
  case 'diff': {
    if (files.length !== 2) { console.error('Indica dos archivos: <antes> <después>.'); process.exit(2); }
    const [a, b] = files.map((f) => loadSpec(f));
    // Se comparan aunque alguno no sea válido (un cambio puede romper el contrato), siempre que puedan leerse.
    if (!a.doc || !b.doc) { console.error(formatDiagnostics(files[a.doc ? 1 : 0], (a.doc ? b : a).diagnostics)); process.exit(2); }
    const result = diffSpecs(a.doc, b.doc);
    emit(json ? JSON.stringify(result, null, 2) : formatDiff(result, files[0], files[1]));
    if (!b.ok) console.error('\nAviso: la versión nueva no es válida. Ejecuta validate.');
    process.exit(failOnRelaxation && result.summary.relajacion > 0 ? 1 : 0);
    break;
  }
  case 'criteria': {
    // Borrador de criterios: ahorra copiar a mano lo que el modelo ya dice. Funciona aunque el contrato
    // aún tenga errores (por ejemplo E012, requisito sin criterio), siempre que se pueda leer.
    const res = loadSpec(files[0]);
    if (!res.doc?.scenes) { console.error(formatDiagnostics(files[0], res.diagnostics)); process.exit(1); }
    const doc = res.doc;
    const model = res.model ?? buildModel(doc);
    const all = doc.scenes.flatMap((s) => s.acceptance ?? []);
    const used = new Set(all.map((c) => c.id));
    const prefix = (all[0]?.id ?? 'AC-1').replace(/\d+$/, '');
    let n = Math.max(0, ...all.map((c) => Number(/(\d+)$/.exec(c.id)?.[1] ?? 0)));
    const nextId = () => { let id; do { id = `${prefix}${++n}`; } while (used.has(id)); return id; };
    const covered = new Set(all.flatMap((c) => c.covers ?? []));
    const pending = (doc.requirements ?? []).filter((r) => !covered.has(r.id));
    const lines = ['# Borrador generado por `criteria`. Revisa cada línea: pon en `covers` el requisito que de verdad demuestra', '# y borra las que no demuestren ninguno. Un criterio que solo repite una transición obvia no añade nada.'];
    if (pending.length) lines.push(`# Requisitos sin ningún criterio: ${pending.map((r) => r.id).join(', ')}`);
    let total = 0;
    for (const scene of doc.scenes) {
      const have = new Set((scene.acceptance ?? []).filter((c) => c.given).map((c) => `${c.given.state}|${c.when}`));
      const block = [];
      for (const [stateId, state] of Object.entries(scene.states ?? {})) {
        for (const [eventId, t] of Object.entries(state.on ?? {})) {
          if (have.has(`${stateId}|${eventId}`)) continue;
          const branches = asBranches(t);
          branches.forEach((b, i) => {
            const guards = {};
            branches.slice(0, i + 1).forEach((x, j) => {
              const ref = x.guard; if (!ref) return;
              const id = ref.replace(/^!/, ''); if (model.guards.get(id)?.kind !== 'business') return;
              guards[id] = (j === i) !== ref.startsWith('!');
            });
            const given = Object.keys(guards).length ? `{ state: ${stateId}, guards: { ${Object.entries(guards).map(([k, v]) => `${k}: ${v}`).join(', ')} } }` : `{ state: ${stateId} }`;
            const target = b.to ? `{ state: ${b.to} }` : `{ scene: ${b.toScene}, state: ${b.state ?? (b.resume === 'last' ? '???' : model.scenes.get(b.toScene)?.initial ?? '???')} }`;
            const note = b.toScene && b.resume === 'last' ? '   # resume: last → añade given.last y el estado al que se vuelve' : '';
            block.push(`      - { id: ${nextId()}, covers: [REQ-?], given: ${given}, when: ${eventId}, then: ${target} }${note}`);
            total++;
          });
        }
      }
      if (block.length) lines.push('', `  # escena ${scene.id}`, ...block);
    }
    if (!total) lines.push('', '# Todas las transiciones de estado tienen ya un criterio.');
    emit(lines.join('\n'));
    break;
  }
  case 'rules': emit(Object.entries(RULES).map(([k, v]) => `${k}  ${v}`).join('\n')); break;
  default: console.log(HELP); process.exit(command ? 2 : 0);
}
