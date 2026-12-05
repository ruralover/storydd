# StoryDD — El método en un documento

Versión 1.0 candidata. Resumen operativo del método; cada sección enlaza con su detalle en `method/` y `spec/`.

Para aplicar el método se usan este documento, [el proceso](method/05-process.md), [el glosario](method/03-glossary.md), [los patrones](method/06-patterns.md), [las puertas de calidad](method/08-quality-gates.md), las plantillas de `templates/`, [la especificación de SceneSpec](spec/specification.md) y [el contrato de conformidad](spec/conformance-contract.md).

## 1. Qué es

StoryDD (Storytelling-Driven Design) es un método para diseñar y construir flujos de software interactivo. Combina tres técnicas y añade una comprobación automática entre ellas.

| Pieza | Procede de | Función |
|---|---|---|
| Recorrido narrado en escenas | Scenario-Based Design | Describe el flujo desde el objetivo del usuario. |
| Contrato de estados (SceneSpec) | Statecharts | Fija el comportamiento de forma precisa y ejecutable. |
| Criterios y pruebas derivados | BDD y pruebas basadas en modelos | Comprueba el modelo y la implementación. |

El elemento propio del método es el enlace verificado entre las tres piezas: tipos de estado con obligaciones, criterios de aceptación comprobados contra el modelo, conformidad de la interfaz derivada del contrato y una frontera explícita entre experiencia y negocio. → [Definición](method/01-definition.md) · [Novedad y límites](method/04-novelty-and-limits.md)

## 2. Cuándo usarlo

- **Aplicación completa:** flujos con esperas, fallos, permisos o decisiones costosas; varios equipos o agentes que construyen el mismo flujo.
- **Lite:** un flujo de una a tres escenas.
- **No aplica:** contenido estático, CRUD generado, herramientas de manipulación libre, ideación temprana.

Criterio práctico: un flujo en el que no se identifica ningún estado de espera ni de error no necesita el método.

## 3. Vocabulario mínimo

- **Arco:** un objetivo del usuario, desde el inicio hasta el desenlace.
- **Escena:** tramo con un único avance. La escena cambia cuando cambia la pregunta que la interfaz ayuda a responder. Una escena no equivale a una pantalla.
- **Estado:** situación del sistema dentro de una escena. Tiene un **tipo** (`interactive`, `waiting`, `empty`, `partial`, `error`, `blocked`, `success`) que le impone obligaciones.
- **Evento:** suceso originado por el usuario o por el sistema.
- **Guarda / acción:** de experiencia (`ux`, definida en el contrato) o de negocio (`business`, solo nombrada).
- **Desenlace:** estado en el que el objetivo está cumplido.

→ [Glosario y criterios de frontera](method/03-glossary.md)

## 4. Principios

| | Principio | Se comprueba con |
|---|---|---|
| P1 | Intención antes que interfaz | Brief obligatorio; todo requisito con criterio. |
| P2 | Cada escena, un avance | Escenas alcanzables y con salida; revisión. |
| P3 | La agencia no se sacrifica | Esperas abandonables; sin trampas ni callejones. |
| P4 | Toda acción y toda espera obtienen respuesta | Mensaje obligatorio; fallo y recuperación obligatorios. |
| P5 | Continuidad | Datos declarados; retorno al último estado. |
| P6 | Accesibilidad desde el guion | Foco y anuncios declarados; axe-core; revisión humana. |
| P7 | Una historia que se puede probar | Criterios contra el modelo; conformidad. |
| P8 | La especificación no decide lo que no le corresponde | Frontera `ux` / `business`. |

→ [Principios](method/02-principles.md)

## 5. Proceso

Cinco actividades en bucle, a dos velocidades.

```mermaid
flowchart LR
  E[1 Encuadrar] --> G[2 Guionizar] --> F[3 Formalizar] --> C[4 Construir y comprobar] --> A[5 Aprender]
  A --> E
  A --> G
  C --> F
  F --> G
```

| Actividad | Produce | Lo consume | Condición para avanzar |
|---|---|---|---|
| **1 Encuadrar** | Story Brief | El equipo | Un tercero entiende qué intenta el usuario y qué queda fuera. |
| **2 Guionizar** | Scene Cards (desechables) | Quien formaliza | Cada escena responde a éxito, espera, error, vacío, datos incompletos y sin permiso. |
| **3 Formalizar** | SceneSpec | Validador, generadores, quien implementa | Validador sin errores; producto recorre el guion ejecutable y aprueba. |
| **4 Construir y comprobar** | Interfaz e informe de pruebas | Quien decide publicar | Conformidad y accesibilidad automática pasan. |
| **5 Aprender** | Hallazgos de las sesiones con usuarios | El siguiente ciclo | Criterios que requieren usuarios resueltos, o riesgo aceptado por escrito. |

Encuadrar y guionizar son actividades rápidas y de baja fidelidad. Solo se formaliza lo que se va a construir. → [Proceso](method/05-process.md) · [Roles](method/07-roles-and-governance.md)

### Cuándo formalizar

El contrato cierra y protege un comportamiento; no sirve para descubrirlo. Se escribe cuando se cumple alguna de estas condiciones:

- el recorrido lleva dos iteraciones sin cambiar;
- el flujo va a entregarse a otro equipo o a un agente;
- hay esperas, fallos o datos guardados cuyo destino no está decidido.

Antes de ese punto bastan la ficha, el boceto y el prototipo. → [Proceso](method/05-process.md)

## 6. Qué es obligatorio

Un flujo sigue StoryDD si cumple siete requisitos:

- **N1** Brief con evidencia etiquetada.
- **N2** Escenas leídas en cruzado y estados problemáticos tratados (validador sin errores).
- **N3** Criterios coherentes con el modelo, al menos uno por requisito.
- **N4** Conformidad comprobada antes de entregar y cada vez que cambie.
- **N5** Accesibilidad declarada y sometida a revisión humana.
- **N6** Reglas críticas fuera del contrato.
- **N7** Evidencia obtenida con usuarios registrada aparte; la simulación no cuenta como tal.

El resto del método es recomendación. → [Puertas de calidad](method/08-quality-gates.md)

## 7. SceneSpec

SceneSpec 0.2 es un formato YAML con esquema JSON, veinte invariantes (E001–E020) y nueve avisos (W101–W109). No describe la interfaz.

La CLI `scenespec` (`tools/scenespec/cli.mjs`) ofrece las órdenes `validate`, `criteria`, `xstate`, `mermaid`, `gherkin`, `paths`, `trace`, `diff` y `rules`. El arnés genérico de conformidad (`tools/conformance/`) comprueba cualquier interfaz que cumpla el [contrato de conformidad](spec/conformance-contract.md). → [Especificación](spec/specification.md) · [Plantilla](templates/scenespec-starter.yaml)

## 8. Patrones

- Explorar → comparar → decidir
- Configurar → confirmar → ejecutar
- Error → comprender → recuperarse
- Espera con salida
- Decisión que abre caminos
- Superficie persistente con niveles
- Operación que puede haberse hecho

El catálogo incluye los antipatrones de diseño y los de aplicación del método. → [Patrones](method/06-patterns.md)

## 9. Con agentes de IA

El contrato es la fuente de verdad y las pruebas derivadas son el oráculo. Los agentes redactan, traducen, implementan y revisan. No deciden necesidades, reglas de negocio ni aprobaciones. → [Flujo](ai/workflow.md) · [Salvaguardas](ai/guardrails.md) · [Prompts](prompts/)

## 10. Caso de referencia

El repositorio incluye un caso completo, selección de emplazamiento (`site-selection`), con datos sintéticos.

| Elemento | Valor |
|---|---|
| Escenas | 5 |
| Transiciones | 49 |
| Recorridos generados | 30 |
| Requisitos | 8 |
| Criterios de aceptación | 21 (AC-S1…AC-S21) |
| Pruebas de contrato (`npm test`) | 61 |
| Pruebas de interfaz en Chromium (`npm run e2e`) | 77, de las cuales 60 de conformidad |

Las 60 pruebas de conformidad ejecutan los 30 recorridos sobre el guion ejecutable y sobre una interfaz escrita a mano. → [Contrato](spec/examples/site-selection.scenespec.yaml) · [Caso y derivados](examples/site-selection/README.md)

## 11. Para empezar

1. [StoryDD explicado](docs/storydd-explicado.md) y la [chuleta](docs/chuleta.md).
2. [Taller de 90 minutos](docs/workshop-90min.md) con un flujo pequeño.
3. [Recorrido de la demostración](docs/demo-walkthrough.md).
4. El [caso de referencia](examples/site-selection/README.md).
