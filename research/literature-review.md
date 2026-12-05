# Revisión de literatura: trabajos relacionados con Storytelling-Driven Design (StoryDD)

StoryDD diseña flujos de interacción con la escena como unidad y los especifica en SceneSpec, un contrato declarativo del que se derivan una máquina de estados, criterios de aceptación, recorridos de prueba y trazabilidad. Esta revisión agrupa los trabajos relacionados por área, resume qué aporta cada línea e indica su relación con StoryDD.

Las referencias completas están en `bibliography.bib`. La comparación por capacidades está en `prior-art-matrix.md` y el catálogo de herramientas en `repositories.md`.

## A. HCI y diseño centrado en personas

El antecedente más directo es el diseño basado en escenarios (*scenario-based design*, SBD). Rosson y Carroll (2002) lo definen como una familia de técnicas en las que el uso de un sistema futuro se describe de forma concreta al principio del desarrollo, en contraposición a la especificación funcional. El marco encadena escenarios de problema, de actividad, de información y de interacción, y termina en especificaciones de usabilidad. Cada rasgo de diseño se analiza con sus consecuencias positivas y negativas (*claims*), y cada narrativa sirve de caso de prueba para la evaluación analítica. SBD atribuye parte de su valor a que el escenario es concreto pero incompleto, y advierte de que las soluciones parciales totalmente especificadas quedan obsoletas cuando cambian los requisitos.

Carroll (2000) enumera cinco razones a favor de los escenarios: evocan reflexión, ayudan con la fluidez del diseño, revelan consecuencias, se reutilizan y apoyan la comunicación. Bødker (2000) pide adaptar el escenario a su propósito. Erickson (1995) advierte de que las historias son inexactas y no deben ser la única fuente de información. El uso de historias en diseño de experiencia tiene además antecedentes industriales (Gruen et al. 2002) y de manual (Cooper et al. 2014).

Otros métodos cubren partes de lo que StoryDD llama escena:

- El análisis jerárquico de tareas descompone la actividad por metas con condiciones de activación (Annett y Duncan 1967; Annett 2003).
- *Jobs To Be Done* formula el propósito del usuario (Christensen et al. 2016) y *Outcome-Driven Innovation* aporta métricas de resultado (Ulwick 2002).
- El *journey map* reúne actor, escenario, fases, acciones y emociones, y se distingue del *user flow*, que recoge la interacción y la respuesta del sistema (Wang y Gibbons, «Journey Mapping 101», Nielsen Norman Group).
- El *service blueprint* modela el servicio como secuencia y separa lo visible de lo interno (Shostack 1984; Bitner et al. 2008).
- El *wireflow* une maquetas y diagrama de flujo, porque la maqueta aislada no captura la interacción (Laubheimer 2016).
- ISO 9241-210:2019 fija el marco de proceso del diseño centrado en las personas y no prescribe métodos.

La literatura sobre artefactos narrativos de diseño documenta sus límites. Chapman y Milham (2006) sostienen que las personas, como artefactos ficticios, no pueden verificarse ni falsarse. Matthews et al. (2012) y Friess (2012) observan que los profesionales las usan sobre todo para comunicar y rara vez las invocan al decidir; Nielsen y Hansen (2014) estudian su uso en Dinamarca. Salminen et al. (2023) encuentran que el atractivo de una persona cambia la valoración de los diseñadores, pero no el resultado de la tarea. Arikoglu et al. (2010) estudian los escenarios como ayuda a la comprensión compartida de requisitos funcionales.

Dos fuentes acotan el diseño por momentos de uso. WCAG 2.2 exige navegación e identificación consistentes (criterios 3.2.3 y 3.2.4, nivel AA) (W3C 2024). El rendimiento de los usuarios expertos depende de métodos rápidos y de un vocabulario de comandos estable (Cockburn et al. 2014).

**Relación con StoryDD.** StoryDD toma de SBD el uso situado como unidad de diseño; los componentes de una escena se corresponden con los elementos del escenario de SBD. Los wireflows aportan el grafo de pantallas y transiciones; el *journey map* y el *service blueprint*, el propósito, la continuidad y la separación entre lo visible y lo interno. StoryDD difiere de estos métodos en tres puntos: la escena se escribe en un formato legible por máquina, el grafo de estados es explícito y las pruebas se generan a partir del contrato. En SBD la derivación de escenario a criterio verificable y a prueba es manual.

## B. Narrativa, cine y videojuegos

Hayama (2025) propone un proceso de *narrative experience design* para la ideación en diseño de servicios, evaluado mediante encuesta de autoinforme con resultados que el autor califica de preliminares. Grimaldi et al. (2013) constatan que el término «narrativa» está poco definido en diseño y distinguen qué son las narrativas, dónde aparecen y para qué se usan. El *storytelling* en diseño de experiencia cuenta con manuales propios (Quesenbery 2010; Lichaw 2016) y con un método de *storyboarding* llamado Scenes (SAP AppHaus). Laurel (1991) y Murray (1997) son las referencias clásicas sobre la interacción entendida como drama y sobre la agencia del usuario.

En diseño de juegos, Ryan y Dixon (2019) derivan sistemas de juego a partir del análisis de una escena y contraponen la narrativa guionizada, de unidades gruesas y con menos libertad para el jugador, a la narrativa emergente.

Los lenguajes de narrativa interactiva modelan el contenido como un grafo de nodos con nombre estable: ink (nudos, elecciones y desvíos, compilado a JSON), Yarn Spinner (líneas, opciones y comandos) y Twee (pasajes con nombre, etiquetas y metadatos JSON, sin semántica de transición). react-kino define un documento de solo datos con esquema JSON y validación semántica; su «escena» es un tramo de desplazamiento animado.

Tres líneas acotan el traslado de recursos narrativos y cinematográficos a la interfaz. Bogost (2015) critica la gamificación como capa superficial. La evidencia a favor de los gráficos animados como ayuda a la comprensión es débil (Tversky et al. 2002), y en el estudio de Hegarty et al. (2003) sobre sistemas mecánicos las animaciones no superaron con claridad a los diagramas estáticos. WCAG 2.2 pide que la animación disparada por interacción pueda desactivarse salvo que sea esencial (criterio 2.3.3, nivel AAA) (W3C 2024), porque puede provocar mareo y náuseas a usuarios con trastornos vestibulares (W3C WAI, «Understanding SC 2.3.3»).

**Relación con StoryDD.** StoryDD comparte con ink, Yarn Spinner y Twee la representación del flujo como grafo de nodos con identificador estable. Esos lenguajes modelan contenido narrativo; no modelan estados de interfaz, guardas, recuperación de error, accesibilidad ni criterios de aceptación, que son el contenido de SceneSpec. El grafo de escenas de StoryDD se enumera de forma explícita y corresponde, en los términos de Ryan y Dixon, a la narrativa guionizada.

## C. Ingeniería formal y verificable

El estado explícito de la interfaz como objeto de diseño aparece en Parnas (1969). Jacob (1983) aplica especificación formal al comportamiento externo de una interfaz. Wasserman (1985) parte de una descripción formal y ejecutable de la interacción, con notación gráfica y textual equivalentes. Los statecharts añaden jerarquía, paralelismo e historia a los diagramas de estados (Harel 1987).

Existen formatos declarativos para máquinas de estados:

- **SCXML** es Recomendación del W3C desde 2015. Define estados, eventos, transiciones, guardas, historia y un algoritmo de interpretación normativo (W3C 2015).
- **UML** incorpora la notación de Harel en sus máquinas de estados (OMG 2017).
- **XState** ofrece una configuración serializable y utilidades que generan caminos de prueba recorriendo el grafo.
- **Sismic** define statecharts en YAML con contratos de precondición, postcondición e invariante y soporte de BDD; la verificación se hace en ejecución y las guardas son código Python embebido.

Derivar la interfaz de un modelo es el objeto del desarrollo de interfaces basado en modelos: el marco Cameleon (Calvary et al. 2003), la introducción del W3C a las interfaces basadas en modelos (W3C MBUI Working Group 2014) e IFML, estándar del OMG para el flujo de interacción (OMG 2015). Derivar pruebas de un modelo es el objeto del *model-based testing* (Utting et al. 2012). Los criterios de aceptación ejecutables proceden de BDD (North 2006), con Gherkin como formato (Cucumber, «Gherkin Reference») y la documentación viva como objetivo (Adzic 2011). Storybook declara cada estado de un componente como una unidad con nombre, y Playwright comprueba el estado observable por rol y nombre accesible.

La literatura documenta los costes de estos enfoques:

- **Adopción de las técnicas basadas en modelos.** Myers et al. (2000) atribuyen su escasa aceptación a un umbral de entrada alto, un techo bajo, la imprevisibilidad y la calidad de las interfaces generadas. Vanderdonckt (2008) añade la falta de propagación de modificaciones entre niveles de abstracción. La nota del W3C indica que los modelos no deben editarse a mano tras una transformación (W3C MBUI Working Group 2014).
- **Ingeniería dirigida por modelos en la industria.** Whittle et al. (2014) observan que la generación de código no es el motor de la adopción y que prosperan los lenguajes específicos de dominio pequeños, adoptados desde los equipos. Stieglbauer y Roncevic (2017) describen modelos que se archivan mientras el código sigue evolucionando.
- **Mantenimiento de especificaciones BDD.** En la encuesta de Binamungu et al. (2018), las especificaciones presentan los problemas de mantenimiento de cualquier batería de pruebas, y los perfiles no técnicos a menudo no las leen.
- **Trazabilidad.** Mäder y Egyed (2015) y Rempel y Mäder (2017) miden su beneficio cuando los enlaces existen. Gotel y Finkelstein (1994) sitúan parte del problema antes de la especificación, en la procedencia de cada requisito.
- **Accesibilidad automatizada.** El informe de cobertura de Deque atribuye a axe-core la detección del 57 % de los problemas, medido por volumen de incidencias y no por criterios (Deque Systems, «The Automated Accessibility Coverage Report»). Una evaluación independiente de herramientas da una completitud de entre el 14 % y el 38 % (Vigo et al. 2013). WCAG 2.2 se declara comprobable mediante una combinación de pruebas automatizadas y evaluación humana (W3C 2024).

**Relación con StoryDD.** StoryDD no define un formalismo de estados nuevo. SceneSpec se compila a una configuración de XState, los criterios de aceptación se emiten en Gherkin y los recorridos de prueba se derivan del grafo, como en el *model-based testing*. El arnés de conformidad ejecuta los recorridos con Playwright y la comprobación automática de accesibilidad con axe-core. Sobre esa base, SceneSpec añade una capa que los formatos anteriores no declaran: la escena como unidad, el contenido observable por estado, la recuperación de errores, la accesibilidad por estado y los criterios de aceptación adjuntos al modelo. Una prueba generada verifica la conformidad con el contrato, no la usabilidad en el sentido de ISO 9241-11:2018, y la comprobación automática de accesibilidad cubre solo una parte de WCAG.

## D. IA en el proceso de producto

El desarrollo dirigido por especificación (*spec-driven development*, SDD) con agentes de código es el contexto inmediato de StoryDD. spec-kit, OpenSpec y Kiro definen artefactos Markdown de requisitos, plan y tareas, con criterios de aceptación del tipo Given/When/Then. super-ux estructura escenarios, pantallas y estados para agentes, con errores y recuperación, trazabilidad y un *linter*, en Markdown con campos fijos.

Böckeler (2025) distingue tres niveles de SDD (*spec-first*, *spec-anchored* y *spec-as-source*), compara el enfoque con el desarrollo dirigido por modelos y señala que las especificaciones en lenguaje natural no admiten la validación por herramientas que sí admitían los modelos. Feng et al. (2026) defienden los artefactos estructurados como entrada a un LLM para lógica de negocio.

Varios trabajos empíricos recientes, parte de ellos prepublicaciones, estudian el comportamiento de los agentes ante una especificación:

- Agarwal et al. (2026) describen la deriva entre especificación y código y la falta de mantenimiento de las especificaciones, y recomiendan convertir los criterios de aceptación en pruebas y enlazar cláusulas, pruebas y código.
- Los archivos de contexto no mejoran en general la tasa de éxito de los agentes y aumentan el coste (Gloaguen et al. 2026). La adherencia a las instrucciones decae a lo largo de la sesión (McMillan 2026), algunas instrucciones no se respetan (Voria et al. 2026) y la redacción condicional se sigue peor (Tsuchida et al. 2026).
- Las pruebas asociadas a una tarea pueden rechazar soluciones válidas, como mostró la revisión de SWE-bench (OpenAI 2024).
- Claudino et al. (2026) relacionan la calidad de la especificación con un menor número de *commits* de corrección.
- Los diseñadores piden conservar el control iterativo sobre las herramientas generativas (Li et al. 2024; Yuan et al., arXiv:2412.20071).

**Relación con StoryDD.** StoryDD comparte con SDD el uso de la especificación como fuente de verdad para agentes, y con super-ux el tratamiento explícito de estados, recuperación y trazabilidad. Difiere en el soporte: SceneSpec es un formato de datos con esquema JSON y validador, tiene semántica de statechart y permite derivar las pruebas de forma mecánica. La conformidad de una implementación se comprueba con pruebas ejecutables generadas del contrato, no con la adherencia del agente al texto.

## F. Decisiones con consecuencias y continuidad visual

Los patrones 5 y 6 de `method/06-patterns.md` se apoyan en literatura de interacción sobre decisiones, interrupciones y transiciones.

| Tema | Aportación de la literatura | Fuentes |
|---|---|---|
| Anticipación de la consecuencia (*feedforward*) | Marco conceptual sobre cómo la interfaz comunica el resultado de una acción antes de ejecutarla. | Vermeulen et al. 2013; Djajadiningrat et al. 2002; Norman 1986 |
| Deshacer frente a confirmar | Recomendación de ofrecer deshacer en lugar de confirmar, y de reservar la confirmación para acciones poco frecuentes. | Nielsen 1994, 2018; A. Raskin 2007; J. Raskin 2000 |
| Habituación | La atención a los avisos repetidos decae; los avisos específicos y activos se atienden más. Resultados obtenidos en avisos de seguridad. | Anderson et al. 2015; Vance et al. 2018; Egelman et al. 2008; Akhawe y Felt 2013 |
| Decisiones significativas | Doctrina de diseño de juegos sobre elecciones con consecuencia perceptible. | Salen y Zimmerman 2003; Meier 2012 |
| Urgencia | Bajo presión de tiempo se procesa menos información. Los contadores y la escasez falsos están documentados como patrones engañosos. | Payne et al. 1988, 1993; Edland y Svenson 1993; Mathur et al. 2019; Gray et al. 2018; Luguri y Strahilevitz 2021; FTC 2022; EDPB 2023 |
| Interrupciones | Interrumpir en un punto de corte de la tarea tiene menor coste. | McFarlane y Latorella 2002; Adamczyk y Bailey 2004; Iqbal y Bailey 2008; Iqbal y Horvitz 2007; Mark et al. 2008; Altmann y Trafton 2002; Trafton et al. 2003 |
| Transiciones animadas | Ayudan en pasos simples entre estados con estructura común y perjudican si son largas o complejas. | Heer y Robertson 2007; Tversky et al. 2002; Bederson y Boltman 1999; Cockburn et al. 2008; W3C 2018 |
| Incertidumbre | Las representaciones gráficas del margen mejoran las decisiones de umbral frente al texto, en predicciones de transporte. | Kay et al. 2016; Fernandes et al. 2018; Hullman et al. 2019 |
| Revelación progresiva | Guía experta y un estudio de 1984. | Nielsen 2006; Carroll y Carrithers 1984 |
| Fricción deliberada | Artículo de posición sobre fricción deliberada y estudio sobre bloqueos breves de la tarea. | Cox et al. 2016; Gould et al. 2016 |

**Relación con StoryDD.** El patrón 5 combina reversibilidad y consecuencia para elegir entre deshacer, confirmar o añadir fricción. Esa combinación no procede de un marco publicado; se construye sobre las fuentes de la tabla. De ellas se siguen cuatro reglas que los patrones recogen: la urgencia reduce lo que hay que leer, no lo que hay que saber; no todo cambio de nivel se anima; una cifra estimada no basta ante un umbral; y la confirmación falla cuando es genérica y frecuente.
