# 7. Roles y gobierno

## Roles en un equipo

StoryDD no define puestos nuevos. Reparte responsabilidades entre los existentes. En un equipo pequeño una persona cubre varios roles; ninguno puede quedar sin responsable.

| Rol | Es responsable de | Aprueba | No decide solo |
|---|---|---|---|
| **Producto** | El Story Brief; las exclusiones; la prioridad de los requisitos. | El contrato antes de construir; todo cambio que relaje el contrato. | Cómo se resuelve la interacción. |
| **Investigación de usuarios** | La evidencia del brief; los estudios de «Aprender»; los criterios `method: people`. | Que algo pueda declararse comprobado con usuarios. | Qué se construye. |
| **Diseño de experiencia** | Las escenas, sus fronteras y sus mensajes; la interfaz. | El guion antes de formalizar. | Reglas de negocio; permisos. |
| **Ingeniería** | La formalización, junto con diseño; la implementación; la lógica de negocio que el contrato nombra. | La viabilidad de cada espera y cada fallo. | Cambiar comportamiento sin cambiar el contrato. |
| **QA** | La conformidad; la lectura cruzada del guion; los criterios `automatic`. | Que la implementación cumple el contrato. | La calidad de la experiencia (corresponde a investigación). |
| **Accesibilidad** | La revisión con tecnologías de apoyo; `accessibility` de cada escena. | Que la revisión humana se ha realizado. | — |
| **Agentes de IA** | Lo que se les delegue según `ai/workflow.md`. | Nada. | Necesidad del usuario, reglas de negocio, aprobación del contrato, validación con usuarios, publicación. |

### Quién toca qué

| Artefacto | Escribe | Revisa | Consumidor |
|---|---|---|---|
| Story Brief | Producto e investigación | Diseño, ingeniería | Todo el equipo |
| Scene Cards | Diseño | Producto, QA (lectura cruzada) | Quien formaliza |
| SceneSpec | Diseño e ingeniería (o agente, bajo revisión) | Producto | Validador, generadores, implementación |
| Derivados (máquina, diagrama, Gherkin, plan, trazabilidad) | Nadie: se generan | — | Implementación, QA, producto |
| Implementación | Ingeniería (o agente) | Diseño | Usuarios |
| Informe de conformidad | Integración continua | QA | Quien decide la publicación |
| Hallazgos con usuarios | Investigación | Producto, diseño | El siguiente brief |

## Gobierno del contrato en un proyecto

1. **Una fuente de verdad.** El comportamiento acordado está en el SceneSpec. Lo que no figura en él no está acordado. Los derivados no se editan a mano.
2. **Mismo cambio, misma revisión.** Un cambio de comportamiento modifica contrato, derivados y pruebas en la misma revisión de código. La revisión muestra el diagrama anterior y el posterior.
3. **Relajar requiere aprobación.** Eliminar un criterio, un estado de error o una recuperación, o cambiar el tipo de un estado para eliminar un error del validador, requiere la aprobación de producto. Endurecer el contrato no la requiere.

### Clases de cambio

| Cambio | Ejemplo | Quién aprueba |
|---|---|---|
| **Aclaración** | Reformular un mensaje; corregir una descripción. | Revisión de código ordinaria. |
| **Ampliación** | Nueva transición, nuevo estado de error, nuevo criterio. | Diseño e ingeniería. |
| **Cambio de comportamiento** | Una transición cambia de destino; una guarda cambia de clase. | Producto. |
| **Relajación** | Se elimina un criterio, una recuperación o un requisito. | Producto, con motivo registrado. |

## Gobierno del método y de SceneSpec

- **Madurez declarada.** Método: versión 1.0 candidata. SceneSpec: 0.2, experimental. Ninguno de los dos es un estándar.
- **Núcleo y extensiones.** El núcleo normativo comprende los siete requisitos de `08-quality-gates.md` y SceneSpec. Dirección visual, patrones, uso de IA e interfaz adaptativa son extensiones.
- **Versionado.** SceneSpec usa versiones semánticas. Antes de 1.0, una versión menor puede romper compatibilidad y debe incluir guía de migración (`spec/specification.md`). El método se versiona por separado.
- **Decisiones.** Los cambios de la especificación se proponen como ADR en `spec/decisions/`. Cada decisión indica las alternativas descartadas.
- **Criterio para cambiar el método.** Una práctica se incorpora o se retira en función de evidencia obtenida según `validation/research-protocol.md`. Las opiniones no constituyen evidencia.
