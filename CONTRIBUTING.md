# Cómo contribuir

## Entorno

Requisitos: Node.js 20 o superior y npm.

```bash
npm ci
npx playwright install chromium    # navegador para las pruebas de interfaz
```

| Orden | Función |
|---|---|
| `npm run validate` | Valida `spec/examples/site-selection.scenespec.yaml` y `templates/scenespec-starter.yaml`. |
| `npm run generate` | Regenera los derivados a partir de los contratos. |
| `npm test` | Pruebas de contrato. |
| `npm run typecheck` | Comprobación de tipos del prototipo. |
| `npm run e2e` | Pruebas de interfaz en Chromium: conformidad, accesibilidad automática y teclado. |
| `npm run check` | `generate`, `test`, `typecheck` y `e2e`, en ese orden. |
| `npm run dev` | Servidor de desarrollo del prototipo. |
| `npm run play -- <archivo.scenespec.yaml>` | Abre el reproductor sobre un contrato del disco. |
| `npm run licenses` | Inventario de licencias de las dependencias. |

La CLI se invoca con `node tools/scenespec/cli.mjs <orden> <archivo>`. Sin argumentos muestra la lista de órdenes.

## Tipos de contribución

- **Informes de uso.** Aplicación del método a un flujo, registrada con `templates/project-scorecard.md` o con la plantilla de incidencia «Informe de uso».
- **Contraejemplos.** Ver [Cómo informar de un contraejemplo](#cómo-informar-de-un-contraejemplo).
- **Correcciones** de la documentación y de las herramientas.
- **Cambios en SceneSpec o en el método.** Ver las secciones siguientes.
- **Ejecuciones del protocolo** de `validation/research-protocol.md`.
- **Referencias** para `research/`, con autor, año, título y URL o DOI.

## Reglas

- Los resultados obtenidos con usuarios simulados no se presentan como resultados con usuarios.
- Los informes no contienen datos personales. Los datos de estudios se anonimizan antes de enviarse.
- No se acepta código de otros proyectos sin licencia compatible y atribución.
- La documentación se escribe en español. Los nombres de campo y el código, en inglés.

## Antes de enviar un cambio

```bash
npm run check
```

- Los derivados (`examples/*/generated/`, `prototype/src/generated/`) no se editan a mano. Se regeneran con `npm run generate`.
- Un cambio de comportamiento en el caso de referencia modifica el contrato, los derivados y las pruebas en la misma revisión.
- No se debilita una prueba para que pase.
- La integración continua (`.github/workflows/check.yml`) ejecuta el diff semántico de cada `*.scenespec.yaml` modificado frente a la rama base. Un cambio clasificado como relajación hace fallar la comprobación y requiere aprobación explícita, con el motivo en la descripción del PR.

## Cambios en SceneSpec

Un PR que cambie el formato, un invariante o el contrato de conformidad incluye:

1. La descripción del problema con un caso concreto: un YAML que no puede escribirse o que se valida de forma incorrecta.
2. Un ADR en `spec/decisions/` con las alternativas descartadas, si cambia el formato o un invariante.
3. El cambio de esquema (`spec/scenespec.schema.json`) y de validador (`tools/scenespec/`).
4. Una prueba positiva y una negativa en `tests/scenespec.test.mjs`.
5. Un ejemplo y la actualización de `spec/specification.md`.
6. Si el cambio es incompatible, una guía de migración y una nueva versión del esquema.

Un invariante nuevo se justifica con un defecto reproducible en un contrato concreto.

## Cambios en el método

Los principios, las actividades y los requisitos normativos (N1–N7) se cambian mediante una propuesta que indique la observación que la motiva y los documentos de `method/` afectados.

## Cómo informar de un contraejemplo

Un contraejemplo es un flujo en el que SceneSpec no puede expresar un comportamiento necesario, o en el que el validador emite un diagnóstico incorrecto u omite uno esperado. Se informa con la plantilla de incidencia «Contraejemplo» e incluye:

- el comportamiento que se quería expresar o el diagnóstico esperado;
- el YAML mínimo que lo reproduce;
- la salida de `node tools/scenespec/cli.mjs validate <archivo>`.

## Versiones

- **Método:** `mayor.menor`. La etiqueta «candidata» se mantiene según la regla de `ROADMAP.md`.
- **SceneSpec:** versionado semántico. Antes de 1.0, una versión menor puede romper la compatibilidad.
- **Paquete npm:** versionado semántico con sufijo de prelanzamiento (`1.0.0-candidate.N`).
- Cada versión actualiza `CHANGELOG.md`, en formato Keep a Changelog.

## Licencia de las contribuciones

Las contribuciones se publican bajo las licencias del proyecto: Apache-2.0 para código, esquema, plantillas y ejemplos; CC BY 4.0 para documentación y método (ver `NOTICE`).
