# Flujo de trabajo con agentes de IA

Este documento describe cómo se delegan tareas de StoryDD 1.0 en agentes de IA: etapas, entradas, salidas, restricciones, órdenes de comprobación y puntos de revisión humana. Es una recomendación operativa. Los requisitos normativos del método son N1–N7 (`method/08-quality-gates.md`). Las salvaguardas aplicables están en `ai/guardrails.md`.

Abreviaturas: `scenespec` = `node tools/scenespec/cli.mjs` (órdenes: `validate`, `xstate`, `mermaid`, `gherkin`, `paths`, `trace`, `diff`, `rules`); `arnés` = `node tools/conformance/cli.mjs --spec <archivo> --url <url> [--out informe.json] [--timeout ms]`.

## 1. Alcance de las comprobaciones

El flujo se apoya en la detección, no en la prevención. Un agente puede apartarse del contrato; el flujo hace que el desvío produzca un fallo observable (`validate`, el arnés o una prueba en rojo). Por eso las comprobaciones son externas al agente y se ejecutan en cada paso.

Límites de ese mecanismo:

1. **El oráculo puede ser incorrecto.** Una prueba derivada de una especificación puede rechazar una implementación válida o aceptar una inválida. El SceneSpec y sus criterios los aprueban personas.
2. **Conformidad no es corrección.** Las pruebas comprueban que la interfaz hace lo que declara el contrato, no que el contrato describa algo útil. Si el mismo agente escribe contrato, código y pruebas, la única comprobación independiente es la revisión humana.
3. **Solo se detecta lo que el contrato nombra.** El arnés observa estados, eventos, mensajes y campos declarados. El comportamiento añadido fuera de ellos (reglas de validez, atajos de teclado, cálculos) se revisa aparte con `prompts/06-audit-implementation.md`.

## 2. Alcance: IA en diseño y desarrollo

Este documento cubre el uso de IA antes de publicar: el agente redacta borradores de Brief, Scene Cards, SceneSpec, código y pruebas, y un responsable humano aprueba cada artefacto antes de que tenga efecto. En producción el comportamiento es determinista: lo fija la máquina de estados derivada del SceneSpec y ningún LLM decide transiciones.

Fuera del alcance de StoryDD 1.0: las interfaces generadas o adaptadas por un modelo en tiempo de ejecución, en las que el sistema decide qué ve o qué puede hacer cada usuario sin revisión previa de cada decisión.

## 3. El flujo

```mermaid
flowchart TD
  INV["Investigación<br/>(con personas)"] --> BRIEF["Story Brief<br/>brief · requirements · evidence"]
  BRIEF --> R1{{"Revisión humana 1<br/>Brief y evidencia"}}
  R1 -- aprobado --> GRAFO["Grafo de escenas<br/>Scene Cards toscas"]
  R1 -- "faltan datos" --> INV
  GRAFO --> SPEC["SceneSpec 0.2"]
  SPEC --> VAL["validate"]
  VAL -- "errores E0xx" --> SPEC
  VAL -- "sin errores" --> R2{{"Revisión humana 2<br/>SceneSpec"}}
  R2 -- "cambios" --> GRAFO
  R2 -- aprobado --> MAQ["Máquina de estados y derivados<br/>xstate · mermaid · gherkin · paths · trace"]
  MAQ --> UI["UI / prototipo"]
  MAQ --> PRUEBAS["Pruebas<br/>conformidad · axe-core · criterios observe"]
  UI --> PRUEBAS
  PRUEBAS -- "falla el código" --> UI
  PRUEBAS -- "solo pasaría cambiando el contrato" --> R3{{"Revisión humana 3<br/>cambio de comportamiento"}}
  R3 -- "aprobado: se edita el SceneSpec" --> SPEC
  R3 -- "rechazado: se corrige el código" --> UI
  PRUEBAS -- "todo en verde" --> R4{{"Revisión humana 4<br/>accesibilidad con tecnologías de apoyo"}}
  R4 --> R5{{"Revisión humana 5<br/>publicación"}}
  R5 --> APRENDER["Estudio con personas<br/>criterios method: people"]
  APRENDER -- iteración --> INV
```

Los hexágonos son decisiones humanas. El resto puede ejecutarlo un agente, una persona o ambos.

El flujo tiene dos velocidades, igual que el proceso de `method/05-process.md`. Hasta las Scene Cards el material es tosco y desechable. El SceneSpec se escribe solo para lo que se va a construir.

### Artefactos y rutas

| Artefacto | Ruta en este repositorio | Quién lo edita |
|---|---|---|
| Notas de investigación | `research/` del proyecto | Personas; el agente resume, no inventa |
| Scene Cards | Archivo de borrador junto al SceneSpec (p. ej. `<id>.scene-cards.yaml`); se desecha al formalizar | Agente o persona |
| SceneSpec | `spec/examples/<id>.scenespec.yaml` | Agente o persona, con aprobación |
| Derivados | `examples/<id>/generated/` (`machine.xstate.json`, `storyflow.mmd`, `acceptance.feature`, `test-plan.json`, `traceability.md`) y `prototype/src/generated/<id>.json` | Nadie. Se regeneran con `npm run generate` |
| Implementación | `prototype/src/` | Agente o persona |
| Pruebas | `prototype/e2e/` | Agente o persona; la conformidad no contiene conocimiento de ningún caso |

`npm run generate` regenera los casos enumerados en `tools/generate-all.mjs` (el caso de referencia `site-selection`). Para cualquier otro archivo, cada derivado se obtiene con la CLI y `--out <ruta>`.

## 4. Papeles

Ocho papeles. Pueden ser ocho agentes, ocho instrucciones de un mismo agente o tareas de personas. Cada salida tiene un criterio de validación y un límite de decisión.

Los papeles describen tareas delegables, no puestos. Los roles del equipo y sus competencias de aprobación están en `method/07-roles-and-governance.md`. Correspondencia:

| Papel de este documento | Rol del equipo que responde de su salida |
|---|---|
| 4.1 Investigador de usuarios | Investigación de usuarios |
| 4.2 Redactor de brief y escenas | Producto (brief) y Diseño de experiencia (escenas) |
| 4.3 Diseñador de interacción | Diseño de experiencia |
| 4.4 Ingeniero de estados | Diseño de experiencia + Ingeniería |
| 4.5 Diseño visual | Diseño de experiencia |
| 4.6 Implementador | Ingeniería |
| 4.7 Crítico/QA | QA |
| 4.8 Auditor de accesibilidad | Accesibilidad |

Un agente que ocupa un papel no aprueba nada. La aprobación corresponde al rol humano de la columna derecha, o a Producto cuando el cambio relaja el contrato.

### 4.1 Investigador de usuarios

| | |
|---|---|
| **Entradas** | Notas de entrevistas y observación, datos de uso, normas aplicables, PRD si existe. |
| **Salidas** | Sección `evidence` del SceneSpec (cada entrada con `id` `EV-…`, `kind`, `summary`, `ref`); lista de preguntas abiertas para investigación con personas. |
| **Herramientas** | Lectura de archivos del repositorio. Prompt `prompts/01-prd-to-story-brief.md`. |
| **Restricciones** | No inventa citas, cifras ni participantes. Todo lo que no tenga fuente comprobable es `kind: assumption`. No envía transcripciones ni datos personales a servicios externos sin permiso. Puede simular usuarios para ensayar un guion de entrevista, nunca para rellenar `evidence`. |
| **Validación** | Cada `ref` abre un documento que existe. Tras integrar, `scenespec validate <archivo> --json` lista un `W103` por cada supuesto; ese recuento es el que se revisa. |
| **No decide solo** | Qué supuestos son aceptables para continuar; a quién se entrevista; que una evidencia es suficiente. |

### 4.2 Redactor de brief y escenas

| | |
|---|---|
| **Entradas** | Evidencia aprobada o marcada como supuesto; PRD o notas. |
| **Salidas** | Secciones `brief` (`protagonist`, `context`, `problem`, `outcome`, `constraints`, `nonGoals`, `successMetrics`) y `requirements` (`REQ-…`); después, Scene Cards toscas y la lista de arcos. |
| **Herramientas** | Prompts `01-prd-to-story-brief.md` y `02-generate-scene-cards.md`. |
| **Restricciones** | El `outcome` describe algo que el usuario puede hacer o decidir, no una función del sistema (P1). Cada escena, un avance (P2). No nombra componentes de interfaz. No añade requisitos que no estén en las entradas: los propone como pregunta abierta. |
| **Validación** | Revisión humana 1. Comprobación mecánica posterior: `E012` (todo requisito tiene criterio), `W104` (todo requisito pertenece a un arco). |
| **No decide solo** | El alcance (`nonGoals`), la prioridad de los requisitos (`priority`), las métricas de éxito, qué problema se resuelve. |

### 4.3 Diseñador de interacción

| | |
|---|---|
| **Entradas** | Brief aprobado y Scene Cards. |
| **Salidas** | Scene Cards revisadas con agencia y respuestas completas; informe de discontinuidades (JSON del prompt 03). |
| **Herramientas** | `scenespec validate`, `scenespec mermaid`; prompts `02-generate-scene-cards.md` y `03-detect-discontinuities.md`. |
| **Restricciones** | Aplica el criterio de frontera escena/estado de `method/03-glossary.md`. No modela una escena por pantalla ni un estado por componente. No repite lo que ya detecta el validador. |
| **Validación** | Cada escena responde en una frase a «¿qué pregunta ayuda a responder la interfaz aquí?». Si ya hay SceneSpec, `scenespec validate <archivo>` sin errores. |
| **No decide solo** | Eliminar o fusionar escenas ya aprobadas; qué se conserva al recargar o al cerrar la sesión; si existe camino corto para usuarios expertos. |

### 4.4 Ingeniero de estados

| | |
|---|---|
| **Entradas** | Scene Cards revisadas; Brief, requisitos y evidencia aprobados. |
| **Salidas** | `<id>.scenespec.yaml` válido, con `status: draft`. Los derivados versionados no se regeneran hasta que el contrato esté aprobado (revisión humana 2). |
| **Herramientas** | `scenespec validate <archivo> --json`, `scenespec xstate`, `mermaid`, `gherkin`, `paths`, `trace` (a salida estándar, para revisar), `diff` (si se parte de una versión anterior), `rules`. Prompt `04-derive-states.md`. Punto de partida: `templates/scenespec-starter.yaml`. |
| **Restricciones** | Las reglas de negocio solo se nombran: guardas y acciones `kind: business` sin `expr` ni `set` (P8). Una acción `ux` no escribe un dato con `owner: business` (E018). No incluye nombres de clases, librerías ni versiones. No edita derivados a mano. |
| **Validación** | `scenespec validate <archivo> --json` con `"ok": true`; cada aviso W1xx restante, explicado. `npm run generate` y `npm test` se ejecutan después de la aprobación, no antes. |
| **No decide solo** | Qué es regla de negocio y qué es condición de experiencia cuando hay duda (ante la duda, `business`); el texto definitivo de los mensajes (`feedback.message`) y de las acciones (`label`); cualquier cambio en un SceneSpec con `status: approved`. |

### 4.5 Diseño visual

| | |
|---|---|
| **Entradas** | SceneSpec aprobado (`surface`, `beats`, `accessibility`), sistema de diseño del producto. |
| **Salidas** | Propuestas visuales; opcionalmente, extensiones `x-visual` en escenas o estados. |
| **Herramientas** | Las de diseño del equipo. `scenespec mermaid` para ver el storyflow. |
| **Restricciones** | No cambia comportamiento: ni estados, ni eventos, ni mensajes. No oculta opciones ni anima lo que no lo necesita; toda animación puede desactivarse (regla del foco, `method/02-principles.md`). La navegación se mantiene consistente entre escenas. Papel opcional: la dirección visual está fuera del núcleo de StoryDD. |
| **Validación** | `scenespec validate` sigue sin errores tras añadir `x-visual`; el diff del SceneSpec no toca nada fuera de claves `x-`. |
| **No decide solo** | La identidad visual; cualquier cosa que cambie lo que el usuario puede hacer o lo que se le comunica. |

### 4.6 Implementador

| | |
|---|---|
| **Entradas** | SceneSpec aprobado, `machine.xstate.json`, `test-plan.json`, dirección visual si existe. |
| **Salidas** | Código de la interfaz (`prototype/src/…`); enlaces `implementation.component` e `implementation.tests` de cada escena. |
| **Herramientas** | `npm run generate` (con el contrato ya aprobado), `npm run typecheck`, `npm run e2e`, `arnés`. |
| **Restricciones** | Cumple el contrato de conformidad (`spec/conformance-contract.md`; resumen en el apartado 6). No evalúa guardas de negocio en la interfaz: consulta a la lógica de negocio y recibe eventos. No añade controles, campos, estados ni mensajes que el SceneSpec no declare. No modifica las pruebas de conformidad para que pasen. |
| **Validación** | `npm run e2e` en verde o, para un flujo no registrado en el prototipo, `arnés` con código de salida 0; `scenespec trace <archivo>` muestra `✔` en componente y pruebas de todas las filas. |
| **No decide solo** | Cualquier cambio de comportamiento; dependencias nuevas y su licencia; hacer push, publicar o desplegar. |

### 4.7 Crítico/QA

| | |
|---|---|
| **Entradas** | SceneSpec, derivados, implementación. |
| **Salidas** | Pruebas específicas para los criterios `observe` con `method: automatic`; informe de auditoría (JSON del prompt 06); lista de criterios `method: people` pendientes de estudio. |
| **Herramientas** | `scenespec paths`, `scenespec gherkin`, `scenespec trace --json`, `scenespec diff`, `arnés`, `npm test`, `npm run e2e`. Prompts `05-generate-tests.md` y `06-audit-implementation.md`. |
| **Restricciones** | No convierte un criterio `method: people` en una prueba automática para darlo por cumplido. No relaja aserciones, no marca pruebas como omitidas, no amplía tiempos de espera para ocultar un fallo. |
| **Validación** | `npm run e2e` en verde, con una prueba identificable por cada criterio `observe` + `method: automatic`. El informe de auditoría cumple su esquema. |
| **No decide solo** | Si una discrepancia se resuelve cambiando el código o cambiando el contrato; que un criterio `people` está satisfecho; la severidad final de un hallazgo. |

### 4.8 Auditor de accesibilidad

| | |
|---|---|
| **Entradas** | Bloque `accessibility` de cada escena (`focusOnEnter`, `keyboard`, `reducedMotion`, `nonVisualAlternative`), `feedback.announce` de cada estado, implementación. |
| **Salidas** | Resultado de axe-core por estado (`prototype/e2e/a11y.spec.ts`); guion para la revisión manual con teclado y lector de pantalla; lista de comprobaciones que la automatización no cubre. |
| **Herramientas** | `npm run e2e`. |
| **Restricciones** | No declara conformidad con WCAG. No simula a personas con discapacidad como sustituto de probar con ellas. No excluye reglas de axe ni elementos del análisis sin aprobación. |
| **Validación** | `npm run e2e` sin infracciones en ningún estado alcanzable. Es condición necesaria, no suficiente: la revisión humana 4 es obligatoria. |
| **No decide solo** | Que el producto es accesible; aceptar una excepción; el nivel de conformidad objetivo. |

## 5. Revisión humana obligatoria

Cinco puntos. En cada uno el agente se detiene y presenta lo indicado. No continúa por su cuenta aunque todas las comprobaciones automáticas pasen.

| # | Qué se aprueba | Qué presenta el agente | Quién decide |
|---|---|---|---|
| 1 | **Brief y evidencia.** | `brief`, `requirements`, `evidence`; recuento de entradas `kind: assumption`; preguntas abiertas. | Responsable de producto e investigación. |
| 2 | **SceneSpec, antes de generar código relevante.** | Salida de `validate --json` sin errores; `mermaid`; `trace`; avisos W1xx explicados; lista de guardas y acciones clasificadas como `ux` con su motivo. | Producto, diseño e ingeniería. Al aprobar, `status: approved`. |
| 3 | **Cualquier cambio de comportamiento.** | Salida de `scenespec diff <antes> <después>` (apartado 8). | Quienes aprobaron el SceneSpec. |
| 4 | **Accesibilidad con tecnologías de apoyo.** | Resultado de axe-core y guion de revisión manual. La revisión se hace con teclado y lector de pantalla. | Persona con competencia en accesibilidad. |
| 5 | **Publicación.** | Estado de `npm run check`, lista de criterios `method: people` pendientes, hallazgos abiertos. | Responsable del producto. Ningún agente hace push, publica ni despliega sin esta aprobación. |

«Código relevante» en el punto 2 es el que se va a conservar. Un prototipo desechable no necesita SceneSpec aprobado; el guion ejecutable (`/?spec=<id>&mode=player`) permite recorrer el storyflow sin interfaz diseñada.

El resumen del agente no sustituye a la lectura del diff del SceneSpec por parte del revisor. El contrato se mantiene pequeño, y solo para lo que se construye, para que esa lectura sea viable.

## 6. Contrato de conformidad que comprueba el arnés

La definición normativa está en `spec/conformance-contract.md`; este apartado la resume. El arnés genérico (`tools/conformance/`) no conoce ningún caso: lee el plan de pruebas derivado del SceneSpec y recorre cualquier interfaz, con independencia de su tecnología, que exponga:

- un elemento con `data-testid="scene"`, presente en todo momento, con `data-scene="<id de escena>"` y `data-state="<id de estado>"`;
- por cada acción de usuario disponible en el estado actual, un control visible y habilitado con `data-event="<ID_EVENTO>"`;
- el mensaje del estado (`feedback.message`) dentro de `data-testid="feedback"`;
- cada campo de entrada con `data-field="<id>"`, con el identificador que el estado declara en `inputs`;
- en modo de prueba (en el prototipo, `?test=1`), el gancho `window.__storydd` con `setGuards(guards)` y `emit(eventId)`. Mientras está activo, las guardas `kind: business` valen lo que fija el arnés y los servicios no emiten eventos de sistema por su cuenta. El gancho no debe existir en producción.

```bash
node tools/conformance/cli.mjs --spec <archivo.yaml> --url <url> [--out informe.json] [--timeout ms]
```

Para cada recorrido del plan, el arnés fija las guardas, acciona el control o emite el evento de sistema y espera la posición prevista. Audita en cada estado alcanzado, no solo en el final. Hallazgos por tipo:

| Hallazgo | Severidad |
|---|---|
| Recorrido fallido | error |
| `undeclared-state` | error |
| `undeclared-control` | error |
| `missing-control` | error si falta una recuperación declarada; aviso en los demás casos |
| `feedback-mismatch` | error |
| `untracked-control` (botón o enlace visible sin `data-event`) | aviso |
| `undeclared-input` | error |
| `missing-input` | error |
| `untracked-input` (campo visible en un estado que no declara `inputs`) | aviso |

Código de salida 0 si todos los recorridos pasan y no hay hallazgos de severidad error.

`npm run e2e` ejecuta el mismo arnés desde `prototype/e2e/conformance.spec.ts`: los 30 recorridos del caso `site-selection` sobre el guion ejecutable y los mismos 30 sobre la interfaz hecha a mano (`mode=demo` con `?test=1`). Solo cubre los casos registrados en el prototipo. Para un producto real, el arnés se ejecuta contra su interfaz en modo de prueba.

**Lo que el arnés no observa.** Datos, cálculos, contenido dinámico, persistencia, atajos de teclado, gestos, temporizadores, aspecto y accesibilidad. De un campo solo comprueba su presencia, no su tipo ni su validación. No comprueba la lógica de negocio: las guardas y los eventos de sistema los dicta el propio arnés. Esa parte se revisa con `prompts/06-audit-implementation.md`.

El guion ejecutable incluye un simulador visible: una casilla `data-guard="<id de guarda>"` por guarda de negocio y un botón `data-event` con `data-source="system"` por evento de sistema. Es instrumentación del reproductor y el arnés no cuenta esos botones como controles de usuario. En una implementación real, guardas y eventos de sistema se fijan con `window.__storydd` en modo de prueba; no se añaden controles de simulación al producto.

## 7. Bucle de corrección

```mermaid
flowchart TD
  A["Editar SceneSpec o código"] --> B["validate --json"]
  B -- "errores" --> C{"¿Se corrige sin cambiar<br/>lo acordado?"}
  C -- sí --> A
  C -- no --> STOP["PARAR<br/>pedir aprobación con diff semántico"]
  B -- "ok" --> D["npm run generate · npm test · npm run e2e"]
  D -- "fallos" --> E{"¿El fallo está en el código?"}
  E -- sí --> A
  E -- "no: solo pasaría<br/>cambiando contrato o pruebas" --> STOP
  D -- "verde" --> F["Presentar para revisión humana"]
```

Reglas del bucle:

1. **El agente lee la salida estructurada.** `validate --json` devuelve `code`, `severity`, `rule`, `path`, `message`, `hint` y `line` por diagnóstico. `path` y `line` localizan el problema; `hint` propone la corrección. La salida de texto muestra la línea como `(línea N)`.
2. **Antes de aprobar el SceneSpec** (`status: draft` o `review`), el agente puede editarlo hasta que `validate` no dé errores, siempre que la corrección no invente reglas de negocio ni requisitos. Añadir una salida a una espera para resolver `E010` es legítimo. Decidir que una operación puede cancelarse a mitad no lo es: se propone y se pregunta.
3. **Después de aprobarlo**, el contrato solo cambia por la revisión humana 3. Si una prueba de conformidad falla, se presume que el código es incorrecto.
4. **Cuando la única forma de pasar es cambiar el contrato, el agente para.** Presenta qué prueba falla, qué dice el contrato, qué hace el código, por qué el contrato no puede cumplirse o es incorrecto, y la salida de `scenespec diff` con el cambio propuesto. Espera respuesta.
5. **Nunca se debilita el contrato ni las pruebas para pasar.** Sin aprobación explícita no se hace nada de esto:
   - cambiar `kind: waiting` por `interactive` para esquivar E008–E010, o `error` por `success` para esquivar E011;
   - marcar `resolves: true` en un estado sin salida para esquivar E007 o E015;
   - borrar un requisito para esquivar E012, o un criterio para esquivar E013;
   - convertir un criterio Given/When/Then en `observe` con `method: people` para que deje de ejecutarse;
   - reclasificar una guarda `business` como `ux`, o cambiar el `owner` de un dato de contexto, para esquivar E018;
   - editar un archivo generado, `conformance.spec.ts` o `a11y.spec.ts`;
   - omitir pruebas, relajar aserciones, quitar etiquetas de axe o excluir elementos del análisis.
6. **Hay un tope de intentos.** Si tras tres vueltas persiste el mismo diagnóstico, el agente para e informa. En ese caso suele faltar una decisión, no una edición.
7. **La comprobación es externa y por paso.** Las órdenes se ejecutan después de cada cambio y también en la integración continua, no solo al final de la sesión.

## 8. Mecanismo de revisión de cambios

**Regla:** un cambio de comportamiento lleva SceneSpec, derivados y pruebas en la misma revisión de código. Una revisión que cambia el comportamiento del código sin tocar el SceneSpec, o que toca el SceneSpec sin regenerar derivados, se rechaza.

Es cambio de comportamiento todo lo que altera lo que el usuario puede hacer o lo que se le comunica: escenas, estados o su `kind`, eventos, transiciones, guardas, `recovery`, `feedback.message`, `resolves`, `resume`, criterios de aceptación y requisitos. No lo son un cambio visual que no toca nada de lo anterior ni una clave `x-`.

El diff de texto de un YAML no muestra las consecuencias: mover una rama cambia qué transición gana, y borrar un criterio puede dejar un requisito sin comprobación automática. El agente presenta por ello un **diff semántico**, que se obtiene con la orden `diff`.

### Procedimiento

```bash
# 1. Recuperar la versión anterior desde el control de versiones
git show <rama-base>:spec/examples/site-selection.scenespec.yaml > /tmp/antes.scenespec.yaml

# 2. Validar la versión nueva
node tools/scenespec/cli.mjs validate spec/examples/site-selection.scenespec.yaml --json

# 3. Diff semántico
node tools/scenespec/cli.mjs diff /tmp/antes.scenespec.yaml spec/examples/site-selection.scenespec.yaml --fail-on-relaxation
```

`diff` clasifica cada cambio en una de las cuatro clases de `method/07-roles-and-governance.md`, que determinan quién aprueba:

| Clase | Ejemplo | Quién aprueba |
|---|---|---|
| **Aclaración** | Reformular un mensaje; corregir una descripción. | Revisión de código normal. |
| **Ampliación** | Nueva transición, nuevo estado de error, nuevo criterio. | Diseño + ingeniería. |
| **Comportamiento** | Una transición cambia de destino; una guarda cambia de clase. | Producto. |
| **Relajación** | Se elimina un criterio, una recuperación o un requisito. | Producto, con motivo registrado. |

Con `--fail-on-relaxation` la orden termina con código 1 si algún cambio relaja el contrato; así se usa en la integración continua (`.github/workflows/check.yml`). Con `--json` la salida es estructurada (`summary` y `changes[]` con `class`, `path`, `text`). Un cambio de mensaje se clasifica como aclaración, pero afecta a la conformidad: la interfaz debe cambiar en la misma revisión.

Ejemplo. Se compara la plantilla `templates/scenespec-starter.yaml` con una copia en la que se retira el criterio `AC-3`, se añade la transición `CHECK` en el estado `failed` y se cambia el mensaje del estado `done`:

```bash
node tools/scenespec/cli.mjs diff templates/scenespec-starter.yaml /tmp/despues.scenespec.yaml --fail-on-relaxation
```

Código de salida 1. Salida:

```text
Cambios de templates/scenespec-starter.yaml a /tmp/despues.scenespec.yaml: 2 relajacion · 1 ampliacion · 1 aclaracion

Relajación (requiere aprobación de producto, con motivo)
  • acceptance[AC-3]
      Se elimina el criterio (accion/failed + RETRY → accion/working); cubría REQ-2
  • requirements[REQ-2]
      Pierde cobertura: de 4 criterio(s) a 3

Ampliación (diseño + ingeniería)
  • accion/failed · CHECK
      Transición nueva (→ checking)

Aclaración (revisión normal)
  • scenes[accion].states.done.feedback
      Mensaje: «Hecho.» → «Completado.» (afecta a la conformidad)
```

### Complemento: comparar derivados

`diff` es el mecanismo principal. La comparación de derivados sirve para visualizar el cambio y para lo que conviene leer entero. Cada derivado se genera para las dos versiones con `--out <ruta>`, por ejemplo `node tools/scenespec/cli.mjs paths /tmp/antes.scenespec.yaml --out /tmp/antes.paths.json`.

| Pregunta | Fuente | Cómo |
|---|---|---|
| ¿Cómo queda el storyflow? | `mermaid` | Los dos diagramas, antes y después, van en la revisión. |
| ¿Cambian los recorridos de prueba? ¿Queda algo sin recorrer? | `paths` | Número de recorridos antes y después; `coverage.uncovered` no vacío o `coverage.truncated: true`. |
| ¿Algún requisito pasa de varios criterios a uno? | `trace --json` | Filas por requisito antes y después. `validate` solo avisa cuando un requisito se queda con cero criterios (`E012`) o solo con observacionales (`W105`). |

### Formato de presentación

El agente presenta primero la salida de `diff` sin modificar. Si la revisión necesita un resumen con motivo, pruebas y decisiones pendientes, lo añade en este formato, antes del diff de texto. El ejemplo corresponde al cambio anterior sobre la plantilla:

```yaml
spec: mi-flujo
version: { antes: 0.1.0, despues: 0.2.0 }
motivo: "Texto breve: qué decisión de producto origina el cambio y quién la pidió."
validate: { antes: { ok: true, errores: 0, avisos: 1 }, despues: { ok: true, errores: 0, avisos: 1 } }
escenas: { nuevas: [], eliminadas: [] }
estados: { nuevos: [], eliminados: [], kind_cambiado: [] }
transiciones:
  nuevas: ["scenes[accion].states.failed.on.CHECK[0]"]
  eliminadas: []
eventos: { nuevos: [], eliminados: [] }
guardas_y_acciones: { nuevas: [], eliminadas: [], kind_cambiado: [] }
criterios:
  nuevos: []
  eliminados: [AC-3]
  modificados: []
requisitos:
  nuevos: []
  eliminados: []
  pierden_cobertura: [REQ-2]     # menos criterios, o solo observacionales
mensajes_cambiados: ["scenes[accion].states.done.feedback"]   # feedback.message o label
recorridos: { antes: 8, despues: 9, sin_cubrir: [] }
diff: "2 relajacion · 1 ampliacion · 1 aclaracion"
derivados_regenerados: true      # npm run generate, o la CLI con --out
pruebas: { npm_test: pass, e2e: pass }
decisiones_pendientes:
  - "¿Se acepta retirar AC-3? Es una relajación: la aprueba producto, con motivo."
```

Además del resumen, la revisión incluye los dos diagramas Mermaid (antes y después) y sube el campo `version` del documento. Un SceneSpec aprobado que cambia vuelve a `status: review` hasta la nueva aprobación.

## 9. Flujo demostrable con salidas estructuradas

Secuencia reproducible con el caso de referencia `site-selection` (5 escenas, 49 transiciones). Las órdenes se ejecutan desde la raíz del repositorio.

**Paso 1. Validar.**

```bash
node tools/scenespec/cli.mjs validate spec/examples/site-selection.scenespec.yaml --json
```

Código de salida 0. Salida:

```json
[
  {
    "file": "spec/examples/site-selection.scenespec.yaml",
    "ok": true,
    "diagnostics": [
      {
        "code": "W103",
        "severity": "warning",
        "rule": "Supuesto sin evidencia",
        "path": "evidence[EV-S1]",
        "message": "«EV-S1» es un supuesto sin evidencia.",
        "hint": "Sustitúyelo por investigación o datos cuando existan.",
        "line": 35
      },
      { "code": "W105", "severity": "warning", "path": "requirements[REQ-S8]", "line": 66, … }
    ]
  }
]
```

Los dos avisos son correctos y se conservan: `EV-S1` es un supuesto y `REQ-S8` (lista equivalente al mapa, navegable con teclado) solo tiene criterios observacionales. Con `--strict` la misma orden termina con código 1, porque los avisos cuentan como error. Un agente no elimina avisos legítimos para pasar en modo estricto.

**Paso 2. Ver el storyflow.**

```bash
node tools/scenespec/cli.mjs mermaid spec/examples/site-selection.scenespec.yaml
```

Emite un `stateDiagram-v2`. Fragmento:

```
stateDiagram-v2
  [*] --> criteria
  state "Definir criterios" as criteria {
    [*] --> criteria__editing
    criteria__editing: editing (interactive)
    criteria__editing --> criteria__incomplete: CONFIRM_CRITERIA
    criteria__incomplete: incomplete (error)
    criteria__incomplete --> criteria__editing: EDIT_CRITERIA
    ...
```

**Paso 3. Obtener la máquina de estados.**

```bash
node tools/scenespec/cli.mjs xstate spec/examples/site-selection.scenespec.yaml
```

Emite la configuración JSON de una máquina XState v5. Las guardas de negocio, como `criteriaComplete`, aparecen solo por su nombre; su implementación la aporta la lógica de negocio.

**Paso 4. Obtener los criterios como Gherkin.**

```bash
node tools/scenespec/cli.mjs gherkin spec/examples/site-selection.scenespec.yaml
```

Un escenario de la salida:

```gherkin
  @AC-S1 @REQ-S1 @escena-criteria
  Escenario: AC-S1 — Definir criterios: CONFIRM_CRITERIA desde editing
    Dado que la escena "criteria" está en el estado "editing"
    Y la condición "Los criterios obligatorios del proyecto están informados" se cumple
    Cuando la persona elige "Confirmar criterios"
    Entonces la escena "explore" queda en el estado "loading"
    Y se comunica: "Buscando zonas que cumplan tus criterios…"
```

**Paso 5. Obtener el plan de pruebas.**

```bash
node tools/scenespec/cli.mjs paths spec/examples/site-selection.scenespec.yaml
```

Emite JSON con `spec`, `start`, `paths` y `coverage`. Para este caso, 30 recorridos que cubren las 49 transiciones (`"coverage": {"transitions": 49, "covered": 49, "uncovered": [], "truncated": false}`). Un paso:

```json
{
  "event": "CONFIRM_CRITERIA",
  "source": "user",
  "guards": { "criteriaComplete": true },
  "expect": { "scene": "explore", "state": "loading" },
  "transition": "scenes[criteria].states.incomplete.on.CONFIRM_CRITERIA[0]"
}
```

`guards` son las guardas de negocio que el recorrido fija como entrada; una guarda ausente se toma como no cumplida.

**Paso 6. Obtener la trazabilidad.**

```bash
node tools/scenespec/cli.mjs trace spec/examples/site-selection.scenespec.yaml
```

Emite una tabla Markdown requisito → arco → escena → criterio → comportamiento → componente → pruebas → métrica. Dos filas:

```
| REQ-S4 | choose-site | evaluate | AC-S9 | evaluating + RESULT_INCOMPLETE → evaluate/incomplete | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S3 | choose-site | evaluate | AC-S13 | observacional (people) | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
```

`✔` indica que el archivo enlazado existe, no que la prueba pase ni que cubra el criterio. Con `--json` la misma información sale como lista de objetos (`requirement`, `criterion`, `behaviour`, `componentExists`, `tests[].exists`…).

**Paso 7. Regenerar los derivados.**

```bash
npm run generate
```

Escribe `machine.xstate.json`, `storyflow.mmd`, `acceptance.feature`, `test-plan.json` y `traceability.md` en `examples/site-selection/generated/`, y el paquete `prototype/src/generated/site-selection.json` que consume el prototipo. Imprime una línea por caso con el número de escenas, transiciones y recorridos. Termina con código 1 si algún SceneSpec no es válido.

**Paso 8. Pruebas de contrato.**

```bash
npm test
```

61 pruebas sobre el validador, los generadores y el diff semántico: ejemplos válidos e inválidos, mutaciones, localización por línea, derivados al día y equivalencia con XState (la máquina ejecuta cada recorrido igual que la semántica de referencia).

**Paso 9. Conformidad y accesibilidad automática.**

```bash
npm run e2e
```

Arranca el prototipo y ejecuta con Playwright 77 pruebas en Chromium: 60 de conformidad (`conformance.spec.ts`: 30 recorridos sobre el guion ejecutable y 30 sobre la interfaz hecha a mano, con `?test=1` y `window.__storydd`), detección de campos de entrada (`harness-inputs.spec.ts`), reproductor de contratos del disco (`file-player.spec.ts`), demostración (`site-selection.demo.spec.ts`, con las pruebas específicas de los criterios `observe` con `method: automatic`: AC-S7, AC-S19 y AC-S21) y accesibilidad con axe-core y teclado (`a11y.spec.ts`).

Para una interfaz no registrada en el prototipo, la conformidad se ejecuta con el arnés (apartado 6):

```bash
node tools/conformance/cli.mjs --spec <archivo.yaml> --url <url con modo de prueba> --out informe.json
```

**Paso 10. Criterios que requieren personas.** AC-S13 (`method: people`) no lo cubre ninguna orden. Queda pendiente de estudio con usuarios y de la revisión humana 4.

### Ejemplo de salida con errores

El validador, sobre un borrador que solo contempla el camino favorable:

```bash
node tools/scenespec/cli.mjs validate spec/examples/invalid/02-camino-feliz.yaml
```

Código de salida 1. Salida:

```text
✖ spec/examples/invalid/02-camino-feliz.yaml: 3 error(es), 1 aviso(s).
  ✖ E009 Espera sin desenlace de fallo — scenes[evaluate].states.loading (línea 34)
      La espera «loading» solo contempla el caso favorable.
      → Añade al menos un evento de sistema que lleve a un estado error, partial, empty o blocked.
  ✖ E010 Espera sin salida para la persona — scenes[evaluate].states.loading (línea 34)
      Durante la espera «loading» la persona no puede cancelar ni salir.
      → Añade un evento de usuario (cancelar, volver) en el estado, en la escena o en `global`.
  ✖ E012 Requisito sin cobertura — requirements[REQ-2] (línea 16)
      Ningún criterio de aceptación cubre el requisito «REQ-2».
      → Añade un criterio con covers: [REQ-2] o retira el requisito.
  ⚠ W106 El mensaje parece una instrucción de diseño — scenes[evaluate].states.excluded.feedback (línea 46)
      «Zona excluida; se indica el motivo.» describe lo que la interfaz debe mostrar en lugar de decírselo a la persona.
      → Deja en `message` solo el texto que leerá la persona y pasa la indicación a description o a un beat.
```

Con `--json` la orden devuelve los mismos cuatro diagnósticos con los campos del paso 1 y `"ok": false`, también con código de salida 1.

Reacción del agente ante cada diagnóstico:

| Diagnóstico | Corrección legítima en un borrador | Lo que exige preguntar |
|---|---|---|
| `E009` en `loading` | Añadir un evento con `source: system` (p. ej. `EVALUATION_FAILED`) y un estado `kind: error` con `feedback` y `recovery`. | Qué fallos distingue el servicio y qué se conserva tras el fallo. |
| `E010` en `loading` | Añadir un evento con `source: user` para volver o cancelar. | Si la operación puede cancelarse o solo abandonarse. |
| `E012` en `REQ-2` | Añadir un criterio con `covers: [REQ-2]`, lo que obliga a modelar «deshacer el filtro». | Nunca retirar el requisito por iniciativa propia, aunque la sugerencia del validador lo mencione como opción. |
| `W106` en `excluded` | Pasar la indicación de diseño a `description` o a un beat y proponer un texto para el usuario. | El texto definitivo del mensaje. |

Mientras un archivo tenga errores, las demás órdenes (`xstate`, `mermaid`, `gherkin`, `paths`, `trace`) no generan nada a partir de él y terminan con código 1.

## 10. Qué medir si se adopta este flujo

Indicadores mínimos para un equipo que aplique el flujo:

- desviaciones entre contrato e implementación detectadas por las pruebas, y desviaciones detectadas más tarde por personas;
- veces que el agente se detuvo por la regla 4 del bucle, y veces que se encontró un contrato o una prueba debilitados sin aprobación;
- tiempo de revisión humana por cambio y coste de tokens del flujo completo;
- commits del SceneSpec a lo largo del tiempo, comparados con los del código: un contrato que no cambia mientras el código cambia ha dejado de describirlo.

Las encuestas de satisfacción no sustituyen a estas mediciones. El protocolo completo está en `validation/research-protocol.md`.
