# 1. Definición, alcance y aplicabilidad

Versión del método: 1.0 candidata. Versión del formato SceneSpec: 0.2.

## Definición

**Storytelling-Driven Design (StoryDD)** es un método para diseñar y construir flujos de software interactivo. Consta de cuatro elementos:

1. El recorrido del usuario se describe como **escenas**, tramos con un único avance, según la práctica de Scenario-Based Design.
2. Las escenas que se van a construir se expresan en un **contrato declarativo** (SceneSpec) que nombra estados, eventos, esperas, fallos, recuperaciones y criterios de aceptación.
3. Un validador **comprueba** el contrato antes de que exista código (esperas sin salida, errores sin recuperación, criterios que contradicen el modelo) y los generadores **derivan** de él la máquina de estados, el diagrama y las pruebas de conformidad de la implementación.
4. Lo que el contrato no puede comprobar (comprensión, utilidad, accesibilidad con tecnologías de apoyo) se estudia **con usuarios** y se registra por separado.

StoryDD combina Scenario-Based Design con un contrato de statechart comprobable por máquina. No es una teoría de interfaces narrativas ni un generador de interfaces.

## Qué problema resuelve

El método se dirige a cuatro defectos y asocia una comprobación a cada uno.

| Defecto | Cómo aparece | Mecanismo | Comprobación |
|---|---|---|---|
| **Prototipos de camino feliz** | La maqueta muestra el éxito; la espera, el fallo y el vacío se resuelven al programar. | Cada estado tiene un tipo (`waiting`, `error`, `empty`…) y cada tipo impone obligaciones. | Invariantes E008–E011 del validador. |
| **Callejones sin salida** | El usuario queda retenido en una espera o en un error. | Toda escena de un recorrido con varias exige salida voluntaria; toda espera, salida para el usuario; todo estado, camino a un desenlace. | E007, E010, E015, E019. |
| **Criterios que no describen lo construido** | El comportamiento acordado y el del modelo o el código difieren. | Los criterios Given/When/Then se ejecutan contra el modelo y la implementación se prueba contra los recorridos derivados. | E013 y pruebas de conformidad. |
| **Deriva al generar con IA** | El agente añade o cambia comportamiento no acordado. | El contrato es la fuente de verdad. Las pruebas generadas fallan cuando la interfaz se aparta en estados, eventos, mensajes o campos declarados. | Pruebas de conformidad en integración continua. El arnés no observa lo que no pasa por esos elementos (datos, validaciones, atajos de teclado). |

### Relación con técnicas existentes

Storyboards, wireflows, statecharts, Gherkin y especificaciones en prosa para agentes cubren partes del problema por separado. Los storyboards y wireflows no son ejecutables. Un statechart no distingue una espera sin salida ni registra qué requisito justifica un estado. El Gherkin escrito a mano se desincroniza del modelo. Una especificación en prosa no sirve de oráculo de prueba. StoryDD aporta el enlace comprobable entre esas piezas, no las piezas. El detalle está en `method/04-novelty-and-limits.md`.

## Supuestos

- El flujo tiene estructura: estados distinguibles y transiciones definidas.
- Algún miembro del equipo lee y edita YAML, o lo hace un agente bajo revisión.
- La implementación expone la escena y el estado actuales (basta un atributo en el DOM).
- La lógica de negocio reside fuera de la especificación y responde con eventos.

## Límites declarados

- **No genera interfaces.** La especificación establece qué debe ser posible y qué debe comunicarse, no la presentación.
- **No valida la utilidad.** La coherencia del contrato no implica que el producto sirva al usuario.
- **No sustituye la investigación con usuarios** ni la revisión de accesibilidad con tecnologías de apoyo.
- **No modela concurrencia.** SceneSpec 0.2 describe un recorrido a la vez y no admite regiones paralelas.
- **Tiene coste de mantenimiento.** El contrato debe escribirse y actualizarse con cada cambio de comportamiento.

## Cuándo usar StoryDD completo, StoryDD Lite o nada

| Situación | Recomendación | Motivo |
|---|---|---|
| Contenido estático, páginas informativas | No usar | No hay estados que contratar. |
| CRUD de administración generado por un framework | No usar | El framework fija el comportamiento; el contrato lo duplicaría. |
| Herramientas de manipulación libre (editor, hoja de cálculo, lienzo, visor de mapas sin tarea) | No usar en el núcleo; Lite en sus flujos acotados (importar, exportar, compartir, alta) | No hay arco: el usuario compone su propio recorrido. |
| Ideación temprana, sin decisión sobre qué construir | Solo escenas en borrador, sin SceneSpec | Formalizar encarece el cambio cuando el recorrido aún no es estable. |
| Flujo de 1 a 3 escenas (formulario, pago, alta) | **StoryDD Lite** | El contrato es breve y el validador cubre las omisiones habituales. |
| Flujo con esperas, fallos y decisiones costosas; 4 o más escenas | **StoryDD Full** | Concentra estados problemáticos y callejones de mayor coste. |
| Varios equipos o agentes de IA sobre el mismo flujo | **StoryDD Full** | El contrato comprobable sustituye a la coordinación verbal. |
| Tarea recurrente de usuarios expertos | Lite, con las precauciones de «Agencia» | Riesgo de convertir un atajo en un recorrido obligatorio. |

Regla práctica: si en el flujo no puede nombrarse ningún estado de espera o de error, StoryDD no es necesario.

## Agencia: cómo no convertir un producto de trabajo en un recorrido forzado

El grafo de escenas describe lo que puede ocurrir, no un orden obligatorio.

- **Usuarios expertos y tareas recurrentes.** El camino experto es una transición directa por el mismo grafo, con sus guardas, y se especifica como cualquier otra. Si un usuario experto necesita omitir una escena y el contrato no lo permite, el contrato es incorrecto.
- **Navegación libre.** Las transiciones `global` están disponibles desde cualquier estado. En el caso `site-selection`, `GO_CRITERIA` y `GO_EXPLORE` llevan a los criterios o al mapa en cualquier momento.
- **Retorno sin pérdida.** `resume: last` devuelve al usuario al estado en que dejó una escena.
- **Exploración y búsqueda.** Se modelan como un estado interactivo con transiciones sobre sí mismo. Las consultas concretas son lógica de negocio y no se especifican.
- **Atajos de teclado y acciones masivas.** Son otra forma de emitir el mismo evento y se declaran en `accessibility.keyboard`.
- **Interrupciones.** Lo que se conserva al cerrar la sesión lo decide la lógica de negocio. El contrato declara qué datos del contexto deben sobrevivir.
- **Multitarea.** Dos flujos simultáneos son dos documentos SceneSpec. SceneSpec 0.2 no modela su interacción.
- **Permisos.** Un estado `blocked` explica por qué no se puede continuar y ofrece salida. La concesión del permiso es una guarda de negocio.
- **Cargas largas.** Un estado `waiting` debe poder fallar y debe poder abandonarse.

## Qué es normativo

Un flujo sigue StoryDD si cumple los siete requisitos de `method/08-quality-gates.md` (N1–N7). Plantillas, patrones, roles, uso de IA y dirección visual son recomendaciones.
