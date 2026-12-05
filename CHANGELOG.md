# Cambios

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el paquete usa [versionado semántico](https://semver.org/lang/es/).

## 1.0.0-candidate.1 — 2026-12-05

### Añadido

- Método StoryDD 1.0 candidato: definición, principios P1–P8, glosario, proceso, patrones, roles y requisitos N1–N7 (`METHOD.md`, `method/`).
- SceneSpec 0.2: especificación, esquema JSON y contrato de conformidad (`spec/`).
- Validador con diagnósticos de esquema S000/S001, errores E001–E020 y avisos W101–W109, con número de línea.
- CLI `scenespec` con las órdenes `validate`, `criteria`, `xstate`, `mermaid`, `gherkin`, `paths`, `trace`, `diff` y `rules`.
- Arnés de conformidad para cualquier interfaz que cumpla el contrato de conformidad (`tools/conformance/`).
- Reproductor de contratos (`npm run play`) y prototipo con guion ejecutable e interfaz escrita a mano (`prototype/`).
- Caso de referencia `site-selection`: 5 escenas, 49 transiciones, 30 recorridos generados, 8 requisitos y 21 criterios de aceptación, con sus derivados (`examples/site-selection/`).
- Plantillas de Story Brief, Scene Card, SceneSpec y registro de proyecto (`templates/`).
- 61 pruebas de contrato (`npm test`) y 77 pruebas de interfaz en Chromium (`npm run e2e`).
- Integración continua en GitHub Actions (`.github/workflows/check.yml`).
