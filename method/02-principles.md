# 2. Principios

El método tiene ocho principios. Cada uno indica cómo se comprueba. Los códigos E0xx y W1xx son reglas del validador de SceneSpec; «revisión» designa una pregunta que responde un revisor humano.

## P1. Intención antes que interfaz

Antes de diseñar la interfaz se escribe quién actúa, qué intenta y qué desenlace le resulta útil.

- **Comprobación automática:** el `brief` es obligatorio; cada escena declara `purpose`; todo requisito tiene al menos un criterio de aceptación (E012).
- **Revisión:** el desenlace describe algo que el usuario puede hacer o decidir, no una función del sistema.

## P2. Cada escena, un avance

Una escena existe porque el usuario sale de ella sabiendo, pudiendo o habiendo decidido algo nuevo. Si nada cambia, no es una escena.

- **Comprobación automática:** ninguna escena es inalcanzable (E005) ni, en recorridos de varias escenas, carece de salida voluntaria (E019).
- **Revisión:** el avance puede enunciarse en una frase sin nombrar componentes de interfaz.

## P3. La agencia no se sacrifica

El usuario puede salir, cancelar y volver. Ningún recorrido es obligatorio si la exploración, el retroceso o el abandono son legítimos.

- **Comprobación automática:** toda espera puede abandonarse (E010); ninguna escena retiene al usuario (E019); desde cualquier estado se alcanza un desenlace (E015); no hay estados sin salida (E007).
- **Revisión:** existe un camino corto para quien ya sabe lo que quiere. En cada decisión que abre caminos, el usuario puede decir antes de actuar qué elige, qué queda abierto y qué podrá deshacer. Ningún plazo o aviso de escasez carece de base real.

## P4. Toda acción y toda espera obtienen respuesta

El sistema comunica lo que ocurre, incluidos la espera, el vacío, el fallo y lo que no se puede hacer.

- **Comprobación automática:** los estados no interactivos declaran qué se comunica (esquema); toda espera termina y puede fallar (E008, E009); todo estado problemático tiene recuperación iniciada por el usuario (E011); se avisa de eventos que podrían ignorarse sin respuesta (W101) y de esperas cuya salida permite repetir una operación que puede haberse ejecutado (W108).
- **Comprobación en la implementación:** las pruebas de conformidad verifican que el mensaje declarado aparece y que las acciones de recuperación están disponibles.

## P5. Continuidad

Lo que el usuario decidió o introdujo se conserva entre escenas, y volver a una escena lo devuelve al estado en que la dejó.

- **Comprobación automática:** los datos que una escena necesita están declarados y tienen un estado para cuando faltan (E017); los retornos usan `resume: last` y los criterios pueden fijar el estado previo (`given.last`); se avisa cuando se vuelve a una escena con datos sin ningún criterio que indique qué reaparece (W109). `resume: last` restaura el estado de la escena, no sus datos. Los datos que deben reaparecer (selección, filtros, lo guardado) se comprueban con criterios `observe` y pruebas sobre la interfaz.
- **Revisión:** qué pierde el usuario al recargar la página y si esa pérdida es deliberada. En una superficie persistente, qué sigue reconocible tras cada cambio y si el avance se entiende sin animación.

## P6. Accesibilidad desde el guion

El destino del foco, el anuncio de cada cambio y la alternativa a lo exclusivamente visual se deciden al escribir la escena.

- **Comprobación automática:** cada escena declara `focusOnEnter`; cada mensaje puede declarar cómo se anuncia (`announce`; por defecto, sin interrumpir); la implementación pasa axe-core en todos los estados alcanzables.
- **Revisión obligatoria:** recorrido con teclado y con lector de pantalla por un revisor humano. Las herramientas automáticas detectan solo una parte de los problemas de accesibilidad; pasar axe-core no equivale a conformidad con WCAG.

## P7. Una historia que se puede probar

Cada escena se traduce en criterios ejecutables contra el modelo y contra la implementación.

- **Comprobación automática:** cada criterio Given/When/Then se ejecuta sobre el modelo y debe coincidir con él (E013); el plan de pruebas derivado cubre todas las transiciones; la implementación se recorre con ese plan.
- **Límite:** los criterios observacionales (`observe`) con `method: people` no se automatizan. El validador avisa cuando un requisito solo tiene criterios de ese tipo (W105).

## P8. La especificación no decide lo que no le corresponde

La especificación describe la experiencia. La autenticación, los permisos, la validez de los datos, los cálculos y el cumplimiento normativo pertenecen a lógica determinista verificada por separado. La regla se aplica igual a un editor humano y a un agente de IA.

- **Comprobación automática:** las guardas y acciones de negocio solo se nombran y no admiten expresiones ni asignaciones (esquema); una acción de experiencia no puede escribir un dato cuya autoridad es el negocio (E018).
- **Revisión:** ninguna regla crítica está expresada como guarda `ux`.

---

## Recomendación (no normativa): la regla del foco

No es comprobable y por eso no figura como principio.

> Cada estado muestra lo que el usuario necesita para su siguiente decisión y nada que la retrase. No se ocultan opciones para crear expectación. No se anima lo que no necesita animación, y la animación puede desactivarse.

## Lo que estos principios no dicen

Los principios no prescriben un estilo de presentación narrativo. La narrativa se emplea como técnica de análisis del recorrido (quién quiere qué y qué ocurre después).
