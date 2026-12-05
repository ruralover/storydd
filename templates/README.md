# Plantillas

| Plantilla | Actividad | Destinatario | Persistencia |
|---|---|---|---|
| `story-brief.md` | Encuadrar | Todo el equipo | Su contenido pasa al SceneSpec. |
| `scene-card.md` | Guionizar | Quien formaliza | Se desecha al formalizar. |
| `scenespec-starter.yaml` | Formalizar | Validador y generadores | Se mantiene: es la fuente de verdad. |
| `project-scorecard.md` (hoja de resultados de proyecto) | Aprender | Producto, diseño | Se mantiene como registro. |

No hay plantilla de storyflow ni de pruebas: el diagrama, el Gherkin, el plan de pruebas y la matriz de trazabilidad se generan desde el SceneSpec.

```bash
node tools/scenespec/cli.mjs validate templates/scenespec-starter.yaml
node tools/scenespec/cli.mjs mermaid  templates/scenespec-starter.yaml
node tools/scenespec/cli.mjs diff     antes.scenespec.yaml mi-flujo.scenespec.yaml --fail-on-relaxation
```

La orden `diff` compara dos versiones de un contrato y clasifica cada cambio como aclaración, ampliación, comportamiento o relajación. Con `--fail-on-relaxation` termina con código 1 si algún cambio relaja el contrato.
