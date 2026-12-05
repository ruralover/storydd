# Contrato de conformidad de una interfaz

Estado: parte de SceneSpec 0.2.

Este documento define qué debe exponer una interfaz, con independencia de su tecnología, para que el arnés genérico (`tools/conformance/`) la recorra con el plan de pruebas derivado de su SceneSpec. No condiciona el diseño visual.

## 1. Posición

Un elemento con `data-testid="scene"`, presente en todo momento, con dos atributos que reflejan la posición actual:

- `data-scene`: identificador de la escena.
- `data-state`: identificador del estado dentro de esa escena.

```html
<section data-testid="scene" data-scene="resolve" data-state="saving">…</section>
```

## 2. Acciones del usuario

Cada acción disponible en el estado actual es un control visible y habilitado con `data-event="<ID_DEL_EVENTO>"`. Al accionarlo (clic) se emite ese evento.

```html
<button data-event="STOP_WAITING">Dejar de esperar</button>
```

- En un estado solo están disponibles los eventos de usuario a los que el contrato asigna una transición desde ese estado (en el estado, en la escena o en `global`).
- Un control oculto o deshabilitado no cuenta como disponible.
- Con un diálogo modal abierto (`<dialog>` abierto con `showModal()`) o dentro de un elemento `inert`, lo que queda fuera del diálogo o dentro del elemento inerte no cuenta como disponible. La misma regla se aplica a los campos.
- Si varios controles emiten el mismo evento con datos distintos (una lista de elementos seleccionables), todos llevan el mismo `data-event`.

## 3. Mensaje del estado

Un elemento con `data-testid="feedback"` cuyo texto contiene el `feedback.message` del estado actual, cuando el estado lo declara.

## 4. Campos de entrada

Cada campo que el usuario puede rellenar o cambiar (cajas de texto, listas, casillas, botones de opción, áreas editables) lleva `data-field="<id>"`, con el identificador que el estado declara en `inputs`.

```html
<input data-field="minArea" type="number">
```

- Si el estado declara `inputs` (aunque sea una lista vacía), solo pueden estar visibles y habilitados esos campos.
- Un campo compuesto por varios controles (una casilla por elemento) repite el mismo `data-field`.
- Un campo oculto, deshabilitado o de solo lectura no cuenta como disponible.
- Los controles que no forman parte del producto (paneles de demostración o de depuración) se excluyen envolviéndolos en un elemento con `data-storydd-ignore`.

## 5. Gancho de prueba

El arnés sustituye al sistema y a las reglas de negocio. Para ello la interfaz expone, al menos en modo de prueba, un objeto global:

```js
window.__storydd = {
  // Fija el resultado de las guardas de negocio. Las no incluidas valen false.
  setGuards(guards /* { [guardId]: boolean } */) {},
  // Emite un evento de sistema, como si lo hubiera producido el servicio real.
  emit(eventId /* string */) {},
};
```

Mientras el gancho está activo:

- las guardas `kind: business` se resuelven con lo fijado por `setGuards`, no con la lógica real;
- los servicios reales o simulados no emiten por su cuenta eventos de sistema (pueden seguir cargando datos);
- las guardas `kind: ux` y las acciones funcionan con normalidad.

El gancho solo debe existir en compilaciones o modos de prueba. En el prototipo se activa con `?test=1`.

## 6. Qué comprueba el arnés

Para cada recorrido del plan, el arnés fija las guardas, acciona el control o emite el evento de sistema y espera la posición prevista. En cada estado alcanzado audita:

| Hallazgo | Severidad | Significado |
|---|---|---|
| Recorrido fallido | error | La interfaz no llega a la escena y estado previstos, o no ofrece el control necesario. |
| `undeclared-state` | error | La interfaz muestra una posición que el contrato no declara. |
| `undeclared-control` | error | Ofrece un evento desconocido, o uno sin transición en ese estado. |
| `missing-control` (recuperación) | error | Falta una recuperación declarada. |
| `missing-control` (otros) | aviso | Falta un control permitido; puede depender de datos. |
| `feedback-mismatch` | error | El mensaje declarado no aparece. |
| `untracked-control` | aviso | Botón o enlace visible sin `data-event`: comportamiento que el contrato no observa. |
| `undeclared-input` | error | En un estado que declara sus `inputs`: campo con un `data-field` que no está entre ellos, o campo sin `data-field`. |
| `missing-input` | error | El estado declara un campo y la interfaz no lo ofrece. |
| `untracked-input` | aviso | Campo visible en un estado que no declara `inputs`: el contrato no lo restringe. |

## 7. Qué no comprueba

- La corrección de la lógica de negocio: las guardas y los eventos de sistema los fija el arnés.
- Datos, cálculos, contenido dinámico, persistencia. De un campo solo se comprueba su presencia o ausencia; no su tipo, sus opciones ni su validación.
- Aspecto, accesibilidad o comprensión.
- Comportamiento que no pase por controles con `data-event` ni por campos (atajos de teclado, gestos, temporizadores). Los botones y enlaces sin `data-event` producen aviso; el resto no es observable para el arnés.
- Campos que la interfaz dibuja sin elementos de formulario nativos ni `contenteditable` (por ejemplo, un selector construido solo con `div`).

## 8. Uso

```bash
node tools/conformance/cli.mjs --spec mi-flujo.scenespec.yaml --url http://localhost:3000/?test=1 --out informe.json
```

Código de salida: 0 si todos los recorridos pasan y no hay hallazgos de severidad error; 1 en caso contrario; 2 si la orden no puede ejecutarse.
