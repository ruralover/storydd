# Recorrido de la demostración

Guía para reproducir la cadena de trazabilidad del contrato, requisito → arco → escena → criterio → comportamiento → componente → prueba → métrica, con el caso de referencia: la selección de emplazamiento (`site-selection`). Los datos del caso son sintéticos.

## Requisitos

- Node.js 20 o posterior.
- Conexión a internet para instalar las dependencias y el navegador de pruebas. El resto se ejecuta en local, sin claves ni servicios externos.

## Instalación

Todas las órdenes se ejecutan desde la carpeta del repositorio.

```bash
npm install
npx playwright install chromium
```

En Windows, si PowerShell bloquea `npm` por la directiva de ejecución de scripts, se usa `npm.cmd` (`npm.cmd install`, `npm.cmd run play -- <archivo>`) o el Símbolo del sistema.

## 1. Validar los contratos

```bash
npm run validate
```

Valida `spec/examples/site-selection.scenespec.yaml` y `templates/scenespec-starter.yaml`:

```text
✔ spec/examples/site-selection.scenespec.yaml: válido, con 2 aviso(s).
  ⚠ W103 Supuesto sin evidencia — evidence[EV-S1] (línea 35)
      «EV-S1» es un supuesto sin evidencia.
      → Sustitúyelo por investigación o datos cuando existan.
  ⚠ W105 Criterio de aceptación solo observacional — requirements[REQ-S8] (línea 66)
      El requisito solo está cubierto por criterios observacionales; no hay comprobación automática derivable.
      → Es aceptable si el requisito depende de la percepción de personas; si no, añade un criterio given/when/then.

✔ templates/scenespec-starter.yaml: válido, con 1 aviso(s).
  ⚠ W103 Supuesto sin evidencia — evidence[EV-1] (línea 20)
      «EV-1» es un supuesto sin evidencia.
      → Sustitúyelo por investigación o datos cuando existan.
```

Para cualquier otro archivo: `node tools/scenespec/cli.mjs validate <archivo>`.

`spec/examples/invalid/` contiene contratos con defectos. Por ejemplo:

```bash
node tools/scenespec/cli.mjs validate spec/examples/invalid/02-camino-feliz.yaml
```

```text
✖ spec/examples/invalid/02-camino-feliz.yaml: 3 error(es), 1 aviso(s).
  ✖ E009 Espera sin desenlace de fallo — scenes[evaluate].states.loading (línea 34)
      La espera «loading» solo contempla el caso favorable.
      → Añade al menos un evento de sistema que lleve a un estado error, partial, empty o blocked.
  ✖ E010 Espera sin salida para la persona — scenes[evaluate].states.loading (línea 34)
      Durante la espera «loading» la persona no puede cancelar ni salir.
      → Añade un evento de usuario (cancelar, volver) en el estado, en la escena o en `global`.
  ✖ E012 Requisito sin cobertura — requirements[REQ-2] (línea 16)
      Ningún criterio de aceptación cubre el requisito «REQ-2».
      → Añade un criterio con covers: [REQ-2] o retira el requisito.
  ⚠ W106 El mensaje parece una instrucción de diseño — scenes[evaluate].states.excluded.feedback (línea 46)
      «Zona excluida; se indica el motivo.» describe lo que la interfaz debe mostrar en lugar de decírselo a la persona.
      → Deja en `message` solo el texto que leerá la persona y pasa la indicación a description o a un beat.
```

El código de salida es 1. Cada diagnóstico indica la ruta lógica y la línea del YAML. Con `--json`, cada uno lleva los campos `code`, `severity`, `rule`, `path`, `message`, `hint` y `line`. `node tools/scenespec/cli.mjs rules` lista los códigos: S000 y S001 (esquema), E001–E020 (invariantes) y W101–W109 (avisos).

## 2. Generar los derivados

```bash
npm run generate
```

Escribe en `examples/site-selection/generated/`:

| Archivo | Contenido |
|---|---|
| `machine.xstate.json` | Máquina de estados para XState v5. |
| `storyflow.mmd` | Diagrama Mermaid. |
| `acceptance.feature` | Criterios en Gherkin. |
| `test-plan.json` | Recorridos que cubren todas las transiciones. |
| `traceability.md` | Matriz requisito → arco → escena → criterio → comportamiento → componente → prueba → métrica. |

y en `prototype/src/generated/site-selection.json` el paquete que carga el prototipo. El caso tiene 5 escenas, 49 transiciones y 30 recorridos.

`npm run generate` solo procesa el caso registrado en `tools/generate-all.mjs`. Para otro contrato, cada derivado se obtiene con `node tools/scenespec/cli.mjs xstate|mermaid|gherkin|paths|trace <archivo>`, y el reproductor lo abre con `npm run play -- <archivo>` sin registrarlo.

## 3. Pruebas de contrato

```bash
npm test
```

Ejecuta 61 pruebas (`tests/scenespec.test.mjs`): el caso de referencia y la plantilla son válidos; cada ejemplo inválido produce su diagnóstico; cada mutación del contrato produce su código; los diagnósticos se localizan por línea; el diff semántico clasifica los cambios; los derivados son completos y están al día con la especificación; y XState ejecuta cada recorrido igual que la semántica de referencia.

## 4. Abrir el prototipo

```bash
npm run dev
```

Sirve el prototipo en `http://localhost:5199`. La página de inicio ofrece el caso en dos modos y explica cómo abrir un contrato del disco.

![Página de inicio del prototipo](img/00-inicio.png)

### Guion ejecutable

Dirección: `http://localhost:5199/?spec=site-selection&mode=player`.

El reproductor se construye a partir del contrato, sin interfaz diseñada. Para la escena actual muestra el título, el propósito, el tipo de estado, el mensaje, los campos declarados, los controles de los eventos de usuario (las recuperaciones primero) y la navegación global. El panel **Simulador** sustituye al servicio: una casilla por cada guarda de negocio aplicable y un botón «El sistema responde: …» por cada evento de sistema del estado.

Recorrido:

1. Con la casilla «Los criterios obligatorios del proyecto están informados» sin marcar, «Confirmar criterios» → `criteria/incomplete`, con su mensaje y sus recuperaciones.
2. «Usar criterios por defecto» → `explore/loading`. Es una espera: el simulador ofrece `ZONES_LOADED`, `ZONES_EMPTY` y `ZONES_FAILED`, y la espera puede abandonarse con «Ir a los criterios».
3. «El sistema responde: ZONES_FAILED» → `explore/loadError`, con las recuperaciones «Volver a cargar las zonas» e «Ir a los criterios».
4. «Volver a cargar las zonas» y «El sistema responde: ZONES_LOADED» → `explore/browsing`.
5. «Seleccionar zona» → `explore/zoneFocused`. «Evaluar esta zona» → `evaluate/evaluating`.
6. Sin emitir ninguna respuesta del sistema, «Volver al mapa» → `explore/zoneFocused` (AC-S11): la espera se abandona y la escena de exploración se retoma en su último estado.

![Reproductor en la espera explore/loading](img/01-guion-ejecutable.png)

El desplegable «Contrato de esta escena y traza» muestra los criterios de aceptación de la escena, la accesibilidad declarada y la secuencia de transiciones de la sesión.

### Demostración

Dirección: `http://localhost:5199/?spec=site-selection&mode=demo`.

Añade una interfaz hecha a mano (`prototype/src/surfaces/SiteSelection.tsx`) y una lógica de negocio simulada y determinista (`prototype/src/domains/site.ts`) con seis zonas. Los criterios por defecto son 5 ha de superficie mínima y 10 km de distancia máxima a carretera.

Recorrido:

1. Con los campos vacíos, «Confirmar criterios» → `criteria/incomplete` (AC-S2).
2. «Usar criterios por defecto» → `explore/browsing`, con cinco zonas en el mapa y en la lista.
3. Seleccionar *Zona C — Ribera* y «Evaluar esta zona» → `evaluate/excluded`, con el motivo y su fuente (AC-S8).
4. «Volver al mapa» → `explore/zoneFocused`. La zona sigue seleccionada.
5. Evaluar *Zona A — Vega Alta* → `compatible`. «Guardar como candidata» y «Comparar candidatas» → `evaluate/needMore` (AC-S12): hacen falta dos candidatas.
6. «Volver al mapa», evaluar *Zona B — Llano del Sur* → `conditioned`. «Guardar como candidata» y «Comparar candidatas» → `compare/comparing`, con una columna por candidata.
7. «Elegir Zona A» → `resolve/reviewing`. Marcar «Hacer fallar el primer guardado» y «Guardar la decisión» → `resolve/saveError`, con las recuperaciones «Reintentar el guardado» y «Exportar la decisión a un archivo».
8. «Reintentar el guardado» → `resolve/saved`. La decisión incluye la zona elegida, las alternativas descartadas y el motivo y la fuente de cada una (AC-S19).

Variantes: *Zona D — Cerro Norte* → `evaluate/incomplete`, con el dato que falta, y «Continuar asumiendo la incertidumbre» → `conditioned` (AC-S9, AC-S10). Con 500 ha de superficie mínima y 1 km de distancia máxima, «Confirmar criterios» → `explore/noResults`; «Ir a los criterios» devuelve a `criteria/editing` con los valores en sus campos (AC-S21).

El mapa permanece visible en las cinco escenas.

![Demostración: zona excluida con motivo y fuente](img/02-zona-excluida.png)

### Reproductor de archivos

```bash
npm run play -- spec/examples/site-selection.scenespec.yaml
```

`tools/play.mjs` valida el archivo, arranca el servidor de desarrollo (o reutiliza el que ocupe el puerto 5199), imprime la dirección y la abre en el navegador; con `--no-open` no la abre. Equivale a añadir `?file=<ruta relativa al repositorio>` a la dirección del prototipo. El botón «Volver a leer el archivo» recarga el contrato del disco. Si el contrato no es válido, la página muestra los diagnósticos del validador en lugar del recorrido. Solo se cargan archivos `.yaml` o `.yml`, y solo con el servidor de desarrollo.

## 5. Pruebas de la interfaz

```bash
npm run e2e
```

Ejecuta 77 pruebas en Chromium (`prototype/e2e/`):

| Archivo | Qué comprueba | Pruebas |
|---|---|---|
| `conformance.spec.ts` | Conformidad con el arnés genérico (`tools/conformance/`), que no contiene conocimiento del caso. Cada recorrido del plan generado, con auditoría en cada estado alcanzado: escena, estado, controles ofrecidos, mensaje, recuperaciones y campos. 30 recorridos sobre el guion ejecutable y 30 sobre la interfaz hecha a mano, abierta con `?test=1` y dirigida por `window.__storydd`. | 60 |
| `harness-inputs.spec.ts` | Detección de campos de entrada por el arnés: no declarados, ausentes, no observables y excluidos con `data-storydd-ignore`. | 6 |
| `file-player.spec.ts` | Reproductor de archivos: un contrato del disco se recorre completo y es conforme; un contrato no válido muestra los diagnósticos; solo se cargan archivos YAML. | 3 |
| `site-selection.demo.spec.ts` | Recorrido completo; datos incompletos (AC-S9, AC-S10); sin resultados; mapa siempre visible; AC-S7, AC-S19 y AC-S21. | 5 |
| `a11y.spec.ts` | axe-core (etiquetas WCAG 2.x A y AA) en cada estado del guion ejecutable; en la interfaz hecha a mano, en el estado inicial y en el estado final de cada recorrido; teclado. | 3 |

## 6. Ver la deriva detectada

Dos modificaciones muestran qué comprobación detecta cada clase de deriva.

- **Modificar el contrato.** En `spec/examples/site-selection.scenespec.yaml`, cambiar el destino de `SAVE_FAILED` en `resolve/saving` de `saveError` a `reviewing`. `npm run validate` da dos errores: `saveError` queda inalcanzable (E006) y la espera `saving` ya no tiene desenlace de fallo (E009).
- **Modificar lo derivado.** Sin tocar el contrato, cambiar en `prototype/src/generated/site-selection.json` `"SAVE_FAILED":{"target":"saveError"}` por `"SAVE_FAILED":{"target":"reviewing"}`. `npm test` falla en la prueba «el paquete generado que usa el prototipo está al día con la especificación», y la conformidad falla en los recorridos que pasan por esa transición.

Después se deshace el cambio. `npm run generate` restaura los derivados.

El arnés solo observa lo declarado en el contrato: estados, eventos, mensajes y campos de entrada (`inputs`). No observa datos, reglas de negocio, atajos de teclado ni lo que se conserva al volver a una escena.

## 7. Ver un cambio de contrato clasificado

La orden `diff` compara dos versiones de un SceneSpec y clasifica cada cambio en aclaración, ampliación, comportamiento o relajación. La clase determina quién debe aprobarlo (`method/07-roles-and-governance.md`).

Se copia `spec/examples/site-selection.scenespec.yaml` a un archivo temporal (aquí, `despues.scenespec.yaml`), se cambia en la copia el destino de `SAVE_FAILED` de `saveError` a `reviewing` y el mensaje de `saving`, y se ejecuta:

```bash
node tools/scenespec/cli.mjs diff spec/examples/site-selection.scenespec.yaml despues.scenespec.yaml --fail-on-relaxation
```

```text
Cambios de spec/examples/site-selection.scenespec.yaml a despues.scenespec.yaml: 1 comportamiento · 1 aclaracion

Cambio de comportamiento (requiere aprobación de producto)
  • resolve/saving · SAVE_FAILED
      → saveError  ⇒  → reviewing

Aclaración (revisión normal)
  • scenes[resolve].states.saving.feedback
      Mensaje: «Guardando la decisión…» → «Estamos guardando la decisión…» (afecta a la conformidad)

Aviso: la versión nueva no es válida. Ejecuta validate.
```

El código de salida es 0: ningún cambio relaja el contrato. `--json` da la misma información estructurada. `--fail-on-relaxation` hace que la orden termine con código 1 si algún cambio relaja el contrato; así se usa en `.github/workflows/check.yml`, que se ejecuta en GitHub en cada cambio.

## 8. Ejecutar el arnés sobre la demostración

El arnés que usa `npm run e2e` se puede lanzar por línea de órdenes contra cualquier URL. Con el servidor de `npm run dev` en marcha en otra terminal:

```bash
node tools/conformance/cli.mjs --spec spec/examples/site-selection.scenespec.yaml --url "http://localhost:5199/?spec=site-selection&mode=demo&test=1"
```

Ejecuta los 30 recorridos del plan sobre la interfaz hecha a mano. `?test=1` activa el gancho `window.__storydd`, con el que el arnés fija las guardas de negocio y emite los eventos de sistema. En cada estado alcanzado audita y clasifica: recorrido fallido, `undeclared-state`, `undeclared-control`, `missing-control`, `feedback-mismatch`, `untracked-control` y, para los campos, `undeclared-input`, `missing-input` y `untracked-input`. El código de salida es 0 si todos los recorridos pasan y no hay hallazgos de severidad error, 1 en caso contrario y 2 si la orden no puede ejecutarse. `--out informe.json` guarda el informe; `--timeout ms` cambia la espera por paso (5000 por defecto).

Los requisitos que debe cumplir una interfaz para este recorrido están en `spec/conformance-contract.md`.

## Todo junto

```bash
npm run check    # generate + test + typecheck + e2e
```

## Problemas conocidos

- El puerto 5199 debe estar libre o servir ya el prototipo. El servidor no elige otro puerto.
- En Windows, la salida del validador usa símbolos Unicode (✔ ✖ ⚠); una consola antigua puede no mostrarlos. `--json` los evita.
- En Windows, PowerShell puede bloquear `npm`; se usa `npm.cmd`.
- `npm run validate` y `npm run generate` solo procesan los archivos del repositorio. Para otro contrato: `node tools/scenespec/cli.mjs <orden> <archivo>` y `npm run play -- <archivo>`.
- El arnés solo observa lo declarado: estados, eventos, mensajes y campos de entrada.
- axe-core no equivale a una auditoría de accesibilidad. En la interfaz hecha a mano se ejecuta en el estado inicial y en el estado final de cada recorrido, no en los intermedios. Las pruebas no incluyen lectores de pantalla.
