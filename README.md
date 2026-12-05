# Storytelling-Driven Design (StoryDD)

StoryDD es un método para especificar el comportamiento de un flujo de interfaz como un contrato verificable. El flujo se modela como una secuencia de escenas, cada escena como una máquina de estados, y el contrato resultante (SceneSpec) se valida de forma estática, se compila a artefactos derivados y se contrasta con la interfaz implementada.

Versión del método: 1.0 candidata · Formato SceneSpec: 0.2 · [English summary](README.en.md)

## Alcance

StoryDD cubre los estados que un flujo debe resolver además del recorrido nominal: esperas, resultados vacíos, fallos, permisos, resultados parciales, cancelación y retorno a un punto anterior. Para cada uno, el contrato fija qué percibe el usuario, qué acciones tiene disponibles y a qué estado conduce cada una.

Queda fuera del alcance el diseño visual, el contenido estático y la lógica de negocio: el contrato nombra las reglas de negocio como guardas y acciones, pero no las implementa.

## Componentes

| Componente | Ubicación | Función |
|---|---|---|
| Método | [METHOD.md](METHOD.md), [method/](method/) | Proceso, principios, patrones y puertas de calidad. |
| SceneSpec 0.2 | [spec/specification.md](spec/specification.md), [spec/scenespec.schema.json](spec/scenespec.schema.json) | Formato YAML del contrato: escenas, estados tipados, eventos, guardas, criterios de aceptación y trazabilidad. |
| Validador | [tools/scenespec/](tools/scenespec/) | Esquema JSON más 20 invariantes de grafo y cobertura (E001–E020) y 9 avisos (W101–W109). |
| Generadores | [tools/scenespec/](tools/scenespec/) | Máquina XState v5, diagrama Mermaid, escenarios Gherkin, plan de recorridos y matriz de trazabilidad. |
| Arnés de conformidad | [tools/conformance/](tools/conformance/), [spec/conformance-contract.md](spec/conformance-contract.md) | Ejecuta el plan de recorridos contra una interfaz en el navegador y compara estados, controles, mensajes y campos con el contrato. |
| Reproductor | [tools/play.mjs](tools/play.mjs), [prototype/](prototype/) | Ejecuta cualquier SceneSpec como interfaz mínima, con un simulador de eventos de sistema. |
| Caso de referencia | [examples/site-selection/](examples/site-selection/) | Contrato, derivados e interfaz de un flujo de cinco escenas. |

## Modelo

1. **Escenas.** El flujo se divide en escenas. Una escena es un tramo en el que el usuario resuelve una pregunta, no una pantalla: varias escenas pueden compartir superficie.
2. **Estados tipados.** Cada estado declara su tipo (`interactive`, `waiting`, `empty`, `partial`, `error`, `blocked`, `success`). El tipo impone obligaciones: una espera necesita respuesta del sistema, desenlace de fallo y salida para el usuario; un error necesita una recuperación con transición.
3. **Contrato.** Eventos, guardas, transiciones y criterios de aceptación se escriben en un único documento YAML. El validador rechaza estados inalcanzables, estados sin salida, requisitos sin criterio y criterios que contradicen el modelo.
4. **Derivados y conformidad.** Del contrato se generan la máquina de estados, el diagrama, los escenarios de aceptación y un plan de recorridos que cubre todas las transiciones. El arnés ejecuta ese plan contra la interfaz.

## Ejemplo

Estado de espera con una salida de cancelación que vuelve al estado de origen:

```yaml
working:
  kind: waiting
  feedback: { message: En curso… }
  on:
    DONE:         { to: done }
    FAILED:       { to: failed }
    STOP_WAITING: { to: editing }
```

Salida del validador:

```text
⚠ W108 Dejar de esperar devuelve al punto de partida — scenes[accion].states.working.on.STOP_WAITING (línea 88)
    «STOP_WAITING» devuelve de la espera «working» a «editing», desde donde «SUBMIT» la lanza otra vez.
    Si la operación cambia algo (un envío, un pago, una reserva), puede haberse hecho aunque la persona
    deje de esperar, y repetirla la duplica.
    → Lleva la salida a un estado de resultado incierto y permite reintentar solo tras comprobarlo
      (method/06-patterns.md, patrón 7). Si la espera es una consulta que puede repetirse sin efecto,
      márcala con `x-idempotent: true`.
```

La operación no es idempotente y el cliente no conoce su resultado al abandonar la espera. La plantilla [templates/scenespec-starter.yaml](templates/scenespec-starter.yaml) resuelve el caso con un estado `uncertain` de tipo `partial` y una comprobación explícita antes de permitir el reintento.

## Caso de referencia: selección de emplazamiento

[examples/site-selection/](examples/site-selection/) especifica e implementa un flujo de selección de emplazamiento para una planta agroindustrial, con datos sintéticos.

| Magnitud | Valor |
|---|---|
| Escenas / estados | 5 / 24 |
| Transiciones | 49 |
| Requisitos / criterios de aceptación | 8 / 21 |
| Validación | 0 errores, 2 avisos (W103, W105) |
| Recorridos generados | 30, con cobertura de las 49 transiciones |
| Conformidad, interfaz generada | 30 de 30 recorridos |
| Conformidad, interfaz implementada a mano | 30 de 30 recorridos |
| axe-core (WCAG 2.2 A/AA) | 0 infracciones en los estados auditados |

![Demostración del caso: zona excluida, con el criterio que la excluye y su fuente](docs/img/02-zona-excluida.png)

## Uso

Requiere [Node.js](https://nodejs.org) 20 o posterior.

```bash
npm install
npx playwright install chromium     # solo para las pruebas de interfaz

npm run validate                    # valida el caso de referencia y la plantilla
npm run dev                         # prototipo en http://localhost:5199
npm run play -- templates/scenespec-starter.yaml   # ejecuta un contrato del disco en el reproductor
```

`dev` y `play` comparten el puerto 5199.

![Reproductor en un estado de espera: arriba, el estado y las acciones del usuario; abajo, el simulador de eventos de sistema](docs/img/01-guion-ejecutable.png)

Sobre un contrato propio:

```bash
node tools/scenespec/cli.mjs validate mi-flujo.scenespec.yaml
node tools/scenespec/cli.mjs mermaid  mi-flujo.scenespec.yaml
node tools/scenespec/cli.mjs paths    mi-flujo.scenespec.yaml --json
node tools/scenespec/cli.mjs diff     antes.scenespec.yaml despues.scenespec.yaml --fail-on-relaxation
```

Órdenes de la CLI: `validate`, `xstate`, `mermaid`, `gherkin`, `paths`, `trace`, `criteria`, `diff`, `rules`.

### Pruebas

```bash
npm test          # 61 pruebas de contrato: esquema, invariantes por mutación, diff semántico, derivados, equivalencia con XState
npm run e2e       # 77 pruebas de interfaz en Chromium: conformidad, campos de entrada, reproductor, demostración, axe-core y teclado
npm run check     # generate + test + typecheck + e2e
```

La integración continua ([.github/workflows/check.yml](.github/workflows/check.yml)) ejecuta las mismas comprobaciones en cada push y pull request. En un pull request aplica además el diff semántico a los contratos modificados y falla si algún cambio relaja el contrato.

En Windows, si PowerShell bloquea `npm` por la directiva de ejecución de scripts, usar `npm.cmd`.

## Documentación

| Documento | Contenido |
|---|---|
| [docs/storydd-explicado.md](docs/storydd-explicado.md) | Introducción al método con el caso de referencia. |
| [METHOD.md](METHOD.md) | El método en un documento. |
| [method/](method/) | Definición, principios, glosario, proceso, patrones, roles y puertas de calidad. |
| [spec/specification.md](spec/specification.md) | Especificación de SceneSpec 0.2. |
| [spec/conformance-contract.md](spec/conformance-contract.md) | Contrato entre la interfaz y el arnés de conformidad. |
| [spec/decisions/](spec/decisions/) | Decisiones de arquitectura del formato (ADR). |
| [templates/](templates/) | Story Brief, Scene Card y plantilla de contrato. |
| [docs/chuleta.md](docs/chuleta.md) | Hoja de referencia. |
| [docs/demo-walkthrough.md](docs/demo-walkthrough.md) | Recorrido por las herramientas y el prototipo. |
| [docs/preguntas-frecuentes.md](docs/preguntas-frecuentes.md) | Relación con BDD, statecharts y XState; requisitos de uso. |
| [docs/workshop-90min.md](docs/workshop-90min.md) | Guion de taller. |
| [ai/](ai/), [prompts/](prompts/) | Uso con agentes de IA: flujo, salvaguardas y prompts por etapa. |
| [research/](research/) | Trabajos relacionados y bibliografía. |
| [validation/](validation/) | Protocolo de evaluación del método. |

## Trabajos relacionados

StoryDD combina técnicas existentes: el diseño basado en escenarios (Carroll; Rosson y Carroll), los statecharts (Harel), el desarrollo guiado por comportamiento (BDD) y las pruebas basadas en modelos. La máquina de estados se ejecuta con [XState](https://stately.ai/docs/xstate). La relación con cada una se detalla en [method/04-novelty-and-limits.md](method/04-novelty-and-limits.md) y en [research/](research/).

La abreviatura es StoryDD. No guarda relación con *Story Test-Driven Development* ni con *Story-Driven Development*.

## Contribuir

Ver [CONTRIBUTING.md](CONTRIBUTING.md) y [ROADMAP.md](ROADMAP.md).

## Licencia

Código, esquema, plantillas y ejemplos: Apache-2.0 ([LICENSE](LICENSE)). Método y documentación: CC BY 4.0 ([LICENSE-docs](LICENSE-docs)). El reparto por archivo figura en [NOTICE](NOTICE). Las licencias no conceden derechos sobre los nombres.
