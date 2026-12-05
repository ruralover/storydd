# ADR-001 · YAML con semántica definida, no un lenguaje nuevo

Estado: aceptada

## Contexto

SceneSpec necesita un formato de autoría. Opciones: (a) un lenguaje propio con gramática, como ink o Yarn Spinner; (b) código (un DSL embebido en TypeScript); (c) YAML/JSON con JSON Schema y semántica documentada.

## Decisión

Opción (c). YAML para la autoría, JSON equivalente para las herramientas, JSON Schema 2020-12 para la estructura y un validador para los invariantes.

## Motivos

- El contenido es un grafo con anotaciones y no requiere sintaxis propia.
- JSON Schema proporciona validación, autocompletado en editores y lectura fiable por agentes de IA sin escribir un analizador.
- Un lenguaje propio eleva el umbral de adopción, uno de los obstáculos documentados del desarrollo de interfaces basado en modelos (Myers et al., 2000).
- Un DSL en código impide el análisis estático y permite introducir lógica de negocio en la especificación.

## Consecuencias

- YAML admite construcciones propensas a error (una coma dentro de un mapa en línea divide el valor). El analizador se configura con claves únicas y los errores de sintaxis se devuelven como diagnóstico `S000`.
- No hay expresiones generales: lo que no se expresa con `set/unset/eq/neq/gte/lte` se declara como guarda de negocio.
- Los diagnósticos llevan ruta lógica y, cuando puede localizarse, la línea del archivo YAML.

## Alternativas descartadas

- **Lenguaje propio:** más legible en guiones largos, pero exige herramientas propias y aprendizaje.
- **Markdown estructurado:** legible, pero no analizable con garantías.
