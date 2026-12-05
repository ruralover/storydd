# 04 — De Scene Cards a SceneSpec 0.2 válido

## Propósito

Formaliza unas Scene Cards revisadas como un documento SceneSpec 0.2 que pasa el validador: estados con su tipo, eventos con su origen, guardas y acciones separadas en `ux` y `business`, recuperación, accesibilidad y criterios de aceptación Given/When/Then. El agente itera contra `validate` hasta eliminar los errores sin inventar reglas de negocio.

Se usa cuando las Scene Cards están revisadas (prompts 02 y 03) y el flujo se va a construir, o para ampliar con escenas nuevas un SceneSpec en `status: draft` o `review`. Un SceneSpec con `status: approved` no se modifica con este prompt: el cambio sigue el «Mecanismo de revisión de cambios» de `ai/workflow.md`.

## Entradas

| Marcador | Contenido |
|---|---|
| `{{RUTA_BRIEF}}` | YAML con `brief`, `requirements` y `evidence` aprobados (prompt 01). |
| `{{RUTA_SCENE_CARDS}}` | Scene Cards revisadas (prompt 02). |
| `{{RUTA_SPEC}}` | Ruta del SceneSpec que se escribe, p. ej. `<id>.scenespec.yaml`. |
| `{{PREFIJO}}` | Prefijo de identificadores (p. ej. `S` → `AC-S1`). |
| `{{RUTA_INFORME}}` | Archivo JSON del informe. |

## Prompt

````text
Vas a escribir un documento SceneSpec 0.2 a partir de unas Scene Cards, según
Storytelling-Driven Design (StoryDD 1.0). SceneSpec es un contrato de comportamiento:
especifica qué debe ser posible y qué debe comunicarse. No describe aspecto, componentes ni
tecnología, y no contiene lógica de negocio.

ENTRADAS
- Brief, requisitos y evidencia aprobados: {{RUTA_BRIEF}}
- Scene Cards revisadas: {{RUTA_SCENE_CARDS}}
- Archivo que debes escribir: {{RUTA_SPEC}}

Lee antes, completos: prompts/README.md (sección «Reglas comunes», que debes aplicar),
spec/scenespec.schema.json, method/03-glossary.md, method/02-principles.md,
tools/scenespec/semantics.mjs (reglas E001–E020 y W101–W109),
templates/scenespec-starter.yaml y spec/examples/site-selection.scenespec.yaml.
Usa SOLO campos que existan en el esquema.

ESTRUCTURA DEL DOCUMENTO
Raíz obligatoria: schemaVersion: "0.2", id, title, brief, requirements, events, arcs, scenes.
Opcionales: version (n.n.n), status, owners, evidence, context, guards, actions, global.
Escribe `status: draft`. Copia brief, requirements y evidence de la entrada SIN cambiarlos.

Identificadores:
- escenas, arcos, beats, id del documento: minúsculas con guiones (choose-site)
- estados, guardas, acciones, datos de contexto: camelCase (zoneFocused, canCompare)
- eventos: MAYÚSCULAS_CON_GUIONES_BAJOS (SAVE_FAILED)
- requisitos REQ-…, evidencia EV-…, criterios AC-{{PREFIJO}}<n>, métricas M-…

CÓMO TRADUCIR CADA FICHA
1. Escena: id, arc, title, purpose (el avance), situation, tension, surface (solo como pista),
   data, beats, initial, states, on, accessibility, acceptance.
2. Estados. A cada situación de «Respuestas» de la ficha le corresponde un estado con su
   `kind`: éxito → success · espera → waiting · error → error · vacío → empty ·
   datos incompletos → partial · sin permiso → blocked. El estado en que el usuario decide o
   introduce datos es interactive.
   Dos situaciones son estados distintos si cambia lo que el usuario puede hacer o lo que se
   le comunica. No crees un estado por componente (síntoma: dropdownOpen).
   Todo estado que no sea interactive lleva `feedback.message`; añade `announce`
   (polite | assertive | off) explícitamente: assertive para fallos que interrumpen.
   Obligaciones por tipo:
   - waiting: al menos un evento source: system que la termine (E008); al menos uno de ellos
     hacia un estado error, partial, empty o blocked (E009); al menos un evento source: user
     para cancelar o salir, en el estado, en la escena o en `global` (E010).
   - empty, partial, error, blocked: `recovery` con eventos source: user que tengan transición
     desde ese estado (E011).
   - todo estado sin salida debe ser un desenlace (`resolves: true`) (E007); desde todo estado
     alcanzable debe poder llegarse a un desenlace (E015); cada arco tiene al menos uno (E014).
3. Eventos. Cada uno con `source`: user si lo decide el usuario (aunque lo ejecute un botón),
   system si lo emite el sistema o la lógica de negocio. Los de usuario llevan `label` con el
   texto de la acción tal como se mostrará. Un resultado del servicio (DECISION_SAVED,
   SAVE_FAILED) nunca es source: user.
4. Transiciones. `to: <estado>` dentro de la escena, o `toScene: <escena>` con
   `resume: initial | last`. Nunca ambos. Usa `resume: last` en los retornos para conservar lo
   hecho. Con varias ramas, se evalúan en orden y solo la última va sin guarda (E016); no
   dejes un evento con todas sus ramas con guarda (W101). Las transiciones de `global.on` solo
   admiten toScene (E020). `guard: "!nombre"` niega una guarda.
5. Guardas y acciones (principio P8):
   - kind: business — regla que decide la lógica de negocio: validez de datos, permisos,
     autenticación, cálculos, límites, elegibilidad, cumplimiento, y todo aquello en lo que un
     error tenga consecuencias legales, económicas o de seguridad. SOLO id y description.
     Sin `expr`. Las acciones business, sin `set`.
   - kind: ux — condición de experiencia evaluable sobre un dato de `context`: lleva
     expr { ref, op, value } con op ∈ set, unset, eq, neq, gte, lte. Las acciones ux pueden
     llevar `set` con valores literales.
   - Una acción ux no puede asignar un dato con owner: business (E018).
   - Ante la duda, business. La descripción de una guarda business dice QUÉ se comprueba en
     términos neutros («Hay al menos dos zonas candidatas guardadas»), nunca CÓMO (ni
     expresiones, ni umbrales de cálculo, ni formatos).
6. Contexto. Solo los datos que el recorrido necesita, cada uno con `owner`: user (lo
   introduce o decide el usuario), system, business (lo calcula o garantiza el negocio).
   Todo `data[].id` de una escena debe estar en `context`. Un dato con criticality: required
   lleva `onMissing` apuntando a un estado empty, partial, error o blocked de la escena (E017).
7. Accesibilidad por escena: `focusOnEnter` es obligatorio. Añade `keyboard`, `reducedMotion`
   y `nonVisualAlternative` cuando la ficha dé base para ello; si la escena tiene contenido
   solo visual y la ficha no indica la alternativa, pregunta.
8. Criterios de aceptación (`acceptance`, al menos uno por escena; ids únicos en todo el
   documento). Dos formas, nunca mezcladas:
   - given { state, guards?, last?, context? } · when: EVENTO · then { scene?, state, context? }
     `given.guards` fija el resultado de guardas business; `given.last` fija el último estado
     de otra escena para probar un `resume: last`.
   - observe: <qué debe constatarse> · method: automatic | people | proxy
     Usa `people` para comprensión, percepción y uso con tecnologías de apoyo.
   Todo requisito necesita al menos un criterio (E012), y cada criterio Given/When/Then se
   ejecuta contra el modelo y debe coincidir (E013). Cubre con Given/When/Then, como mínimo:
   el camino favorable, cada fallo de cada espera, cada recuperación y cada retorno.
9. Arcos: id, goal, requirements, entry, scenes. Cada escena declara su `arc` y el arco la
   incluye (E004). Todo requisito pertenece a un arco (W104).
10. Trazabilidad: rellena `implementation` solo si el código ya existe.

LO QUE NO PUEDES HACER
- Si la ficha no dice cómo falla una espera o qué permite salir de un error, modela lo MÍNIMO
  que exige el validador con nombres neutros (p. ej. un evento de sistema de fallo genérico y
  un evento de usuario para volver) y registra la decisión en `escalations` con
  `assumedByAgent: true`.
- Escribir nombres de clases, funciones, librerías, rutas de API o versiones.
- Dar por definitivos los textos de `label` y `feedback.message`: son propuestas.
- Hacer pasar el validador debilitando el contrato. Prohibido expresamente:
  · cambiar el `kind` de un estado para eximirlo de una obligación;
  · marcar `resolves: true` en un estado que no cumple el `outcome` del brief;
  · quitar un requisito, o cubrirlo con un criterio que no demuestra lo que el requisito dice;
  · convertir un criterio ejecutable en observe/people para evitar E013;
  · declarar ux una guarda o acción que es de negocio, o cambiar un `owner` para evitar E018.
  Si la única salida que encuentras es una de estas, PARA y explícalo en `escalations`.

BUCLE DE VALIDACIÓN
1. Escribe {{RUTA_SPEC}}.
2. Ejecuta: node tools/scenespec/cli.mjs validate {{RUTA_SPEC}} --json
3. Si "ok" es false, corrige usando `path` y `hint` de cada diagnóstico y vuelve al paso 2.
   - S000 y S001 son errores de sintaxis y de estructura: mientras existan no se evalúan las
     reglas E0xx.
   - E002, E003, E004 y E020 detienen el análisis del grafo: corrígelos primero.
   - Máximo ocho iteraciones. Si el mismo diagnóstico persiste tras tres, PARA: falta una
     decisión.
4. Con "ok": true, revisa cada aviso W1xx. W103 (supuesto sin evidencia) y W105 (requisito solo
   observacional) pueden ser legítimos: NO los elimines falseando el documento; justifícalos.
   Corrige o justifica W101, W102 y W104.
5. Ejecuta y revisa los derivados:
     node tools/scenespec/cli.mjs mermaid {{RUTA_SPEC}}
     node tools/scenespec/cli.mjs paths {{RUTA_SPEC}}
     node tools/scenespec/cli.mjs trace {{RUTA_SPEC}}
   Comprueba que `coverage.uncovered` está vacío y `coverage.truncated` es false, y que el
   diagrama corresponde a las fichas.
6. El documento queda en status: draft a la espera de aprobación humana.

SALIDA
El archivo {{RUTA_SPEC}} y un informe JSON en {{RUTA_INFORME}} con el formato indicado.
````

## Formato de salida

Dos archivos: el SceneSpec, conforme a `spec/scenespec.schema.json`, y el informe siguiente. Los valores del ejemplo corresponden al caso `site-selection`.

```json
{
  "spec": "ruta del SceneSpec",
  "status": "draft",
  "validate": {
    "ok": true,
    "iterations": 3,
    "errors": 0,
    "warnings": [
      { "code": "W103", "path": "evidence[EV-S1]", "justification": "Supuesto declarado en el Brief aprobado." }
    ]
  },
  "counts": { "scenes": 5, "states": 24, "events": 35, "transitions": 49, "paths": 30, "criteria": 21 },
  "coverage": { "uncovered": [], "truncated": false },
  "classification": [
    { "id": "canCompare", "element": "guard", "kind": "business", "reason": "El número de candidatas guardadas lo garantiza el servicio." }
  ],
  "cardMapping": [
    { "card": "resolve", "scene": "resolve", "states": ["reviewing", "saving", "uncertain", "checking", "saveError", "savedLocally", "saved"] }
  ],
  "escalations": [
    {
      "id": "ESC-01",
      "path": "scenes[resolve].states.saving.on.STOP_WAITING",
      "question": "¿Dejar de esperar cancela el guardado o solo deja de esperarlo?",
      "decidedBy": "negocio",
      "assumedByAgent": true,
      "assumption": "Se ha modelado como paso a un estado partial, sin afirmar nada sobre el guardado en curso."
    }
  ],
  "textsToReview": ["events[SAVE_DECISION].label", "scenes[resolve].states.saveError.feedback.message"],
  "stopped": false,
  "stopReason": null
}
```

`classification` lista todas las guardas y acciones con su `kind` y el motivo. Es la base de la revisión de la separación entre experiencia y negocio.

## Criterios de aceptación de la salida

```bash
# 1. Sin errores (código de salida 0 y "ok": true)
node tools/scenespec/cli.mjs validate {{RUTA_SPEC}} --json

# 2. Los derivados se generan y el plan cubre todas las transiciones
node tools/scenespec/cli.mjs paths {{RUTA_SPEC}}      # coverage.uncovered == [] y truncated == false
node tools/scenespec/cli.mjs mermaid {{RUTA_SPEC}}
node tools/scenespec/cli.mjs trace {{RUTA_SPEC}}
```

Además:

3. `brief`, `requirements` y `evidence` son idénticos a los aprobados.
4. Los avisos restantes coinciden con `validate.warnings` del informe y cada uno tiene justificación.
5. Ninguna guarda `business` tiene `expr` y ninguna acción `business` tiene `set` (lo impone el esquema). Un revisor ha leído `classification` en busca de reglas críticas clasificadas como `ux`.
6. El documento no contiene nombres de clases, librerías ni versiones.
7. Toda entrada de `escalations` con `assumedByAgent: true` ha sido confirmada o corregida por un revisor antes de la aprobación.
8. Se ha aplicado el prompt 03 sobre el resultado.
9. Un revisor aprueba el SceneSpec y cambia `status` a `approved` (revisión humana 2). Hasta entonces no se genera código que se vaya a conservar.

`validate` sin errores establece que el contrato es coherente. No establece que describa el flujo correcto.

## Decisiones reservadas

- La clasificación de una regla en caso de duda: el agente clasifica como `business` y pregunta.
- El contenido de las reglas de negocio (umbrales, formatos, permisos, cálculos).
- Qué ocurre con una operación en curso cuando el usuario cancela o abandona.
- Qué se conserva entre sesiones.
- Los textos definitivos de acciones y mensajes.
- La retirada o reescritura de requisitos.
- El paso del documento a `status: approved`.
