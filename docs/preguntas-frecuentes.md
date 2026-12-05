# Preguntas frecuentes

## Sobre qué es

**¿Qué es StoryDD en una frase?**
Un método de diseño de flujos que describe el recorrido del usuario como escenas, modela cada escena como una máquina de estados con tipos de estado y lo fija en un contrato (SceneSpec) que un validador comprueba.

**¿Por qué «storytelling»? ¿Tiene que parecer una historia?**
No. El término se refiere a la forma de modelar el recorrido (un protagonista, un objetivo, incidencias y un desenlace), no al aspecto del producto. El método no prescribe pasos obligatorios, animaciones ni recursos persuasivos. Si el usuario ya sabe lo que quiere, el camino corto debe existir.

**¿Por qué «StoryDD» y no «STDD» o «SDD»?**
Esas siglas designan otras prácticas de software: STDD es *Story Test-Driven Development*, una práctica de pruebas de aceptación de la programación extrema, y SDD se usa para *Story-Driven Development*, entre otras.

**¿De qué prácticas procede?**
De Scenario-Based Design (Carroll y Rosson) para la descripción del recorrido, de los statecharts (Harel, 1987) para el modelo de estados, y de BDD y las pruebas basadas en modelos para los criterios y los recorridos. StoryDD las combina y añade comprobaciones cruzadas entre ellas. Detalle en [novedad y límites](../method/04-novelty-and-limits.md).

## Sobre su ámbito

**¿En qué se diferencia de un diagrama de flujo o de unos wireframes?**
Un diagrama de flujo no se valida: ninguna herramienta detecta una rama ausente. El contrato se valida contra un esquema JSON y veinte invariantes. Los wireframes describen el aspecto de cada pantalla; el contrato describe el comportamiento y no dice nada del aspecto.

**¿En qué se diferencia de BDD (Given/When/Then)?**
BDD especifica ejemplos de comportamiento independientes entre sí. En StoryDD, cada criterio `given`/`when`/`then` se comprueba contra el modelo completo del flujo: si el criterio y el modelo no coinciden, el validador emite E013. Los escenarios Gherkin se generan del contrato (`gherkin`), no a la inversa.

**¿Qué relación tiene con los statecharts?**
Cada escena es una máquina de estados y el flujo es una máquina jerárquica de escenas, con transiciones globales y retorno al último estado visitado (`resume: last`). SceneSpec restringe el formalismo y le añade semántica de experiencia: tipos de estado con obligaciones, origen de cada evento (`user` o `system`), mensajes, recuperaciones y campos de entrada.

**¿En qué se diferencia de usar XState directamente?**
XState ejecuta máquinas de estados. SceneSpec añade tres elementos: tipos de estado con obligaciones comprobables (una espera debe poder fallar), la separación entre guardas `ux` y guardas `business`, y el enlace con requisitos y criterios de aceptación. El contrato se compila a una configuración de XState v5 (`xstate`), y las pruebas de contrato comprueban que XState ejecuta cada recorrido igual que la semántica de referencia.

**¿Hace falta saber YAML?**
Para los pasos 1 y 2 (Story Brief, Scene Cards y relectura), no. Para el paso 3, el contrato es un archivo YAML y alguien del equipo debe poder leerlo y editarlo, directamente o revisando las ediciones de un agente de IA. El repositorio no incluye editor visual.

**¿Sirve para cualquier producto?**
No. Se aplica a flujos con esperas, fallos, permisos o decisiones costosas. No se aplica a páginas de contenido, tablas con filtros ni herramientas de manipulación libre. Criterio práctico: si el flujo no tiene ningún estado de espera ni de error, el contrato no aporta comprobaciones.

**¿Cuál es la aplicación mínima?**
Las escenas, la relectura desde el punto de vista del sistema que falla y una prueba de que los datos se conservan al salir de una escena y volver.

## Sobre cómo funciona

**¿Genera la interfaz?**
No. El contrato describe el comportamiento; el diseño visual y la implementación son libres. Se generan la máquina de estados, el diagrama, los escenarios Gherkin, el plan de pruebas y la matriz de trazabilidad.

**¿Qué comprueba el validador y qué no?**
Comprueba la estructura contra el esquema JSON (S000, S001) y veinte invariantes (E001–E020): referencias sin resolver, escenas y estados inalcanzables, estados sin salida, esperas sin respuesta, sin fallo o sin salida para el usuario, estados problemáticos sin recuperación, requisitos sin criterio, criterios incoherentes con el modelo, entre otros. Emite además nueve avisos (W101–W109). No evalúa la calidad del diseño, la comprensión de los textos ni la pertinencia del problema.

**¿Qué son las pruebas de conformidad?**
El arnés (`tools/conformance/`) ejecuta sobre una interfaz real cada recorrido del plan de pruebas generado. En cada paso comprueba que la interfaz alcanza la escena y el estado previstos, y audita los controles ofrecidos, el mensaje, las recuperaciones y los campos de entrada. La interfaz debe exponer `data-scene`, `data-state`, `data-event`, `data-field` y, en modo de prueba, el gancho `window.__storydd` ([contrato de conformidad](../spec/conformance-contract.md)).

**¿Qué cubre el arnés y qué no?**
Cubre lo declarado en el contrato: estados, eventos, mensajes y campos de entrada. No cubre la lógica de negocio (el arnés fija las guardas y emite los eventos de sistema), los datos, los cálculos, la persistencia, el aspecto, la accesibilidad ni el comportamiento que no pasa por controles con `data-event` (atajos de teclado, gestos, temporizadores).

**¿Dónde van las reglas de negocio?**
Fuera del contrato. El contrato nombra la condición como guarda `kind: business` (en el caso de referencia, `canCompare`: «Hay al menos dos zonas candidatas guardadas») y declara qué ocurre en cada rama. La evaluación corresponde al servicio, con sus propias pruebas. El validador emite E018 si la especificación invade la lógica de negocio.

**¿Cómo se gestionan los cambios del contrato?**
La orden `diff` compara dos versiones y clasifica cada cambio en aclaración, ampliación, comportamiento o relajación. La clase determina quién debe aprobarlo ([roles y gobierno](../method/07-roles-and-governance.md)). Con `--fail-on-relaxation` termina con código 1 si algún cambio relaja el contrato.

**¿Y la accesibilidad?**
Cada escena declara un bloque `accessibility`: foco al entrar, teclado, alternativa no visual y movimiento reducido. Cada mensaje declara cómo se anuncia (`announce`). Las pruebas del repositorio ejecutan axe-core (etiquetas WCAG 2.x A y AA) y una comprobación de teclado. Las comprobaciones automáticas detectan una parte de los problemas; la revisión con teclado y lector de pantalla es manual.

## Sobre la IA

**¿Sirve para trabajar con agentes de IA?**
El contrato da al agente una especificación precisa de comportamiento, y el validador y el arnés dan una comprobación automática del resultado. El repositorio incluye un [flujo de trabajo](../ai/workflow.md), unas [salvaguardas](../ai/guardrails.md) y [prompts](../prompts/).

**¿Puede una IA hacer el diseño?**
Un agente puede redactar fichas, traducirlas al contrato, implementar y revisar. No decide qué necesitan los usuarios, no define reglas de negocio y no aprueba lo construido. Los usuarios simulados con IA no sustituyen a las sesiones con usuarios.

## Sobre el proyecto

**¿En qué idioma está?**
La documentación está en español. Los nombres de campo y el código están en inglés. Hay un [resumen en inglés](../README.en.md).

**¿Cómo se contribuye?**
Ver [CONTRIBUTING.md](../CONTRIBUTING.md). Para registrar la aplicación del método a un flujo hay una [hoja de resultados](../templates/project-scorecard.md).

**¿Con qué licencia se publica?**
El código, el esquema, las plantillas y los ejemplos, bajo Apache-2.0. El método y la documentación, bajo CC BY 4.0. Se pueden usar y adaptar citando la fuente. Las licencias no cubren los nombres.
