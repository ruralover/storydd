# Plantilla de hoja de resultados

Plantilla para registrar una ejecución de los estudios definidos en `research-protocol.md`. La hoja de resultados de proyecto, destinada a equipos que aplican el método fuera de un estudio, está en `templates/project-scorecard.md`.

La plantilla se copia a un archivo nuevo (por ejemplo, `validation/records/AAAA-MM-DD-estudio-N.md`) y se rellena la copia. Una hoja no se edita después de emitir el veredicto; las correcciones se añaden al final, con fecha.

Reglas de uso:

1. La sección «Tipo de evidencia» es obligatoria. Los tipos son tres: personas reales, automática y simulada (no cuenta).
2. Los criterios de la sección 5 se copian del preregistro. Sin preregistro, el veredicto solo puede ser «no concluyente (exploratorio)».
3. Los datos del Estudio 0 y los datos simulados no producen veredicto de «apoyada» ni de «rechazada».
4. No se calcula ninguna puntuación global.

---

## Parte A — Hoja de resultados de estudio

### 1. Identificación

| Campo | Valor |
|---|---|
| Identificador del registro | |
| Estudio | ☐ 0 Viabilidad ☐ 1 Equipos ☐ 2 Usuarios ☐ 3 Agentes de IA ☐ Otro: |
| Título breve | |
| Fechas de recogida de datos | |
| Versión del protocolo | |
| Preregistro (enlace y fecha) | ☐ No hubo |
| Versión de StoryDD y de SceneSpec | |
| Responsable del estudio | |
| Quién diseñó / moderó / codificó / analizó | |
| Relación de cada una de esas personas con los autores de StoryDD | |
| Conflictos de intereses declarados | |
| Aprobación ética y revisión de protección de datos (referencia) | ☐ No aplica (sin personas) |

### 2. Tipo de evidencia (obligatorio)

Se marca una casilla por cada conjunto de datos del registro. Los tipos distintos se separan en la sección 4 y no se combinan en un mismo resultado.

| Tipo | Marca | Qué puede sostener |
|---|---|---|
| **Personas reales** | ☐ | Afirmaciones sobre experiencia de uso o sobre el trabajo de equipos, dentro de los límites de la muestra. |
| **Automática** | ☐ | Afirmaciones sobre artefactos o sobre el comportamiento de un agente (coherencia, conformidad, deriva). |
| **Simulada (no cuenta)** | ☐ | Ninguna. Solo depuración del protocolo. No aparece en la sección 5. |

¿Estudio de viabilidad? ☐ Sí (sin veredicto) ☐ No

### 3. Condición y diseño

| Campo | Valor |
|---|---|
| Condiciones o brazos comparados | |
| Comparador (qué hizo exactamente el control) | |
| Diseño | ☐ Entre sujetos ☐ Intra-sujeto contrabalanceado ☐ Repeticiones automatizadas ☐ Sin comparador |
| Unidad de análisis | ☐ Equipo ☐ Participante × tarea ☐ Ejecución del agente |
| Tareas o flujos, y quién los eligió | |
| ¿Algún flujo es el caso de referencia del repositorio (`site-selection`)? | ☐ Sí (se declara como limitación) ☐ No |
| Asignación a condiciones | ☐ Aleatoria ☐ Aleatoria estratificada por: ☐ No aleatoria (motivo): |
| Enmascaramiento | Participantes: ☐ Evaluadores/codificadores: ☐ Analista: ☐ |
| Comprobación de equivalencia (funciones, datos, fidelidad visual, sin animaciones diferenciales) | ☐ Superada ☐ Con reservas: ☐ No realizada |
| Tiempo y recursos por condición | |
| Estudio 3: agente, identificador exacto del modelo, fecha, límites | |
| Estudio 3: brazos ejecutados | ☐ A prosa ☐ B SceneSpec ☐ C SceneSpec + arnés |
| Estudio 3: quién redactó la prosa y si había visto el SceneSpec | |
| Estudio 3: diferencia de contenido prosa–SceneSpec (lista cláusula a cláusula) | ☐ Cero discrepancias ☐ Discrepancias: |
| Estudio 3: revisión ciega de lo que el arnés no observa (campos, datos, atajos de teclado) | ☐ Hecha ☐ No hecha |

**Muestra**

| Campo | Previsto (preregistro) | Obtenido | Excluido (n y motivo) | Analizado |
|---|---|---|---|---|
| Condición / brazo: | | | | |
| Condición / brazo: | | | | |
| Condición / brazo: | | | | |

Perfil de participantes (en rangos, sin datos identificables):

Abandonos por condición y motivo:

### 4. Datos crudos resumidos

Una fila por medida y condición. Identificadores y clases de métrica según `metrics.md`.

| Métrica (ID) | Clase (`automática` / `requiere personas` / `proxy`) | Condición | n | Estimación | Dispersión | IC (nivel) |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
| | | | | | | |

Efectos estimados:

| Comparación | Medida del efecto (diferencia, razón) | Estimación | IC (nivel) | Análisis usado | ¿Preregistrado? |
|---|---|---|---|---|---|
| | | | | | ☐ Sí ☐ No (exploratorio) |
| | | | | | ☐ Sí ☐ No (exploratorio) |

Fiabilidad entre codificadores (medida, κ antes de conciliar):

Datos faltantes y tratamiento:

Resumen cualitativo (temas, incluidos los casos contrarios a la hipótesis):

Ubicación de los datos anonimizados, materiales y código de análisis:

### 5. Veredicto por hipótesis

Se rellena solo para las hipótesis que el estudio evaluaba, solo si no es el Estudio 0 y solo con evidencia no simulada. El criterio se copia literalmente del preregistro. La regla de decisión es la de `research-protocol.md`, §2.

| Hipótesis | ¿Evaluada? | Criterio preregistrado (umbral y regla, literal) | Resultado observado (estimación e IC) | Veredicto |
|---|---|---|---|---|
| **H1** Completitud del diseño | ☐ | | | ☐ Apoyada ☐ No concluyente ☐ Rechazada |
| **H2** Experiencia del usuario: (a) recuperación | ☐ | | | — |
| H2 (b) comprensión del estado | | | | — |
| H2 (c) no inferioridad en camino feliz (tiempo y éxito) | | | | — |
| H2 — conjunto | | Se exige (a), (b) y (c) | | ☐ Apoyada ☐ No concluyente ☐ Rechazada |
| **H3** Deriva con IA | ☐ | | | ☐ Apoyada ☐ No concluyente ☐ Rechazada |
| H3 — ¿replicado en un segundo modelo o versión? | | | | ☐ Sí ☐ No (como máximo «no concluyente») |
| **H4** Coste: esfuerzo total | ☐ | | | — |
| H4: defectos de handoff | | | | — |
| H4 — conjunto | | | | ☐ Apoyada ☐ No concluyente ☐ Rechazada |

Comprobaciones de no daño (H1: calidad del tratamiento, camino feliz, situaciones no detectables por el validador; H3: coste y tareas completadas):

Alcance del veredicto (tareas, participantes, modelo y fecha a los que se limita):

¿Réplica independiente? ☐ Sí (referencia): ☐ No («pendiente de réplica independiente»)

### 6. Desviaciones del protocolo

| N.º | Qué se había preregistrado | Qué se hizo | Motivo | Cuándo se decidió (antes / después de ver datos) | Efecto probable sobre el resultado |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |

☐ No hubo desviaciones.

Una desviación decidida después de ver los datos que afecte a la variable primaria o al umbral convierte el veredicto de esa hipótesis en «no concluyente».

### 7. Amenazas a la validez observadas

Según `risks-and-threats.md`. Solo las que se materializaron o no pudieron mitigarse.

| Tipo (constructo / interna / externa / conclusión) | Amenaza | Qué ocurrió | Consecuencia para la interpretación |
|---|---|---|---|
| | | | |

### 8. Qué no puede concluirse de este registro

Al menos tres límites concretos.

1.
2.
3.

### 9. Firmas

| Papel | Nombre | Fecha |
|---|---|---|
| Responsable del estudio | | |
| Revisión por una persona independiente de los autores | | |

---

## Parte B — Hoja de resultados de proyecto

Véase `templates/project-scorecard.md`.
