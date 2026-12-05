# ADR-002 · Compilar a XState v5 en lugar de adoptarlo como formato o de escribir un motor

Estado: aceptada

## Contexto

El contrato debe poder ejecutarse. Opciones: (a) usar la configuración de XState como formato de autoría; (b) escribir un motor propio; (c) un formato propio que se compila a XState; (d) SCXML.

## Decisión

Opción (c). SceneSpec define un subconjunto de statecharts (dos niveles, escena y estado; historia superficial; transiciones con guarda) y `tools/scenespec` lo compila a la configuración JSON de `createMachine` de XState v5.

## Motivos

- La configuración de XState no tiene campos para tipos de estado, requisitos, criterios, evidencia ni la frontera entre experiencia y negocio. Añadirlos en `meta` los dejaría sin validación.
- XState es un motor de statecharts con licencia MIT e integración con React. Reimplementarlo no aporta nada.
- Un subconjunto pequeño permite un análisis estático sencillo (alcanzabilidad, estados sin camino al desenlace) y diagnósticos precisos.
- SCXML es un estándar W3C, pero su XML es poco adecuado para la autoría y carece de capa de experiencia.

## Consecuencias

- La semántica tiene dos implementaciones: la de referencia (`model.mjs`, usada por el validador y el generador de recorridos) y la máquina XState. Una prueba de contrato ejecuta todos los recorridos generados en ambas y exige el mismo resultado.
- Se fija la versión mayor XState 5. Una versión mayor posterior requiere revisar el generador.
- No se usa `xstate/graph` para generar recorridos. El generador propio trata las guardas de negocio como entradas del recorrido, lo que la utilidad genérica no hace sin configuración adicional.
- Lo que SceneSpec no expresa (paralelismo, anidamiento profundo, temporizadores) queda fuera aunque XState lo admita.

## Alternativas descartadas

- **XState como formato:** sin trabajo de compilación, pero sin comprobaciones de experiencia.
- **Motor propio en ejecución:** control total a cambio de un mantenimiento innecesario.
- **SCXML:** estándar, pero menos adecuado para la autoría y con menos herramientas en el ecosistema web. La exportación a SCXML sigue siendo posible.
