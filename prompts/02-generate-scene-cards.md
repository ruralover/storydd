# 02 — Del Brief a Scene Cards

## Propósito

Propone, a partir de un Story Brief aprobado, las escenas del recorrido como Scene Cards. Cada ficha rellena los ocho campos de `templates/scene-card.md` (Propósito, Situación, Tensión, Beat informativo, Agencia, Respuestas, Contrato, Prueba). Las fichas son un borrador previo a la formalización y se descartan al escribir el SceneSpec.

Se usa después de la aprobación del Brief y antes del prompt 04. Para comparar dos particiones del mismo recorrido se solicitan dos juegos de fichas. No produce SceneSpec.

## Entradas

| Marcador | Contenido |
|---|---|
| `{{RUTA_BRIEF}}` | YAML con `brief`, `requirements` y `evidence` (salida aprobada del prompt 01). |
| `{{ID_FLUJO}}` | Identificador del flujo. |
| `{{RUTA_SALIDA}}` | Archivo de borrador, p. ej. `<id>.scene-cards.yaml`. |

## Prompt

````text
Vas a proponer las Scene Cards de un flujo según Storytelling-Driven Design (StoryDD 1.0).
Las fichas son un borrador: se discuten, se corrigen a mano y se descartan al formalizar.
No escribas SceneSpec.

ENTRADAS
- Brief aprobado: {{RUTA_BRIEF}}
- Flujo: {{ID_FLUJO}}

Lee antes, completos: prompts/README.md (sección «Reglas comunes», que debes aplicar),
templates/scene-card.md, method/02-principles.md, method/03-glossary.md (en especial
«Criterios de frontera» y «Errores de modelado frecuentes») y la sección «Agencia» de
method/01-definition.md. Como referencia de granularidad, consulta las escenas de
spec/examples/site-selection.scenespec.yaml (cinco escenas sobre una misma superficie).

DEFINICIONES QUE DEBES APLICAR
- Escena: tramo del recorrido en el que el usuario persigue UN ÚNICO AVANCE (saber, decidir o
  hacer algo) con un mismo conjunto de información y opciones.
- ¿Escena o estado? Pregunta: «¿ha cambiado la pregunta que la interfaz ayuda a responder?»
  · Sí → otra escena.
  · No, pero ha cambiado lo que el sistema está haciendo o lo que el usuario puede hacer →
    otro estado de la misma escena.
  Segunda prueba: si al entrar el usuario necesita una explicación distinta de «qué estoy
  haciendo aquí», es otra escena.
- Una escena no es una pantalla: varias escenas pueden compartir superficie, y una escena
  puede ocupar varias vistas si entre ellas no hay espera, fallo ni decisión propia.
- Beat: lo que el usuario pasa a saber, poder hacer o esperar. Información nueva sin cambio de
  opciones es un beat, no un estado.

CABECERA Y LOS OCHO CAMPOS DE CADA FICHA (los de templates/scene-card.md)
Cabecera — id (minúsculas con guiones), nombre de la escena (el avance, no la pantalla) y
   requisitos REQ-… que atiende.
1. Propósito — qué sabe, puede o ha decidido el usuario al salir y no al entrar, en una
   frase con la forma «Pasar de … a …», sin nombrar componentes de interfaz.
2. Situación — qué sabe y qué intenta el usuario al entrar; de qué escena viene.
3. Tensión — la incertidumbre, el coste o la decisión que la escena resuelve. Si no hay
   ninguna, probablemente es un estado de la escena anterior: indícalo.
4. Beat informativo — qué debe hacerse visible ahora y qué puede esperar.
5. Agencia — qué puede elegir el usuario, cómo vuelve atrás, cómo sale, si hay un camino
   corto para quien ya sabe lo que quiere y qué se conserva al volver.
6. Respuestas — qué ocurre en cada una de estas seis situaciones: éxito, espera, error,
   vacío, datos incompletos, sin permiso. Recórrelas una a una y escribe «no aplica» con su
   motivo cuando no aplique.
   Para cada espera: cómo termina bien, cómo falla y cómo la abandona el usuario.
   Para cada situación problemática: qué puede hacer el usuario para salir de ella.
7. Contrato — qué datos necesita la escena, quién es su autoridad y qué pasa si faltan; qué
   reglas decide el negocio (solo NÓMBRALAS); qué se conserva al salir.
8. Prueba — qué observación confirma que la escena funciona, y si es automatizable (criterios
   «dado / cuando / entonces» en prosa) o requiere observar a usuarios.
Accesibilidad (fuera de los ocho campos, como en la plantilla): dónde va el foco al entrar;
   qué es solo visual y qué alternativa tiene. Si el brief no da base, pregunta.

REGLAS
1. Parte del `outcome` del brief y retrocede: qué tiene que saber, decidir o hacer el usuario
   para llegar ahí. Cada respuesta distinta es candidata a escena.
2. No hagas una escena por pantalla (síntoma: escenas llamadas «Listado», «Detalle», «Modal»)
   ni un estado por componente (síntoma: `dropdownOpen`).
3. El grafo describe lo que PUEDE pasar, no un orden obligatorio. Incluye el camino corto para
   quien ya sabe lo que quiere, o explica por qué no existe.
4. Todo requisito del brief debe estar atendido por al menos una escena. Si alguno no encaja,
   no lo descartes: anótalo en `gaps`.
5. Lo que falte (reglas de negocio, datos, requisitos) va a `openQuestions`.
6. No describas aspecto visual, componentes ni tecnología.
7. Para cada frontera dudosa entre escena y estado, registra la decisión y la prueba aplicada
   en `boundaryDecisions`.

NO DECIDAS TÚ: el alcance, qué se conserva al recargar o cerrar la sesión, quién tiene permiso
para qué, ni los textos definitivos de los mensajes.

SALIDA
Escribe en {{RUTA_SALIDA}} un único documento YAML con el formato indicado. Termina con una
tabla de dos columnas: requisito → escenas que lo atienden.
````

## Formato de salida

```yaml
flow: <id del flujo>
status: draft
arc:
  goal: <objetivo completo del usuario>
  entry: <id de la escena de entrada>
scenes:
  - id: <slug>                                   # cabecera de la ficha
    title: <nombre de la escena: el avance, no la pantalla>
    requirements: [REQ-…]
    purpose: "Pasar de «…» a «…»."               # 1 Propósito
    situation: <texto>                           # 2 Situación
    tension: <texto>                             # 3 Tensión
    beats:                                       # 4 Beat informativo
      - <qué debe hacerse visible ahora; qué puede esperar>
    agency:                                      # 5 Agencia
      canDo: [<acción del usuario, con sus palabras>]
      exits: [{ to: <id de escena>, how: <acción>, keeps: <qué se conserva al volver> }]
      shortcut: <camino corto para usuarios expertos, o motivo de que no exista>
    responses:                                   # 6 Respuestas: las seis situaciones de la plantilla
      success: <éxito: texto | no aplica: motivo>
      waiting: { what: <espera: texto>, endsWell: <texto>, fails: <texto>, personCanLeaveBy: <texto> }
      error: <error: texto + cómo sale el usuario | no aplica: motivo>
      empty: <vacío: texto + cómo sale el usuario | no aplica: motivo>
      incompleteData: <datos incompletos: texto + cómo sale el usuario | no aplica: motivo>
      noPermission: <sin permiso: texto + cómo sale el usuario | no aplica: motivo>
    contract:                                    # 7 Contrato
      needs: [{ data: <dato>, authority: <user | system | business>, ifMissing: <qué se muestra> }]
      businessRules: [<regla que decide el negocio, solo nombrada>]
      keepsOnExit: [<dato que se conserva al salir>]
    test:                                        # 8 Prueba
      automatic: ["Dado …, cuando …, entonces …"]
      withPeople: [<qué debe constatarse observando a usuarios>]
    accessibility: { focusOnEnter: <dónde va el foco | pregunta abierta>, nonVisualAlternative: <texto | no aplica> }
graph:
  - { from: <id>, to: <id>, when: <acción o respuesta que lleva de una a otra> }
boundaryDecisions:
  - { case: <descripción>, decision: scene | state | beat, test: <pregunta aplicada y respuesta> }
gaps:
  - <requisito sin escena; escena sin tensión; elemento que no encaja>
openQuestions:
  - { question: <texto>, relatesTo: [<id de escena o REQ-…>], decidedBy: <producto | negocio | investigación con usuarios> }
```

El formato no tiene esquema ni validador. La correspondencia con SceneSpec, que aplica el prompt 04, es:

| Scene Card | SceneSpec |
|---|---|
| `purpose`, `situation`, `tension`, `accessibility` | Campos del mismo nombre. |
| `beats` | `beats[].reveals`. |
| `agency` | Eventos con `source: user` y transiciones. |
| `responses` | Estados con su `kind` y su `feedback`: éxito → `success`, espera → `waiting`, error → `error`, vacío → `empty`, datos incompletos → `partial`, sin permiso → `blocked`. El estado en que el usuario decide es `interactive`. |
| `contract` | `data`, `context` y guardas `business`. |
| `test` | `acceptance`. |

Ejemplo de `boundaryDecisions` en el caso `site-selection`: «evaluando», «zona excluida» y «faltan datos» son estados de la escena `evaluate`, porque la pregunta («¿por qué esta zona sirve o no?») no cambia. `compare` es otra escena, porque la pregunta pasa a ser «¿cuál elijo?».

## Criterios de aceptación de la salida

Las fichas no tienen validador. Comprobaciones:

1. El archivo es YAML válido:

   ```bash
   node -e "import('yaml').then(y=>{const d=y.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log(d.scenes.length+' escenas')})" {{RUTA_SALIDA}}
   ```

2. Cada `purpose` no nombra componentes de interfaz y es distinto del de las demás escenas.
3. Cada escena tiene los ocho campos. En `responses`, las seis situaciones están respondidas o marcadas «no aplica» con motivo.
4. Cada `waiting` indica cómo falla y cómo la abandona el usuario. Cada `error`, `empty`, `incompleteData` y `noPermission` indica cómo se sale.
5. Todo requisito del Brief aparece en `requirements` de alguna escena o en `gaps`.
6. Desde `arc.entry` se alcanzan por `graph` todas las escenas. Con más de una escena, todas tienen alguna salida en `agency.exits`.
7. `businessRules` contiene nombres de reglas, no su contenido.

Los puntos 4 y 6 anticipan invariantes del validador (E005, E009–E011, E019).

## Decisiones reservadas

- El número de escenas y sus fronteras: el agente las propone y justifica.
- Qué se conserva al recargar o al cerrar la sesión.
- Permisos, validaciones, cálculos y cualquier otra regla de negocio.
- Los textos definitivos de mensajes y acciones.
- El descarte de un requisito que no encaja.
