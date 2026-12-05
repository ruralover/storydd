# 05 — De un SceneSpec a pruebas

## Propósito

Obtiene, a partir de un SceneSpec aprobado, las tres clases de prueba que StoryDD distingue y delimita qué cubre cada una:

1. **Conformidad.** Se deriva por completo del plan de pruebas (`paths`) y la ejecuta el arnés genérico (`tools/conformance/`, según `spec/conformance-contract.md`). Comprueba que la interfaz, ante los eventos de cada recorrido, muestra la escena y el estado que el contrato predice, y que en cada estado ofrece los controles, los campos y el mensaje declarados y ninguno más.
2. **Pruebas específicas.** Cubren los criterios `observe` con `method: automatic`, que el plan no deriva.
3. **Verificación con usuarios pendiente.** Los criterios `observe` con `method: people` no se automatizan y se listan para un estudio.

Se usa cuando el SceneSpec está aprobado y existe o se va a escribir una implementación, y tras un cambio de comportamiento aprobado, para actualizar las pruebas en la misma revisión.

## Entradas

| Marcador | Contenido |
|---|---|
| `{{RUTA_SPEC}}` | SceneSpec con `status: approved`. |
| `{{RUTA_COMPONENTE}}` | Componente o superficie que implementa las escenas. Puede no existir todavía. |
| `{{URL_PRUEBA}}` | URL completa del flujo en modo de prueba, con el gancho `window.__storydd` activo. En el prototipo: `http://localhost:5199/?spec=<id>&mode=player` (guion ejecutable) y `http://localhost:5199/?spec=<id>&mode=demo&test=1` (interfaz con lógica simulada). |
| `{{DIR_PRUEBAS}}` | Carpeta de pruebas. En este repositorio, `prototype/e2e/`. |
| `{{RUTA_INFORME}}` | Archivo JSON del informe. |

## Prompt

````text
Vas a preparar las pruebas de un flujo a partir de su SceneSpec, según Storytelling-Driven
Design (StoryDD 1.0). El SceneSpec es el contrato y NO lo modificas. Las pruebas comprueban
que la interfaz cumple el contrato; no comprueban que el contrato sea útil ni que la interfaz
sea usable o accesible.

ENTRADAS
- SceneSpec: {{RUTA_SPEC}}
- Implementación: {{RUTA_COMPONENTE}}
- Apertura del flujo en pruebas: {{URL_PRUEBA}}
- Carpeta de pruebas: {{DIR_PRUEBAS}}

Lee antes, completos: prompts/README.md (sección «Reglas comunes», que debes aplicar),
{{RUTA_SPEC}}, spec/conformance-contract.md (qué debe exponer la interfaz, qué comprueba el
arnés y qué no), prototype/e2e/conformance.spec.ts, prototype/e2e/a11y.spec.ts y
prototype/e2e/site-selection.demo.spec.ts (modelo de prueba específica para un criterio
observe).

PASO 1 — COMPRUEBA EL CONTRATO
  node tools/scenespec/cli.mjs validate {{RUTA_SPEC}} --json
Si "ok" es false, PARA: no se generan pruebas de un contrato inválido. No lo corrijas.

PASO 2 — OBTÉN LOS DERIVADOS
  node tools/scenespec/cli.mjs paths {{RUTA_SPEC}}
  node tools/scenespec/cli.mjs gherkin {{RUTA_SPEC}}
  node tools/scenespec/cli.mjs trace {{RUTA_SPEC}} --json
- `paths` devuelve { spec, start, paths, coverage }. Cada recorrido es una lista de pasos
  { event, source, guards, expect: { scene, state }, transition }. `guards` son las guardas de
  negocio que el paso fija como entrada; una guarda ausente cuenta como no cumplida.
  Si `coverage.uncovered` no está vacío o `coverage.truncated` es true, anótalo en el informe.
- `gherkin` devuelve los criterios Given/When/Then como escenarios etiquetados con @AC-… y
  @REQ-…. Úsalo para nombrar las pruebas. El repositorio no ejecuta los .feature: la
  conformidad se ejecuta desde el plan de `paths`.

PASO 3 — CONTRATO DE CONFORMIDAD
La definición normativa es spec/conformance-contract.md. La interfaz expone:
- un elemento data-testid="scene", presente en todo momento, con data-scene y data-state;
- por cada acción de usuario disponible en el estado actual, un control visible y habilitado
  con data-event="<ID_EVENTO>";
- cada campo editable con data-field="<id>", con el identificador que el estado declara en
  `inputs`;
- el mensaje del estado (feedback.message) dentro de data-testid="feedback";
- en modo de prueba (en el prototipo, ?test=1), el gancho window.__storydd con
  setGuards({ [idDeGuarda]: boolean }) y emit(idDeEvento). Con el gancho activo, las guardas
  kind: business valen lo que fija el arnés y los servicios no emiten eventos de sistema por
  su cuenta.
Si la implementación existe, comprueba que cumple el contrato y añade los atributos que
falten SIN cambiar su comportamiento. Si no existe, entrega la lista de atributos esperados
por estado (eventos de usuario con transición desde ese estado, en el propio estado, en la
escena y en `global`; campos de `inputs`).
Reglas:
- data-event solo en controles que emiten exactamente ese evento. No añadas controles que el
  SceneSpec no declare ni controles de prueba ajenos al producto.
- Los eventos source: system y el resultado de las guardas de negocio son ENTRADAS del
  recorrido: el arnés los fija con window.__storydd.setGuards y window.__storydd.emit. El
  gancho solo existe en modo de prueba, nunca en producción. No añadas controles de
  simulación a la interfaz. (El simulador visible del guion ejecutable, con casillas
  data-guard y botones data-source="system", es instrumentación del reproductor.)
- data-state refleja el estado del contrato, no el estado interno de un componente.

PASO 4 — CONFORMIDAD
Con la interfaz en ejecución, lanza el arnés genérico:
  node tools/conformance/cli.mjs --spec {{RUTA_SPEC}} --url "{{URL_PRUEBA}}" --out <informe del arnés>.json
Para cada recorrido del plan, el arnés fija las guardas, acciona [data-event="…"] o emite el
evento de sistema y espera la posición prevista. Audita cada estado alcanzado. Los tipos de
hallazgo y su severidad están en el apartado 6 del contrato. Código de salida 0 si todos los
recorridos pasan y no hay hallazgos de severidad error. Copia el resumen al informe.
- prototype/e2e/conformance.spec.ts ejecuta ese mismo arnés sobre los casos registrados en el
  prototipo. NO reescribas ni relajes ese archivo ni tools/conformance/. Para que un flujo
  nuevo entre en `npm run e2e` y en el reproductor hay que registrarlo en conformance.spec.ts,
  a11y.spec.ts, tools/generate-all.mjs y prototype/src/main.tsx: propón ese cambio en
  `harnessChangesProposed` y NO lo apliques sin aprobación. La ejecución del arnés por línea
  de órdenes no requiere registro.
- Declara en `conformance.doesNotCover` lo que el arnés no comprueba (apartado 7 del
  contrato): datos, cálculos y validación de campos, atajos de teclado, gestos y
  temporizadores, foco, anuncios a tecnologías de apoyo, then.context, lógica de negocio (la
  dicta el propio arnés) y criterios observe.

PASO 5 — PRUEBAS ESPECÍFICAS PARA observe + method: automatic
Para cada criterio con `observe` y `method: automatic`:
- escribe una prueba Playwright en {{DIR_PRUEBAS}}/<id del flujo>.demo.spec.ts cuyo título
  empiece por el id del criterio («AC-S21: …»);
- la prueba constata literalmente lo que dice `observe`, con datos de ejemplo SINTÉTICOS
  (nunca datos personales reales);
- actúa como un usuario: localiza por rol, etiqueta o texto visible (getByRole, getByLabel)
  y usa data-state solo para afirmar el estado;
- si el `observe` no puede comprobarse automáticamente tal como está redactado, NO escribas
  una prueba más débil con su id: anótalo en `notAutomatable` y propón su reclasificación.
Añade la ruta de la prueba a `implementation.tests` de la escena SOLO con autorización: es
una edición del SceneSpec.

PASO 6 — VERIFICACIÓN CON USUARIOS PENDIENTE
Lista en `pendingWithPeople` cada criterio con `method: people` y cada métrica del brief con
`measuredBy: people`. Para cada uno: qué hay que observar, con qué perfil de usuario y si
requiere tecnologías de apoyo. Los `method: proxy` van a `proxies`, indicando de qué son
indicador indirecto. NO escribas pruebas automáticas con el id de un criterio people. Una
prueba de teclado automatizada puede declararse como APOYO PARCIAL de un criterio people, con
esas palabras.

PASO 7 — EJECUTA
  npm test
  npm run e2e          (solo cubre los casos registrados en el prototipo)
  node tools/conformance/cli.mjs --spec {{RUTA_SPEC}} --url "{{URL_PRUEBA}}"
Si una prueba falla:
- si el fallo está en tu prueba específica, corrígela;
- si la interfaz no cumple el contrato, NO toques la prueba: registra el fallo en `failures`
  con `suspect: "code"`;
- si consideras que el contrato es incorrecto o incumplible, PARA y regístralo con
  `suspect: "contract"`. Cambiar el contrato requiere aprobación humana.
Prohibido: test.skip, test.fixme, aserciones relajadas, tiempos de espera ampliados para
ocultar un fallo, quitar etiquetas de axe o excluir elementos del análisis.

NO DECIDAS TÚ: si una discrepancia se resuelve cambiando código o contrato; que un criterio
people está satisfecho; que la interfaz es accesible (axe-core detecta una parte de los
problemas; pasar axe no equivale a conformidad con WCAG).

SALIDA
Las pruebas escritas y un informe JSON en {{RUTA_INFORME}} con el formato indicado.
````

## Formato de salida

Los valores del ejemplo corresponden al caso `site-selection`. Los contadores de `conformance.summary` son los que emite el arnés.

```json
{
  "spec": "spec/examples/site-selection.scenespec.yaml",
  "validate": { "ok": true, "errors": 0, "warnings": 2 },
  "plan": { "paths": 30, "transitions": 49, "uncovered": [], "truncated": false },
  "convention": {
    "sceneElement": true,
    "feedbackElement": true,
    "missingDataEvent": [{ "scene": "resolve", "state": "saveError", "event": "EXPORT_LOCAL" }],
    "attributesAdded": ["prototype/src/surfaces/SiteSelection.tsx"]
  },
  "conformance": {
    "command": "node tools/conformance/cli.mjs --spec spec/examples/site-selection.scenespec.yaml --url \"http://localhost:5199/?spec=site-selection&mode=demo&test=1\"",
    "harnessModified": false,
    "summary": { "paths": 30, "pathsPassed": 30, "undeclaredControls": 0, "undeclaredStates": 0, "missingRecoveries": 0, "missingControls": 0, "feedbackMismatches": 0, "untrackedControls": 0, "undeclaredInputs": 0, "missingInputs": 0, "untrackedInputs": 0 },
    "doesNotCover": ["datos, cálculos y validación de campos", "atajos de teclado, gestos y temporizadores", "foco", "anuncios a tecnologías de apoyo", "then.context", "lógica de negocio", "criterios observe"]
  },
  "harnessChangesProposed": [],
  "specificTests": [
    { "criterion": "AC-S21", "covers": ["REQ-S1"], "file": "prototype/e2e/site-selection.demo.spec.ts", "title": "AC-S21: al volver a los criterios desde el mapa, lo introducido sigue en sus campos" }
  ],
  "notAutomatable": [],
  "pendingWithPeople": [
    {
      "id": "AC-S13",
      "covers": ["REQ-S3"],
      "observe": "En una zona excluida o condicionada, la persona identifica el motivo y la fuente sin ayuda.",
      "who": "Responsables de proyectos agroindustriales sin formación en SIG",
      "assistiveTechnology": false,
      "partialAutomatedSupport": null
    }
  ],
  "proxies": [],
  "run": { "npmTest": "pass", "e2e": "pass", "conformanceCli": "pass" },
  "failures": [
    { "test": "…", "expected": "…", "actual": "…", "suspect": "code | contract | test" }
  ],
  "stopped": false,
  "stopReason": null
}
```

## Criterios de aceptación de la salida

```bash
node tools/scenespec/cli.mjs validate {{RUTA_SPEC}} --json   # "ok": true, y el archivo no ha cambiado
npm test                                                      # pruebas de contrato sin fallos
npm run e2e                                                   # conformidad, axe-core y pruebas específicas sin fallos (casos registrados)
node tools/conformance/cli.mjs --spec {{RUTA_SPEC}} --url "{{URL_PRUEBA}}"   # código de salida 0
```

Además:

1. El diff no toca `tools/conformance/`, `conformance.spec.ts`, `a11y.spec.ts`, los archivos generados ni el SceneSpec, salvo cambios listados en `harnessChangesProposed` y aprobados.
2. Hay exactamente una prueba, con el id en el título, por cada criterio `observe` + `method: automatic`, o el criterio figura en `notAutomatable`.
3. Todo criterio `method: people` del SceneSpec está en `pendingWithPeople` y ninguna prueba automática lleva su id.
4. No hay pruebas omitidas ni exclusiones de axe nuevas.
5. Los datos de ejemplo de las pruebas son sintéticos.
6. Un revisor ha leído las pruebas específicas y confirma que constatan lo que dice el `observe`. Que una prueba pase no establece que compruebe el criterio.

## Decisiones reservadas

- Cualquier edición del SceneSpec, incluido `implementation.tests`.
- Si un fallo se resuelve en el código o en el contrato.
- El cumplimiento de un criterio `method: people`.
- La accesibilidad de la interfaz y su conformidad con WCAG.
- La reclasificación de un criterio entre `automatic` y `people`: el agente la propone.
