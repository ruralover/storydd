// Pruebas de contrato de SceneSpec 0.2: validación positiva y negativa, derivados y
// conformidad entre la semántica de referencia y XState v5.
// Ejecutar: npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import YAML from 'yaml';
import { createMachine, createActor } from 'xstate';
import { loadSpec, validateDoc, formatDiagnostics } from '../tools/scenespec/load.mjs';
import { toXState, toMermaid, toGherkin, testPlan, traceMatrix } from '../tools/scenespec/generate.mjs';
import { implementations, position } from '../tools/scenespec/runtime.mjs';
import { diffSpecs } from '../tools/scenespec/diff.mjs';
import { buildModel, step, initialConfig } from '../tools/scenespec/model.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const STARTER = join(root, 'templates', 'scenespec-starter.yaml');
const ex = (name) => (name === 'starter' ? STARTER : join(root, 'spec', 'examples', `${name}.scenespec.yaml`));
const EXAMPLES = ['site-selection'];
const parse = (name) => YAML.parse(readFileSync(ex(name), 'utf8'));
const codes = (doc) => validateDoc(doc).diagnostics.map((d) => d.code);
const scene = (doc, id) => doc.scenes.find((s) => s.id === id);

describe('ejemplos válidos', () => {
  for (const name of EXAMPLES) {
    test(`${name} es válido`, () => {
      const res = loadSpec(ex(name));
      assert.equal(res.ok, true, formatDiagnostics(name, res.diagnostics));
      assert.deepEqual(res.diagnostics.filter((d) => d.severity === 'error'), []);
    });
  }
});

describe('ejemplos inválidos (spec/examples/invalid)', () => {
  const dir = join(root, 'spec', 'examples', 'invalid');
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.yaml'))) {
    test(file, () => {
      const text = readFileSync(join(dir, file), 'utf8');
      const expected = /^# expect: (.+)$/m.exec(text)[1].split(',').map((s) => s.trim());
      const res = loadSpec(join(dir, file));
      assert.equal(res.ok, false);
      const found = res.diagnostics.map((d) => d.code);
      for (const code of expected) assert.ok(found.includes(code), `se esperaba ${code}; se obtuvo ${found.join(', ')}`);
      for (const d of res.diagnostics) { assert.ok(d.message.length > 10); assert.ok(d.hint.length > 5); }
    });
  }
});

describe('invariantes: cada mutación produce su diagnóstico', () => {
  // «starter» es la plantilla de una escena (templates/); «site-selection», el caso de cinco escenas.
  const cases = {
    'S001 campo desconocido': ['S001', 'starter', (d) => { d.scenes[0].screen = 'x'; }],
    'S001 evento de usuario sin etiqueta': ['S001', 'starter', (d) => { delete d.events[0].label; }],
    'S001 guarda de negocio con expresión': ['S001', 'starter', (d) => { d.guards[0].expr = { ref: 'x', op: 'set' }; }],
    'S001 transición con to y toScene': ['S001', 'site-selection', (d) => { scene(d, 'explore').states.browsing.on.SELECT_ZONE.toScene = 'criteria'; }],
    'E001 evento duplicado': ['E001', 'starter', (d) => { d.events.push({ ...d.events[0] }); }],
    'E002 estado destino inexistente': ['E002', 'starter', (d) => { d.scenes[0].states.failed.on.RETRY.to = 'nowhere'; }],
    'E002 guarda no declarada': ['E002', 'starter', (d) => { d.scenes[0].states.editing.on.SUBMIT[0].guard = 'ghost'; }],
    'E003 inicial inexistente': ['E003', 'starter', (d) => { d.scenes[0].initial = 'start'; }],
    'E004 arco no incluye la escena': ['E004', 'site-selection', (d) => { d.arcs[0].scenes = ['criteria', 'explore', 'evaluate', 'compare']; }],
    'E005 escena inalcanzable': ['E005', 'site-selection', (d) => { scene(d, 'compare').states.comparing.on.CHOOSE_SITE = { to: 'comparing' }; }],
    'E006 estado inalcanzable': ['E006', 'starter', (d) => { d.scenes[0].states.working.on.FAILED = { to: 'editing' }; }],
    'E007 estado sin salida': ['E007', 'starter', (d) => { delete d.scenes[0].states.failed.on; delete d.scenes[0].states.failed.recovery; }],
    'E008 espera sin respuesta del sistema': ['E008', 'starter', (d) => { d.scenes[0].states.working.on = { STOP_WAITING: { to: 'uncertain' } }; }],
    'E009 espera sin fallo': ['E009', 'starter', (d) => { delete d.scenes[0].states.working.on.FAILED; }],
    'E010 espera sin salida para la persona': ['E010', 'starter', (d) => { delete d.scenes[0].states.working.on.STOP_WAITING; }],
    'E011 error sin recuperación': ['E011', 'starter', (d) => { delete d.scenes[0].states.failed.recovery; }],
    'E011 recuperación con evento de sistema': ['E011', 'starter', (d) => { d.scenes[0].states.failed.recovery = ['DONE']; }],
    'E011 recuperación sin transición': ['E011', 'starter', (d) => { d.scenes[0].states.failed.recovery = ['SUBMIT']; }],
    'E012 requisito sin cobertura': ['E012', 'starter', (d) => { d.scenes[0].acceptance = d.scenes[0].acceptance.filter((c) => c.id !== 'AC-1'); }],
    'E013 criterio contradice el modelo': ['E013', 'starter', (d) => { d.scenes[0].acceptance[0].then.state = 'failed'; }],
    'E013 criterio sobre evento no manejado': ['E013', 'starter', (d) => { d.scenes[0].acceptance[0].when = 'RETRY'; }],
    'E014 arco sin desenlace': ['E014', 'starter', (d) => { delete d.scenes[0].states.done.resolves; }],
    'E015 estado trampa': ['E015', 'starter', (d) => { d.scenes[0].states.limbo = { kind: 'interactive', on: { EDIT: { to: 'limbo' } } }; d.scenes[0].states.failed.on.EDIT = { to: 'limbo' }; }],
    'E016 rama inalcanzable': ['E016', 'starter', (d) => { d.scenes[0].states.editing.on.SUBMIT.reverse(); }],
    'E017 dato ausente lleva a estado normal': ['E017', 'site-selection', (d) => { scene(d, 'explore').data[0].onMissing = 'browsing'; }],
    'E018 acción UX asigna dato de negocio': ['E018', 'site-selection', (d) => { d.actions[0].set = { zones: 'x' }; }],
    'E019 escena sin salida voluntaria': ['E019', 'site-selection', (d) => { delete d.global; const r = scene(d, 'resolve'); delete r.on; delete r.states.saved.on; }],
    'E020 transición global con destino local': ['E020', 'site-selection', (d) => { d.global.on.GO_CRITERIA = { to: 'editing' }; }],
    'W101 evento ignorable en silencio': ['W101', 'starter', (d) => { d.scenes[0].states.editing.on.SUBMIT = { to: 'working', guard: 'inputValid' }; }],
    'W106 mensaje que es una instrucción de diseño': ['W106', 'starter', (d) => { d.scenes[0].states.done.feedback.message = 'Hecho. Se muestra el número de referencia.'; }],
    'W107 dos opciones con el mismo efecto': ['W107', 'starter', (d) => { d.events.push({ id: 'SEND_NOW', source: 'user', label: 'Confirmar ya' }); d.scenes[0].states.editing.on.SEND_NOW = JSON.parse(JSON.stringify(d.scenes[0].states.editing.on.SUBMIT)); }],
    'W108 dejar de esperar devuelve al punto de partida': ['W108', 'starter', (d) => { d.scenes[0].states.working.on.STOP_WAITING = { to: 'editing' }; }],
    'W109 retorno sin comprobar qué se conserva': ['W109', 'site-selection', (d) => { const c = scene(d, 'criteria'); c.acceptance = c.acceptance.filter((x) => x.id !== 'AC-S21'); }],
    'W102 evento sin usar': ['W102', 'starter', (d) => { d.events.push({ id: 'UNUSED', source: 'system' }); }],
  };
  for (const [name, [code, example, mutate]] of Object.entries(cases)) {
    test(name, () => {
      const doc = parse(example);
      mutate(doc);
      const found = codes(doc);
      assert.ok(found.includes(code), `se esperaba ${code}; se obtuvo: ${found.join(', ') || '(nada)'}`);
    });
  }
});
describe('localización de diagnósticos', () => {
  test('cada diagnóstico de los ejemplos inválidos 02 y 03 indica una línea del YAML que contiene lo señalado', () => {
    const dir = join(root, 'spec', 'examples', 'invalid');
    for (const [file, expected] of [['02-camino-feliz.yaml', { E009: 'loading:', E012: 'REQ-2' }], ['03-criterio-contradice-modelo.yaml', { E013: 'AC-1', E011: 'rejected:' }]]) {
      const lines = readFileSync(join(dir, file), 'utf8').split('\n');
      const res = loadSpec(join(dir, file));
      for (const [code, needle] of Object.entries(expected)) {
        const d = res.diagnostics.find((x) => x.code === code);
        assert.ok(d?.line, `${file}: ${code} sin línea`);
        // el nodo empieza en esa línea o en la anterior (clave de mapa)
        const around = `${lines[d.line - 2] ?? ''}\n${lines[d.line - 1]}`;
        assert.ok(around.includes(needle), `${file}: ${code} apunta a la línea ${d.line}: «${lines[d.line - 1]}»`);
      }
    }
  });
});

describe('diff semántico', () => {
  const classes = (mutate, example = 'starter') => {
    const before = parse(example); const after = parse(example); mutate(after);
    return diffSpecs(before, after);
  };
  test('dos versiones iguales no tienen cambios', () => {
    assert.equal(classes(() => {}).changes.length, 0);
  });
  test('retirar una recuperación es una relajación', () => {
    const d = classes((x) => { x.scenes[0].states.failed.recovery = ['EDIT']; });
    assert.equal(d.summary.relajacion, 1);
  });
  test('quitar la cancelación de una espera es una relajación', () => {
    const d = classes((x) => { delete x.scenes[0].states.working.on.STOP_WAITING; });
    assert.equal(d.summary.relajacion, 1);
  });
  test('eliminar un criterio es una relajación y avisa de la pérdida de cobertura', () => {
    const d = classes((x) => { x.scenes[0].acceptance = x.scenes[0].acceptance.filter((c) => c.id !== 'AC-3'); });
    assert.ok(d.changes.some((c) => c.class === 'relajacion' && c.path === 'acceptance[AC-3]'));
    assert.ok(d.changes.some((c) => c.class === 'relajacion' && c.text.includes('Pierde cobertura')));
  });
  test('cambiar el destino de una transición es un cambio de comportamiento', () => {
    const d = classes((x) => { x.scenes[0].states.failed.on.RETRY = { to: 'editing' }; });
    assert.equal(d.summary.comportamiento, 1);
    assert.equal(d.summary.relajacion, 0);
  });
  test('convertir un error en estado interactivo es una relajación', () => {
    const d = classes((x) => { x.scenes[0].states.failed.kind = 'interactive'; });
    assert.ok(d.changes.some((c) => c.class === 'relajacion' && c.text.includes('error → interactive')));
  });
  test('pasar una guarda de negocio a ux es una relajación', () => {
    const d = classes((x) => { x.guards[0].kind = 'ux'; x.guards[0].expr = { ref: 'a', op: 'set' }; });
    assert.ok(d.changes.some((c) => c.class === 'relajacion' && c.path === 'guards[inputValid]'));
  });
  test('añadir un estado y su transición es una ampliación', () => {
    const d = classes((x) => { x.scenes[0].states.help = { kind: 'interactive', on: { EDIT: { to: 'editing' } } }; });
    assert.equal(d.summary.ampliacion, 2);
    assert.equal(d.summary.relajacion + d.summary.comportamiento, 0);
  });
  test('cambiar el estado de entrada de otra escena es un cambio de comportamiento', () => {
    const d = classes((x) => { x.scenes.find((s) => s.id === 'evaluate').on.BACK_TO_MAP = { toScene: 'explore', state: 'browsing' }; }, 'site-selection');
    assert.equal(d.summary.comportamiento, 1);
  });
  test('toScene con state inexistente es un error, y con resume a la vez no pasa el esquema', () => {
    const a = parse('site-selection'); a.scenes.find((s) => s.id === 'evaluate').on.BACK_TO_MAP = { toScene: 'explore', state: 'nope' };
    assert.ok(codes(a).includes('E002'));
    const b = parse('site-selection'); b.scenes.find((s) => s.id === 'evaluate').on.BACK_TO_MAP = { toScene: 'explore', state: 'browsing', resume: 'last' };
    assert.ok(codes(b).includes('S001'));
  });
  test('toScene con state entra por ese estado', () => {
    const doc = parse('site-selection'); doc.scenes.find((s) => s.id === 'evaluate').on.BACK_TO_MAP = { toScene: 'explore', state: 'zoneFocused' };
    const model = buildModel(doc);
    const out = step(model, { ...initialConfig(model), scene: 'evaluate', state: 'evaluating' }, 'BACK_TO_MAP', {});
    assert.deepEqual([out.config.scene, out.config.state], ['explore', 'zoneFocused']);
  });
  test('una espera marcada como repetible sin efecto no da W108', () => {
    const doc = parse('starter'); doc.scenes[0].states.working.on.STOP_WAITING = { to: 'editing' }; doc.scenes[0].states.working['x-idempotent'] = true;
    assert.ok(!codes(doc).includes('W108'));
  });
  test('añadir un campo de entrada es un cambio de comportamiento', () => {
    const d = classes((x) => { x.scenes[0].states.editing.inputs.push({ id: 'slope', label: 'Pendiente máxima (%)' }); }, 'site-selection');
    assert.deepEqual(d.summary, { relajacion: 0, comportamiento: 1, ampliacion: 0, aclaracion: 0 });
  });
  test('dejar de declarar los campos de un estado es una relajación', () => {
    const d = classes((x) => { delete x.scenes[0].states.editing.inputs; }, 'site-selection');
    assert.deepEqual(d.summary, { relajacion: 1, comportamiento: 0, ampliacion: 0, aclaracion: 0 });
  });
  test('un campo de entrada sin etiqueta no pasa el esquema', () => {
    const doc = parse('site-selection'); doc.scenes[0].states.editing.inputs = [{ id: 'minArea' }];
    assert.ok(codes(doc).includes('S001'));
  });
  test('cambiar un mensaje es una aclaración', () => {
    const d = classes((x) => { x.scenes[0].states.done.feedback.message = 'Completado.'; });
    assert.deepEqual(d.summary, { relajacion: 0, comportamiento: 0, ampliacion: 0, aclaracion: 1 });
  });
});

describe('derivados', () => {
  test('la plantilla de inicio es válida', () => {
    const res = loadSpec(STARTER);
    assert.equal(res.ok, true, formatDiagnostics('starter', res.diagnostics));
  });
  for (const name of EXAMPLES) {
    const { model, doc } = loadSpec(ex(name));
    test(`${name}: el paquete generado que usa el prototipo está al día con la especificación`, () => {
      const bundle = JSON.parse(readFileSync(join(root, 'prototype', 'src', 'generated', `${name}.json`), 'utf8'));
      const fresh = JSON.parse(JSON.stringify({ doc, machine: toXState(model), plan: testPlan(model) }));
      assert.deepEqual(bundle, fresh, 'Ejecuta `npm run generate`: la especificación ha cambiado y los derivados no.');
    });
    test(`${name}: el plan de pruebas cubre todas las transiciones`, () => {
      const plan = testPlan(model);
      assert.equal(plan.coverage.truncated, false);
      assert.deepEqual(plan.coverage.uncovered, []);
      assert.ok(plan.paths.length > 0);
    });
    test(`${name}: Mermaid y Gherkin mencionan todas las escenas y criterios`, () => {
      const mermaid = toMermaid(model);
      assert.ok(mermaid.startsWith('stateDiagram-v2'));
      const gherkin = toGherkin(model);
      for (const s of doc.scenes) {
        assert.ok(mermaid.includes(`"${s.title}"`));
        for (const c of s.acceptance) assert.ok(gherkin.includes(`@${c.id}`));
      }
    });
    test(`${name}: todo requisito aparece en la matriz de trazabilidad con criterio`, () => {
      const rows = traceMatrix(model, ex(name));
      for (const r of doc.requirements) assert.ok(rows.some((row) => row.requirement === r.id && row.criterion));
    });
    test(`${name}: XState ejecuta cada recorrido igual que la semántica de referencia`, () => {
      const plan = testPlan(model);
      const config = toXState(model);
      let current = {};
      const machine = createMachine(config).provide(implementations(model, { businessGuard: (id) => current[id] }));
      let steps = 0;
      for (const path of plan.paths) {
        const actor = createActor(machine).start();
        assert.deepEqual(position(actor.getSnapshot()), plan.start);
        for (const s of path.steps) {
          current = s.guards;
          actor.send({ type: s.event });
          assert.deepEqual(position(actor.getSnapshot()), s.expect, `${path.id}: tras ${s.event}`);
          steps++;
        }
        actor.stop();
      }
      assert.ok(steps > 0);
    });
  }
});
