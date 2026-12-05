# 6. Patrones y antipatrones

Siete patrones reutilizables de escena. Cada uno indica cuándo se aplica, su estructura en SceneSpec y los antipatrones que evita. Son recomendaciones y no forman parte del núcleo normativo. Los fragmentos proceden del caso de referencia (`spec/examples/site-selection.scenespec.yaml`) y de la plantilla (`templates/scenespec-starter.yaml`), abreviados.

---

## Patrón 1 · Explorar → comparar → decidir

**Cuándo.** El usuario debe elegir entre varias opciones cuyos compromisos no conoce de antemano.

**Estructura.** Tres escenas. La exploración se conserva al volver; la comparación exige un mínimo de candidatas; la decisión queda registrada con su justificación.

```yaml
scenes:
  - id: explore            # ¿qué zonas hay?
    states:
      browsing:    { kind: interactive, on: { SELECT_ZONE: { to: zoneFocused } } }
      zoneFocused: { kind: interactive, on: { EVALUATE_ZONE: { toScene: evaluate } } }
  - id: evaluate           # ¿sirve esta?
    on: { BACK_TO_MAP: { toScene: explore, resume: last } }   # retorno al estado previo
    states:
      shortlisted:
        kind: success
        feedback: { message: Zona guardada como candidata. }
        on:
          COMPARE:
            - { toScene: compare, guard: canCompare }         # regla de negocio: mínimo dos
            - { to: needMore }                                # rama por defecto, con mensaje
      needMore:
        kind: empty
        feedback: { message: Para comparar necesitas al menos dos candidatas. Vuelve al mapa y evalúa otra zona. }
        recovery: [BACK_TO_MAP]
  - id: compare            # ¿cuál y por qué?
    on: { BACK_TO_MAP: { toScene: explore, resume: last } }
    states:
      comparing: { kind: interactive, on: { CHOOSE_SITE: { toScene: resolve } } }
```

**En el repositorio.** `site-selection`: escenas `explore`, `evaluate`, `compare`.

**Claves.**
- `resume: last` devuelve al usuario al estado en que dejó la escena. No conserva los datos: la selección, los filtros o la candidata guardada son responsabilidad de la implementación y requieren un criterio propio (`observe`, `method: automatic`) y una prueba sobre la interfaz.
- La rama sin guarda de `COMPARE` explica por qué no se puede comparar, en lugar de desactivar el control sin mensaje.
- La opción descartada conserva su motivo, de modo que la decisión queda documentada.

**Antipatrón: el embudo.** Obligar a recorrer todas las opciones en orden, o impedir volver a explorar una vez iniciada la comparación. Síntoma en el contrato: la escena de comparación no tiene transición de vuelta (E019 si no hay ninguna salida voluntaria).

**Antipatrón: comparación sin memoria.** Al volver del detalle se pierde la selección o los filtros. Síntomas: retorno con `resume: initial`, o retorno con `resume: last` sin ningún criterio que compruebe qué datos reaparecen (W109).

---

## Patrón 2 · Configurar → confirmar → ejecutar

**Cuándo.** Una acción con consecuencias (enviar, pagar, guardar una decisión, borrar) necesita datos previos y no es instantánea.

**Estructura.** Una o dos escenas. Los datos se validan antes de ejecutar; la ejecución es una espera que puede fallar y abandonarse; el resultado se confirma de forma inequívoca.

```yaml
states:
  editing:
    kind: interactive
    on:
      SUBMIT:
        - { to: working, guard: inputValid }   # la validez la decide el negocio
        - { to: invalid }
  invalid:
    kind: error
    feedback: { message: Hay datos por corregir., announce: assertive }
    recovery: [EDIT]
    on: { EDIT: { to: editing } }
  working:
    kind: waiting
    feedback: { message: En curso…, announce: polite }
    on:
      DONE:         { to: done }
      FAILED:       { to: failed }
      STOP_WAITING: { to: uncertain }          # ver patrón 7
  failed:
    kind: error
    feedback: { message: No se ha podido completar. No has perdido nada., announce: assertive }
    recovery: [RETRY, EDIT]
    on: { RETRY: { to: working }, EDIT: { to: editing } }
  done:
    kind: success
    resolves: true
    feedback: { message: Hecho., announce: polite }
```

**En el repositorio.** `templates/scenespec-starter.yaml` (completo); `site-selection`, escena `resolve`.

**Claves.**
- El dato no válido (`invalid`, originado en la entrada) y el fallo de ejecución (`failed`, originado en el sistema) son estados distintos, con mensajes y recuperaciones distintos.
- El mensaje de fallo indica qué se ha conservado.
- Si la acción es irreversible, la confirmación previa es un estado `interactive` propio, no un diálogo del navegador.

**Antipatrón: el salto de fe.** `SUBMIT` lleva directamente al éxito; la espera y el fallo no están modelados. El validador lo detecta (E008, E009).

**Antipatrón: la espera cautiva.** Indicador de progreso sin salida para el usuario (E010).

**Antipatrón: el formulario amnésico.** Los campos se vacían tras un fallo o un retorno. El contrato no lo observa; se cubre con un criterio observacional automático y su prueba. En `site-selection`, AC-S21 comprueba que los criterios introducidos siguen en sus campos al volver desde el mapa.

---

## Patrón 3 · Error → comprender → recuperarse

**Cuándo.** Siempre que exista un estado `error`, `blocked`, `empty` o `partial`.

**Estructura.** No es una escena aparte: es la forma de todo estado problemático. Tres obligaciones.

1. **Indicar qué ha pasado** en términos de la tarea, no del sistema.
2. **Indicar qué se conserva** (lo escrito, la selección, los criterios).
3. **Ofrecer al menos una salida iniciada por el usuario** y, si es posible, dos: reintentar y una alternativa que no dependa de que el sistema se recupere.

```yaml
saveError:
  kind: error
  feedback:
    message: No se ha podido guardar. La decisión sigue en pantalla y puedes exportarla a un archivo.
    announce: assertive
  recovery: [RETRY_SAVE, EXPORT_LOCAL]      # reintentar, o no depender del servidor
  on:
    RETRY_SAVE:   { to: saving }
    EXPORT_LOCAL: { to: savedLocally }
savedLocally:
  kind: partial                              # resultado con reservas, declarado como tal
  resolves: true
  feedback: { message: Decisión exportada a un archivo. Aún no está guardada en el servidor. }
  recovery: [RETRY_SAVE]
  on: { RETRY_SAVE: { to: saving } }
```

**En el repositorio.** `site-selection`: `saveError` y `savedLocally` (escena `resolve`); `incomplete` (escena `evaluate`, continuar asumiendo la incertidumbre); `excluded` (estado `blocked` con motivo y fuente).

**Claves.**
- Un `blocked` explica el motivo. En `evaluate/excluded` el mensaje va acompañado del criterio que excluye la zona y de su fuente.
- Un `partial` declara que hay resultado con reservas.
- La degradación controlada es una segunda recuperación: si el guardado en el servidor falla, `EXPORT_LOCAL` permite completar el recorrido.

**Antipatrón: el error terminal.** Mensaje sin salida (E011, E007).

**Antipatrón: reintentar como única salida.** Si el servicio no responde, el usuario queda en bucle. El validador no lo detecta; es una pregunta de revisión.

**Antipatrón: el error que culpa.** «Datos incorrectos» sin indicar cuáles ni cómo corregirlos. Revisión humana.

---

## Patrón 4 · Espera con salida

**Cuándo.** Toda operación cuya duración no controla el usuario.

**Estructura.** La escena tiene una transición a nivel de escena que permite abandonarla durante la espera y volver después.

```yaml
- id: evaluate
  initial: evaluating
  on:
    BACK_TO_MAP: { toScene: explore, resume: last }   # disponible también durante la espera
  states:
    evaluating:
      kind: waiting
      feedback: { message: Evaluando las restricciones de la zona. Puedes volver al mapa mientras tanto. }
      on:
        RESULT_COMPATIBLE: { to: compatible }
        EVALUATION_FAILED: { to: evalError }
```

**Clave.** Las transiciones de escena y las `global` cuentan como salida de cualquier estado, incluidas las esperas. No es necesario repetir una cancelación en cada una.

Si la espera corresponde a un envío, un pago o una reserva, dejar de esperar no deshace la operación: se aplica el patrón 7.

**Antipatrón: la pantalla de carga a página completa.** Oculta lo que el usuario estaba viendo. El contrato no lo impide; `surface.persistent` declara qué debe seguir visible.

---

## Patrón 5 · Decisión que abre caminos

**Cuándo.** Una elección cambia lo que el usuario tendrá que hacer para terminar, la regla con la que se evalúa o lo que quedará registrado. No se aplica a elecciones que solo cambian lo que se ve.

**Clasificación.** El tratamiento depende del alcance de la elección. Tratar todas igual produce confirmaciones innecesarias o consecuencias sin aviso.

| La elección cambia… | Ejemplo en `site-selection` | Tratamiento |
|---|---|---|
| lo que se ve | Desplazar o ampliar el mapa | Efecto inmediato y reversible. Sin aviso ni confirmación. No necesita estado ni evento propio si no cambia lo que el usuario puede hacer. |
| el criterio de evaluación | Modificar la superficie mínima en `criteria` | Anticipar el efecto antes de elegir. El criterio y su umbral siguen visibles después. Si cambia con candidatas ya evaluadas, mostrar cuáles cambian de resultado. |
| los pasos disponibles | `CONTINUE_WITH_GAPS` frente a `BACK_TO_MAP` en `evaluate/incomplete` | Mostrar juntas las dos consecuencias antes de elegir. Después, el objetivo visible cambia. Es una rama del contrato. |
| lo que queda registrado | `SAVE_DECISION` en `resolve` | Mantener visible qué se registra y con qué reservas. Si no se puede deshacer, confirmación expresa que nombre la consecuencia. |

**Cuatro preguntas** (bloque opcional de la Scene Card):

1. **Alcance.** Qué fila de la tabla corresponde. Determina si la consecuencia debe verse antes de elegir.
2. **Reversibilidad y frecuencia.** Si la elección se puede deshacer, se muestra el efecto y se ofrece deshacer. La confirmación previa se reserva para lo irreversible o lo que afecta a terceros, y solo si ocurre con poca frecuencia: una confirmación frecuente produce habituación y deja de leerse. La confirmación nombra la consecuencia; no pregunta de forma genérica.
3. **Plazo.** Solo si procede de una regla de negocio comprobable. Se nombra como guarda o evento `business` y se declara qué ocurre al expirar. Con plazo real, la consecuencia y el límite se muestran en primer término: bajo presión de tiempo se procesa menos información, por lo que se reduce lo que hay que leer, no lo que hay que saber. No se fabrica urgencia: los contadores y avisos de escasez sin base real son patrones oscuros. El plazo no abrevia las comprobaciones necesarias para asumir un compromiso.
4. **Incertidumbre.** Qué dato es estimado o falta, quién responde de él y qué lo sustituiría. Un dato estimado se muestra como estimado. Cuando la decisión depende de un umbral se muestra el margen («entre 240 y 310 m») o si el valor puede cruzar el límite.

Las cuatro respuestas son independientes. Una decisión difícil y reversible requiere una buena comparación y una acción directa. Una decisión sencilla que cierra una vía requiere poco texto y una confirmación expresa.

**Vigencia.** Toda respuesta declara su vigencia: mientras qué condición sigue siendo válida y cuándo se vuelve a pedir. Un retorno a la escena anterior conserva la respuesta. Una evidencia nueva que cruza un umbral justifica pedirla de nuevo, mostrando el valor anterior y el nuevo. No se repite una pregunta si entre una y otra el usuario ve la misma información.

```yaml
- id: evaluate
  on: { BACK_TO_MAP: { toScene: explore, resume: last } }
  states:
    evaluating:
      kind: waiting
      on:
        RESULT_INCOMPLETE: { to: incomplete }
    incomplete:                       # la consecuencia a la vista, con dos salidas
      kind: partial
      description: Junto al mensaje se enumeran los datos que faltan.
      feedback: { message: Faltan datos para evaluar esta zona. }
      recovery: [CONTINUE_WITH_GAPS, BACK_TO_MAP]
      on:
        CONTINUE_WITH_GAPS: { to: conditioned }   # asume la incertidumbre; el resultado queda condicionado
  acceptance:
    - id: AC-S10
      covers: [REQ-S4]
      given: { state: incomplete }
      when: CONTINUE_WITH_GAPS
      then: { state: conditioned }
    - id: AC-S11
      covers: [REQ-S7, REQ-S2]
      given: { state: evaluating, last: { explore: zoneFocused } }
      when: BACK_TO_MAP
      then: { scene: explore, state: zoneFocused }
```

**Lo que el contrato comprueba.** Que las ramas existen, que llevan a destinos distintos y que la reconsideración tiene camino. No comprueba que la consecuencia se anticipe antes de elegir (revisión), que el usuario la entienda (prueba de lectura con usuarios) ni qué datos sobreviven al retorno (prueba sobre la interfaz).

**Autoridad del dato.** Si una rama aporta evidencia que corrige una estimación, la fuente y el umbral son una regla de negocio: se nombran como guarda `business` y los acuerdan producto y el responsable del dato (P8).

**Antipatrón: la bifurcación decorativa.** Dos opciones que llevan al mismo trabajo con los mismos datos. Síntoma en el contrato: dos eventos de usuario del mismo estado con transiciones idénticas (W107).

**Antipatrón: confirmar por sistema.** Un diálogo de confirmación ante cada elección, incluidas las reversibles.

**Antipatrón: urgencia fabricada.** Un plazo, un contador o una escasez que no corresponden a nada real.

**Antipatrón: preguntar otra vez sin motivo.** Volver a pedir una respuesta sin que haya cambiado la información.

**Fundamento.**

| Pauta | Referencias |
|---|---|
| Anticipar la consecuencia antes de elegir | *Feedforward* (Djajadiningrat et al., 2002; Vermeulen et al., 2013); golfo de ejecución (Norman, 1986). |
| La elección tiene efecto discernible e integrado | *Meaningful play* (Salen y Zimmerman, 2003). |
| Deshacer antes que confirmar | Nielsen (1994); J. Raskin (2000). |
| No confirmar con frecuencia | Habituación a avisos de seguridad (Anderson et al., 2015; Vance et al., 2018); atención a avisos específicos y activos (Egelman et al., 2008; Akhawe y Felt, 2013). |
| Plazo solo si es real | Patrones oscuros (Gray et al., 2018; Mathur et al., 2019); procesamiento bajo presión de tiempo (Payne, Bettman y Johnson, 1988). |
| Mostrar el margen además de la cifra | Kay et al. (2016); Fernandes et al. (2018). |

---

## Patrón 6 · Superficie persistente con niveles

**Cuándo.** Una misma superficie (un mapa, un documento, una línea de tiempo) permanece mientras el usuario desciende de nivel o cambia de pregunta.

**Estructura.** Los niveles de una misma tarea son una escena: descender de región a provincia y municipio es localizar, y la pregunta no cambia. La escena cambia cuando cambia la pregunta, por ejemplo al empezar a evaluar una zona. Los niveles intermedios son estados solo si cambia lo que el usuario puede hacer; en otro caso son contenido.

```yaml
scenes:
  - id: explore                       # ¿qué zonas hay?
    surface: { region: Mapa y lista de zonas, persistent: [mapa] }
    states:
      zoneFocused: { kind: interactive, on: { EVALUATE_ZONE: { toScene: evaluate } } }
  - id: evaluate                      # ¿sirve esta?
    surface: { region: Panel de evaluación sobre el mapa, persistent: [mapa] }
    on: { BACK_TO_MAP: { toScene: explore, resume: last } }
```

**En el repositorio.** `site-selection`: las cinco escenas declaran `persistent: [mapa]`.

**Claves.**
- **Antes y después.** Para cada cambio de nivel o de escena se define qué sigue reconocible (la ruta, el encuadre, el elemento elegido), qué aparece y cuándo. Las capas y acciones se muestran cuando son aplicables, no todas desde el inicio.
- **Sin depender del movimiento.** La continuidad se apoya en lo que permanece: la ruta de niveles, el encuadre y el elemento elegido. La animación ayuda a seguir un cambio cuando los dos estados comparten estructura y el paso es simple y breve; si no la comparten, es preferible un corte o un fundido. El avance debe entenderse sin animación: con movimiento reducido, con teclado y con lector de pantalla.
- **Interrupciones.** Un aviso breve basta para informar. Un diálogo se justifica cuando hay que elegir antes de continuar. Se interrumpe al terminar un paso, no durante su ejecución. Al cerrar el diálogo, el foco vuelve al control que lo abrió.
- **Lo decisivo, en el primer nivel.** La revelación progresiva ordena la información, pero lo necesario para decidir no queda tras un «ver más». Como máximo, dos niveles.
- **Pantalla estrecha.** El panel no oculta la superficie que da sentido a la escena. En el guion se decide qué parte de la superficie se ve con el panel abierto.

**Antipatrón: una escena por nivel de zoom.** Síntoma: escenas llamadas «Provincia», «Comarca», «Municipio» con el mismo propósito.

**Antipatrón: todo a la vez.** Todas las capas y acciones visibles desde el primer nivel.

**Antipatrón: la transición como única señal.** El cambio de nivel solo se entiende viendo la animación.

**Fundamento.** Transiciones animadas: Heer y Robertson (2007); Tversky, Morrison y Bétrancourt (2002). Visión general y detalle: Shneiderman (1996); Cockburn, Karlson y Bederson (2008). Movimiento reducido: WCAG 2.1, criterio 2.3.3 (nivel AAA). Momento de la interrupción: Adamczyk y Bailey (2004); Iqbal y Bailey (2008); Mark, Gudith y Klocke (2008). Revelación progresiva: Carroll y Carrithers (1984); Nielsen (2006).

---

## Patrón 7 · Operación que puede haberse hecho

**Cuándo.** El usuario lanza una operación que se ejecuta fuera de la interfaz y no puede deshacerse desde ella: un pago, el envío de una solicitud, una reserva, un guardado. «La respuesta se perdió» y «la operación no se ejecutó» son situaciones distintas.

**Estructura.** Se distinguen tres acciones del usuario.

| El usuario… | Significado | Destino |
|---|---|---|
| deja de esperar | Abandona la espera; la operación sigue su curso. | Un estado de **resultado incierto**, nunca el estado que lanzó la operación. |
| consulta | Pregunta por ese mismo intento, identificado. | Una espera de comprobación. |
| reintenta | Lanza un intento nuevo. | Solo desde un rechazo confirmado. |

Sin esta separación, la secuencia «cancelar y volver a enviar» ejecuta la operación dos veces si esta no es idempotente.

```yaml
saving:
  kind: waiting
  feedback: { message: Guardando la decisión… }
  on:
    DECISION_SAVED: { to: saved }
    SAVE_FAILED:    { to: saveError }
    STOP_WAITING:   { to: uncertain }          # no vuelve a «reviewing»
uncertain:
  kind: partial
  feedback: { message: No sabemos si la decisión se guardó. Compruébalo antes de guardarla otra vez., announce: assertive }
  recovery: [CHECK_SAVE, EXPORT_LOCAL]
  on:
    CHECK_SAVE:   { to: checking }
    EXPORT_LOCAL: { to: savedLocally }
checking:
  kind: waiting
  feedback: { message: Comprobando si la decisión está guardada… }
  on:
    DECISION_SAVED: { to: saved }
    NOT_SAVED:      { to: reviewing }          # rechazo confirmado: puede repetirse
    CHECK_FAILED:   { to: uncertain }
    STOP_WAITING:   { to: uncertain }
```

**En el repositorio.** `site-selection`, escena `resolve` (criterios AC-S18 y AC-S20); `templates/scenespec-starter.yaml`, estados `working`, `uncertain` y `checking`.

**Claves.**
- El intento tiene identidad: la consulta se refiere a ese intento, no a la operación en general.
- El mensaje del estado incierto indica lo que se sabe, lo que no se sabe y qué acción no debe repetirse todavía.
- Abandonar la consulta y recibir una respuesta desconocida pueden compartir estado, pero no necesariamente mensaje: en el primer caso decide el usuario; en el segundo, el sistema no dispone del resultado.
- Si hay un plazo, lo emite el servicio como evento de sistema, y se decide qué ocurre si vence con la operación en curso.
- La posibilidad de retomar el intento tras cerrar la página es un dato que debe sobrevivir: criterio `observe` y prueba fuera del arnés.
- **Condiciones de carrera.** La lectura cruzada incluye dos casos. Si la respuesta de una consulta llega cuando el usuario ya ha cambiado lo que preguntaba, se descarta la respuesta de la consulta abandonada. Si el sistema ejecuta la operación mientras el usuario la anula, prevalece lo que confirme el servicio y se muestra cuál de los dos resultados se produjo.
- Una espera cuya operación es una consulta repetible sin efectos puede volver al estado interactivo y se marca con `x-idempotent: true`.

**Antipatrón: cancelar que no cancela.** Un control «Cancelar» durante la operación que devuelve al formulario sin informar del resultado. El validador avisa (W108) cuando la salida de una espera vuelve al estado interactivo que la lanzó.

**Antipatrón: reintentar a ciegas.** Ofrecer «Reintentar» tras un fallo de red sin saber si el intento anterior llegó.

**Borrador que se retoma.** Cuando el usuario puede guardar y volver en otra sesión, el contrato declara a dónde vuelve (una portada o el punto de reanudación; cerrar la aplicación no es un destino) y un criterio `observe` con `method: automatic` enumera qué debe seguir disponible, dato a dato, incluido el contenido de los archivos adjuntos y no solo su nombre. Se comprueba recargando la página, fuera del arnés.

**Comprobación de un valor que debe sobrevivir.** El arnés verifica que el campo existe, no su contenido. La comprobación del contenido es una prueba sobre la interfaz. Ejemplo para AC-S21 (`prototype/e2e/site-selection.demo.spec.ts`):

```js
await page.locator('[data-field="minArea"]').fill('3');
await page.locator('[data-event="CONFIRM_CRITERIA"]').first().click();   // salir a «explore»
await page.locator('[data-event="GO_CRITERIA"]').first().click();        // volver a «criteria»
await expect(page.locator('[data-field="minArea"]')).toHaveValue('3');
```

Se escribe una comprobación por cada dato que nombre el criterio `observe`: lo escrito, lo seleccionado, el texto de una búsqueda.

---

## Antipatrones del método

| Antipatrón | Síntoma | Corrección |
|---|---|---|
| **Cascada disfrazada** | Se exige el contrato completo de todo el producto antes de construir. | Formalizar solo lo que se va a construir en la iteración. |
| **Documentación ornamental** | Scene Cards pulidas y archivadas; storyflows dibujados a mano y mantenidos. | Las fichas se desechan; el diagrama se genera. |
| **El contrato decorativo** | Existe el YAML y ninguna prueba lo usa. | Sin conformidad no se cumple el requisito N4. |
| **Verde a cualquier precio** | Se cambia el tipo de un estado o se borra un criterio para que el validador pase. | Todo cambio que relaje el contrato requiere aprobación de producto. |
| **Narrativa impuesta** | Se añaden pasos, revelaciones o animaciones con fines narrativos. | P3: el recorrido corto debe existir. |
| **Validación por simulación** | Se presentan como evidencia pruebas con usuarios sintéticos. | No cuenta (requisito N7). |
| **Negocio en el guion** | Guardas `ux` que deciden permisos o precios. | P8: `kind: business`, implementadas y probadas aparte. |
| **El contrato por delante** | Se presenta la traza de un contrato a quien aún decide la experiencia del usuario. | Partir del boceto o la historia; el contrato se presenta cuando hay un comportamiento que acordar. |
| **«Ya funciona»** | Un prototipo con decisiones que abren caminos se da por terminado sin formalizar. | Formalizarlo cuando deja de cambiar, para hacer explícito su comportamiento por omisión. |
| **Cuestionario para todo** | Se rellena el bloque de decisiones para cada control. | Solo para las elecciones que cambian lo que viene después. |
