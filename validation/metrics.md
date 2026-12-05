# Métricas

Definición operativa de las métricas del protocolo de evaluación (`research-protocol.md`). Cada métrica tiene instrumento, hipótesis a la que sirve (H1–H4) y una clase:

- **`automática`**: la calcula una herramienta sin intervención humana. Describe los artefactos, no la experiencia de uso.
- **`requiere personas`**: se obtiene observando o preguntando a personas. Es la única clase que aporta evidencia sobre experiencia de uso.
- **`proxy`**: indicador indirecto del constructo; se declara su distancia respecto a él.

Las métricas no se combinan en un índice ni en una puntuación global. Cada una se informa por separado, con su intervalo de confianza.

## 1. Tabla de métricas

| ID | Métrica | Definición operativa | Instrumento | Hipótesis | Clase | Limitación |
|---|---|---|---|---|---|---|
| M01 | Tasa de éxito | Proporción de intentos en que el participante alcanza el criterio de éxito de la tarea, fijado de antemano (por ejemplo, un estado con `resolves: true`), sin ayuda y dentro del tiempo máximo. | Registro de eventos del prototipo y hoja del observador. | H2 (no inferioridad en camino feliz) | `requiere personas` | Alcanzar el estado no garantiza que el participante haya logrado su objetivo. |
| M02 | Tiempo hasta la decisión útil | Segundos desde la primera pantalla de la tarea hasta el desenlace, solo en intentos con éxito y en la tarea sin fallos ni sondas. | Marcas de tiempo del registro de eventos. | H2 (no inferioridad) | `requiere personas` | Sensible a la verbalización, a la latencia simulada y al aprendizaje. Se informa junto con M01 y M03. |
| M03 | Errores | Acciones que no avanzan hacia el objetivo y que el participante deshace o que requieren corrección: acción equivocada tras una transición, repetición de una acción sin efecto, navegación a una escena no pertinente. Recuento por tarea según el libro de códigos. | Registro de eventos y codificación de la grabación por dos personas. | H2 (secundaria) | `requiere personas` | Distinguir exploración de error exige juicio; se informa κ. |
| M04 | Comprensión del estado del sistema | Proporción de sondas respondidas correctamente, según clave preregistrada, en puntos de congelación fijados. Tres preguntas por sonda: qué está haciendo el sistema, qué ha ocurrido con la última acción, qué puede hacerse ahora y con qué efecto. | Sondas de congelación adaptadas de SAGAT (Endsley, 1988, 1995), con pantalla oculta. | H2 (primaria) | `requiere personas` | SAGAT se definió para dominios dinámicos; la adaptación no tiene validación propia. Depende de lo que el participante recuerda y verbaliza (de Winter et al., 2019). Se triangula con M03 y M06. |
| M05 | Memoria del contexto | Proporción de elementos del contexto recordados al acabar el caso, sin ver la pantalla: criterios fijados, opciones descartadas y motivo, contenido guardado. | Preguntas de recuerdo libre al final de cada caso, con clave. | H2 (secundaria) | `requiere personas` | Recuerdo inmediato, no retención entre sesiones. Interpretable solo intra-sujeto. |
| M06 | Éxito de recuperación | Proporción de tareas con fallo inyectado en que el participante vuelve a un camino que conduce al desenlace, o abandona de forma informada (sabe que no se ha completado y por qué), sin ayuda y dentro del tiempo máximo. Complemento: tiempo de recuperación. | Registro de eventos y hoja del observador. | H2 (primaria) | `requiere personas` | Los fallos son simulados y anunciados como posibles. «Abandono informado» requiere codificación. |
| M07 | Percepción de control | Grado de acuerdo con afirmaciones sobre control y orientación (`experiment-scripts.md`, A.9). | Ítems propios, escala de 1 a 7, informados ítem a ítem. | H2 (exploratoria) | `requiere personas` | No es una escala validada; no se promedia. Autoinforme. No decide ninguna hipótesis. |
| M08a | Accesibilidad — detección automática | Número de infracciones de axe-core por estado alcanzable, por regla e impacto. | `prototype/e2e/a11y.spec.ts`. | H1 (secundaria) | `automática` | Detecta una fracción de los incumplimientos (Vigo et al., 2013). Cero infracciones no equivale a conformidad con WCAG. |
| M08b | Accesibilidad — revisión experta | Incumplimientos de WCAG 2.2 A y AA hallados en un recorrido con teclado y con lector de pantalla por cada estado. | Lista de comprobación manual. | H1 (secundaria) | `requiere personas` | Depende de la pericia del evaluador; no sustituye a usuarios. |
| M08c | Accesibilidad — uso real | M01, M06 y barreras observadas en la submuestra que usa tecnologías de apoyo. | Sesiones moderadas. | H2 (descriptiva) | `requiere personas` | Muestra de 6–8: descriptiva, sin inferencia. No simulable. |
| M09 | Carga cognitiva | Carga percibida tras cada caso (usuarios) y tras el trabajo de diseño (equipos). | NASA-TLX (Hart y Staveland, 1988). | H2 (secundaria), H4 (secundaria, equipos) | `requiere personas` | Autoinforme retrospectivo. En equipos refleja también la novedad del método. |
| M10a | Usabilidad percibida — por tarea | Facilidad percibida inmediatamente después de cada tarea. | Pregunta única post-tarea de 7 puntos (Sauro y Dumas, 2009). | H2 (secundaria) | `requiere personas` | Un solo ítem; mide percepción, no rendimiento. |
| M10b | Usabilidad percibida — por caso | Valoración global tras cada caso. | UMUX-Lite (Lewis, Utesch y Maher, 2013) o SUS (Brooke, 1996). Se elige uno en el preregistro. | H2 (secundaria) | `requiere personas` | Mide satisfacción con el producto. Requiere traducción validada al idioma de la sesión. |
| M11 | Mantenibilidad | (a) Tiempo para aplicar una petición de cambio idéntica una semana después. (b) Artefactos modificados. (c) Defectos introducidos por el cambio. (d) Coincidencia entre especificación y prototipo tras el cambio. | Registro de tiempo; diferencias de control de versiones; reevaluación con el catálogo; en StoryDD, conformidad tras el cambio. | H4 | `proxy` | Un cambio a una semana no representa la evolución a meses. |
| M12 | Tiempo de producción | Horas-persona desde el enunciado hasta la entrega aceptada, desglosadas: comprensión, guion o wireflow, contrato o criterios, implementación, corrección. | Registro de tiempo por actividad en intervalos de 15 min y marcas del control de versiones. | H4 (primaria) | `requiere personas` | Autorregistro, contrastado con las marcas de tiempo. No incluye el coste de aprendizaje, que se informa aparte. |
| M13 | Defectos de handoff | Preguntas, ambigüedades, contradicciones y omisiones que registra un equipo de implementación independiente al recibir la especificación, más los defectos de comportamiento posteriores atribuibles a la especificación. Recuento por tipo. | Registro de incidencias del equipo receptor; clasificación ciega por dos personas. | H4 (primaria) | `requiere personas` | El equipo receptor conoce el formato que recibe. La atribución a la especificación exige juicio. |
| M14 | Cobertura de pruebas | (a) Proporción de transiciones del storyflow recorridas por el plan de pruebas derivado. (b) Proporción de requisitos con al menos un criterio ejecutable. (c) En el control: proporción de criterios de aceptación con prueba automatizada. | `node tools/scenespec/cli.mjs paths <archivo>` y `node tools/scenespec/cli.mjs trace <archivo>`; informe de pruebas. | H3, H4 (descriptiva) | `automática` | Cobertura del modelo, no del comportamiento posible. No comparable entre condiciones. |
| M15 | Estados problemáticos sin tratar | Proporción de situaciones del catálogo de referencia (esperas, vacíos, resultados parciales, fallos, bloqueos) que, al inyectarse en el prototipo, quedan sin mensaje, sin salida o sin posibilidad de fallo o abandono. Rúbrica: 0 sin tratar; 1 comunica pero no ofrece recuperación; 2 tratada. | Evaluación de caja negra sobre el prototipo en ejecución, por dos evaluadores ciegos a la condición. | H1 (primaria) | `requiere personas` (evaluadores) | Depende del catálogo, que elabora un panel independiente sin derivarlo del SceneSpec ni de las reglas del validador. La rúbrica no mide la calidad del tratamiento. |
| M15b | Defectos hallados por el validador | Errores E001–E020 y avisos W101–W109 en el SceneSpec en cada validación. | `node tools/scenespec/cli.mjs validate <archivo>`. | H1 (comprobación de manipulación), H4 (hoja de proyecto) | `automática` | Solo existe en la condición StoryDD. No mide la variable de H1. |
| M16 | Tasa de deriva | Desviaciones por ejecución del agente respecto a la especificación: comportamiento **añadido** (no especificado), **contradictorio** u **omitido**. Dos fuentes: (i) proporción de pasos de un oráculo retenido en que la implementación muestra una escena o un estado distintos de los previstos; (ii) recuento de una revisión humana ciega al brazo. | Arnés de conformidad (`node tools/conformance/cli.mjs --spec <yaml> --url <url>`) con el plan derivado y con recorridos retenidos; lista de revisión ciega. | H3 (primaria) | (i) `automática`; (ii) `requiere personas` (revisores) | (i) El oráculo se deriva del mismo modelo que recibe el brazo con SceneSpec y puede rechazar implementaciones válidas; se revisa antes de usarlo. El arnés solo observa estados, eventos, mensajes y controles declarados; el comportamiento añadido fuera de ellos solo se registra en (ii). |
| M17 | Coste del agente | Tokens, tiempo de reloj, número de iteraciones y tasa de tareas completadas por ejecución. | Registro de la ejecución. | H3 (obligatoria), H4 | `automática` | Depende de precios y versiones. |

## 2. Medidas automáticas del repositorio

| Medida | Cómo se obtiene | Qué comprueba | Qué no comprueba |
|---|---|---|---|
| Invariantes del contrato (E001–E020) y avisos (W101–W109) | `node tools/scenespec/cli.mjs validate <archivo>` | Coherencia interna del SceneSpec: no hay esperas sin salida, estados problemáticos sin recuperación, escenas inalcanzables ni criterios que contradigan el modelo. | Que los estados declarados sean los que el usuario encontrará, ni que los mensajes se comprendan. |
| Cobertura de transiciones y matriz de trazabilidad | `node tools/scenespec/cli.mjs paths <archivo>` y `trace <archivo>` | Cada transición declarada aparece en algún recorrido de prueba y cada requisito tiene criterio. | Completitud del modelo. Una situación no modelada no aparece como hueco. |
| Conformidad | `node tools/conformance/cli.mjs --spec <yaml> --url <url>`; en el prototipo, `prototype/e2e/conformance.spec.ts` (`npm run e2e`) | Ante los eventos de cada recorrido, la implementación muestra la escena y el estado que predice la especificación y, en cada estado alcanzado, los controles y el mensaje declarados y ninguno más. | Usabilidad, corrección de negocio ni ausencia de comportamiento adicional fuera de estados, eventos, mensajes y controles declarados. |
| axe-core por estado | `prototype/e2e/a11y.spec.ts` | Ausencia de infracciones detectables automáticamente en los estados recorridos. | Conformidad con WCAG (véase M08a). |

Estas medidas no constituyen evidencia de experiencia de usuario:

1. Miden coherencia entre artefactos. La usabilidad se define respecto a usuarios, objetivos y contexto de uso especificados (ISO 9241-11:2018), y ninguna de estas medidas los involucra.
2. El plan de pruebas y la máquina de estados se derivan del mismo SceneSpec. Su coincidencia verifica la derivación, no el acierto del modelo.
3. Solo observan lo modelado.
4. El validador comprueba que un estado `error` declara `feedback.message` y `recovery`, no que el mensaje se comprenda.
5. La comprobación automática de accesibilidad es parcial: WCAG 2.2 requiere una combinación de pruebas automatizadas y evaluación humana.

En el protocolo se usan como comprobación de manipulación (Estudio 1), como variable dependiente del Estudio 3 (con los límites de M16) y como indicador de proceso en la hoja de resultados de proyecto. No se usan para H2 y no bastan para H1.

## 3. Correspondencia entre hipótesis y métricas

| Hipótesis | Primarias | Secundarias | Descriptivas o de control |
|---|---|---|---|
| H1 | M15 | M08a, M08b, calidad del tratamiento (rúbrica 2 frente a 1) | M15b, M14 |
| H2 | M06, M04; no inferioridad en M02 y M01 | M03, M05, M09, M10a, M10b | M07, M08c |
| H3 | M16 (oráculo retenido y revisión ciega) | Tasa de tareas completadas | M17, M14 |
| H4 | M12 y retrabajo, M13 | M11, M09 (equipos) | M15b, M17 |

## 4. Reglas de uso

- Toda cifra se informa con su n, su intervalo de confianza y su clase.
- Una métrica `automática` o `proxy` no se presenta como medida de experiencia de uso.
- Los autoinformes (M07, M09, M10a, M10b) no deciden ninguna hipótesis.
- Los instrumentos publicados (NASA-TLX, SUS, UMUX-Lite) se obtienen de su fuente original y se administran en una traducción validada.
- Las `successMetrics` de un SceneSpec usan la misma clasificación (`measuredBy: automatic | people | proxy`).
