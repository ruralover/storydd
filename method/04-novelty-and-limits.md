# 4. Relación con trabajos previos y alcance

Este documento sitúa StoryDD respecto de los métodos y formatos de los que procede y delimita lo que queda fuera de su alcance. Las referencias se citan por autor y año; los datos bibliográficos completos están en `research/bibliography.bib` y la revisión en `research/literature-review.md`.

## Lo que StoryDD no ha inventado

| Idea | Antecedente | Qué aporta al método |
|---|---|---|
| Diseñar desde el uso narrado, no desde la función | Scenario-Based Design (Carroll, 2000; Rosson y Carroll, 2002) | Escenarios con actores, metas, acciones y resultado; escenarios como casos de prueba. Es la base directa de StoryDD. |
| *Storytelling* en diseño de experiencia | Quesenbery y Brooks (2010), *Storytelling for User Experience* | Uso de historias como técnica de análisis y comunicación del recorrido. |
| La pantalla no es la unidad de diseño | Wireflows (Laubheimer, 2016); *journey maps*; *service blueprints* | Secuencias, estados visibles y continuidad entre puntos de contacto. |
| Especificar la interacción con máquinas de estados | Parnas (1969); Jacob (1983); Wasserman (1985); Harel (1987); Horrocks (1999) | Estados, eventos, guardas, jerarquía. |
| Formato declarativo de statechart | SCXML (W3C, 2015); XState; Sismic | Especificación ejecutable. SceneSpec se compila a XState (`spec/decisions/ADR-002-compilar-a-xstate.md`). |
| Derivar la interfaz de un modelo | MBUID (Cameleon, UsiXML); IFML (OMG, 2015) | Referencia negativa: SceneSpec no genera interfaz. |
| Criterios ejecutables en lenguaje natural | BDD (North, 2006); Gherkin; *Specification by Example* (Adzic, 2011) | Formato Given/When/Then de los criterios de aceptación. |
| Pruebas derivadas del modelo | Pruebas basadas en modelos (Utting, Pretschner y Legeard, 2012); `xstate/graph` | Generación de recorridos desde la máquina de estados. |
| Trazabilidad de requisitos | Gotel y Finkelstein (1994) | Cadena requisito → criterio → prueba. |
| Especificaciones para agentes de programación | spec-kit, Kiro, OpenSpec | Especificación como contexto del agente. StoryDD añade el statechart y las pruebas derivadas. |

## Tabla de contribuciones

Elementos propios del método y relación de cada uno con sus antecedentes.

| # | Elemento | Relación con los antecedentes | Dónde se materializa |
|---|---|---|---|
| C1 | **Tipos de estado con obligaciones comprobables.** Declarar que un estado es una espera, un error o un vacío activa invariantes: toda espera debe poder fallar y abandonarse; todo estado problemático necesita recuperación iniciada por el usuario; desde cualquier estado debe alcanzarse un desenlace. | Combina comprobaciones conocidas (heurísticas de usabilidad, análisis de alcanzabilidad) y las exige sobre una taxonomía de estados de experiencia. | Reglas E001–E020 del validador; contraejemplo en `spec/examples/invalid/02-camino-feliz.yaml`. |
| C2 | **Criterios de aceptación comprobados contra el modelo antes de programar.** Cada Given/When/Then se ejecuta sobre la semántica de referencia; una discrepancia entre criterio y modelo es un error. | BDD aplicado al modelo en lugar de a la implementación. | Regla E013; `spec/examples/invalid/03-criterio-contradice-modelo.yaml`. |
| C3 | **Conformidad entre especificación e interfaz derivada por completo del contrato.** Un arnés genérico recorre cualquier interfaz que cumpla `spec/conformance-contract.md` con el plan generado y audita en cada estado la escena, los controles ofrecidos, el mensaje y las recuperaciones. | Pruebas basadas en modelos con un oráculo que incluye mensajes, controles y campos. | `tools/conformance/`. En el caso `site-selection`, 30 recorridos generados ejecutados sobre el guion ejecutable y sobre la interfaz implementada. |
| C4 | **Frontera de autoridad en la notación.** Guardas, acciones y datos declaran si pertenecen a la experiencia o al negocio; el esquema impide que la especificación contenga lógica de negocio. | Separación de responsabilidades expresada en el esquema. | Esquema JSON y regla E018. |
| C5 | **Cadena de trazabilidad** requisito → arco → escena → criterio → comportamiento → componente → prueba → métrica en un solo archivo, con matriz generada. | Trazabilidad de requisitos con enlaces comprobados por herramienta. | Orden `trace`. |
| C6 | **Guion ejecutable.** Recorrido del storyflow sin interfaz diseñada, con emisión manual de los eventos de usuario y de sistema. | Prototipado de statecharts. | Reproductor (`npm run play`). |

C1–C4 forman el núcleo: un contrato de experiencia analizable por máquina que enlaza el escenario narrado con el modelo ejecutable y con las pruebas de la implementación.

## Decisiones de diseño derivadas de la literatura

| Resultado publicado | Fuente | Decisión en StoryDD |
|---|---|---|
| El valor del escenario reside en ser concreto, tosco y barato. | Rosson y Carroll (2002) | Dos velocidades: Scene Cards desechables primero y contrato solo para lo que se construye. |
| Los artefactos narrativos se usan sobre todo para comunicar y rara vez al decidir. | Matthews, Judge y Whittaker (2012); Friess (2012) | Cada artefacto del método tiene un consumidor automático o habilita una decisión. |
| Los artefactos ficticios no son falsables. | Chapman y Milham (2006) | El brief marca cada supuesto como `assumption` y el validador los cuenta (W103). |
| El desarrollo de interfaces basado en modelos presenta umbral alto, techo bajo y resultados imprevisibles. | Myers, Hudson y Pausch (2000); Vanderdonckt (2008) | SceneSpec no genera interfaz y es un formato pequeño. La divergencia se detecta con pruebas, sin propagación automática. |
| En desarrollo dirigido por modelos se adoptan lenguajes pequeños introducidos desde los equipos. | Whittle, Hutchinson y Rouncefield (2014) | StoryDD Lite permite aplicar el método a un único flujo. |
| BDD sufre duplicación y coste de mantenimiento de las especificaciones. | Binamungu, Embury y Konstantinou (2018) | El Gherkin se genera a partir del contrato y no se mantiene a mano. |
| El coste dominante de la trazabilidad es mantener los enlaces. | Cleland-Huang et al. (2014) | Los enlaces residen en un único archivo y `trace` señala los rotos. |
| Las herramientas automáticas de accesibilidad detectan solo una parte de los problemas. | Vigo, Brown y Conway (2013) | P6 exige revisión humana. |
| Los usuarios sintéticos generan respuestas plausibles y menos diversas que las reales. | Hämäläinen, Tavast y Kunnari (2023) | La simulación no cuenta como evidencia con usuarios (N7). |

## Alcance

Quedan fuera del método:

- **Generación de interfaces.** El contrato no describe presentación, composición ni estilo.
- **Validación de utilidad y de experiencia.** Corresponde a estudios con usuarios (actividad «Aprender», requisito N7).
- **Conformidad con WCAG.** El método exige declarar la accesibilidad y revisarla; no certifica conformidad.
- **Lógica de negocio.** Autenticación, permisos, validez de datos, cálculos y cumplimiento normativo se implementan y prueban fuera del contrato (P8).
- **Concurrencia.** SceneSpec 0.2 no admite regiones paralelas ni interacción entre flujos simultáneos.
- **Estados parametrizados y datos.** SceneSpec 0.2 no modela cantidades ni colecciones; las condiciones que dependen de ellas son guardas de negocio. El arnés de conformidad solo observa estados, eventos, mensajes y campos declarados.
- **Flujos sin estructura.** Herramientas de manipulación libre y contenido estático (`method/01-definition.md`).
- **Comparación con otros métodos.** El diseño de estudios comparativos se describe en `validation/research-protocol.md`.

## Atribución y nombres

- Toda presentación de StoryDD cita Scenario-Based Design como su base.
- La abreviatura es «StoryDD». «STDD» designa *Story Test-Driven Development* y «SDD», *Story-Driven Development* y otras prácticas; son métodos distintos.
- «SceneSpec» designa aquí el formato de contrato definido en `spec/specification.md`.
