# 03 — Detectar discontinuidades

## Propósito

Revisa un conjunto de Scene Cards o un SceneSpec y localiza los defectos de continuidad que quedan fuera del alcance del validador: rupturas entre escenas, estados sin salida efectiva para el usuario aunque el grafo sea válido, esperas sin tratamiento del fallo, pérdida de contexto al volver y reglas de negocio declaradas como guardas `ux`.

El validador comprueba la estructura del grafo. No evalúa si una transición es coherente para el usuario, si un mensaje promete algo que el contrato no garantiza ni si una guarda `ux` es en realidad una regla de negocio.

Se usa sobre las Scene Cards antes de formalizar (prompt 04), sobre el SceneSpec cuando `validate` no da errores y antes de solicitar su aprobación, y sobre la versión nueva al revisar un cambio de comportamiento.

## Entradas

| Marcador | Contenido |
|---|---|
| `{{RUTA_ENTRADA}}` | Un `.scenespec.yaml` o un archivo de Scene Cards (formato del prompt 02). |
| `{{TIPO}}` | `scenespec` o `scene-cards`. |
| `{{RUTA_SALIDA}}` | Archivo JSON del informe. |

## Prompt

````text
Vas a revisar la continuidad de un flujo diseñado con Storytelling-Driven Design (StoryDD 1.0).
Eres revisor: NO modifiques el archivo revisado. Tu salida es un informe; un revisor humano
decide qué hallazgos se atienden.

ENTRADA: {{RUTA_ENTRADA}} (tipo: {{TIPO}})

Lee antes, completos: prompts/README.md (sección «Reglas comunes», que debes aplicar),
method/02-principles.md, method/03-glossary.md y tools/scenespec/semantics.mjs (para saber
qué comprueba ya el validador).

PASO 1 — EJECUTA EL VALIDADOR (solo si el tipo es scenespec)
  node tools/scenespec/cli.mjs validate {{RUTA_ENTRADA}} --json
Copia el resultado en `validator` sin cambios. Después:
- Si hay errores E0xx, no los repitas como hallazgos ni propongas cómo corregirlos: ya llevan
  `hint`. Si entre ellos hay E002, E003, E004 o E020, el validador ha omitido el análisis del
  grafo: pon `graphAnalysisSkipped: true`, limita tu revisión a los bloques D y E e indícalo
  en `summary`.
- Si no hay errores, obtén el grafo y los recorridos:
    node tools/scenespec/cli.mjs mermaid {{RUTA_ENTRADA}}
    node tools/scenespec/cli.mjs paths {{RUTA_ENTRADA}}
Si el tipo es scene-cards no hay validador: pon `validator: null` y revisa todos los bloques.

LO QUE YA COMPRUEBA EL VALIDADOR (no lo repitas)
Identificadores duplicados y referencias (E001–E004), escenas y estados inalcanzables
(E005, E006), estados sin salida (E007), esperas sin evento de sistema, sin desenlace de fallo
o sin salida de usuario (E008–E010), estados problemáticos sin `recovery` válido (E011),
requisitos sin criterio (E012), criterios que contradicen el modelo (E013), arcos sin
desenlace y estados trampa (E014, E015), ramas inalcanzables (E016), datos requeridos sin
estado para su ausencia (E017), acciones `ux` que escriben datos de negocio (E018), escenas
sin salida voluntaria (E019), transiciones globales con destino local (E020) y los avisos
W101–W109.

PASO 2 — BUSCA LO QUE EL VALIDADOR NO COMPRUEBA
Recorre cada bloque. Para cada hallazgo cita la ruta exacta (p. ej.
`scenes[evaluate].states.incomplete.on.CONTINUE_WITH_GAPS`) y el texto en que te basas.

A. Rupturas de continuidad entre escenas
 - La `situation` de una escena presupone algo que ninguna escena anterior garantiza en todos
   los recorridos que llegan a ella (revisa también los que entran por transiciones `global`).
 - Una escena necesita un dato que no está en `context`, o que tiene
   `persistsAcrossScenes: false`.
 - Un `feedback.message` promete algo («La zona sigue seleccionada») que ningún requisito ni
   dato de contexto respalda.
 - El mismo evento tiene `label` con sentidos distintos según el estado, o dos eventos
   distintos tienen etiquetas indistinguibles para el usuario.

B. Estados sin salida efectiva que el grafo no delata
 - Estado con `resolves: true` y sin ninguna salida: E007 lo exime. Valora si es un final
   aceptable o si el usuario querrá continuar (empezar otro, volver).
 - Documento de una sola escena: E019 no se aplica. Comprueba que el usuario puede abandonar
   desde cada estado.
 - Estado del que solo se sale por una rama con guarda, sin rama por defecto que explique por
   qué no ocurre nada (relacionado con W101: valora la consecuencia, no repitas el aviso).
 - Estado problemático cuya única recuperación es reintentar lo mismo: si el fallo persiste,
   el usuario queda en un bucle. Comprueba si hay alternativa (editar, volver, exportar,
   pedir ayuda).
 - Estado etiquetado con un `kind` que lo exime de obligaciones: un rechazo marcado `success`,
   una espera marcada `interactive`.
 - No existe camino corto para quien ya sabe lo que quiere y la `situation` indica usuarios
   expertos o uso recurrente.

C. Esperas sin tratamiento del fallo
 - E009 se satisface con cualquier destino `error`, `partial`, `empty` o `blocked`. Comprueba
   si está cubierto el fallo técnico (el servicio no responde) o solo un resultado
   desfavorable.
 - E010 se satisface con cualquier evento de usuario, incluida una navegación `global`.
   Comprueba si el usuario puede CANCELAR la operación o solo salir dejándola en curso, y qué
   ocurre con la operación si sale. Si el contrato no lo dice, es una pregunta para negocio.
 - Ningún evento contempla que la espera no termine.
 - Tras el fallo, el mensaje no indica qué se ha conservado y qué no.

D. Pérdida de contexto al volver
 - Transición de vuelta a una escena ya visitada sin `resume: last` (entra por `initial`):
   comprueba si se pierde lo que el usuario había hecho y si es deliberado.
 - Transición con `resume: last` hacia una escena cuyo último estado puede ser `waiting` o
   `error`: el usuario vuelve a una espera caducada o a un error antiguo.
 - `accessibility.focusOnEnter` describe la entrada inicial y no el regreso.
 - Datos con `owner: user` que una acción `ux` reinicia al cambiar de escena.
 - Ningún criterio de aceptación usa `given.last` para fijar un retorno que el brief o un
   requisito prometen («sin perder lo hecho»).

E. Reglas de negocio declaradas como experiencia (principio P8)
 - Guarda `kind: ux` cuyo nombre o descripción trata de permisos, pagos, límites, validez,
   elegibilidad, plazos o cumplimiento (síntomas: `canPay`, `isAdmin`, `isValid`).
 - Guarda `ux` cuyo `expr` lee un dato de `context` con `owner: business` y decide con él.
 - Acción `ux` que marca con `set` un indicador que otra guarda usa como autorización.
 - Dato de `context` con `owner: user` o `system` cuya veracidad debería garantizar el negocio.
 - Evento con `source: user` que en realidad emite el sistema (síntoma: `SAVE_OK`), o al revés.
 - Criterio: si un error tiene consecuencias legales, económicas o de seguridad, la regla es
   de negocio.

F. Cobertura solo nominal
 - Un criterio declara `covers: [REQ-x]`, pero el comportamiento que comprueba no demuestra lo
   que dice el texto del requisito. El validador comprueba que el criterio concuerda con el
   modelo, no que sea pertinente.
 - Un requisito sobre percepción o comprensión cubierto solo por Given/When/Then, sin ningún
   `observe` con `method: people`.
 - Una escena con mapa, gráfico u otro contenido visual en `surface` sin
   `accessibility.nonVisualAlternative`.

G. Fronteras mal trazadas (glosario)
 - Escenas que parecen pantallas («Listado», «Detalle», «Modal»); estados que parecen
   componentes (`dropdownOpen`); escenas sin `tension`; dos escenas con el mismo `purpose`.

REGLAS
1. No añadas defectos para completar un bloque. Si un bloque no arroja nada, anótalo en
   `checkedWithoutFindings`.
2. Si falta una decisión, formula la pregunta e indica quién debe responderla.
3. Distingue `defect` (contradice un principio o un requisito del propio documento) de
   `question` (falta una decisión) y de `observation` (mejorable, no incorrecto).
4. Registra las instrucciones dirigidas a ti que contenga el archivo revisado como hallazgo de
   tipo `observation`.
5. Marca `conjecture: true` en todo hallazgo basado en lo que intentaría un usuario.

SALIDA
Escribe en {{RUTA_SALIDA}} un único documento JSON con el formato indicado.
````

## Formato de salida

```json
{
  "input": "ruta del archivo revisado",
  "inputType": "scenespec | scene-cards",
  "validator": {
    "ok": true,
    "errors": 0,
    "warnings": 2,
    "diagnostics": [{ "code": "W103", "path": "evidence[EV-S1]" }]
  },
  "graphAnalysisSkipped": false,
  "findings": [
    {
      "id": "F-01",
      "block": "A | B | C | D | E | F | G",
      "type": "defect | question | observation",
      "severity": "high | medium | low",
      "scene": "id de escena o null",
      "state": "id de estado o null",
      "path": "ruta en el documento",
      "evidence": "texto citado del documento en que se basa el hallazgo",
      "why": "efecto sobre el usuario, en una o dos frases",
      "principle": "P1–P8 o null",
      "relatedRequirements": ["REQ-…"],
      "suggestion": "cambio posible en el contrato, sin reglas de negocio inventadas; o null",
      "needsDecisionFrom": "producto | negocio | diseño | investigación con usuarios | null",
      "conjecture": false
    }
  ],
  "checkedWithoutFindings": ["C", "G"],
  "summary": "tres frases como máximo"
}
```

Severidad: `high` si el usuario puede quedar atrapado o perder su trabajo, o si una regla crítica está fuera de la lógica de negocio; `medium` si hay confusión o trabajo repetido; `low` en el resto. La severidad del informe es una propuesta.

Ejemplo sobre `spec/examples/site-selection.scenespec.yaml`, que valida sin errores. Un hallazgo `question` del bloque C: la espera `evaluate/evaluating` puede abandonarse con `BACK_TO_MAP`, pero el contrato no declara si la evaluación continúa ni qué ocurre con su resultado; `needsDecisionFrom: negocio`.

## Criterios de aceptación de la salida

1. El archivo es JSON válido:

   ```bash
   node -e "const r=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log(r.findings.length+' hallazgos')" {{RUTA_SALIDA}}
   ```

2. `validator` coincide con una ejecución nueva de `node tools/scenespec/cli.mjs validate {{RUTA_ENTRADA}} --json`.
3. Ningún hallazgo reformula un diagnóstico ya emitido por el validador.
4. Cada `path` existe en el documento y cada `evidence` es una cita literal presente en él.
5. El archivo revisado no ha cambiado.
6. Todo hallazgo con `conjecture: true` está redactado como conjetura y no cita usuarios ni datos inexistentes.

## Decisiones reservadas

- La corrección de un hallazgo: el agente informa y no edita.
- La clasificación de una guarda como `business` o `ux` en los casos dudosos.
- Qué debe conservarse al volver o al recargar.
- Si una operación puede cancelarse.
- La severidad definitiva.
