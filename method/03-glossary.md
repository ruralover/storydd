# 3. Glosario y criterios de frontera

Los términos en inglés se conservan cuando son nombres de artefactos o campos de SceneSpec. Los ejemplos proceden del caso de referencia `site-selection` (`spec/examples/site-selection.scenespec.yaml`).

## Términos

| Término | Definición | Criterio para decidir casos dudosos |
|---|---|---|
| **Arco** (*arc*) | Progresión de un objetivo del usuario desde una situación inicial hasta un desenlace útil. | Si cambia el objetivo del usuario, es otro arco. |
| **Escena** (*scene*) | Tramo del recorrido en el que el usuario persigue un único avance (saber, decidir o hacer algo) con un mismo conjunto de información y opciones. | Ver «¿Escena o estado?». |
| **Estado** (*state*) | Situación observable del sistema dentro de una escena: lo que el usuario percibe y puede hacer en ese momento. | Dos situaciones son estados distintos si cambia lo que el usuario puede hacer o lo que se le comunica. |
| **Tipo de estado** (*kind*) | Clase que fija obligaciones: `interactive`, `waiting`, `empty`, `partial`, `error`, `blocked`, `success`. | Ver tabla de tipos. |
| **Evento** (*event*) | Suceso que puede cambiar el estado. Lo origina el usuario (`user`) o el sistema (`system`). | Si lo decide el usuario, es `user`, aunque lo ejecute un botón. |
| **Transición** | Cambio de estado o de escena provocado por un evento, opcionalmente condicionado por una guarda. | — |
| **Guarda** (*guard*) | Condición que habilita una transición. De experiencia (`ux`, evaluable sobre el contexto declarado) o de negocio (`business`, solo nombrada). | Si un error tiene consecuencias legales, económicas o de seguridad, es de negocio. |
| **Acción** (*action*) | Efecto de una transición. Las mismas dos clases que la guarda. | Ídem. |
| **Contexto** | Datos que persisten a lo largo del recorrido, cada uno con una autoridad (`user`, `system`, `business`). | — |
| **Beat** | Lo que el usuario pasa a saber, poder hacer o esperar en un momento de la escena. | Si aparece información nueva sin que cambien las opciones, es un beat, no un estado. |
| **Desenlace** (*resolves*) | Estado en el que el objetivo del arco está cumplido. Puede haber varios y no terminan el recorrido. | — |
| **Recuperación** (*recovery*) | Eventos de usuario que permiten salir de un estado problemático. | La inicia el usuario, no el sistema. |
| **Storyflow** | Grafo completo de escenas, estados y transiciones de un documento. | — |
| **Recorrido** (*path*) | Secuencia concreta de eventos por el storyflow. | Un flujo de usuario clásico es un recorrido; el storyflow los contiene todos. |
| **Story Brief** | Protagonista, contexto, problema, desenlace, restricciones, exclusiones, métricas y evidencia. | — |
| **Scene Card** | Ficha en borrador de una escena, anterior a su formalización. | — |
| **SceneSpec** | Formato declarativo que contiene brief, requisitos y escenas de un storyflow. | — |
| **Superficie** (*surface*) | Parte de la interfaz donde se presenta una escena. Es informativa, no contractual. | — |
| **Decisión que abre caminos** | Elección que cambia lo que el usuario tendrá que hacer para terminar, la regla con la que se evalúa o lo que quedará registrado. | Si elegir A o B no produce ninguna diferencia observable posterior, es una preferencia de presentación. |
| **Alcance** (de una decisión) | Lo que cambia al elegir: lo que se ve, el criterio de evaluación, los pasos disponibles o lo registrado. | El mayor de los que apliquen. |
| **Vigencia** (de una respuesta) | Condición bajo la cual una respuesta ya dada sigue siendo válida y condición que obliga a pedirla de nuevo. | Se vuelve a pedir solo si ha cambiado la información que la sostenía. |
| **Anticipación** | Lo que la interfaz comunica sobre la consecuencia de una acción antes de que el usuario la ejecute. | Distinta del mensaje de estado, que llega después. |
| **Antes y después** | Dos bocetos de una superficie persistente: el instante previo a un cambio y el primero en que se ve su consecuencia. | No es una maqueta; se desecha con la ficha. |
| **Guion ejecutable** | Recorrido del storyflow en el reproductor, sin interfaz diseñada, en el que se emiten manualmente los eventos de usuario y de sistema. | — |
| **Conformidad** | Propiedad de una implementación que, ante los eventos de un recorrido, muestra la escena y el estado que predice la especificación. | — |

## Tipos de estado y sus obligaciones

| Tipo | Significado | Obligaciones que comprueba el validador |
|---|---|---|
| `interactive` | El sistema espera una decisión del usuario. | Salida (E007). |
| `waiting` | El sistema trabaja; el usuario espera. | Mensaje; evento de sistema que la termine (E008); desenlace de fallo (E009); salida para el usuario (E010). |
| `empty` | No hay nada que mostrar. | Mensaje; recuperación (E011). |
| `partial` | Hay resultado, incompleto o con reservas. | Mensaje; recuperación (E011). |
| `error` | Algo ha fallado. | Mensaje; recuperación (E011). |
| `blocked` | El usuario no puede continuar (permiso, regla). | Mensaje que lo explique; recuperación (E011). |
| `success` | Algo ha terminado bien. | Mensaje. |

## Criterios de frontera

### ¿Escena o estado?

El criterio es si ha cambiado la pregunta que la interfaz ayuda a responder.

- Si ha cambiado, es otra escena. Ejemplo: `explore` («¿qué zonas hay?») frente a `evaluate` («¿sirve esta zona?»).
- Si no ha cambiado, pero sí lo que el sistema hace o lo que el usuario puede hacer, es otro estado de la misma escena. Ejemplo: `evaluating` frente a `excluded`.

Criterio complementario: si al entrar el usuario necesita una explicación distinta de qué está haciendo, es otra escena.

### ¿Cuándo una pantalla contiene varias escenas?

Cuando la misma superficie sirve a propósitos sucesivos. En `site-selection` el mapa permanece visible en las cinco escenas (`surface.persistent: [mapa]`); cambian el panel y la pregunta. Una misma superficie puede albergar decisiones de alcance distinto: desplazar el mapa cambia lo que se ve, modificar la superficie mínima cambia el criterio de evaluación y guardar la decisión cambia lo registrado. Un panel de administración con filtro, tabla y detalle puede ser una escena (propósito único: encontrar un registro) o tres, según lo que el usuario resuelva en cada parte.

### ¿Cuándo varios cambios visibles son una sola escena?

Cuando cambia el nivel de detalle y no la pregunta. Descender en un mapa de país a región, provincia y municipio son cambios de encuadre dentro de una escena («¿dónde busco?»). La escena cambia al empezar a evaluar una zona, porque la pregunta pasa a ser «¿sirve esta?». Los niveles intermedios son estados solo si cambia lo que el usuario puede hacer en ellos.

### ¿Cuándo una escena abarca varias pantallas?

Cuando el mismo propósito necesita más espacio del que ofrece una vista: una comparación que abre el detalle de cada candidata en una vista aparte y vuelve, o un formulario largo dividido en páginas con el mismo objetivo. Si entre página y página no hay espera, fallo ni decisión propia, es la misma escena.

### Escena, tarea, flujo, beat y arco

| Concepto | Describe | Ejemplo en `site-selection` |
|---|---|---|
| **Tarea** (análisis de tareas) | Lo que el usuario hace, con independencia del sistema. | Comprobar si un terreno admite uso agroindustrial. |
| **Arco** | El objetivo completo. | `choose-site`: pasar de una necesidad abierta a una decisión de emplazamiento justificada. |
| **Escena** | Un avance dentro del arco, con el sistema presente. | `evaluate`: evaluar restricciones. |
| **Estado** | La situación del sistema en esa escena. | `evaluating`, `excluded`, `incomplete`. |
| **Beat** | Lo que se revela. | `why-excluded`: qué criterio excluye la zona y de qué fuente procede. |
| **Recorrido / flujo** | Una secuencia concreta. | `CONFIRM_CRITERIA` → `ZONES_LOADED` → `SELECT_ZONE` → `EVALUATE_ZONE` → `RESULT_COMPATIBLE` → `ADD_TO_SHORTLIST`… |

### Errores de modelado frecuentes

- **Una escena por pantalla.** Se reproduce el mapa del sitio en lugar del recorrido. Síntoma: escenas llamadas «Listado», «Detalle», «Modal».
- **Un estado por componente.** Síntoma: estados como `dropdownOpen`. Si no cambia lo que el usuario puede decidir sobre su tarea, es detalle de implementación.
- **Reglas de negocio en guardas `ux`.** Síntoma: una guarda `ux` llamada `canPay` o `isAdmin`.
- **Eventos de sistema declarados como de usuario.** Síntoma: `SAVE_OK` con `source: user`.
- **Escenas sin tensión.** Sin incertidumbre, decisión ni coste, puede tratarse de un estado de la escena anterior.
- **Una escena por nivel de zoom.** Síntoma: escenas con nombres de niveles («Provincia», «Municipio») y el mismo propósito.
- **Bifurcación decorativa.** Dos opciones con eventos distintos que llevan al mismo trabajo con los mismos datos.
