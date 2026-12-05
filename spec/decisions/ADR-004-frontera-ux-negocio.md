# ADR-004 · Frontera explícita entre experiencia y negocio

Estado: aceptada

## Contexto

Una especificación que admite reglas puede acabar conteniendo reglas críticas: quién puede ejecutar una operación, qué zona es compatible, qué dato es válido. Un agente de IA que editara la especificación decidiría entonces esas reglas.

## Decisión

Guardas, acciones y datos de contexto declaran su autoridad:

- `ux`: la especificación los define por completo (expresión declarativa sobre el contexto, o asignación de literales).
- `business`: la especificación solo los nombra y describe. La implementación los aporta y los prueba aparte.

El esquema impide que un elemento `business` tenga definición, y la regla E018 impide que una acción `ux` escriba un dato de negocio. En la implementación de referencia, una guarda de negocio sin implementación deniega.

## Motivos

- Hace comprobable el principio P8.
- Acota el efecto de una edición errónea del contrato, humana o automática.
- Permite el guion ejecutable: las guardas de negocio son entradas que fija quien prueba, sin sistemas reales.
- El plan de pruebas declara qué combinaciones de reglas de negocio ejercita cada recorrido.

## Consecuencias

- La conformidad comprueba la experiencia dadas unas respuestas del negocio; no comprueba la corrección de esas respuestas. La lógica de negocio requiere pruebas propias.
- Las condiciones no expresables en `expr` (por ejemplo, contar elementos) se declaran como guardas de negocio. En el caso de referencia, `canCompare` («hay al menos dos zonas candidatas guardadas»).
- La frontera depende de la clasificación que hace el autor. Una guarda `ux` llamada `isAdmin` pasa el validador; la revisión de P8 incluye esa comprobación.

## Alternativas descartadas

- **Lenguaje de expresiones completo:** más cómodo, pero elimina la frontera.
- **Sin guardas en la especificación:** frontera estricta, pero el contrato no podría describir ramas.
