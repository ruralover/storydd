# Repositorios y proyectos antecedentes de StoryDD / SceneSpec

Catálogo de repositorios, estándares y herramientas relacionados con StoryDD. Cada entrada indica qué es el proyecto, su relación con StoryDD y su licencia, expresada como identificador SPDX. La comparación por capacidades está en `prior-art-matrix.md`.

## 1. Narrativa interactiva

| Proyecto | Qué es | Relación con StoryDD | Licencia |
|---|---|---|---|
| [ink](https://github.com/inkle/ink) | Lenguaje de guion para narrativa interactiva, con compilador y entorno de ejecución en C#. Nudos, elecciones, desvíos, variables y condiciones; compila a JSON. | Antecedente conceptual: nudo y desvío como grafo dirigido con nombres estables. No modela estados de interfaz, guardas sobre eventos externos, recuperación de error, accesibilidad ni criterios de aceptación. | MIT |
| [Yarn Spinner](https://github.com/YarnSpinnerTool/YarnSpinner) | Compilador del lenguaje Yarn y componentes de motor para diálogo de videojuegos. En ejecución entrega líneas, opciones y comandos. | Antecedente conceptual: separa lo que se muestra, lo que el usuario puede elegir y los efectos colaterales. Sin modelo de error ni verificación. | MIT |
| [Twine](https://github.com/klembot/twinejs) | Editor visual de historias no lineales. | Herramienta externa para representar un grafo de nodos. | GPL-3.0 |
| [Twee 3](https://github.com/iftechfoundation/twine-specs) | Formato de texto para el código fuente de historias Twine. Cada pasaje tiene una cabecera con nombre, etiquetas y metadatos JSON opcionales. | Cubre el conjunto de nodos con nombre y metadatos. No define semántica de transición, estado ni guardas. | No consta |
| [react-kino](https://github.com/btahir/react-kino) | Biblioteca de narración por desplazamiento para React. Un documento JSON portable describe escenas, capas y rangos de tiempo; publica un esquema JSON y un validador que añade comprobaciones semánticas. | Mismo patrón de documento de solo datos con esquema y validación semántica. Su «escena» es un tramo de desplazamiento animado, sin eventos, transiciones ni guardas. | MIT |

## 2. Statecharts ejecutables

| Proyecto | Qué es | Relación con StoryDD | Licencia |
|---|---|---|---|
| [XState](https://github.com/statelyai/xstate) | Máquinas de estados y statecharts para JavaScript y TypeScript: estados jerárquicos, paralelos, finales y de historia, transiciones con guardas y acciones. Si acciones y guardas se referencian por nombre, la configuración es JSON. | Objetivo de compilación de SceneSpec (`machine.xstate.json`). Cubre estados, eventos, transiciones, guardas, historia y paralelismo. No declara contenido observable, accesibilidad, recuperación ni criterios de aceptación. | MIT |
| `xstate/graph` y `@xstate/test` (en el repositorio de XState) | Utilidades de recorrido de grafo: caminos más cortos, caminos simples, mapa de adyacencia y modelo de pruebas que ejecuta los caminos contra el sistema real. | Antecedente de la derivación de recorridos de prueba a partir del grafo. | MIT |
| [Stately Sketch](https://github.com/statelyai/sketch) | Visualizador y simulador autoalojable de máquinas XState. | Visualiza la máquina que SceneSpec genera. No es un formato de especificación. | MIT |
| [statelyai/graph](https://github.com/statelyai/graph) | Grafos como JSON plano `{ nodes, edges }`, con algoritmos y conversores de formato. | Relación indirecta: dependencia de Stately Sketch. | MIT |
| [Sismic](https://github.com/AlexandreDecan/sismic) | Biblioteca Python que define statecharts en YAML, los interpreta y los verifica en ejecución. Los contratos se adjuntan a estados y transiciones con tres condiciones: `before`, `after` y `always`. | Referencia para la parte verificable de un statechart declarativo en YAML. Guardas, acciones y contratos son código Python, por lo que el formato no es portable. No está orientado a interfaz. | LGPL-3.0 |
| [state-machine-cat](https://github.com/sverweij/state-machine-cat) | Lenguaje textual `smcat` para statecharts, con representación gráfica y conversión. | Formato textual de statecharts; sin capa de experiencia. | MIT |

## 3. Estándares y formatos declarativos

| Proyecto | Qué es | Relación con StoryDD | Licencia |
|---|---|---|---|
| [SCXML](https://www.w3.org/TR/scxml/) | Recomendación del W3C (2015). Lenguaje XML de máquinas de estados basado en los statecharts de Harel, con semántica de ejecución normativa y algoritmo de interpretación. | Referencia para la semántica de estados y transiciones. No trata interfaz, accesibilidad ni pruebas. | Licencia de documentos del W3C |
| [Mermaid](https://github.com/mermaid-js/mermaid) | Diagramas a partir de texto. `stateDiagram-v2` cubre estados, transiciones con etiqueta, estados compuestos, `choice`, `fork/join` y concurrencia. | Formato de salida para la visualización del grafo de escenas (`storyflow.mmd`). Es una notación de dibujo, no un modelo ejecutable. | MIT |
| [Gherkin](https://github.com/cucumber/gherkin) | Analizador y compilador del lenguaje Gherkin en varios lenguajes de programación. | Formato de salida de los criterios de aceptación (`acceptance.feature`). Sus escenarios son lineales e independientes, sin grafo ni estado explícito. | MIT |
| [Arazzo](https://github.com/OAI/Arazzo-Specification) | Especificación de la OpenAPI Initiative para flujos deterministas de llamadas a API en YAML o JSON. Cada paso declara criterios de éxito y acciones de éxito y de fallo. | Patrón análogo al de recuperación, en el dominio de las API. No modela interacción con el usuario. | Apache-2.0 |
| [Serverless Workflow](https://github.com/serverlessworkflow/specification) | DSL declarativo en YAML o JSON para flujos de trabajo de servicios, con kit de conformidad, SDK y entornos de ejecución. | Relación indirecta: ejemplo de especificación acompañada de un kit de conformidad. | Apache-2.0 |

## 4. Herramientas de diseño de experiencia con agentes de IA

| Proyecto | Qué es | Relación con StoryDD | Licencia |
|---|---|---|---|
| [super-ux](https://github.com/ssheleg/super-ux) | Paquete de *skills* para agentes de código. Impone una cadena de diseño versionada como fuente de verdad: fundamentos, flujos en Mermaid, pantallas con sus estados, escenarios y auditorías. Los escenarios son Markdown con campos fijos (`Traces`, `Steps`, `States covered`, `Errors & recovery`, `Status`); incluye un *linter* y distingue cuatro tipos de estado vacío. | Antecedente funcional más próximo. Cubre trazabilidad, estados por pantalla, errores y recuperación en prosa estructurada. No tiene esquema formal, semántica de statechart ni derivación automática de pruebas. | MIT |
| [UX Flow Designer](https://github.com/thomaspraun/ux-flow-designer) | *Skill* de agente que, a partir de un documento de requisitos, genera casos de uso, diagramas Mermaid de flujo, estados y secuencia, un mapa de pantallas y maquetas HTML navegables. | Cubre de forma documental el grafo de pantallas y el diagrama de estados. Sin esquema, validador ni pruebas. | MIT |
| [ux-autopilot](https://github.com/chowan2/ux-autopilot) | Marco multiagente en TypeScript con cuatro agentes y puntos de control humano. El flujo de usuario es una plantilla Markdown con camino principal, alternativos y estado de error. | El flujo es prosa que el agente interpreta; no es legible por máquina. | MIT |
| [OpenStitch](https://github.com/heldernoid/openstitch) | Herramienta autoalojable de diseño de interfaz con IA. Genera código de pantallas y permite enlazarlas con aristas de navegación. | Genera pantallas; no especifica estados internos, guardas ni errores. | MIT |

## 5. Verificación: pruebas y accesibilidad

| Proyecto | Qué es | Relación con StoryDD | Licencia |
|---|---|---|---|
| [Storybook](https://github.com/storybookjs/storybook) | Entorno para construir, documentar y probar componentes aislados. Una *story* representa el componente en un estado; la función `play` simula la interacción y hace aserciones. | Antecedente del estado con nombre como unidad declarada, a nivel de componente. No modela transiciones entre estados ni flujo entre pantallas. | MIT |
| [Playwright](https://github.com/microsoft/playwright) | Marco de pruebas y automatización web sobre Chromium, Firefox y WebKit. Incluye aserciones sobre visibilidad, rol, nombre accesible y *aria snapshot*. | Ejecutor de las pruebas de conformidad generadas del contrato. Las aserciones de accesibilidad expresan el estado observable de una escena. | Apache-2.0 |
| [axe-core](https://github.com/dequelabs/axe-core) | Motor de pruebas automáticas de accesibilidad con reglas para WCAG 2.0, 2.1 y 2.2. Devuelve como `incomplete` lo que requiere revisión manual. | Verificador de la parte automatizable de la accesibilidad, mediante `@axe-core/playwright`. Analiza el DOM en un instante, por lo que se ejecuta en cada estado. Superar sus reglas no equivale a conformidad con WCAG. | MPL-2.0 |
| [Maestro](https://github.com/mobile-dev-inc/Maestro) | Automatización de pruebas de extremo a extremo para móvil y web. | Relación indirecta: ejecutor de flujos de prueba. | Apache-2.0 |
| [Component Story Format](https://github.com/ComponentDriven/csf) | Repositorio del formato de *stories* de Storybook. | Relación indirecta, a través de Storybook. | MIT |

## 6. Desarrollo dirigido por especificación con agentes

| Proyecto | Qué es | Relación con StoryDD | Licencia |
|---|---|---|---|
| [spec-kit](https://github.com/github/spec-kit) | Plantillas Markdown de especificación, plan y tareas, y comandos para agentes. La plantilla de especificación incluye historias priorizadas, escenarios de aceptación Given/When/Then, casos límite y requisitos numerados (`FR-001`). | Mismo contexto de uso por agentes. No modela estados, transiciones, pantallas ni grafo, y no define un esquema. | MIT |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | Especificaciones del estado actual y una carpeta por cambio con propuesta, deltas de requisitos (`ADDED` / `MODIFIED` / `REMOVED`), diseño y tareas. Requisitos con `SHALL` y escenarios WHEN/THEN. | Mismo contexto de uso por agentes. Sin estados ni grafo. | MIT |
| [Kiro](https://github.com/kirodotdev/Kiro) | Producto propietario; el repositorio es su gestor público de incidencias. Una especificación consta de `requirements.md` o `bugfix.md`, `design.md` y `tasks.md` ([documentación](https://kiro.dev/docs/specs/)). | Mismo contexto de uso por agentes. No modela escenas ni estados de interfaz. | Propietario |

## Proyectos menores

| Proyecto | Qué es | Licencia |
|---|---|---|
| `statelyai/agent` | Agentes LLM guiados por máquinas de estados. | MIT |
| `shuji-bonji/experiential-manual-model` | Modelo de datos de pantallas y flujos para manuales de operación. | MIT |
| `florentdelgrange/statechart-visualizer` | Visor de statecharts de Sismic en YAML. | LGPL-3.0 |
| `ceremcem/ccasc` | Statecharts en YAML. | No consta |
| `zerohumancompany2/maelstrom-code` | Agentes y flujos de trabajo en YAML con statecharts, en Go. | No consta |
| `a2ui-project/a2ui` | Formato declarativo de composición de interfaz emitido por agentes; no describe flujo ni estado. | Apache-2.0 |

## Implicaciones de licencia

Las dependencias de las herramientas de StoryDD figuran en `package.json` y se instalan sin modificar. Este resumen no constituye asesoramiento jurídico.

| Licencia | Proyectos del catálogo | Efecto |
|---|---|---|
| MIT | ink, Yarn Spinner, react-kino, XState y paquetes asociados, Stately Sketch, state-machine-cat, Mermaid, Gherkin, super-ux, UX Flow Designer, ux-autopilot, OpenStitch, Storybook, spec-kit, OpenSpec | Reutilización con atribución. |
| Apache-2.0 | Playwright, Arazzo, Serverless Workflow, Maestro | Uso libre con aviso de licencia y `NOTICE`; incluye concesión de patentes. |
| MPL-2.0 | axe-core, `@axe-core/playwright` | Copyleft a nivel de archivo. El uso como dependencia sin modificar no impone obligaciones sobre el código propio. |
| LGPL-3.0 | Sismic | Uso como biblioteca desde software con otra licencia. Las modificaciones de la biblioteca se publican bajo LGPL. |
| GPL-3.0 | Twine | Su código solo puede reutilizarse en software GPL. |

XState, Playwright y `@axe-core/playwright` son las únicas entradas del catálogo que StoryDD usa como dependencia; sus licencias (MIT, Apache-2.0 y MPL-2.0) no condicionan la licencia de SceneSpec. Del resto de los proyectos StoryDD toma, en su caso, patrones de diseño y no código.
