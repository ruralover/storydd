# Manifiesto de StoryDD

Principios de diseño de StoryDD, versión 1.0 candidata. El detalle de cada principio y su comprobación están en [method/02-principles.md](method/02-principles.md).

El método parte de dos decisiones. El flujo se diseña como el recorrido de un usuario hacia un objetivo (Scenario-Based Design, Carroll y Rosson), no como una lista de funciones. El recorrido se fija en un contrato legible por máquina, que declara escenas, estados, fallos y salidas, y que un validador comprueba.

## Qué prioriza

1. **Intención antes que interfaz.** Se define primero quién es el usuario, qué intenta y qué resultado le sirve.
2. **Cada escena, un avance.** Una escena existe si el usuario sale de ella con una información, una capacidad o una decisión nueva.
3. **La agencia no se sacrifica.** Salir, cancelar y volver forman parte del diseño.
4. **Toda acción y toda espera obtienen respuesta.** Los estados de fallo, vacío y bloqueo se especifican igual que el de éxito.
5. **Continuidad.** Los datos introducidos se conservan al cambiar de escena.
6. **Accesibilidad desde el guion.** Foco, anuncios y alternativas se declaran al escribir la escena.
7. **Una historia que se puede probar.** Lo acordado se comprueba contra el modelo y contra la implementación.
8. **La especificación no decide lo que no le corresponde.** Permisos, datos y reglas críticas pertenecen a lógica verificada, no al guion ni a un modelo de lenguaje.

## Qué deja fuera

- **Estilo narrativo en la interfaz.** La narrativa estructura el recorrido; no prescribe suspense, animación ni ocultación de opciones.
- **Productos sin recorrido.** Las herramientas de manipulación libre, como una hoja de cálculo, no tienen arco y quedan fuera del ámbito del método.
- **Validación de necesidades.** El validador detecta defectos estructurales del contrato, no requisitos mal entendidos.
- **Sustitución de la revisión humana.** Las pruebas de conformidad, las de accesibilidad automática y los usuarios simulados no reemplazan la revisión por personas ni las sesiones con usuarios.
- **Decisiones de diseño delegadas en IA.** Un agente redacta, traduce, implementa y revisa. No define necesidades ni aprueba lo construido.
- **Generación de la interfaz.** El contrato especifica el comportamiento, no la presentación.
