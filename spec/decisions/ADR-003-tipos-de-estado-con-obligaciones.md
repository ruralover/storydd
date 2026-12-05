# ADR-003 · Tipos de estado con obligaciones comprobables

Estado: aceptada

## Contexto

Un statechart trata todos los estados por igual. Desde el punto de vista de la experiencia no son equivalentes: una espera, un error y un vacío imponen obligaciones distintas hacia el usuario. Enunciadas en prosa, esas obligaciones no son comprobables.

## Decisión

Cada estado declara un `kind` entre siete: `interactive`, `waiting`, `empty`, `partial`, `error`, `blocked`, `success`. El tipo activa invariantes (E007–E011) y la obligación de declarar `feedback`.

## Motivos

- La regla de completitud pasa a ser un invariante que el validador comprueba.
- Un modelo que solo contempla el caso favorable produce diagnósticos (E009, E010); `spec/examples/invalid/02-camino-feliz.yaml` lo ilustra.
- La lista coincide con los estados que la práctica de diseño de interfaces exige tratar (carga, vacío, error, parcial, éxito), más `blocked` para permisos.

## Consecuencias

- La taxonomía es cerrada: un estado que no encaja en ninguno de los siete tipos requiere una extensión `x-` o un cambio de formato.
- El validador no detecta un `kind` mal declarado (un estado de error declarado como `interactive`). Por ello relajar un tipo es un cambio que requiere aprobación.
- E009 exige que alguna respuesta del sistema lleve a un estado problemático. SceneSpec 0.2 no tiene un tipo para una operación que no puede fallar.

## Alternativas descartadas

- **Etiquetas libres:** flexibles, sin comprobación posible.
- **Tipos más finos** (`loading`, `saving`, `validating`): más precisión con las mismas obligaciones.
- **Contratos generales** al estilo de Sismic (precondiciones, poscondiciones e invariantes en cada estado): más expresivos, pero requieren un lenguaje de expresiones.
