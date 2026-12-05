# SceneSpec 0.2 — Especificación

Estado: versión 0.2. El formato puede cambiar de forma incompatible antes de 1.0.

SceneSpec es un formato declarativo (YAML o JSON) que describe un *storyflow*: el brief, los requisitos y las escenas de un recorrido, con sus estados, eventos, transiciones y criterios de aceptación. Es la fuente de verdad del comportamiento para personas, herramientas y agentes de IA.

- Estructura: `spec/scenespec.schema.json` (JSON Schema 2020-12).
- Semántica e invariantes: este documento.
- Implementación de referencia: `tools/scenespec/`.
- Contrato de conformidad de una interfaz: `spec/conformance-contract.md`; arnés genérico: `tools/conformance/`.
- Ejemplo válido: `spec/examples/site-selection.scenespec.yaml`.
- Ejemplos inválidos, con el diagnóstico esperado en la primera línea: `spec/examples/invalid/`. `01-sin-estructura.yaml` es un documento sin la estructura de SceneSpec; `02-camino-feliz.yaml` solo modela el caso favorable; `03-criterio-contradice-modelo.yaml` contiene un criterio incoherente con el modelo.

## 1. Principios de diseño del formato

1. **Datos, no programa.** No hay expresiones arbitrarias ni código incrustado. Lo que no se puede declarar se nombra y se delega.
2. **Pequeño.** El formato es YAML con semántica definida, no un lenguaje nuevo.
3. **Comprobable antes de construir.** Todo lo declarado sirve a alguna comprobación o a algún derivado.
4. **No describe la interfaz.** No declara componentes, disposición ni estilo.
5. **Reutiliza.** La semántica de ejecución es un subconjunto de los statecharts y se compila a XState v5.

## 2. Modelo de datos

Un documento es un objeto con estas secciones.

| Sección | Entidad | Obligatoria | Contenido |
|---|---|---|---|
| `schemaVersion` | — | Sí | `"0.2"`. |
| `id`, `title`, `version`, `status`, `owners` | — | `id`, `title` | Identidad del documento. `version` es la del documento, no la del esquema. |
| `brief` | **StoryBrief** | Sí | `protagonist`, `context`, `problem`, `outcome`; opcionales `constraints`, `nonGoals`, `successMetrics`, `evidence`. |
| `evidence` | **EvidenceReference** | No | `id` (`EV-…`), `kind` (`research`, `data`, `standard`, `assumption`), `summary`, `ref`. |
| `requirements` | Requisito | Sí | `id` (`REQ-…`), `text`, `priority`, `evidence`. |
| `context` | Dato de contexto | No | `id`, `description`, `owner` (`user`, `system`, `business`), `initial`. |
| `events` | **Event** | Sí | `id` (en mayúsculas, con guiones bajos: `ZONES_LOADED`), `source` (`user`, `system`), `label` (obligatoria si `user`). |
| `guards` | **Guard** | No | `id`, `kind` (`ux`, `business`), `description`; `expr` solo si `ux`. |
| `actions` | **Action** | No | `id`, `kind`, `description`; `set` solo si `ux`. |
| `global` | — | No | `on`: transiciones disponibles desde cualquier estado. |
| `arcs` | **Arc** | Sí | `id`, `goal`, `requirements`, `entry`, `scenes`. |
| `scenes` | **Scene** | Sí | Ver abajo. |

### Scene

| Campo | Entidad | Obligatorio | Significado |
|---|---|---|---|
| `id`, `arc`, `title` | | Sí | Identidad y arco al que pertenece. |
| `purpose` | | Sí | Avance que obtiene el usuario. |
| `situation`, `tension` | | No | Qué sabe el usuario al entrar; qué incertidumbre o decisión resuelve la escena. |
| `surface` | | No | `region`, `persistent`. Pista de presentación. |
| `data` | **DataDependency** | No | `id` (dato de contexto), `criticality`, `onMissing` (estado que se muestra si falta; obligatorio si `required`). |
| `beats` | **Beat** | No | `id`, `reveals`, `state`. |
| `initial` | | Sí | Estado inicial. |
| `states` | **State** | Sí | Mapa de estados. |
| `on` | **Transition** | No | Transiciones disponibles desde cualquier estado de la escena. |
| `accessibility` | **Accessibility** | Sí | `focusOnEnter` (obligatorio), `keyboard`, `reducedMotion`, `nonVisualAlternative`, `notes`. |
| `analytics` | **Analytics** | No | `id`, `onEvent` o `onState`, `metric`, `purpose`. |
| `acceptance` | **AcceptanceCriterion** | Sí | Al menos uno. |
| `implementation` | | No | `component`, `tests`: rutas relativas al archivo. |

### State

| Campo | Entidad | Significado |
|---|---|---|
| `kind` | | `interactive`, `waiting`, `empty`, `partial`, `error`, `blocked`, `success`. |
| `resolves` | | `true` si alcanzarlo cumple el objetivo del arco. |
| `feedback` | **Feedback** | `message`, `announce` (`off`, `polite`, `assertive`), `detail`. Obligatorio salvo en `interactive`. |
| `recovery` | **Recovery** | Eventos de usuario que permiten salir del problema. |
| `inputs` | | Opcional. Campos que el usuario puede rellenar en este estado (`id`, `label`). Si se declara, aunque sea vacío, la interfaz no puede ofrecer otros en este estado; si se omite, el contrato no restringe los campos. |
| `on` | **Transition** | Mapa evento → transición o lista de ramas. |

### Transition

Exactamente uno de `to` (estado de la misma escena) o `toScene` (otra escena). Opcionales: con `toScene`, `resume` (`initial` por defecto, o `last`) o bien `state` (entrar por ese estado de la escena destino; incompatible con `resume`); `guard`, `actions`, `description`. Una guarda puede negarse con `!`.

### AcceptanceCriterion

Dos formas excluyentes:

- **De comportamiento:** `given` (`state`; opcionales `guards`, `context`, `last`), `when` (evento), `then` (`state`; opcionales `scene`, `context`). El validador lo ejecuta sobre el modelo.
- **Observacional:** `observe` (texto) y `method` (`people`, `automatic`, `proxy`). El validador no lo ejecuta; lo lista.

Ambas llevan `id` (`AC-…`) y `covers` (requisitos).

### Identificadores

Los identificadores son estables, únicos en su colección y no se reutilizan. Formatos: escenas, arcos y beats en `minúsculas-con-guiones`; estados, guardas, acciones y contexto en `camelCase`; eventos en `MAYÚSCULAS_CON_GUIONES_BAJOS`; requisitos `REQ-…`, criterios `AC-…`, evidencia `EV-…`, métricas `M-…`. Renombrar un identificador es un cambio de comportamiento a efectos de revisión.

### Extensiones

Cualquier propiedad que empiece por `x-` se admite en el documento, en las escenas y en los estados. Las herramientas la ignoran, salvo `x-idempotent` (W108). Las extensiones alojan dirección visual (`x-visual`), notas de equipo o datos de otras herramientas.

## 3. Semántica de ejecución

Una **configuración** consta de: escena actual, estado actual, valores del contexto y, por cada escena visitada, su último estado.

**Inicio.** Escena `entry` del primer arco, en su estado `initial`; contexto con los valores `initial`.

**Al recibir un evento:**

1. Se buscan transiciones para ese evento en tres niveles, por este orden: el estado actual, la escena actual, `global`.
2. En cada nivel las ramas se evalúan en orden; se dispara la primera cuya guarda se cumple (una rama sin guarda siempre se cumple).
3. Si en un nivel ninguna rama se cumple, se pasa al siguiente. Si ninguna se cumple en ningún nivel, el evento se ignora y la configuración no cambia.
4. Al disparar: se ejecutan las acciones (las `ux` con `set` asignan el contexto; las `business` se delegan), se anota el estado que se abandona como último de su escena y se pasa al destino.

**Destino.** `to: s` lleva al estado `s` de la misma escena. `toScene: x` lleva al estado inicial de `x`; con `state: s`, al estado `s` de `x`; con `resume: last`, al último estado en que se estuvo en `x` (al inicial si nunca se visitó).

**Guardas.** Una guarda `ux` evalúa `expr` sobre el contexto: `set`, `unset`, `eq`, `neq`, `gte`, `lte`. Una guarda `business` no tiene definición en el documento: la resuelve la lógica de negocio en ejecución. En el guion ejecutable y en las pruebas es una entrada que fija quien prueba.

**Desenlace.** Un estado con `resolves: true` indica que el objetivo del arco está cumplido. No termina la ejecución: el usuario puede seguir.

**Construcciones no admitidas.** Regiones paralelas, estados anidados más allá de escena → estado, temporizadores, datos en los eventos y aritmética sobre el contexto. Ver §7.

La semántica tiene dos implementaciones: `tools/scenespec/model.mjs` y la máquina XState generada. Una prueba de contrato comprueba que ambas coinciden en todos los recorridos generados.

## 4. Invariantes

El esquema comprueba la forma (diagnósticos `S001`; un error de sintaxis YAML produce `S000`). Las reglas siguientes comprueban lo demás. Los errores impiden generar derivados; los avisos no.

| Código | Regla | Razón |
|---|---|---|
| E001 | Identificador duplicado. | La trazabilidad requiere nombres únicos. |
| E002 | Referencia sin resolver (evento, guarda, acción, escena, estado, requisito, evidencia, dato, métrica). | — |
| E003 | El estado inicial no existe. | — |
| E004 | Arco y escena no concuerdan. | — |
| E005 | Escena inalcanzable desde la entrada. | Escena que ningún recorrido alcanza. |
| E006 | Estado inalcanzable. | Estado que ningún recorrido alcanza. |
| E007 | Estado sin salida que no es desenlace. | Estado terminal sin objetivo cumplido. |
| E008 | Espera sin evento de sistema que la termine. | Espera sin fin. |
| E009 | Espera que solo contempla el caso favorable. | No se modela el fallo de la operación. |
| E010 | Espera que el usuario no puede abandonar. | Espera sin salida para el usuario. |
| E011 | Estado `empty`, `partial`, `error` o `blocked` sin recuperación; o recuperación que no es de usuario; o que no tiene transición. | Error terminal. |
| E012 | Requisito sin criterio de aceptación. | Requisito no comprobable. |
| E013 | Criterio incoherente con el modelo. | El criterio y el modelo describen comportamientos distintos. |
| E014 | Arco sin ningún estado de desenlace. | No está definido cuándo se cumple el objetivo. |
| E015 | Estado alcanzable desde el que no se puede llegar a ningún desenlace. | Estado sin camino al objetivo. |
| E016 | Rama sin guarda que no es la última. | Las ramas siguientes nunca se evalúan. |
| E017 | `onMissing` apunta a un estado inexistente o que no es `empty`, `partial`, `error` o `blocked`. | Dato ausente sin tratamiento. |
| E018 | Una acción `ux` asigna un dato cuya autoridad es `business`. | Infringe la frontera de autoridad (§5). |
| E019 | Escena sin ninguna transición de usuario hacia otra escena (en documentos de varias escenas). | El usuario queda retenido en la escena. Cerrar la aplicación no cuenta: el contrato no lo observa. Si la salida es «guardar y volver más tarde», se modela el destino (una portada o un punto de reanudación) y la transición hacia él. |
| E020 | Transición `global` con destino local (`to`). | No hay escena de referencia. |
| W101 | Todas las ramas de un evento tienen guarda y no son complementarias. | El evento puede ignorarse sin respuesta. |
| W102 | Evento, guarda o acción declarados y no usados. | Declaración sin efecto. |
| W103 | Evidencia de tipo `assumption`. | Recordatorio; no es un defecto. |
| W104 | Requisito que no pertenece a ningún arco. | Trazabilidad incompleta. |
| W105 | Requisito cubierto solo por criterios observacionales. | Ninguna comprobación automática lo cubre. |
| W106 | El mensaje (`feedback.message`) tiene forma de instrucción de diseño («Se muestra…») en lugar del texto que recibe el usuario. | El mensaje forma parte del contrato: la conformidad lo busca literalmente en la interfaz. |
| W107 | Dos eventos de usuario del mismo estado con transiciones idénticas (mismo destino, guardas y acciones). | Para el contrato son la misma opción. Es legítimo si la diferencia reside en datos que el contrato no modela. |
| W108 | Un evento de usuario saca de una espera y devuelve al estado interactivo que la lanzó. | Si la operación no es idempotente, puede haberse completado y repetirla la duplica (patrón 7). Se silencia con `x-idempotent: true` en la espera cuando es una consulta repetible. |
| W109 | A una escena con campos o datos se vuelve con `resume: last` y ningún criterio `observe` automático de esa escena declara qué reaparece. | `resume: last` restaura el estado, no los datos: sin esa comprobación, la pérdida de la selección o de lo escrito no se detecta. |

Las comprobaciones de alcanzabilidad ignoran las guardas (suponen que cualquiera puede cumplirse). Son, por tanto, optimistas: un estado puede ser alcanzable en el grafo e inalcanzable en ejecución si dos guardas se contradicen.

Cada diagnóstico tiene código, regla, ruta, mensaje, sugerencia y, cuando puede localizarse, la línea del archivo YAML (campos de `--json`: `code`, `severity`, `rule`, `path`, `message`, `hint`, `line`). Formato de salida:

```text
✖ E010 Espera sin salida para la persona — scenes[explore].states.loading (línea 235)
    Durante la espera «loading» la persona no puede cancelar ni salir.
    → Añade un evento de usuario (cancelar, volver) en el estado, en la escena o en `global`.
```

## 5. Intención de experiencia frente a lógica de negocio

SceneSpec describe qué puede ocurrir y qué debe comunicarse. No decide:

- la identidad del usuario ni sus permisos (autenticación, autorización);
- la validez o veracidad de un dato;
- cálculos, precios, resultados de análisis;
- el cumplimiento normativo.

Toda guarda, acción y dato declara su autoridad. Lo que es `business` solo tiene nombre y descripción. El esquema rechaza una guarda `business` con expresión o una acción `business` con asignaciones, y E018 rechaza que una acción `ux` escriba un dato de negocio. En ejecución, la aplicación proporciona las implementaciones; si falta una guarda de negocio, la implementación de referencia deniega.

La frontera se aplica a cualquier autor del documento, humano o agente de IA.

## 6. Derivados

| Orden | Produce | Uso |
|---|---|---|
| `validate` | Diagnósticos (texto o JSON) | Puerta 3. |
| `xstate` | Configuración JSON para `createMachine` de XState v5 | Ejecutar el contrato. |
| `mermaid` | `stateDiagram-v2` | Revisar el storyflow y sus cambios. |
| `gherkin` | Escenarios en español | Leer los criterios; integrarlos en herramientas BDD. |
| `paths` | Plan de pruebas: recorridos que cubren todas las transiciones, con las guardas de negocio que cada paso necesita | Conformidad. |
| `trace` | Matriz requisito → arco → escena → criterio → comportamiento → componente → prueba → métrica | Puerta 4. |
| `diff <antes> <después>` | Diff semántico entre dos versiones: clasifica cada cambio como aclaración, ampliación, comportamiento o relajación (`--json`; `--fail-on-relaxation` termina con código 1 si algún cambio relaja el contrato) | Revisión de cambios. |
| `rules` | Lista de códigos de diagnóstico | Consulta. |

Los derivados no se editan. Para cambiarlos se modifica la especificación y se regeneran.

**Conformidad de una interfaz.** El arnés genérico (`node tools/conformance/cli.mjs --spec <yaml> --url <url> [--out informe.json] [--timeout ms]`) recorre con el plan de `paths` cualquier interfaz que cumpla `spec/conformance-contract.md` y audita cada estado alcanzado. Los hallazgos se enumeran en ese documento (§6).

**Correspondencia con XState.** Cada escena es un estado compuesto; cada estado de escena, un hijo; cada escena recibe un pseudoestado de historia superficial (`__last`) para `resume: last`; `global.on` se asigna a la raíz. Las guardas y acciones quedan como nombres, y `tools/scenespec/runtime.mjs` las implementa a partir del documento. Las guardas negadas se registran con el prefijo `!`.

## 7. Límites conocidos de 0.2

| Límite | Consecuencia | Alternativa en 0.2 |
|---|---|---|
| Sin regiones paralelas | No se modelan dos flujos simultáneos que se afectan. | Un documento por flujo. |
| Sin aritmética ni colecciones en el contexto | «Al menos dos candidatas» no puede ser una guarda `ux`. | Guarda `business` (`canCompare` en el caso de referencia). |
| Salir de la aplicación no es un destino | No se puede declarar que una escena se abandona cerrando la aplicación y se retoma después; E019 exige un destino dentro del contrato. | Una escena o estado de portada desde el que se retoma. |
| Sin estados parametrizados | Dos variantes de un mismo tramo que difieren en pocas transiciones requieren dos familias de estados casi iguales. | Duplicar los estados, o fundirlos y distinguir con guardas. |
| Sin retorno al origen | Una decisión que se abre desde cualquier escena no puede devolver a la escena de origen. | `resume: last` hacia una escena concreta. |
| Las guardas no se combinan | No hay conjunción entre una guarda `ux` y una `business`. | Una guarda `business` que incluye el dato de experiencia. |
| `resume: last` no conserva datos | Restaura el estado de la escena; no declara nada sobre la selección, los filtros o lo guardado. | Criterio `observe` con `method: automatic` y prueba sobre la interfaz. |
| No se modela la anticipación | No se declara qué se comunica sobre la consecuencia de un evento antes de emitirlo; `feedback` es posterior. | Scene Card y revisión (patrón 5). |
| Sin datos en los eventos | No se declara qué acompaña a `SELECT_ZONE`. | Lo gestiona la implementación. |
| Los campos solo tienen identificador y etiqueta | `inputs` no declara tipo, opciones, obligatoriedad ni validación. | Guardas `business` y revisión. |
| Sin temporizadores | No se expresa «tras 30 s sin respuesta». | El sistema emite un evento de sistema. |
| Alcanzabilidad optimista | No detecta guardas contradictorias. | Revisión. |
| La frontera de autoridad solo vigila escrituras | Una guarda `ux` puede leer un dato cuya autoridad es `business` sin que ninguna regla lo señale. | Pregunta de revisión de P8. |
| Un solo punto de entrada | No se declaran enlaces profundos a escenas intermedias. | Transiciones `global`. |
| El contenido no se modela | Los mensajes son texto fijo, sin variables ni traducciones. | Extensiones `x-`. |
| La conformidad solo observa lo declarado | El arnés detecta la deriva en estados, eventos (controles `data-event`), mensajes y campos declarados (`inputs`). No observa datos, cálculos, atajos de teclado, gestos ni temporizadores; los botones y enlaces sin `data-event`, y los campos de un estado que no declara `inputs`, solo producen aviso. | Auditoría y revisión humana (`prompts/06-audit-implementation.md`). |
| No cubre la calidad visual | — | Fuera de alcance. |

## 8. Versionado y migración

- `schemaVersion` identifica la versión del formato. Las herramientas rechazan las versiones que no conocen.
- Antes de 1.0, una versión menor puede ser incompatible. Cada versión incompatible publica la lista de cambios, una guía de migración y, si es viable, una orden de migración automática.
- La versión del documento (`version`) es independiente y sigue el criterio del proyecto.

## 9. Interoperabilidad y alternativas consideradas

Detalle en `spec/decisions/`. Resumen:

| Tecnología | Decisión | Motivo |
|---|---|---|
| **XState v5** | Destino de compilación. | Ejecuta statecharts y tiene licencia MIT. No se usa como formato de autoría: su configuración no tiene tipos de estado, requisitos, criterios ni frontera de autoridad. |
| **SCXML** | No se usa; la exportación es posible. | Estándar W3C para statecharts; su XML es poco adecuado para la autoría y carece de capa de experiencia. |
| **Sismic** | Referencia de diseño (statechart en YAML con contratos); no se reutiliza código. | Licencia LGPL-3.0 y expresiones Python incrustadas, que SceneSpec evita. |
| **Mermaid** | Formato de salida. | Lo representan la mayoría de los visores de Markdown. |
| **Gherkin** | Formato de salida. | Mantenerlo a mano duplica el modelo. |
| **Storybook** | Complementario. | Describe estados de componentes, no recorridos. Un estado de SceneSpec puede enlazarse a una *story*. |
| **Playwright, axe-core** | Ejecutores de conformidad y accesibilidad. | — |
| **Arazzo, Serverless Workflow** | No aplican. | Describen flujos de API o de servicios, no de experiencia. |
| **ink, Yarn Spinner, Twine** | Referencia conceptual. | Lenguajes de narrativa ramificada para juegos; no modelan esperas, fallos de sistema ni criterios. |

## 10. Cómo usarlo

```bash
node tools/scenespec/cli.mjs validate mi-flujo.scenespec.yaml
node tools/scenespec/cli.mjs mermaid  mi-flujo.scenespec.yaml
node tools/scenespec/cli.mjs paths    mi-flujo.scenespec.yaml --out plan.json
node tools/scenespec/cli.mjs diff     antes.scenespec.yaml mi-flujo.scenespec.yaml --fail-on-relaxation
node tools/conformance/cli.mjs --spec mi-flujo.scenespec.yaml --url http://localhost:3000/?test=1 --out informe.json
```

Punto de partida: `templates/scenespec-starter.yaml`.
