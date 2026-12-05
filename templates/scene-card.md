# Scene Card — plantilla

Una ficha por escena, de unos diez minutos de trabajo. Es un borrador: se desecha cuando la escena pasa al SceneSpec.

**Prueba de frontera.** Una escena nueva requiere que cambie, respecto a la escena anterior, la pregunta que la interfaz ayuda a responder. Si no cambia, se trata de un estado de la escena anterior.

---

**Escena:** _(nombre que exprese el avance, no la pantalla: «Evaluar restricciones», no «Panel de detalle»)_
**Arco / requisitos:** _REQ-…_

| | Campo | Pregunta | Respuesta |
|---|---|---|---|
| 1 | **Propósito** | ¿Qué sabe, puede o ha decidido el usuario al salir que no al entrar? | |
| 2 | **Situación** | ¿Qué sabe y qué intenta al entrar? ¿De dónde viene? | |
| 3 | **Tensión** | ¿Qué incertidumbre, coste o decisión resuelve? (Sin ninguna, es probable que no sea una escena.) | |
| 4 | **Beat informativo** | ¿Qué debe hacerse visible ahora y qué puede esperar? | |
| 5 | **Agencia** | ¿Qué puede elegir? ¿Cómo vuelve atrás? ¿Cómo sale? ¿Hay un camino corto para el usuario experto? | |
| 6 | **Respuestas** | ¿Qué ocurre con… **éxito**? **espera**? **error**? **vacío**? **datos incompletos**? **sin permiso**? | |
| 7 | **Contrato** | ¿Qué datos necesita y quién es su autoridad? ¿Qué reglas decide el negocio? ¿Qué se conserva al salir? | |
| 8 | **Prueba** | ¿Qué observación confirmaría que la escena funciona? ¿Es automatizable o requiere observar a usuarios? | |

**Accesibilidad:** ¿dónde va el foco al entrar? ¿Qué es solo visual y qué alternativa tiene?

---

## Decisiones que abren caminos (opcional)

Se aplica solo a las elecciones de la fila 5 que cambian lo que ocurre después. Una elección que solo cambia la presentación (una capa, un orden, un filtro) no requiere este bloque. Una línea por pregunta.

**Decisión:** _(«Guardar la zona como candidata o volver al mapa»)_

| | Pregunta | Respuesta |
|---|---|---|
| a | **Diferencia observable.** Según se elija A o B, ¿qué se verá o qué habrá que hacer de forma distinta más adelante? | |
| b | **Alcance.** ¿Cambia lo que se ve, la regla de evaluación, los pasos disponibles o lo que queda registrado? | |
| c | **Reversibilidad y frecuencia.** ¿Se puede deshacer? ¿Hasta cuándo y a qué coste? ¿A quién afecta un error? ¿Con qué frecuencia se toma esta decisión? | |
| d | **Plazo.** ¿Existe un límite que proceda de una regla comprobable? ¿Qué ocurre al expirar? (Si no existe, no se muestra ninguno.) | |
| e | **Incertidumbre.** ¿Qué dato es estimado, falta o podría cambiar la decisión? ¿Con qué margen? ¿Quién responde de él? | |
| f | **Vigencia.** Esta respuesta vale mientras ___; se vuelve a pedir cuando ___. | |
| g | **Retorno.** Si el usuario sale y vuelve, ¿qué datos concretos deben conservarse? (No basta «vuelve al mismo estado».) | |

Si la respuesta a (a) es «ninguna», la elección se elimina o se trata como preferencia de presentación.

## Antes y después (opcional)

Se aplica cuando una misma superficie permanece mientras cambia la pregunta (un mapa, un documento, un panel). Consiste en dos bocetos en una hoja: el instante anterior a la elección y el primero en que se observa su consecuencia. Se anota:

- qué permanece reconocible entre los dos;
- qué aparece y qué desaparece;
- cómo se percibe el avance sin animación, con teclado y en pantalla estrecha.

No es el diseño de la pantalla. Comprueba que el cambio es perceptible. Se desecha con la ficha.

---

## Lectura cruzada

Otro miembro del equipo asume el papel del sistema que falla y plantea, para esta escena:

- ¿Qué ocurre si la respuesta tarda un minuto?
- ¿Qué ocurre si no hay nada que mostrar?
- ¿Qué ocurre si la operación falla a la mitad?
- ¿Qué ocurre si la operación se completó (el guardado, el envío) y la respuesta no llega? ¿Cómo se informa y qué no debe repetirse? (patrón 7)
- ¿Qué ocurre si la respuesta llega cuando la petición ya ha cambiado, o si el sistema actúa mientras el usuario intenta anular?
- ¿Qué ocurre si el usuario no tiene permiso?
- ¿Qué ocurre si el usuario sale y vuelve más tarde?
- ¿Qué ocurre si el usuario ya sabe lo que quiere y la escena le resulta innecesaria?
- Si hay una decisión que abre caminos: se recorren las dos opciones desde el mismo punto de partida y se enuncia qué se conserva, qué se abre y qué se puede deshacer. Si ambas llevan al mismo trabajo con los mismos datos, la elección no aporta nada.

Cada situación no prevista se añade a la fila 6.
