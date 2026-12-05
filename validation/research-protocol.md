# Protocolo de investigación para evaluar StoryDD

Este documento define el diseño de la evaluación de Storytelling-Driven Design (StoryDD 1.0 candidata, SceneSpec 0.2): hipótesis, estudios, participantes, variables, procedimiento, análisis y reglas de publicación.

Documentos relacionados:

- `metrics.md`: definición operativa de cada métrica (M01–M17).
- `experiment-scripts.md`: guiones literales y procedimientos de ejecución.
- `risks-and-threats.md`: amenazas a la validez y su mitigación.
- `scorecard-template.md`: hoja de resultados de cada estudio.

Los umbrales, los tamaños muestrales, las reglas de exclusión y el plan de análisis se preregistran antes de la recogida de datos (§12). Un umbral modificado después de observar los datos invalida el veredicto de la hipótesis afectada.

## 1. Qué se quiere saber

| Pregunta | Hipótesis |
|---|---|
| Q1. ¿Los prototipos diseñados con el método dejan menos situaciones problemáticas sin tratar? | H1 (completitud del diseño) |
| Q2. ¿Los usuarios recuperan y comprenden mejor el estado del sistema, sin pérdida de eficiencia en el camino feliz? | H2 (experiencia del usuario) |
| Q3. ¿La implementación de un agente de IA se desvía menos del comportamiento acordado cuando dispone del contrato y del arnés de conformidad que con una especificación en prosa? | H3 (deriva con IA) |
| Q4. ¿El coste de escribir y mantener el contrato se compensa con menos defectos de handoff y menos retrabajo? | H4 (coste) |

El protocolo compara métodos de diseño. Este tipo de experimento es sensible a defectos de validez (Gray y Salzman, 1998). Por ello cada estudio declara sus amenazas y los confusores que controla (`risks-and-threats.md`) y ninguna hipótesis se decide con un único estudio.

La percepción de quien aplica un método no predice el resultado de aplicarlo (Salminen et al., 2023; Becker et al., 2025). Ninguna hipótesis se decide con cuestionarios de satisfacción del equipo que aplica el método.

## 2. Hipótesis falsables

Regla común de decisión para las hipótesis de superioridad. Para cada una se fija un efecto mínimo de interés (Δ): la diferencia por debajo de la cual el efecto carece de relevancia práctica.

- **Apoyada:** la estimación puntual alcanza Δ y el intervalo de confianza (IC) del 95 % excluye el valor nulo.
- **Rechazada:** el IC del 95 % queda entero por debajo de Δ.
- **No concluyente:** cualquier otro resultado. Obliga a revisar el diseño o la muestra.

El veredicto se limita al estudio, las tareas y la muestra en que se obtiene. Los valores de Δ y los márgenes de no inferioridad indicados son los valores de partida del protocolo; el valor vigente es el que consta en el preregistro.

### H1 — Completitud del diseño

| Elemento | Definición |
|---|---|
| Enunciado | Con el mismo enunciado y el mismo tiempo, los equipos que usan StoryDD entregan prototipos con menos estados problemáticos sin tratar que los equipos que usan una práctica de UX convencional. |
| Hipótesis nula | La proporción de situaciones problemáticas sin tratar no difiere entre condiciones. |
| Variable primaria | M15, proporción de situaciones del catálogo de referencia que el prototipo entregado deja sin tratar. El catálogo lo fija antes del estudio un panel independiente, a partir del enunciado y del contrato del servicio simulado. |
| Medición | Dos evaluadores ciegos a la condición inyectan cada situación en el prototipo en ejecución y puntúan con la rúbrica de M15. Se evalúa el prototipo y no el documento, porque el formato del documento revela la condición. |
| Comparador | Wireflows, historias de usuario y criterios de aceptación, con las herramientas habituales del equipo. |
| Δ | 15 puntos porcentuales menos de situaciones sin tratar. |
| Apoyada | Diferencia (control − StoryDD) ≥ 15 pp e IC 95 % > 0, con acuerdo entre evaluadores κ ≥ 0,70. |
| Rechazada | Límite superior del IC 95 % < 15 pp. |
| Secundarias | M08a y M08b (accesibilidad del prototipo entregado). Se informan siempre y no deciden el veredicto. |
| Comprobación de no daño | Calidad del tratamiento (rúbrica 2 frente a 1), completitud del camino feliz y situaciones que el validador de SceneSpec no detecta (escenas omitidas, mensajes incomprensibles). Si la condición StoryDD supera al control en la primaria y es inferior en estas, el veredicto es «no concluyente». |

H1 no contrasta el funcionamiento del validador, que se verifica con sus pruebas de contrato. Contrasta si su efecto se observa en el entregable de equipos con tiempo limitado.

### H2 — Experiencia del usuario

| Elemento | Definición |
|---|---|
| Enunciado | En tareas con fallos inyectados, los usuarios recuperan con más éxito y comprenden mejor el estado del sistema en el prototipo derivado de StoryDD, sin que empeore la eficiencia en el camino feliz. |
| Hipótesis nulas | (a) El éxito de recuperación no difiere. (b) La comprensión del estado no difiere. (c) El prototipo StoryDD es inferior en eficiencia del camino feliz por más del margen. |
| Variables primarias | (a) M06. (b) M04. (c) M02 y M01 en la tarea sin fallos. |
| Comparador | Prototipo equivalente construido a partir de la especificación convencional (§5). |
| Δ | (a) +15 pp de recuperaciones con éxito. (b) +10 pp de sondas correctas. |
| Márgenes de no inferioridad | Tiempo: razón de medias geométricas StoryDD/control con límite superior del IC 90 % bilateral < 1,15. Éxito en el camino feliz: límite inferior del IC 90 % de la diferencia > −10 pp. |
| Apoyada | Se cumplen a la vez (a), (b) y la no inferioridad (c). Al exigirse las tres, no se reparte α entre ellas. |
| Rechazada | El límite inferior del IC de la razón de tiempos es > 1,15, o los IC 95 % de (a) y de (b) quedan ambos por debajo de su Δ. |
| No concluyente | Cualquier otra combinación; en particular, mejora en (a) o (b) con no inferioridad no establecida. |

### H3 — Deriva con IA

| Elemento | Definición |
|---|---|
| Enunciado | Al implementar con un agente de IA, disponer del contrato y de su arnés de conformidad produce una implementación final con menos desviaciones respecto al comportamiento acordado que disponer de una especificación en prosa equivalente, porque las desviaciones se detectan y se corrigen. |
| Hipótesis nula | El número de desviaciones por ejecución no difiere entre formas de especificación. |
| Variable primaria | M16, desviaciones por ejecución, contadas con un oráculo retenido y con revisión humana ciega al brazo. |
| Brazos | A: prosa. B: SceneSpec sin herramientas. C: SceneSpec y arnés de conformidad ejecutable por el agente. H3 compara C con A; B separa el efecto del formato del efecto del bucle de comprobación. |
| Δ | Razón de tasas C/A ≤ 0,70. |
| Apoyada | Razón estimada ≤ 0,70 e IC 95 % < 1, replicado en al menos dos modelos o versiones. |
| Rechazada | Límite inferior del IC 95 % de la razón > 0,70. |
| Sin veredicto | Todos los brazos con cero desviaciones: la tarea no discrimina. |
| Información obligatoria | M17 (coste por ejecución) y tasa de tareas completadas. |

La unidad de observación es el agente, no el usuario. El resultado es válido para los modelos y versiones evaluados.

### H4 — Coste

| Elemento | Definición |
|---|---|
| Enunciado | El coste adicional de escribir y mantener SceneSpec se compensa con menos defectos de handoff y menos retrabajo. |
| Hipótesis nula | El esfuerzo total hasta un flujo aceptado no es menor ni equivalente con StoryDD; los defectos de handoff no disminuyen. |
| Variables primarias | Esfuerzo total en horas-persona hasta superar un mismo criterio de aceptación, incluida una petición de cambio posterior (M12 y retrabajo); M13. |
| Márgenes | Esfuerzo: razón StoryDD/control con límite superior del IC 90 % < 1,10. Defectos: razón StoryDD/control ≤ 0,75 con IC 95 % < 1. |
| Apoyada | Se cumplen ambas condiciones. |
| Rechazada | Límite inferior del IC 90 % de la razón de esfuerzo > 1,10; o razón de esfuerzo > 1,00 sin reducción de defectos (límite inferior del IC 95 % de la razón de defectos > 0,75). |
| Alcance | Producción inicial y un cambio. El coste de mantenimiento a meses queda fuera; se observa en proyectos reales con `templates/project-scorecard.md`, como evidencia observacional. |

## 3. Estudios escalonados

| Estudio | Pregunta | Diseño | Unidad de análisis | Hipótesis |
|---|---|---|---|---|
| **0. Viabilidad** | ¿Es ejecutable el protocolo? | Ensayo a escala reducida de los estudios 1–3 | — | Ninguna |
| **1. Equipos de diseño** | ¿Qué entregan los equipos? | Entre sujetos, asignación aleatoria estratificada | Equipo | H1, H4 (parcial) |
| **2. Usuarios** | ¿Qué experimentan los usuarios? | Intra-sujeto, contrabalanceado (cuadrado latino variante × caso × orden) | Participante × tarea | H2 |
| **3. Agentes de IA** | ¿Cuánto se desvía la implementación final? | Automatizado, tres brazos, N repeticiones por brazo, tarea y modelo | Ejecución | H3, H4 (parcial) |

El Estudio 0 precede a los demás. Los estudios 1, 2 y 3 son independientes entre sí, salvo que los estímulos del Estudio 2 se tomen de las especificaciones del Estudio 1 (§5).

### Estudio 0 — Viabilidad

Propósito: depurar materiales, tiempos, rúbricas e inyección de fallos, y estimar la varianza de cada medida para el análisis de potencia. Sus datos no se usan para aceptar ni rechazar ninguna hipótesis y se registran como tales en la hoja de resultados.

Criterios de salida, todos necesarios:

1. Los fallos inyectados se disparan de forma fiable.
2. κ ≥ 0,70 en rúbricas y sondas tras ajustar el libro de códigos.
3. La sesión cabe en el tiempo previsto.
4. Las dos variantes de prototipo superan la comprobación de equivalencia (§5).
5. Se dispone de estimaciones de dispersión para calcular la muestra.

Solo en este estudio pueden emplearse usuarios simulados con LLM (§9).

### Estudio 1 — Comparación de equipos de diseño

- **Enunciado:** idéntico para ambas condiciones (`experiment-scripts.md`, B.1). Un flujo seleccionado según §4, con servicio simulado y contrato de respuestas.
- **Condiciones:** StoryDD (escenas → SceneSpec → validador → prototipo) frente a UX convencional (wireflows, historias y criterios → prototipo).
- **Tiempo:** igual y fijo: 90 min de formación, 6 h de trabajo y 1 h una semana después para aplicar una petición de cambio.
- **Formación:** misma duración en ambas condiciones. El grupo convencional recibe un repaso de su propia práctica.
- **Recursos:** mismo kit de partida (biblioteca de componentes, servicio simulado, asistente de IA de programación).
- **Entregables:** especificación en el formato de la condición, prototipo funcional sobre el kit y registro de tiempo por actividad.
- **Evaluación:** ciega, sobre el prototipo en ejecución, con el catálogo de referencia.
- **Comprobación de manipulación:** en StoryDD, el SceneSpec entregado pasa el validador (M15b); en el control, existen wireflow y criterios. Los equipos que no aplicaron su método se analizan por intención de tratar y se informan aparte.
- **Fase de cambio (H4):** una semana después cada equipo recibe la misma petición de cambio. Se miden el tiempo y los defectos introducidos (M11).
- **Handoff (H4):** un equipo de implementación independiente recibe cada especificación y registra cada pregunta, ambigüedad, contradicción u omisión (M13).
- **Brazo adicional opcional:** control convencional con una lista de comprobación de estados problemáticos de una página. Aísla el efecto de una lista de comprobación del efecto del método. Si se omite, se declara.

### Estudio 2 — Comparación con usuarios

- **Estímulos:** prototipos equivalentes de dos casos, en dos variantes cada uno (derivada de StoryDD y derivada de especificación convencional). Caso A: selección de emplazamiento (`site-selection`). Caso B: un segundo flujo seleccionado según §4.
- **Diseño:** cada participante usa un caso en una variante y el otro caso en la otra. Cuatro celdas (variante × caso × orden), asignadas al azar en bloques de 4. Ningún participante repite caso.
- **Tareas:** por caso, una tarea sin fallos, cronometrada y sin interrupciones, y varias tareas con una situación problemática inyectada; tres de ellas llevan sonda de comprensión (`experiment-scripts.md`, A).
- **Enmascaramiento:** las variantes se presentan como «Aplicación 1» y «Aplicación 2». El participante no conoce el objeto de la comparación hasta el cierre.
- **Moderación:** guion literal; moderador independiente de los autores del método (§8).

### Estudio 3 — Deriva con agentes de IA

- **Unidad:** una ejecución es una sesión nueva del agente, sin memoria de otras, que implementa un flujo sobre el kit y después aplica una secuencia fija de cambios.
- **Brazos:** A, especificación en prosa. B, SceneSpec (YAML y leyenda del formato), sin herramientas. C, SceneSpec, leyenda y permiso para ejecutar el arnés de conformidad (`tools/conformance/cli.mjs`) y las órdenes `mermaid` y `paths` sobre su propia interfaz.
- **Factores:** brazo (3) × tarea (≥ 3 flujos) × modelo (≥ 2, de distinta capacidad).
- **Interfaz de observación:** los tres brazos reciben el contrato de conformidad completo de `spec/conformance-contract.md`. Es condición de medida para todos los brazos; lo que distingue a C es la ejecución del arnés.
- **Prosa del brazo A:** la redacta una persona que no ha visto el SceneSpec, a partir del mismo enunciado. Un segundo revisor compara prosa y SceneSpec cláusula a cláusula y publica las diferencias, que no se corrigen y entran en el análisis como covariable. El diseño no separa formato de completitud entre A y C.
- **Tareas:** flujos con varias escenas y ambigüedad real en el enunciado, seguidos de cambios sucesivos sobre la implementación existente (añadir un estado, cambiar una transición).
- **Control:** misma configuración, mismos límites de iteraciones, tokens y tiempo, misma instrucción de tarea. Se fijan y publican la versión exacta de cada modelo y la fecha.
- **Medida:** arnés con el plan derivado, oráculo retenido y revisión ciega de lo que el arnés no observa, tras la implementación inicial y tras cada cambio (`experiment-scripts.md`, C).
- **Límite de la medida automática:** el arnés solo observa estados, eventos, mensajes y controles declarados. Los campos añadidos, los datos y reglas no especificados y los atajos de teclado se registran únicamente en la revisión ciega.
- **Material público:** `spec/examples/site-selection.scenespec.yaml` es público y un agente puede haberlo leído. Si se usa como tarea, la hoja de resultados lo declara y sus resultados se informan aparte.

## 4. Criterios de selección de tareas

1. Las tareas las elige una persona independiente de los autores del método, de una lista preregistrada, o se sortean.
2. El flujo del Estudio 1 no es el caso de referencia del repositorio; puede ser un flujo proporcionado por una organización participante.
3. Se incluye al menos un flujo desfavorable a priori: tarea recurrente de usuario experto o flujo de 1–2 escenas, para los que `method/01-definition.md` recomienda StoryDD Lite. Sus resultados se informan aparte.
4. Cada tarea tiene un criterio de éxito observable, definido antes de la sesión.
5. Los fallos inyectados proceden del contrato del servicio simulado, no del SceneSpec, y son los mismos para ambas variantes.
6. Se incluye siempre una tarea de camino feliz sin interrupciones para medir eficiencia.
7. El dominio no exige conocimiento que la muestra no tenga.

## 5. Equivalencia de condiciones

| Aspecto | Regla |
|---|---|
| Funcionalidad | Mismas funciones y mismo contrato de servicio simulado en ambas variantes. |
| Datos | Mismos datos sintéticos, latencias y fallos inyectados, controlados por la misma configuración. |
| Fidelidad visual | Misma biblioteca de componentes, tipografía, color y densidad. |
| Animaciones | Ninguna animación diferencial (Tversky et al., 2002). |
| Textos | Los mensajes son producto de cada método y no se igualan. Se igualan idioma, tono y terminología de dominio. |
| Lo no especificado | Regla única preregistrada: se implementa lo especificado; lo que la especificación omite se resuelve con el comportamiento por defecto de la biblioteca compartida. Implementa un tercero que no conoce las hipótesis. |
| Esfuerzo de diseño | Mismo tiempo disponible en ambas condiciones (Estudio 1). |
| Procedencia de los estímulos del Estudio 2 | Tres especificaciones por condición elegidas al azar entre las del Estudio 1. Mínimo: una por condición, elegida por regla preregistrada (la mediana en la variable de H1), declarado como limitación. |
| Comprobación | Antes del estudio, dos personas independientes recorren ambas variantes con una lista de equivalencia (funciones, datos, estilo, movimiento). Las diferencias no atribuibles a la especificación se corrigen. |

## 6. Participantes y reclutamiento

| Estudio | Perfil | Exclusiones | Reclutamiento |
|---|---|---|---|
| 1 | Equipos de 2–3 profesionales, con al menos un perfil de diseño de interacción y uno de front-end; ≥ 2 años de experiencia. | Autores de StoryDD, miembros de su organización, usuarios previos de SceneSpec. | Convocatoria abierta a empresas y comunidades profesionales; asignación aleatoria estratificada por experiencia; compensación igual en ambas condiciones. |
| 2 | Adultos con el perfil del protagonista de cada caso. En `site-selection`: personas que toman decisiones de localización sin ser especialistas en SIG. Si se sustituye por público general, se declara como límite de validez externa. | Profesionales de UX o desarrollo; participantes del Estudio 1; personas vinculadas a los autores. | Panel o agencia independiente; cuotas de edad y competencia digital. |
| 2 (submuestra) | Entre 6 y 8 usuarios de teclado exclusivo, lector de pantalla o ampliación. | — | A través de asociaciones. Análisis descriptivo, no inferencial. |
| 3 | Sin participantes humanos. Revisores ciegos: 2 personas con experiencia en front-end, independientes de los autores. | — | — |

Los estudiantes son admisibles en el Estudio 0. En un estudio confirmatorio su participación se declara como límite de validez externa.

## 7. Tamaño muestral

El tamaño muestral de cada estudio confirmatorio se fija mediante análisis de potencia antes de la recogida, con la dispersión estimada en el Estudio 0, para la variable primaria real de cada hipótesis (proporciones y recuentos) y, en H2, para el contraste de no inferioridad. El cálculo y su justificación constan en el preregistro.

Los modelos de descubrimiento de problemas de usabilidad con muestras pequeñas (Nielsen y Landauer, 1993; Faulkner, 2003) dimensionan la detección de problemas y son aplicables al Estudio 0. No dimensionan la comparación entre condiciones.

Si el tamaño necesario no es alcanzable, el estudio se declara exploratorio y no emite veredicto.

## 8. Protocolo moderado (Estudio 2)

Sesión individual de 90 minutos como máximo, presencial o remota con pantalla compartida. Secuencia: bienvenida y consentimiento → cuestionario de perfil → instrucciones → caso 1 (tarea sin fallos, tareas con fallo y sondas, recuerdo y cuestionarios) → pausa → caso 2 → entrevista de cierre. La duración de cada bloque se fija en el Estudio 0; si la sesión supera los 90 minutos, se reducen tareas antes del preregistro.

Reglas:

- El moderador lee el guion literal y no presta ayuda. Ante una petición de ayuda responde con la frase prevista.
- No se pide pensar en voz alta durante la tarea cronometrada. Se permite en las tareas con fallo.
- Las sondas de comprensión se hacen con la pantalla oculta, en puntos fijados de antemano, y nunca en la tarea cronometrada.
- Un observador distinto del moderador rellena la hoja de registro.
- Se graban pantalla y audio solo con consentimiento específico. No se graba el rostro.
- Criterios de parada por tarea: éxito, abandono declarado o tiempo máximo preregistrado.

## 9. Regla sobre usuarios simulados con LLM

Los usuarios simulados con LLM se admiten únicamente en el Estudio 0, para comprobar que las tareas se entienden, que los fallos se disparan, que el registro captura lo previsto y que el análisis funciona de extremo a extremo. No constituyen evidencia de usabilidad, comprensión, accesibilidad ni preferencia. En la hoja de resultados se registran como «simulada (no cuenta)». No se simulan usuarios con discapacidad en ningún caso.

Fundamento: los datos sintéticos presentan menor diversidad que los humanos (Hämäläinen, Tavast y Kunnari, 2023); la sustitución de participantes entra en conflicto con los fines de representación e inclusión de la investigación con personas (Agnew et al., 2024); y las simulaciones comprimen la varianza y no predicen el comportamiento individual (Park et al., 2024; Chen, Zhu y Zheng, 2026). Lu et al. (2025) las orientan a la iteración del diseño del estudio.

## 10. Ética y protección de datos

Los estudios 0, 1 y 2 requieren consentimiento informado de cada participante, aprobación del comité de ética o del órgano equivalente de la entidad ejecutora y cumplimiento de la normativa de protección de datos aplicable. Requisitos del protocolo:

| Aspecto | Requisito |
|---|---|
| Consentimiento | Explícito, informado y por escrito. La grabación y el registro de datos sobre tecnologías de apoyo requieren consentimiento específico y separado. |
| Minimización | Solo los datos necesarios para las hipótesis: perfil en rangos, eventos de interacción, respuestas, audio y pantalla. Sin nombre en los datos de análisis, sin rostro, sin dirección IP. Los prototipos usan datos sintéticos. |
| Seudonimización | Código de participante desde el inicio. La tabla de identidades se guarda aparte, cifrada y con acceso restringido. |
| Anonimización | Las transcripciones se depuran de datos identificables antes del análisis. Solo se publican datos anonimizados; las grabaciones no se publican. El riesgo de reidentificación se revisa antes de publicar. |
| Retención | Los plazos de destrucción de grabaciones y de la tabla de identidades se fijan en el preregistro. |
| Retirada | El participante puede abandonar la sesión sin dar motivo y sin perder la compensación, y retirar su consentimiento después mientras exista la tabla de identidades. |
| Compensación | Igual en todas las condiciones y no condicionada al rendimiento. |
| Equipos profesionales | Los resultados se publican por código de equipo y no se comunican a los empleadores. |
| Bienestar | El guion indica que se evalúa la aplicación y no al participante. El moderador puede detener una tarea. |
| Omisión informativa | El origen de cada variante se revela en el cierre, donde se ofrece la retirada de los datos. |
| Tratamiento por terceros | Los servicios externos de grabación, transcripción o panel operan bajo contrato de tratamiento. No se envían grabaciones ni transcripciones identificables a servicios de IA. |

El Estudio 3 no trata datos personales. Los revisores ciegos firman una declaración de conflicto de intereses.

## 11. Plan de análisis

**Descriptiva.** Para cada medida y condición: n, tendencia central, dispersión y estimación del efecto con IC del 95 % (90 % bilateral en los contrastes de no inferioridad). Se publican los datos por unidad. El valor p acompaña al intervalo y no lo sustituye.

| Hipótesis | Variable | Análisis |
|---|---|---|
| H1 | Proporción de situaciones sin tratar por equipo | Diferencia de medias con IC por bootstrap; contraste por permutación o Mann-Whitney; modelo binomial con sobredispersión como análisis de sensibilidad, con experiencia como covariable. |
| H2 (a) | Recuperación (binaria por tarea) | Regresión logística de efectos mixtos: variante, caso y orden fijos; participante y tarea aleatorios. Diferencia marginal en puntos porcentuales con IC. |
| H2 (b) | Sondas correctas | Mismo modelo sobre respuestas individuales. |
| H2 (c) | Tiempo en camino feliz | Modelo lineal mixto sobre el logaritmo del tiempo; razón de medias geométricas con IC 90 %. Solo intentos con éxito; el éxito se analiza aparte. |
| H3 | Desviaciones por ejecución | Regresión de recuento (binomial negativa si hay sobredispersión), con tarea y modelo como factores y la diferencia de contenido prosa–SceneSpec como covariable; razón de tasas con IC. |
| H4 | Esfuerzo total; defectos de handoff | Razón de medias geométricas con IC; razón de tasas para defectos. |

**Comparaciones múltiples.** Una variable primaria, o un conjunto que debe cumplirse entero, por hipótesis. Las variables secundarias se corrigen con Holm dentro de cada hipótesis. Todo análisis no preregistrado se etiqueta como exploratorio y no modifica el veredicto.

**Datos faltantes y exclusiones.** Reglas preregistradas: fallo técnico del prototipo, participante fuera de perfil, sesión interrumpida. Se informa del número de unidades excluidas y del motivo, y se repite el análisis con y sin ellas.

**Fiabilidad.** Dos codificadores independientes en rúbricas, sondas y revisión de desviaciones; κ de Cohen informado antes de la conciliación; desacuerdos resueltos por un tercero.

**Análisis cualitativo.** Entrevistas de cierre, verbalizaciones y notas del observador: codificación temática por dos personas, al menos una independiente de los autores, con el libro de códigos del Estudio 0. Se informan los casos contrarios a las hipótesis. El análisis cualitativo no modifica un veredicto.

**Informe.** Se sigue una lista de comprobación de estudios empíricos en ingeniería del software (Kitchenham et al., 2002).

## 12. Preregistro y publicación

1. Antes del primer dato confirmatorio se registran en un repositorio público con sello de tiempo: hipótesis, variables primarias, umbrales, tamaño muestral y su justificación, reglas de exclusión, plan de análisis y criterio de parada.
2. Se publican: el protocolo en su versión congelada, guiones, enunciados, catálogo de referencia, rúbricas, libro de códigos, kit de partida, ambos prototipos, configuración de fallos, especificaciones de los tres brazos del Estudio 3, registros de las ejecuciones del agente, datos anonimizados y código de análisis.
3. Se publican los resultados nulos y los contrarios a las hipótesis.
4. Toda desviación del preregistro se documenta en la hoja de resultados con su motivo.
5. Se declara quién diseñó el método, quién ejecutó el estudio y quién analizó los datos.
6. Un resultado obtenido solo por los autores del método se etiqueta como «pendiente de réplica independiente».

## 13. Qué no puede concluirse

El diseño no permite extraer las conclusiones siguientes, cualquiera que sea el resultado:

- Efectos fuera de las tareas, los participantes y el comparador evaluados, ni en dominios no incluidos: manipulación libre, tareas expertas recurrentes, flujos concurrentes (SceneSpec 0.2 no los modela).
- Adopción o mantenimiento del método a lo largo del tiempo (Greenberg y Buxton, 2008).
- Accesibilidad de un prototipo a partir de axe-core o de la submuestra de 6–8 usuarios de tecnologías de apoyo.
- Experiencia de usuario a partir de las medidas automáticas del repositorio, que miden coherencia entre artefactos (`metrics.md`, §2).
- Contribución separada de las escenas, del contrato y del validador: el diseño no las aísla.
- Validez del resultado del Estudio 3 para otros modelos, versiones o agentes, ni ausencia de comportamiento añadido en una implementación conforme.
- Coste de mantenimiento a largo plazo (H4).
- Cualquier afirmación basada en usuarios simulados.

Un resultado negativo con muestra insuficiente es «no concluyente». Una hipótesis solo se rechaza cuando el intervalo excluye el efecto mínimo de interés.
