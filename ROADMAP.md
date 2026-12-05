# Hoja de ruta

Versiones vigentes: método 1.0 candidata, SceneSpec 0.2.

## Trabajo previsto

- Exportación a SCXML y evaluación de la compatibilidad con XState 6, con ADR en `spec/decisions/`.
- Conformidad con mensajes dinámicos o traducidos.
- Evaluación de la necesidad de estados paralelos en SceneSpec.
- Correspondencia entre un estado de SceneSpec y una *story* de Storybook.
- Caso con interfaz y servicios reales, con el contrato en integración continua.
- Revisión de accesibilidad del prototipo con lector de pantalla.
- Evaluación con usuarios, planificada en [validation/research-protocol.md](validation/research-protocol.md).
- Editor visual mínimo de storyflow (lectura y edición del grafo).

## Fuera de alcance

- Generación de interfaces a partir de SceneSpec.
- Interfaz adaptativa en producción.
- Certificación o estandarización.

## Regla de versionado

La versión 1.0 del método pierde la etiqueta «candidata» cuando los estudios 1 y 2 del [protocolo](validation/research-protocol.md) se hayan ejecutado con resultado favorable y un equipo independiente de los autores los haya replicado.
