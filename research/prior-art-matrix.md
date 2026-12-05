# Matriz de antecedentes (prior art) frente a StoryDD

Cada fila es un antecedente: un método, un formalismo o una herramienta. Las columnas K1–K7 indican si el antecedente cubre cada una de las capacidades que StoryDD reúne. Las referencias están en `bibliography.bib`; la descripción de cada línea de trabajo, en `literature-review.md`; las herramientas, en `repositories.md`.

## Cómo leer la matriz

| Clave | Capacidad |
|---|---|
| K1 | Unidad de diseño centrada en el uso |
| K2 | Grafo de estados y transiciones |
| K3 | Estados de espera, vacío, error y recuperación obligatorios |
| K4 | Especificación legible por máquina y validable |
| K5 | Pruebas derivadas |
| K6 | Trazabilidad requisito → prueba |
| K7 | Uso por agentes de IA |

Valores:

- `sí`: el antecedente cubre la capacidad en su dominio.
- `parcial`: la cubre en parte, de forma manual, en prosa o en un dominio distinto del de la interfaz.
- `no`: no la cubre.
- `—`: sin evaluar.

Las áreas son: A (HCI y diseño centrado en personas), B (narrativa y videojuegos), C (ingeniería formal y verificable), D (IA en el proceso de producto).

## Matriz

| Antecedente | Área | Qué aporta | K1 | K2 | K3 | K4 | K5 | K6 | K7 |
|---|---|---|---|---|---|---|---|---|---|
| Scenario-Based Design (Rosson y Carroll 2002; Carroll 2000) | A | Uso situado como unidad; escenarios de problema, actividad, información e interacción; *claims*; cada narrativa como caso de prueba | sí | no | no | no | parcial | parcial | no |
| Goal-Directed Design, *About Face* (Cooper et al. 2014) | A | Narrativa como herramienta de diseño | — | no | no | no | no | no | no |
| Hierarchical Task Analysis (Annett y Duncan 1967; Annett 2003) | A | Descomposición jerárquica por metas con condiciones de activación | parcial | parcial | no | no | no | no | no |
| Jobs To Be Done y Outcome-Driven Innovation (Christensen et al. 2016; Ulwick 2002) | A | Propósito del usuario y métricas de resultado | — | no | no | no | no | no | no |
| Journey map (Wang y Gibbons, «Journey Mapping 101») | A | Actor, escenario, fases, acciones, emociones y oportunidades | sí | parcial | no | no | no | no | no |
| Service blueprint (Shostack 1984; Bitner et al. 2008) | A | Secuencia de servicio; separación entre lo visible y lo interno | parcial | — | — | no | no | no | no |
| Wireflows (Laubheimer 2016) | A | Maquetas unidas por un diagrama de flujo | parcial | sí | no | no | no | no | no |
| Storyboards (Truong et al. 2006) | A | Elementos que afectan a la comprensión de un *storyboard* | parcial | no | no | no | no | no | no |
| ISO 9241-210:2019 | A | Marco de proceso de diseño centrado en las personas; no fija métodos | parcial | no | no | no | no | no | no |
| Narrative Experience Design (Hayama 2025) | B | Proceso narrativo para ideación de servicios | parcial | no | no | no | no | no | no |
| Diseño de sistemas de juego a partir de una escena (Ryan y Dixon 2019) | B | Análisis de una escena para derivar reglas de juego | parcial | no | no | no | no | no | no |
| SAP Scenes | B | «Escena» como pieza de *storyboard* | parcial | no | no | no | no | no | no |
| ink (inkle) | B | Nudos, elecciones y desvíos; compila a JSON | no | parcial | no | parcial | no | no | no |
| Yarn Spinner | B | Contrato de ejecución líneas / opciones / comandos | no | parcial | no | parcial | no | no | no |
| Twine y Twee 3 | B | Pasajes con nombre, etiquetas y metadatos JSON; sin semántica de transición | no | parcial | no | parcial | no | no | no |
| react-kino | B | Documento JSON de escenas con esquema JSON y validador semántico; escena = tramo de desplazamiento | no | no | no | parcial | no | no | no |
| Diagramas de transición para UI (Parnas 1969; Jacob 1983) | C | Estado explícito de la interfaz; especificación formal del comportamiento externo | no | sí | no | parcial | no | no | no |
| User Software Engineering (Wasserman 1985) | C | Descripción formal ejecutable de la interacción, gráfica y textual | no | sí | no | sí | no | no | no |
| Statecharts (Harel 1987) | C | Jerarquía, paralelismo e historia | no | sí | no | no | no | no | no |
| SCXML (W3C 2015) | C | Formato XML estándar con semántica de ejecución normativa | no | sí | no | sí | no | no | no |
| UML 2.5.1, máquinas de estados (OMG 2017) | C | Vocabulario estándar derivado de Harel | no | sí | no | — | no | no | no |
| XState v5 y `xstate/graph` | C | Máquina de estados serializable; generación de caminos de prueba y pruebas basadas en modelo | no | sí | no | parcial | sí | no | no |
| Sismic | C | Statecharts en YAML con contratos, propiedades y BDD; verificación en ejecución; Python embebido | no | sí | no | parcial | parcial | no | no |
| IFML y WebML (OMG 2015; Ceri et al. 2000) | C | Estándar de modelado del flujo de interacción del *front-end* | — | — | no | — | no | no | no |
| Interfaces basadas en modelos: Cameleon, UsiXML, ConcurTaskTrees, nota W3C MBUI | C | Modelos de tareas y niveles de abstracción de la UI; derivación de la UI desde el modelo | parcial | — | no | — | no | no | no |
| Model-based testing (Utting et al. 2012) | C | Casos de prueba derivados de modelos | no | parcial | no | no | sí | no | no |
| BDD, Gherkin y Specification by Example (North 2006; Cucumber; Adzic 2011) | C | Criterios de aceptación ejecutables en lenguaje compartido | parcial | no | no | parcial | sí | parcial | parcial |
| Trazabilidad de requisitos (Gotel y Finkelstein 1994; Mäder y Egyed 2015; Rempel y Mäder 2017) | C | Definición del problema y medida del beneficio de los enlaces | no | no | no | no | no | parcial | no |
| Storybook: CSF y pruebas de interacción | C | Un estado nombrado de componente por *story*; función `play` con aserciones | parcial | no | parcial | parcial | parcial | no | no |
| Playwright | C | Ejecutor de pruebas con aserciones sobre rol, nombre accesible y *aria snapshot* | no | no | no | no | parcial | no | no |
| axe-core | C | Comprobación automática de una parte de WCAG | no | no | no | no | parcial | no | no |
| Mermaid `stateDiagram-v2` | C | Notación de dibujo de estados; etiquetas de texto libre | no | parcial | no | parcial | no | no | no |
| Arazzo (OpenAPI Initiative) | C | Flujos de llamadas a API con criterios de éxito y acciones de éxito y fallo por paso | no | parcial | — | sí | no | no | no |
| Serverless Workflow | C | DSL declarativo de flujos de trabajo con kit de conformidad | no | parcial | no | parcial | no | no | no |
| super-ux | D | Cadena de diseño versionada para agentes: escenarios, pantallas y estados, errores y recuperación, trazas, *linter* | sí | parcial | sí | parcial | no | sí | sí |
| UX Flow Designer | D | *Skill* que genera casos de uso, diagramas Mermaid y maquetas HTML | parcial | parcial | no | no | no | no | sí |
| ux-autopilot | D | Multiagente con puntos de control humano; flujo en prosa y ASCII con estado de error | parcial | no | parcial | no | no | no | sí |
| OpenStitch | D | Generador de pantallas con IA; aristas de navegación entre pantallas | no | parcial | no | no | no | no | parcial |
| GitHub spec-kit | D | Plantillas Markdown de especificación, plan y tareas; escenarios Given/When/Then; requisitos `FR-001` | parcial | no | no | no | parcial | parcial | sí |
| OpenSpec | D | Requisitos `SHALL` con escenarios WHEN/THEN; modelo de deltas por cambio | parcial | no | no | no | parcial | parcial | sí |
| Kiro | D | `requirements.md`, `design.md`, `tasks.md` | parcial | no | no | no | — | parcial | sí |
| **StoryDD / SceneSpec 0.2** | — | Contrato de escenas con esquema JSON y validador; máquina de estados, criterios de aceptación, recorridos de prueba y trazabilidad generados | sí | sí | sí | sí | sí | sí | sí |

Notas a filas concretas:

- **Scenario-Based Design.** K5 y K6 son `parcial` porque SBD deriva pruebas y criterios de forma manual (*claims* → especificaciones de usabilidad → evaluación).
- **XState.** K4 es `parcial` porque la configuración es un objeto serializable cuyo contrato lo dan los tipos TypeScript.
- **Sismic.** K4 es `parcial` porque guardas, acciones y contratos son código Python embebido. K5 es `parcial` porque la verificación se hace en ejecución.
- **super-ux.** K3 es `sí` en prosa estructurada: campos `States covered` y `Errors & recovery` y una taxonomía de estados con cuatro tipos de vacío. K4 es `parcial` porque el formato es Markdown con campos fijos y un *linter*, sin esquema formal.

## Síntesis

Cobertura de cada capacidad en los antecedentes:

- **K1, unidad centrada en el uso:** SBD y *journey maps*; en herramientas para agentes, super-ux.
- **K2, grafo de estados y transiciones:** statecharts, SCXML, UML, XState y Sismic; antes, los diagramas de transición de Parnas, Jacob y Wasserman; en diseño de experiencia, los wireflows.
- **K3, estados de espera, vacío, error y recuperación:** super-ux los trata como campos fijos, en prosa estructurada. Arazzo define acciones de éxito y fallo por paso, en el dominio de las API.
- **K4, especificación legible por máquina y validable:** SCXML, Arazzo y la metodología de Wasserman. XState y Sismic la cubren en parte.
- **K5, pruebas derivadas:** *model-based testing* y las utilidades de XState; BDD para los criterios de aceptación ejecutables.
- **K6, trazabilidad:** estudiada desde Gotel y Finkelstein (1994). super-ux la incluye con identificadores estables y referencias `file:line`.
- **K7, uso por agentes:** spec-kit, OpenSpec, Kiro y las *skills* de diseño de experiencia.

Ninguna fila de antecedentes cubre las siete capacidades. Los dos grupos más próximos a StoryDD cubren subconjuntos distintos: super-ux cubre K1, K3, K6 y K7, sin modelo formal de estados ni pruebas derivadas; XState y Sismic cubren K2 y K5, sin la capa de experiencia. SceneSpec reúne las siete en un único artefacto validable con esquema y reutiliza para ello los formatos existentes: compila a XState, emite Gherkin y ejecuta las pruebas con Playwright y axe-core.
