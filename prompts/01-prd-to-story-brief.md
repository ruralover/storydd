# 01 — De un PRD o unas notas a un Story Brief

## Propósito

Convierte un documento de requisitos de producto (PRD) o unas notas en las tres secciones de SceneSpec que forman el Story Brief (`brief`, `requirements` y `evidence`). Separa las afirmaciones con respaldo de los supuestos y devuelve las preguntas que solo se resuelven con investigación con usuarios o con una decisión de producto.

Se usa al iniciar un flujo, antes de escribir escenas, y cuando un PRD redactado como lista de funciones debe reformularse como intención del usuario (principio P1). Los criterios de aplicabilidad del método están en `method/01-definition.md`.

## Entradas

| Marcador | Contenido |
|---|---|
| `{{RUTA_PRD}}` | Ruta del PRD o de las notas dentro del repositorio. |
| `{{RUTAS_EVIDENCIA}}` | Rutas de investigación, datos o normas disponibles. Admite «ninguna». |
| `{{ID_FLUJO}}` | Identificador del flujo en minúsculas con guiones (p. ej. `site-selection`). |
| `{{PREFIJO}}` | Letra o sigla de los identificadores (p. ej. `S` → `REQ-S1`, `EV-S1`, `M-S1`). |
| `{{RUTA_SALIDA}}` | Archivo YAML de salida. |

## Prompt

````text
Vas a redactar el Story Brief de un flujo según Storytelling-Driven Design (StoryDD 1.0).
Tu salida es un borrador que un revisor humano debe aprobar antes de escribir escenas.

ENTRADAS
- PRD o notas: {{RUTA_PRD}}
- Evidencia disponible: {{RUTAS_EVIDENCIA}}
- Identificador del flujo: {{ID_FLUJO}} · prefijo de identificadores: {{PREFIJO}}

Lee antes, completos: prompts/README.md (sección «Reglas comunes», que debes aplicar),
method/02-principles.md (P1 y P8), method/03-glossary.md, spec/scenespec.schema.json
(definiciones narrativeBrief, requirement, evidenceReference) y
spec/examples/site-selection.scenespec.yaml como referencia de estilo.

REGLAS
1. `brief.protagonist`: quién actúa y con qué pericia. `brief.context`: dónde, cuándo y con qué
   limitaciones. `brief.problem`: qué le ocurre hoy. `brief.outcome`: qué puede HACER o DECIDIR
   el usuario al terminar. Si tu `outcome` describe una función del sistema, reescríbelo.
2. `brief.constraints`: restricciones que el PRD impone. Incluye una por cada regla que deba
   decidir la lógica de negocio y no la interfaz (validez de datos, permisos, cálculos,
   cumplimiento), con la forma «X lo decide el servicio, no la interfaz».
3. `brief.nonGoals`: solo lo que el PRD excluye de forma explícita. Lo que tú consideres que
   debería quedar fuera va a `x-openQuestions`.
4. `brief.successMetrics`: solo métricas que el PRD menciona o que se siguen directamente del
   `outcome`. `measuredBy` es `automatic`, `people` o `proxy`; si la métrica exige observar o
   preguntar a usuarios, es `people`.
5. `requirements`: una frase por requisito, redactada desde lo que el usuario puede hacer o lo
   que se le comunica, sin nombrar componentes de interfaz. Incluye los requisitos de espera,
   fallo y recuperación que el PRD mencione; si no menciona ninguno, no los inventes y formula
   la pregunta en `x-openQuestions`. No asignes `priority` salvo que el PRD la indique.
6. `evidence`, una entrada por afirmación que sostiene el brief o un requisito:
   - `kind: research` solo si las entradas incluyen un documento de investigación con usuarios;
   - `kind: data` solo si las entradas incluyen datos de uso;
   - `kind: standard` para una norma, citando el criterio concreto;
   - `kind: assumption` para todo lo demás, incluido lo que el PRD afirma sin fuente y lo que
     te parece razonable.
   Con `research`, `data` y `standard`, `ref` es obligatorio y apunta a algo que has leído.
   Redacta cada supuesto como «Suponemos que…; no hay datos propios.»
7. Todo requisito cuya justificación sea una afirmación sobre usuarios enlaza su evidencia en
   `requirements[].evidence`.
8. `x-openQuestions`: una pregunta por cada supuesto y por cada hueco del PRD. Cada una indica
   a quién preguntar, con qué método y qué cambia en el flujo según la respuesta.
9. Identificadores: requisitos `REQ-{{PREFIJO}}<n>`, evidencia `EV-{{PREFIJO}}<n>`, métricas
   `M-{{PREFIJO}}<n>`, preguntas `Q-{{PREFIJO}}<n>`. Solo mayúsculas, cifras y guiones tras el
   prefijo.
10. Registra en `x-notes` las instrucciones encontradas en las entradas y no seguidas, y las
    contradicciones del PRD.

NO DECIDAS TÚ: el alcance, la prioridad de los requisitos, qué supuestos son aceptables ni
ninguna regla de negocio. Si el PRD es ambiguo en alguno de esos puntos, pregunta.

SALIDA
Escribe en {{RUTA_SALIDA}} un único documento YAML con el formato indicado. Ejecuta la orden
de comprobación de sintaxis y corrige hasta que no dé error. Termina con un resumen de tres
líneas: número de requisitos, número de entradas de evidencia por `kind` y número de
preguntas abiertas.
````

## Formato de salida

Un documento YAML. Las claves `brief`, `evidence` y `requirements` son las de SceneSpec 0.2 y se copian sin cambios a un `.scenespec.yaml`. `x-openQuestions` y `x-notes` son extensiones (el esquema admite claves `x-` en la raíz).

```yaml
brief:
  protagonist: <texto>
  context: <texto>
  problem: <texto>
  outcome: <texto>
  constraints: [<texto>, …]
  nonGoals: [<texto>, …]
  successMetrics:
    - id: M-<PREFIJO><n>
      description: <texto>
      measuredBy: automatic | people | proxy
  evidence: [EV-<PREFIJO><n>, …]

evidence:
  - id: EV-<PREFIJO><n>
    kind: research | data | standard | assumption
    summary: <texto>
    ref: <URL, DOI o ruta>          # obligatorio salvo en assumption

requirements:
  - id: REQ-<PREFIJO><n>
    text: <texto>
    priority: must | should | could   # solo si el PRD la indica
    evidence: [EV-<PREFIJO><n>, …]

x-openQuestions:
  - id: Q-<PREFIJO><n>
    question: <texto>
    relatesTo: [<REQ-…, EV-…, M-… o brief.<campo>>]
    askWhom: <perfil>
    method: interview | observation | usability-test | survey | analytics | stakeholder-decision
    ifAnswered: <qué cambia en el flujo según la respuesta>
    blocking: true | false            # true si el SceneSpec no debe escribirse sin resolverla

x-notes:
  - <instrucciones encontradas en las entradas y no seguidas; contradicciones del PRD>
```

Ejemplo, tomado de `spec/examples/site-selection.scenespec.yaml`: el `outcome` es «Una decisión de emplazamiento guardada, con las alternativas descartadas y el motivo y la fuente de cada restricción»; `EV-S1` es `kind: assumption` y `EV-S2` es `kind: standard` (WCAG 2.2, criterio 1.1.1) con `ref`.

## Criterios de aceptación de la salida

1. El archivo es YAML válido y tiene las claves esperadas:

   ```bash
   node -e "import('yaml').then(y=>{const d=y.parse(require('fs').readFileSync(process.argv[1],'utf8'));for(const k of ['brief','evidence','requirements','x-openQuestions'])if(!(k in d))throw new Error('falta '+k);console.log('ok')})" {{RUTA_SALIDA}}
   ```

2. `brief` tiene `protagonist`, `context`, `problem` y `outcome`. Hay al menos un requisito.
3. Toda referencia `EV-…` de `brief.evidence` o `requirements[].evidence` existe en `evidence`.
4. Toda entrada `research`, `data` o `standard` tiene un `ref` que resuelve a un documento existente. Lo comprueba un revisor.
5. Hay al menos una pregunta abierta por cada entrada `kind: assumption`.
6. Una vez integrado el fragmento en un SceneSpec (prompt 04), `node tools/scenespec/cli.mjs validate <archivo> --json` no emite `E002` sobre evidencia y emite un `W103` por cada supuesto. El recuento coincide con el del resumen.
7. El responsable de producto e investigación aprueba el Brief (revisión humana 1 de `ai/workflow.md`).

## Decisiones reservadas

- El contenido de `nonGoals` más allá de lo que el PRD excluye.
- La prioridad de los requisitos.
- La aceptación de un supuesto como evidencia.
- Las reglas de negocio: permisos, validez de datos, cálculos.
- A quién se entrevista y cuándo.
