# StoryDD explicado

Introducción técnica a StoryDD (*Storytelling-Driven Design*): qué es, qué artefactos produce, cuál es su flujo de trabajo y cómo se aplica al caso de referencia, la selección de emplazamiento (`site-selection`). La descripción normativa está en [METHOD.md](../METHOD.md) y en la [especificación de SceneSpec](../spec/specification.md).

## 1. Qué es

StoryDD es un método de diseño de flujos interactivos. Describe el recorrido del usuario como una secuencia de escenas, modela cada escena como una máquina de estados con tipos de estado y lo fija en un contrato, SceneSpec, que un validador comprueba y del que se derivan el diagrama, los criterios de aceptación en Gherkin, un plan de pruebas y una matriz de trazabilidad.

El contrato describe comportamiento: estados, eventos, transiciones, guardas, mensajes y campos de entrada. No describe el aspecto visual ni contiene lógica de negocio.

## 2. Conceptos

| Término | Definición |
|---|---|
| **Escena** | Tramo del recorrido en el que el usuario resuelve una pregunta. Dos tramos son escenas distintas si cambia la pregunta que la interfaz ayuda a responder. No equivale a una pantalla. |
| **Estado** | Situación de una escena. Cada estado tiene un tipo (`kind`): `interactive`, `waiting`, `empty`, `partial`, `error`, `blocked` o `success`. |
| **Evento** | Lo que provoca una transición. Su origen (`source`) es `user` o `system`. |
| **Guarda** | Condición de una transición. `kind: ux` se evalúa sobre el contexto declarado en el contrato; `kind: business` la resuelve el servicio y el contrato solo la nombra. |
| **Arco** | Conjunto ordenado de escenas que lleva de una necesidad a un desenlace y agrupa los requisitos que cubre. |
| **Criterio de aceptación** | Comprobación ligada a uno o más requisitos. Tiene forma `given`/`when`/`then` (derivable y comprobable contra el modelo) o `observe` con `method: automatic` o `people`. |

Cada tipo de estado impone obligaciones que el validador comprueba. Una espera (`waiting`) necesita un evento de sistema que la termine, un desenlace de fallo y una salida para el usuario. Un estado `error`, `empty`, `partial` o `blocked` necesita un mensaje y una recuperación válida. La tabla completa está en la [chuleta](chuleta.md).

## 3. Artefactos

| Artefacto | Origen | Contenido |
|---|---|---|
| Story Brief | [`templates/story-brief.md`](../templates/story-brief.md) | Protagonista, contexto, problema, desenlace, restricciones y exclusiones. |
| Scene Card | [`templates/scene-card.md`](../templates/scene-card.md) | Ficha de una escena. Es un borrador de trabajo, previo al contrato. |
| SceneSpec | archivo `.scenespec.yaml` | Contrato del flujo: requisitos, eventos, guardas, escenas, estados, transiciones y criterios. |
| `machine.xstate.json` | generado | Configuración de una máquina de estados para XState v5. |
| `storyflow.mmd` | generado | Diagrama Mermaid del flujo. |
| `acceptance.feature` | generado | Criterios de aceptación en Gherkin. |
| `test-plan.json` | generado | Recorridos que cubren todas las transiciones. |
| `traceability.md` | generado | Matriz requisito → arco → escena → criterio → comportamiento → componente → prueba → métrica. |

Los archivos generados no se editan. Se corrige el contrato y se vuelven a generar.

## 4. Flujo de trabajo

1. **Encuadrar.** Se redacta el Story Brief.
2. **Guionizar.** Se divide el recorrido en escenas y se rellena una Scene Card por escena. Después se relee cada escena desde el punto de vista del sistema que falla: respuesta lenta, ausencia de resultados, fallo a mitad de operación, falta de permiso, salida y retorno, operación realizada sin respuesta, respuesta que llega tras un cambio de la petición.
3. **Formalizar.** Se escribe el SceneSpec y se valida. El validador comprueba la estructura contra el esquema JSON (S000, S001), veinte invariantes (E001–E020) y nueve avisos (W101–W109).
4. **Construir y comprobar.** La interfaz se diseña sin restricciones visuales. Expone su posición y sus controles mediante atributos `data-*` ([contrato de conformidad](../spec/conformance-contract.md)), y el arnés de conformidad ejecuta sobre ella cada recorrido del plan de pruebas.
5. **Aprender.** Los criterios con `method: people` se evalúan con usuarios, con tareas que incluyen fallos. Ninguna herramienta del repositorio los cubre.

El proceso es iterativo. Cualquier paso puede devolver al anterior. El detalle está en [`method/05-process.md`](../method/05-process.md).

## 5. Ejemplo: selección de emplazamiento

Contrato: [`spec/examples/site-selection.scenespec.yaml`](../spec/examples/site-selection.scenespec.yaml). Descripción del caso: [`examples/site-selection/README.md`](../examples/site-selection/README.md). Los datos son sintéticos.

### 5.1 Encuadre

El usuario dirige un proyecto agroindustrial, no es especialista en SIG ni en normativa territorial, y debe elegir un emplazamiento y justificar la elección. El desenlace es una decisión guardada, con las alternativas descartadas y el motivo y la fuente de cada restricción. Tres restricciones condicionan el diseño: el mapa permanece visible en todas las escenas, la compatibilidad de una zona la calcula el servicio de análisis y se puede volver a cualquier escena anterior sin perder lo hecho.

El contrato declara 8 requisitos (REQ-S1…REQ-S8). Por ejemplo, REQ-S7: «Ninguna espera ni error deja a la persona sin poder volver al mapa o a los criterios.»

### 5.2 Escenas

| Escena | `id` | Pregunta que resuelve | Estados (tipo) |
|---|---|---|---|
| Definir criterios | `criteria` | Qué condiciones debe cumplir la zona. | `editing` (interactive), `incomplete` (error) |
| Explorar zonas | `explore` | Qué zonas cumplen los criterios. | `loading` (waiting), `browsing`, `zoneFocused` (interactive), `noResults` (empty), `loadError` (error) |
| Evaluar restricciones | `evaluate` | Si la zona seleccionada es viable y por qué. | `evaluating` (waiting), `compatible`, `conditioned`, `shortlisted` (success), `excluded` (blocked), `incomplete` (partial), `evalError` (error), `needMore` (empty) |
| Comparar candidatas | `compare` | Cuál de las candidatas es preferible. | `comparing` (interactive), `tooFew` (empty) |
| Resolver | `resolve` | Qué decisión queda registrada. | `reviewing` (interactive), `saving`, `checking` (waiting), `uncertain`, `savedLocally` (partial), `saveError` (error), `saved` (success) |

Las cinco escenas comparten superficie: el mapa figura en `surface.persistent` de todas ellas. Lo que cambia entre escenas es el panel, no la pantalla.

### 5.3 Relectura

La relectura de la escena `resolve` plantea el caso de un guardado que no responde. Si abandonar la espera devolviera a `reviewing`, el usuario podría guardar dos veces una decisión que quizá ya se registró. El contrato lo resuelve con un estado de resultado incierto y una comprobación explícita:

```yaml
saving:
  kind: waiting
  feedback: { message: Guardando la decisión…, announce: polite }
  on:
    DECISION_SAVED: { to: saved }
    SAVE_FAILED: { to: saveError }
    STOP_WAITING: { to: uncertain, description: Dejar de esperar no deshace el guardado; puede haberse hecho. }
uncertain:
  kind: partial
  feedback: { message: No sabemos si la decisión se guardó. Compruébalo antes de guardarla otra vez., announce: assertive }
  recovery: [CHECK_SAVE, EXPORT_LOCAL]
  on:
    CHECK_SAVE: { to: checking }
    EXPORT_LOCAL: { to: savedLocally }
```

La espera `saving` cumple las tres obligaciones de su tipo: termina (`DECISION_SAVED`), puede fallar (`SAVE_FAILED`) y puede abandonarse (`STOP_WAITING`).

### 5.4 Frontera con la lógica de negocio

La condición «hay al menos dos zonas candidatas guardadas» es una guarda `kind: business` (`canCompare`). SceneSpec 0.2 no admite expresiones de recuento en las guardas `ux`, de modo que el contrato nombra la condición y declara las dos ramas, y el servicio la resuelve:

```yaml
shortlisted:
  kind: success
  feedback: { message: Zona guardada como candidata., announce: polite }
  on:
    COMPARE:
      - { toScene: compare, guard: canCompare }
      - { to: needMore }
```

Las ramas se evalúan en orden y se aplica la primera cuya guarda se cumple.

### 5.5 Criterios y trazabilidad

El contrato contiene 21 criterios de aceptación (AC-S1…AC-S21). Diecisiete tienen forma `given`/`when`/`then`, y el validador comprueba que coinciden con el modelo (E013). Cuatro son observacionales: AC-S7, AC-S19 y AC-S21 con `method: automatic`, cubiertos por `prototype/e2e/site-selection.demo.spec.ts`, y AC-S13 con `method: people`.

```yaml
- id: AC-S11
  covers: [REQ-S7, REQ-S2]
  given: { state: evaluating, last: { explore: zoneFocused } }
  when: BACK_TO_MAP
  then: { scene: explore, state: zoneFocused }
```

Cadena de trazabilidad de ese criterio: REQ-S7 → arco `choose-site` → escena `evaluate` → AC-S11 → `evaluating` + `BACK_TO_MAP` → `explore/zoneFocused` → `prototype/src/surfaces/SiteSelection.tsx` → `site-selection.demo.spec.ts` y recorridos de conformidad.

### 5.6 Validación

```bash
node tools/scenespec/cli.mjs validate spec/examples/site-selection.scenespec.yaml
```

```text
✔ spec/examples/site-selection.scenespec.yaml: válido, con 2 aviso(s).
  ⚠ W103 Supuesto sin evidencia — evidence[EV-S1] (línea 35)
      «EV-S1» es un supuesto sin evidencia.
      → Sustitúyelo por investigación o datos cuando existan.
  ⚠ W105 Criterio de aceptación solo observacional — requirements[REQ-S8] (línea 66)
      El requisito solo está cubierto por criterios observacionales; no hay comprobación automática derivable.
      → Es aceptable si el requisito depende de la percepción de personas; si no, añade un criterio given/when/then.
```

Los avisos no impiden la validación. Con `--strict` cuentan como error.

### 5.7 Derivados y recorrido

`npm run generate` escribe los derivados en `examples/site-selection/generated/`. El plan de pruebas contiene 30 recorridos que cubren las 49 transiciones del modelo.

`npm run play -- spec/examples/site-selection.scenespec.yaml` abre el reproductor sobre el contrato. El reproductor muestra la escena y el estado actuales, el mensaje y los controles de los eventos de usuario disponibles. Un simulador permite fijar las guardas de negocio y emitir los eventos de sistema. No requiere interfaz diseñada.

### 5.8 Conformidad

La interfaz del caso (`prototype/src/surfaces/SiteSelection.tsx`) expone `data-scene`, `data-state`, `data-event` y `data-field`. El arnés (`tools/conformance/`) ejecuta los 30 recorridos y en cada estado alcanzado audita la posición, los controles ofrecidos, el mensaje, las recuperaciones y los campos de entrada. `npm run e2e` ejecuta 77 pruebas en Chromium: 60 de conformidad (30 recorridos sobre el reproductor y 30 sobre la interfaz hecha a mano) y 17 de detección de campos, reproductor de archivos, demostración, accesibilidad con axe-core y teclado.

El recorrido paso a paso está en [Recorrido de la demostración](demo-walkthrough.md).

## 6. Alcance de las herramientas

- El validador comprueba la coherencia estructural del contrato: alcanzabilidad, salidas, recuperaciones, cobertura de requisitos y coincidencia entre criterios y modelo. No evalúa la calidad del diseño ni la comprensión de los textos.
- El arnés de conformidad solo observa lo declarado: estados, eventos, mensajes y campos de entrada. No observa datos, cálculos, persistencia al volver a una escena, atajos de teclado ni aspecto. La persistencia se cubre con criterios `observe` y pruebas específicas (AC-S21).
- Las guardas `kind: business` y los eventos de sistema los resuelve el servicio, con sus propias pruebas.

## 7. Ámbito de aplicación

El método se aplica a flujos con esperas, fallos, permisos o decisiones costosas, implementados por varias personas o agentes y mantenidos en el tiempo. No se aplica a páginas de contenido, tablas con filtros ni herramientas de manipulación libre. El contrato fija un comportamiento ya decidido. Durante la exploración de alternativas bastan el Story Brief, las Scene Cards y un prototipo.

Aplicación mínima: pasos 1 y 2 del flujo de trabajo, más una prueba de que los datos introducidos se conservan al salir de una escena y volver.

Referencias siguientes: [METHOD.md](../METHOD.md), [chuleta](chuleta.md), [preguntas frecuentes](preguntas-frecuentes.md) y [taller de 90 minutos](workshop-90min.md).
