# Chuleta de StoryDD

Hoja de referencia. Introducción en [StoryDD explicado](storydd-explicado.md); descripción completa en [METHOD.md](../METHOD.md).

## El recorrido

| Paso | Actividad | Resultado |
|---|---|---|
| **1. Encuadrar** | Protagonista, situación, problema, desenlace y exclusiones. | Story Brief ([plantilla](../templates/story-brief.md)). |
| **2. Guionizar** | División del recorrido en escenas, una ficha por escena y relectura desde el punto de vista del sistema que falla. | Scene Cards ([plantilla](../templates/scene-card.md)) y lista de casos no previstos. |
| **3. Formalizar** | Redacción del contrato y validación. | Archivo `.scenespec.yaml` sin errores. |
| **4. Construir y comprobar** | Diseño e implementación sin restricciones visuales; ejecución del arnés de conformidad. | Interfaz e informe de conformidad. |
| **5. Aprender** | Sesiones con usuarios, con tareas que incluyen fallos. | Resultado de los criterios `method: people`. |

El proceso es iterativo. Aplicación mínima: pasos 1 y 2, más una prueba de que los datos se conservan al salir de una escena y volver.

## ¿Escena nueva o la misma?

Criterio: si cambia la pregunta que la interfaz ayuda a responder, es otra escena. Si no cambia, es otro estado de la misma escena.

Una escena no equivale a una pantalla, a un nivel de zoom ni a un componente.

## Las preguntas de la relectura

Para cada escena:

1. ¿Y si tarda un minuto?
2. ¿Y si no hay nada que mostrar?
3. ¿Y si falla a la mitad?
4. ¿Y si no tengo permiso?
5. ¿Y si quiero irme y volver luego? ¿Qué sigue ahí?
6. ¿Y si ya sé lo que quiero y esto me sobra?
7. ¿Y si se hizo (el pago, el envío) pero la respuesta no llega?
8. ¿Y si la respuesta llega cuando ya he cambiado lo que pedía, o el sistema actúa mientras intento anular?

Para cada elección que condiciona lo que viene después: si se elige A o B, ¿qué se verá o se tendrá que hacer distinto más adelante? Si la respuesta es «nada», la elección sobra (W107).

## Los siete tipos de estado

| Tipo | Significado | Obligaciones que comprueba el validador |
|---|---|---|
| `interactive` | El sistema espera una decisión del usuario. | Salida. |
| `waiting` | El sistema trabaja; el usuario espera. | Mensaje. Evento de sistema que la termine, desenlace de fallo y salida para el usuario. |
| `empty` | No hay nada que mostrar. | Mensaje y recuperación. |
| `partial` | Hay resultado, incompleto o con reservas. | Mensaje y recuperación. |
| `error` | Algo ha fallado. | Mensaje y recuperación accionable por el usuario. |
| `blocked` | No se puede continuar (permiso, regla). | Mensaje y recuperación. |
| `success` | Algo ha terminado bien. | Mensaje. |

## Lo mínimo de un contrato

```yaml
events:
  - { id: SUBMIT, source: user, label: Confirmar }     # lo emite el usuario
  - { id: DONE, source: system }                       # lo emite el servicio

guards:
  - { id: inputValid, kind: business, description: Los datos cumplen las reglas del servicio }
    # business = la resuelve el servicio; el contrato solo la nombra

scenes:
  - id: accion
    title: Nombre de la escena (un avance, no una pantalla)
    initial: editing
    states:
      editing:
        kind: interactive
        on:
          SUBMIT:
            - { to: working, guard: inputValid }       # se aplica la primera rama cuya guarda se cumple
            - { to: invalid }
      working:
        kind: waiting
        feedback: { message: En curso… }               # texto que lee el usuario
        on: { DONE: { to: done } }                     # fragmento incompleto: faltan el fallo (E009) y la salida (E010)
```

Plantilla completa y válida: [`templates/scenespec-starter.yaml`](../templates/scenespec-starter.yaml). Formato: [especificación](../spec/specification.md).

## Órdenes

```bash
node tools/scenespec/cli.mjs validate <archivo...>   # estructura e invariantes, con línea; código de salida 1 si hay errores
node tools/scenespec/cli.mjs criteria <archivo>      # propone criterios para las transiciones sin cubrir
node tools/scenespec/cli.mjs mermaid  <archivo>      # diagrama Mermaid del flujo
node tools/scenespec/cli.mjs xstate   <archivo>      # configuración de una máquina XState v5
node tools/scenespec/cli.mjs gherkin  <archivo>      # criterios de aceptación en Gherkin
node tools/scenespec/cli.mjs paths    <archivo>      # recorridos que cubren todas las transiciones
node tools/scenespec/cli.mjs trace    <archivo>      # matriz de trazabilidad
node tools/scenespec/cli.mjs diff <antes> <después>  # cambios de comportamiento y quién debe aprobarlos
node tools/scenespec/cli.mjs rules                   # lista de códigos de diagnóstico
npm run play -- <archivo>                            # reproductor en el navegador (puerto 5199)

# conformidad de una interfaz construida
node tools/conformance/cli.mjs --spec <archivo> --url "<dirección>?test=1" [--out informe.json] [--timeout ms]
```

Opciones: `--json` (salida estructurada), `--out <ruta>`, `--strict` (los avisos cuentan como error), `--fail-on-relaxation` (en `diff`, código de salida 1 si algún cambio relaja el contrato).

Órdenes del repositorio: `npm run validate` (caso de referencia y plantilla), `npm run generate` (derivados del caso de referencia), `npm test` (pruebas de contrato), `npm run e2e` (pruebas de interfaz), `npm run check` (`generate`, `test`, `typecheck` y `e2e`).

## Lo que la interfaz debe exponer

Atributos del [contrato de conformidad](../spec/conformance-contract.md), con el estado `criteria/incomplete` del caso de referencia:

```html
<section data-testid="scene" data-scene="criteria" data-state="incomplete">
  <p data-testid="feedback">Faltan criterios obligatorios. Complétalos o usa los valores por defecto.</p>
  <input data-field="minArea">
  <input data-field="maxRoadKm">
  <button data-event="EDIT_CRITERIA">Completar los criterios</button>
  <button data-event="USE_DEFAULTS">Usar criterios por defecto</button>
  <button data-event="CONFIRM_CRITERIA">Confirmar criterios</button>
</section>
```

En modo de prueba, la interfaz expone además `window.__storydd` (`setGuards`, `emit`). Los controles ajenos al producto se excluyen con `data-storydd-ignore`.

## Códigos de diagnóstico

Errores E001–E020, avisos W101–W109, esquema S000 y S001. Lista completa: `node tools/scenespec/cli.mjs rules`.

Avisos que requieren revisión:

| Código | Significado |
|---|---|
| W101 | Un evento puede ignorarse en silencio: el control no hace nada y no se explica por qué. |
| W105 | Un requisito solo está cubierto por criterios observacionales; no hay comprobación automática derivable. |
| W107 | Dos opciones tienen el mismo efecto. |
| W108 | Dejar de esperar devuelve al punto de partida y permite repetir una operación que quizá ya se hizo. |
| W109 | Se retorna a una escena con datos y ningún criterio comprueba qué se conserva. |

## Cuatro errores de quien empieza

- **Una escena por pantalla.** Reproduce el mapa del sitio, no el recorrido.
- **Solo el camino favorable.** La relectura del paso 2 cubre los demás.
- **Reglas de negocio en el contrato.** Se declaran como guardas `kind: business` y las resuelve el servicio (E018).
- **El contrato antes que el recorrido.** El contrato fija un comportamiento ya decidido. Mientras el recorrido cambia, se trabaja con fichas y prototipos.

## Señales de que no te está sirviendo

- El contrato se actualiza después del código, para que pasen las pruebas.
- Los avisos se silencian sin revisarlos.
- Nadie fuera de ingeniería lo consulta.
- El coste de mantenerlo supera al de los defectos que evita.
