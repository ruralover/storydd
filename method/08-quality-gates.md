# 8. Requisitos normativos y puertas de calidad

## Los siete requisitos normativos

Un flujo sigue StoryDD si cumple estos siete requisitos. El resto del método es recomendación.

| # | Requisito | Evidencia de cumplimiento | Lite | Full |
|---|---|---|---|---|
| **N1** | **Brief con evidencia etiquetada.** Protagonista, contexto, problema y desenlace escritos; cada afirmación marcada como evidencia o supuesto. | Secciones `brief` y `evidence` del SceneSpec. | Cinco líneas; pueden ser todo supuestos, declarados. | Al menos una fuente que no sea supuesto. |
| **N2** | **Escenas con propósito, leídas en cruzado y con sus estados problemáticos tratados.** | Validador sin errores (E001–E020) y avisos revisados; huecos de la lectura cruzada anotados (hoja de resultados o lista junto al contrato). | Lectura cruzada en una segunda pasada, que puede hacer el mismo autor. | Lectura cruzada por otra persona. |
| **N3** | **Criterios de aceptación coherentes con el modelo.** Al menos uno por requisito. | Reglas E012 y E013 sin errores. | Igual. | Igual. |
| **N4** | **Conformidad comprobada antes de entregar y cada vez que cambie.** La implementación se ha recorrido con el plan derivado del contrato. | Informe de conformidad (arnés `tools/conformance/`, según `spec/conformance-contract.md`). | Un recorrido, manual o con el arnés, antes de publicar. | Arnés en integración continua, para detectar los cambios posteriores que rompen lo acordado. |
| **N5** | **Accesibilidad declarada y revisada por un revisor humano.** | `accessibility` en cada escena; registro de la revisión con teclado y lector de pantalla. | Recorrido con teclado. | Teclado, lector de pantalla y axe-core en todos los estados. |
| **N6** | **Frontera de autoridad respetada.** Las reglas críticas son `business` y se implementan y prueban fuera del contrato. | Esquema y E018 sin errores; pruebas propias de la lógica de negocio. | Igual. | Igual. |
| **N7** | **La evidencia con usuarios se registra aparte y no se sustituye.** Los criterios `method: people` tienen resultado, o el riesgo está aceptado por escrito. Las simulaciones no cuentan. | Hoja de resultados (`templates/project-scorecard.md`). | Una sesión, o riesgo aceptado. | Estudio con usuarios representativos. |

Un equipo puede aplicar partes de StoryDD sin cumplir los siete requisitos. En ese caso declara qué partes aplica y no afirma que el flujo sigue StoryDD.

## Puertas de calidad por actividad

Cada puerta es una lista de comprobaciones. **A** = automática (orden indicada); **R** = revisión humana.

### Puerta 1 · Tras Encuadrar

- [ ] **R** Un lector ajeno al equipo puede decir, a partir del brief, qué intenta el usuario y qué queda fuera.
- [ ] **R** El desenlace describe algo que el usuario puede hacer o decidir.
- [ ] **R** Cada supuesto está marcado como tal.
- [ ] **R** Los requisitos se refieren al usuario, no al sistema.

### Puerta 2 · Tras Guionizar

- [ ] **R** Cada escena supera el criterio de frontera («¿ha cambiado la pregunta?»).
- [ ] **R** Cada escena que se va a construir responde a: éxito, error, espera, vacío, datos incompletos, sin permiso.
- [ ] **R** Se ha hecho la lectura cruzada.
- [ ] **R** Existe un camino corto para quien ya sabe lo que quiere.
- [ ] **R** Ninguna escena lleva el nombre de una pantalla, un componente o un nivel de zoom.
- [ ] **R** Cada decisión que abre caminos tiene escrita su diferencia observable, y las dos opciones se han recorrido desde el mismo punto de partida. *(Recomendación; no es requisito normativo.)*
- [ ] **R** Ninguna decisión muestra un plazo o una escasez que no sean reales.

### Puerta 3 · Tras Formalizar

- [ ] **A** `node tools/scenespec/cli.mjs validate <archivo>` sin errores.
- [ ] **R** Cada aviso (W1xx) está revisado y aceptado o corregido.
- [ ] **R** Ninguna regla crítica está en una guarda `ux`.
- [ ] **R** Cada retorno con `resume: last` del que dependan datos tiene un criterio que indica qué debe reaparecer.
- [ ] **R** Producto ha recorrido el guion ejecutable (en Lite, al menos el diagrama generado), incluidos los fallos, y aprueba.
- [ ] **A** El plan de pruebas cubre todas las transiciones (`paths`: `coverage.uncovered` vacío).

### Puerta 4 · Tras Construir y comprobar

Esta lista corresponde a StoryDD Full. En Lite, las comprobaciones automáticas de conformidad y axe-core pueden sustituirse por la ejecución manual de cada recorrido del plan y un recorrido con teclado, anotados (requisito N4 y lista mínima).

- [ ] **A** Pruebas de conformidad (`node tools/conformance/cli.mjs --spec <archivo> --url <url>`): todos los recorridos pasan y no hay hallazgos de severidad error.
- [ ] **A** axe-core sin infracciones en todos los estados alcanzables.
- [ ] **A** Pruebas de los criterios observacionales `automatic`.
- [ ] **A** `trace`: ningún requisito sin criterio; ningún enlace a componente o prueba roto.
- [ ] **A** Pruebas propias de la lógica de negocio.
- [ ] **R** No hay controles ni estados en la interfaz que el contrato no describa.
- [ ] **R** Contrato, derivados y pruebas han cambiado en la misma revisión.

### Puerta 5 · Tras Aprender

- [ ] **R** Las tareas incluían fallos, no solo el camino principal.
- [ ] **R** Si hay decisiones que abren caminos, se hizo la prueba de lectura: antes de actuar el usuario dijo qué elegía y después señaló dónde se veía la consecuencia. *(Recomendación.)*
- [ ] **R** Revisión con teclado y lector de pantalla hecha y registrada.
- [ ] **R** Cada criterio `method: people` tiene resultado.
- [ ] **R** Los supuestos del brief contrastados se han actualizado.
- [ ] **R** La hoja de resultados indica el tipo de evidencia (usuarios reales, automática o simulada; la simulada no cuenta).

## Qué demuestra cada tipo de comprobación

| Comprobación | Demuestra | No demuestra |
|---|---|---|
| Validador | Que el contrato es coherente y cumple los invariantes E001–E020. | La calidad del diseño. |
| Criterios contra el modelo | Que lo acordado y lo modelado coinciden. | Que lo acordado sea lo correcto. |
| Conformidad | Que la implementación se comporta según el contrato en lo que pasa por estados, eventos, mensajes y campos declarados (`inputs`). | La utilidad; la ausencia de comportamiento añadido fuera de esos elementos (datos, validaciones, atajos de teclado, lo que se conserva al volver). Si la interfaz se generó copiando las transiciones del contrato, verifica la copia y no el diseño. |
| axe-core | La ausencia de los problemas de accesibilidad que la herramienta detecta. | Conformidad con WCAG; usabilidad con tecnologías de apoyo. |
| Estudio con usuarios | El resultado de esos usuarios con ese prototipo en esas tareas. | Resultados generalizables a otros usuarios, tareas o productos. |

## Lista mínima para StoryDD Lite

1. Brief de cinco líneas: quién, dónde, problema, desenlace, exclusiones. Puede escribirse en el bloque `brief:` del contrato, sin documento aparte.
2. Una Scene Card por escena (máximo tres), de pocas líneas, y una segunda lectura en el papel de sistema que falla. Lite admite flujos con esperas y fallos; limita su tamaño.
3. SceneSpec a partir de la plantilla; validador sin errores y avisos revisados. `node tools/scenespec/cli.mjs criteria <archivo>` propone los criterios que falten.
4. Diagrama generado; recorrido con otra persona, sobre el diagrama o sobre el guion ejecutable (`npm run play -- <archivo>`).
5. Implementación.
6. Ejecución manual de cada recorrido del plan generado, con el resultado anotado.
7. Recorrido con teclado.
8. Una sesión con un usuario, o riesgo aceptado por escrito.
