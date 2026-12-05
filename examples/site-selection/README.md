# Caso de referencia: selección de emplazamiento

Flujo de selección de emplazamiento para una planta agroindustrial, especificado en SceneSpec 0.2, compilado a sus derivados e implementado como interfaz web. El caso recorre el método completo: brief, escenas, contrato, validación, derivados, implementación y conformidad.

| Artefacto | Ubicación |
|---|---|
| Contrato | [`spec/examples/site-selection.scenespec.yaml`](../../spec/examples/site-selection.scenespec.yaml) |
| Derivados | [`generated/`](generated/): máquina XState, diagrama, escenarios Gherkin, plan de recorridos, trazabilidad |
| Interfaz | [`prototype/src/surfaces/SiteSelection.tsx`](../../prototype/src/surfaces/SiteSelection.tsx) |
| Lógica de negocio simulada | [`prototype/src/domains/site.ts`](../../prototype/src/domains/site.ts) |
| Pruebas | [`prototype/e2e/`](../../prototype/e2e/) |

Ejecución: `npm run dev` y abrir `http://localhost:5199/?spec=site-selection&mode=demo`.

Los datos son sintéticos. Las seis zonas, sus restricciones y sus fuentes están definidas en `prototype/src/domains/site.ts`, y el mapa es un esquema vectorial. El caso no incluye análisis geográfico.

## Resultados

| Magnitud | Valor |
|---|---|
| Escenas | 5 |
| Estados | 24 (5 `interactive`, 4 `waiting`, 4 `error`, 4 `success`, 3 `partial`, 3 `empty`, 1 `blocked`) |
| Eventos | 35 (23 de usuario, 12 de sistema) |
| Transiciones | 49 |
| Requisitos | 8 |
| Criterios de aceptación | 21 (17 `given/when/then`, 4 observacionales) |
| Validación estática | 0 errores, 2 avisos (W103, W105) |
| Recorridos generados | 30, con cobertura de las 49 transiciones |
| Conformidad sobre el guion ejecutable | 30 de 30 recorridos, sin hallazgos de severidad error |
| Conformidad sobre la interfaz implementada | 30 de 30 recorridos, sin hallazgos de severidad error |
| axe-core, WCAG 2.2 A/AA | 0 infracciones en los estados auditados |

Reproducción: `npm run validate`, `npm test`, `npm run e2e`.

## Story Brief

| Campo | Contenido |
|---|---|
| Protagonista | Promotor de un proyecto agroindustrial. Conoce su negocio; no es especialista en SIG ni en normativa territorial. |
| Contexto | Ordenador, varias sesiones. Debe justificar la elección ante socios y administración. |
| Problema | Los visores cartográficos muestran capas, pero no explican por qué una ubicación es viable ni dejan registro de la decisión. |
| Desenlace | Una decisión guardada, con las alternativas descartadas y el motivo y la fuente de cada restricción. |
| Restricciones | El mapa permanece visible. La compatibilidad la calcula el servicio de análisis, no la interfaz. Se puede volver a una escena anterior sin perder el trabajo. |
| Fuera de alcance | Tramitación administrativa; edición de cartografía. |
| Evidencia | EV-S1 (supuesto): la necesidad dominante es justificar la decisión. EV-S2 (norma): WCAG 2.2, criterio 1.1.1. |

## Storyflow

Diagrama completo en [`generated/storyflow.mmd`](generated/storyflow.mmd). Vista de escenas:

```mermaid
flowchart LR
  C[1 Definir criterios] --> X[2 Explorar zonas]
  X --> V[3 Evaluar restricciones]
  V -->|volver, resume: last| X
  V --> M[4 Comparar candidatas]
  M -->|volver, resume: last| X
  M --> R[5 Resolver]
  R -->|volver, resume: last| M
  R -->|empezar otro| C
  X -. global .-> C
  V -. global .-> X
```

## Escenas y estados

| Escena | Estados (tipo) | Salidas |
|---|---|---|
| 1 Definir criterios | `editing` (interactive) · `incomplete` (error) | Confirmar; usar valores por defecto. |
| 2 Explorar zonas | `loading` (waiting) · `browsing`, `zoneFocused` (interactive) · `noResults` (empty) · `loadError` (error) | Seleccionar; evaluar; quitar selección; reintentar la carga; ir a criterios. |
| 3 Evaluar restricciones | `evaluating` (waiting) · `compatible`, `conditioned`, `shortlisted` (success) · `excluded` (blocked) · `incomplete` (partial) · `evalError` (error) · `needMore` (empty) | Guardar como candidata; comparar; continuar con datos incompletos; reintentar; volver al mapa. |
| 4 Comparar candidatas | `comparing` (interactive) · `tooFew` (empty) | Elegir; quitar candidata; volver al mapa. |
| 5 Resolver | `reviewing` (interactive) · `saving`, `checking` (waiting) · `uncertain`, `savedLocally` (partial) · `saveError` (error) · `saved` (success) | Guardar; dejar de esperar; comprobar; reintentar; exportar a archivo; volver a comparar. |

`savedLocally` y `saved` son los desenlaces del arco (`resolves: true`).

![Escena 3 en el estado `excluded`: criterio que excluye la zona y su fuente](../../docs/img/02-zona-excluida.png)

## Decisiones de diseño recogidas en el contrato

**Superficie persistente.** Las cinco escenas declaran `surface.persistent: [mapa]`. Cambia el panel, no la pantalla. Lo comprueba la prueba `el mapa permanece visible en todas las escenas`.

**Retorno con estado.** Las transiciones de vuelta usan `resume: last`, que restituye el último estado de la escena de destino (AC-S11: `evaluating + BACK_TO_MAP → explore/zoneFocused`). `resume: last` restituye el estado, no los datos; la conservación de los criterios introducidos se comprueba aparte con el criterio observacional AC-S21, que evita el aviso W109.

**Guardado no idempotente.** Abandonar la espera `saving` conduce a `uncertain` y no a `reviewing`: el guardado puede haberse completado. El reintento solo es posible tras `CHECK_SAVE` con resultado `NOT_SAVED` (AC-S18, AC-S20). Es el patrón 7 de [`method/06-patterns.md`](../../method/06-patterns.md) y evita el aviso W108.

**Degradación del guardado.** Tanto `saveError` como `uncertain` ofrecen `EXPORT_LOCAL`, que lleva a `savedLocally`, un desenlace de tipo `partial` desde el que se puede reintentar el guardado en servidor (AC-S17).

**Datos incompletos.** La evaluación distingue `excluded` (blocked) de `incomplete` (partial). En `incomplete` el usuario puede continuar asumiendo la incertidumbre, y la zona pasa a `conditioned` (AC-S9, AC-S10).

**Frontera con la lógica de negocio.** `criteriaComplete`, `canCompare` y `stillComparable` son guardas de tipo `business`: el contrato las nombra y la implementación las resuelve. `stillComparable` es distinta de `canCompare` porque se evalúa antes de retirar la candidata. SceneSpec 0.2 no expresa cardinalidades, por lo que «al menos dos candidatas» no puede ser una guarda `ux`.

**Equivalencia no visual.** REQ-S8 exige una lista equivalente al mapa y navegable con teclado. Lo cubre el criterio observacional AC-S7, comprobado sobre la interfaz.

## Criterios y trazabilidad

Los 21 criterios están en [`generated/acceptance.feature`](generated/acceptance.feature) y la matriz completa en [`generated/traceability.md`](generated/traceability.md). Cuatro criterios son observacionales:

| Criterio | Método | Comprobación |
|---|---|---|
| AC-S7 | `automatic` | La lista de zonas contiene las mismas zonas que el mapa. |
| AC-S19 | `automatic` | La decisión guardada incluye la zona elegida, las descartadas y, por restricción, motivo y fuente. |
| AC-S21 | `automatic` | Al volver a los criterios desde el mapa, los valores introducidos siguen en sus campos. |
| AC-S13 | `people` | El usuario identifica el motivo y la fuente de una exclusión sin ayuda. Requiere evaluación con usuarios; no forma parte de las pruebas automáticas. |

Cadena de trazabilidad de un requisito:

`REQ-S7` (ninguna espera ni error impide volver al mapa o a los criterios) → arco `choose-site` → escena `evaluate` → `AC-S11` → `evaluating + BACK_TO_MAP → explore/zoneFocused` → `SiteSelection.tsx` → `site-selection.demo.spec.ts` y recorrido de conformidad.

## Conformidad

El arnés ([`tools/conformance/runner.mjs`](../../tools/conformance/runner.mjs)) ejecuta los 30 recorridos del plan sobre dos interfaces:

- **Guion ejecutable.** Interfaz generada por el reproductor a partir del contrato. Guardas y eventos de sistema se fijan desde el simulador.
- **Interfaz implementada.** `SiteSelection.tsx`, con la lógica de `site.ts`. Guardas y eventos de sistema se fijan mediante `window.__storydd`.

En cada estado alcanzado, el arnés comprueba que la interfaz ofrece los controles que el contrato declara y ningún otro, que comunica el mensaje declarado y que los campos de entrada coinciden con `inputs`.

El contrato declara `CONFIRM_CRITERIA` también en el estado `incomplete`. La interfaz mantiene el formulario activo en ese estado, y el arnés exige que todo control ofrecido tenga una transición declarada.

## Limitaciones del caso

- Los datos son sintéticos y el mapa no es un visor cartográfico: no hay zoom, desplazamiento, proyecciones ni capas reales.
- La alternativa textual al mapa es una lista de seis elementos. El caso no cubre la accesibilidad de un visor cartográfico.
- El brief se apoya en el supuesto EV-S1, que el validador señala con W103.
