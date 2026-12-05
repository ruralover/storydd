# Hoja de resultados de proyecto — plantilla

Registro de los resultados de aplicar StoryDD a un flujo. Se copia junto al contrato del flujo, se rellena una ficha por flujo y se actualiza en cada entrega.

Es un registro observacional de un solo equipo, sin grupo de comparación. Su finalidad es que el equipo decida si mantiene el método en ese flujo (B.4).

Tipos de evidencia: las filas 2 y 3 son evidencia automática; la fila 5 y los criterios de B.2b observados en sesión son evidencia con usuarios. Una simulación se anota como «simulada (no cuenta)».

## B.1 Ficha del flujo

| Campo | Valor |
|---|---|
| Flujo (identificador del SceneSpec) | |
| Modalidad | ☐ StoryDD Lite ☐ StoryDD Full |
| Número de escenas / estados | |
| Equipo (roles, no nombres) | |
| ¿Se implementa con agente de IA? Agente y modelo | |
| Fecha de inicio | |

## B.2 Qué anotar en cada entrega

| N.º | Qué | Cómo se obtiene | Entrega 1 | Entrega 2 | Entrega 3 |
|---|---|---|---|---|---|
| 1 | **Tiempo dedicado al contrato** (horas-persona), por separado: escritura, corrección tras validar, mantenimiento tras cambios. | Anotación propia | | | |
| 2 | **Diagnósticos del validador antes de programar**: errores (E001–E020) y avisos (W101–W109) en la primera validación y en las siguientes, con sus códigos. | `node tools/scenespec/cli.mjs validate <archivo>` | | | |
| 2b | De ellos, cuántos correspondían a **defectos de diseño** (por ejemplo, una espera sin salida) y cuántos a **ruido** (cambios hechos solo para satisfacer la regla). | Juicio del equipo | | | |
| 3 | **Defectos de conformidad**: recorridos fallidos y hallazgos del arnés al integrar (por tipo), y para cada uno si el origen era la implementación, el contrato o la prueba. En StoryDD Lite, los del recorrido manual (B.2d). | `node tools/conformance/cli.mjs --spec <archivo> --url <url>` | | | |
| 3b | Pruebas de conformidad **desactivadas u omitidas**, con su motivo. | Revisión del repositorio | | | |
| 3c | Infracciones de axe-core por estado. | Pruebas de accesibilidad del proyecto | | | |
| 4 | **Defectos posteriores** que el contrato no evitó: en revisión, en pruebas manuales o en producción. Para cada uno, si la situación estaba en el contrato. | Gestor de incidencias | | | |
| 5 | **Hallazgos con usuarios**: sesiones realizadas (número y perfil), qué no se entendió, qué recuperaciones no se usaron, qué escena o mensaje cambió por ello. Incluye la revisión con teclado y lector de pantalla. | Notas de sesión | | | |
| 6 | **Cambios de requisitos**: número, clase (aclaración, ampliación, comportamiento, relajación) y si se cambió primero el contrato o el código. | Historial de versiones; `node tools/scenespec/cli.mjs diff <antes> <después>` | | | |
| 7 | **Sincronía entre contrato y código**: fecha del último cambio de cada uno y resultado de la última ejecución de conformidad. | Historial e integración continua | | | |
| 8 | **Lectores del contrato** además de su autor (roles). | Consulta al equipo | | | |

Si la fila 5 está vacía tras dos entregas, el flujo no tiene evidencia con usuarios (requisito N7) y la ficha solo describe la coherencia entre artefactos.

## B.2b Criterios `method: people`

Una fila por cada criterio de aceptación del SceneSpec con `method: people`. Corresponde al requisito N7 (`method/08-quality-gates.md`): cada criterio tiene resultado, o el riesgo está aceptado por escrito (B.2c).

| Criterio (AC-…) | Qué hay que observar (`observe`) | Tipo de evidencia: usuarios / automática / simulada (no cuenta) | Fecha y sesión | Resultado: cumple / no cumple / pendiente | Notas |
|---|---|---|---|---|---|
| AC-… | | | | | |
| AC-… | | | | | |

Solo la evidencia con usuarios da un criterio por cumplido. Una prueba automática relacionada se anota como apoyo parcial; con una simulación, el resultado sigue siendo «pendiente».

## B.2c Aceptación de riesgo por escrito

Se rellena si algún criterio de B.2b queda en «pendiente» y el flujo se publica.

| Campo | Valor |
|---|---|
| Criterios sin resultado con usuarios (AC-…) | |
| Riesgo que se acepta, en una frase por criterio | |
| Motivo | |
| Quién lo acepta (rol; debe ser Producto) | |
| Fecha | |
| Fecha de revisión o de la sesión pendiente | |

## B.2d Registro del recorrido manual (StoryDD Lite)

En StoryDD Lite la conformidad (N4) se comprueba ejecutando a mano cada recorrido del plan generado (`node tools/scenespec/cli.mjs paths <archivo>`). Una fila por recorrido; se repite en cada entrega.

| Recorrido (id del plan) | Fecha | Quién lo ejecutó (rol) | Resultado: pasa / falla | Si falla: paso, resultado esperado y resultado observado |
|---|---|---|---|---|
| | | | | |
| | | | | |

| Campo | Valor |
|---|---|
| Versión del SceneSpec recorrida | |
| ¿`coverage.uncovered` vacío en el plan? | ☐ Sí ☐ No: |
| Recorrido con teclado (N5 en Lite): fecha, rol y resultado | |
| Controles, campos o atajos presentes en la interfaz que el contrato no describe | |

## B.3 Lectura al cabo de tres entregas

Preguntas de apoyo a la decisión de B.4. No se reducen a una puntuación.

| Pregunta | Señal a favor de mantener el método | Señal en contra |
|---|---|---|
| ¿El validador detectó defectos de diseño antes de programar? | Fila 2b con defectos que habrían llegado al código. | Predomina el ruido, o no hay diagnósticos tras la primera entrega. |
| ¿La conformidad detectó desviaciones de la implementación? | Fila 3 (o B.2d) con fallos de implementación corregidos antes de entregar. | Los fallos se originan en la prueba o en el contrato; pruebas desactivadas (3b). |
| ¿Se mantiene el contrato? | Fila 7: cambia junto con el código. | El código cambia y el contrato no. |
| ¿Qué defectos no se evitaron? | Fila 4 corta, o defectos ajenos al comportamiento del flujo. | Defectos en situaciones que el contrato debía cubrir. |
| ¿Cuál es el coste? | Fila 1 estable o decreciente por cambio. | Crece con cada cambio sin que disminuyan las filas 3 y 4. |
| ¿Hay evidencia con usuarios? | Fila 5 con cambios en escenas o mensajes; B.2b con resultados. | Vacías; B.2c usada en entregas sucesivas. |
| ¿Quién lee el contrato? | Fila 8 con producto, diseño o QA. | Solo su autor. |

## B.4 Decisión del equipo

| Campo | Valor |
|---|---|
| Fecha | |
| Decisión para este flujo | ☐ Seguir con StoryDD Full ☐ Pasar a StoryDD Lite ☐ Dejar de mantener el contrato ☐ Reconsiderar tras la próxima entrega |
| Motivo, en dos frases | |
| Condiciones que cambiarían la decisión | |
