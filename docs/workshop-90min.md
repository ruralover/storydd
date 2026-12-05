# Taller de 90 minutos: primer flujo con StoryDD Lite

Guion para un equipo de 3 a 6 personas (producto, diseño, ingeniería, QA) que aplica el método a un flujo real y pequeño de su producto. Resultado: un contrato validado, su diagrama y una lista de casos no previstos.

## Antes del taller

**Facilitador:**

- Elegir con el equipo un flujo de 1 a 3 escenas con al menos una espera y un posible fallo (un alta, un pago, una exportación, una reserva).
- Preparar un ordenador con el repositorio instalado (`npm install`) y proyector. La terminal se abre en la carpeta del repositorio; en Windows, si PowerShell bloquea `npm`, se usa `npm.cmd`.
- Comprobar que `npm run play -- templates/scenespec-starter.yaml` abre el reproductor en esa máquina.
- Imprimir `templates/story-brief.md` (una copia) y `templates/scene-card.md` (cuatro copias).

Las órdenes del taller se ejecutan sobre el archivo del equipo con `node tools/scenespec/cli.mjs validate|mermaid|paths|trace <archivo>`. `npm run validate` y `npm run generate` solo procesan los archivos del repositorio.

**Participantes:** sin preparación. No se requiere conocer YAML.

## Guion

| Min | Bloque | Actividad | Resultado |
|---|---|---|---|
| 0–10 | **Marco** | Presentar el método en tres frases (abajo) y su alcance. Mostrar durante dos minutos el guion ejecutable del caso de referencia (`npm run play -- spec/examples/site-selection.scenespec.yaml`) y provocar un fallo con el simulador: `ZONES_FAILED` en la espera `explore/loading`. | Alcance acordado. |
| 10–25 | **Encuadrar** | Rellenar en grupo las cinco primeras filas del brief. Marcar [E] o [S] en cada una. Escribir dos o tres requisitos como frases sobre el usuario. | Story Brief. |
| 25–45 | **Guionizar** | Enunciar el camino principal en voz alta. Dividirlo en escenas con el criterio «¿ha cambiado la pregunta?». Por parejas, una Scene Card por escena (10 min). Si una elección cambia lo que ocurre después, anotar su diferencia observable (bloque «Decisiones que abren caminos», fila a). | 1–3 fichas. |
| 45–55 | **Lectura cruzada** | Cada pareja pasa su ficha a otra, que la relee desde el punto de vista del sistema que falla: ¿y si tarda?, ¿y si no hay nada?, ¿y si falla?, ¿sin permiso?, ¿y si quiero irme? Anotar cada caso no previsto. | Lista de huecos n.º 1. |
| 55–75 | **Formalizar** | El facilitador escribe el contrato, proyectado, a partir de `templates/scenespec-starter.yaml`. El equipo dicta: estados y su tipo, eventos y su origen, guardas de negocio. Ejecutar `node tools/scenespec/cli.mjs validate <archivo>` cada pocos minutos y leer los diagnósticos con su número de línea. | SceneSpec válido. Lista de huecos n.º 2 (los diagnósticos del validador). |
| 75–85 | **Recorrer** | Generar el diagrama (`node tools/scenespec/cli.mjs mermaid <archivo>`) y mostrarlo. Una persona de producto recorre el flujo en voz alta sobre el diagrama, incluidos dos fallos. Después, recorrerlo en el guion ejecutable con `npm run play -- <archivo>`; tras editar el contrato, el botón «Volver a leer el archivo» lo recarga. | Comportamiento acordado o lista de desacuerdos. |
| 85–90 | **Cierre** | Tres preguntas (abajo). Decidir si se continúa. | Decisión. |

### Las tres frases del marco

1. «El recorrido se escribe como escenas: tramos en los que el usuario resuelve una pregunta.»
2. «Las escenas que se van a construir se convierten en un contrato que un validador comprueba: no admite esperas sin salida ni errores sin recuperación.»
3. «De ese contrato se generan el diagrama y las pruebas. La utilidad y la comprensión se evalúan con usuarios.»

Alcance: el método no genera pantallas y no sustituye la investigación con usuarios.

### Las tres preguntas del cierre

1. ¿Qué hueco de los encontrados habría llegado a producción?
2. ¿Qué parte del taller no ha producido ningún resultado?
3. ¿Se mantendría este contrato dentro de un mes? ¿Quién lo haría?

Si la respuesta a la primera es «ninguno», no se continúa con ese tipo de flujo.

## Consejos para quien facilita

- **Partir de la descripción del equipo.** Si el equipo describe lo que ve el usuario, se le deja contarlo o dibujarlo antes de introducir el contrato.
- **Bocetos sí, maquetas no.** Dos bocetos del antes y el después de un cambio bastan. Si alguien compone una pantalla completa, se le pregunta qué necesita saber el usuario en ese momento.
- **Limitar el pulido.** Las fichas son borradores de trabajo.
- **Leer los diagnósticos literalmente.** Los errores del validador son el contenido del bloque de formalización.
- **Escena o estado.** Si la discusión supera dos minutos, se elige estado y se continúa. Puede cambiarse después.
- **Reglas de negocio.** Si aparece una («solo si es administrador», «si el importe supera…»), se nombra como guarda `kind: business` y no se discute su contenido.
- **Registrar el tiempo** dedicado a cada bloque. Es un dato para decidir la adopción.

## Después del taller

- Guardar el SceneSpec junto al código del flujo.
- Rellenar la hoja de resultados de proyecto (`templates/project-scorecard.md`): huecos encontrados antes de programar y tiempo dedicado.
- Si se continúa: implementar cumpliendo `spec/conformance-contract.md` (`data-testid="scene"` con `data-scene` y `data-state`, `data-event`, `data-testid="feedback"`, `data-field`) y ejecutar el arnés (`node tools/conformance/cli.mjs --spec <archivo> --url <dirección>`) o seguir a mano los recorridos de `node tools/scenespec/cli.mjs paths <archivo>`.
- Cuando el contrato cambie: conservar la versión anterior y ejecutar `node tools/scenespec/cli.mjs diff <antes> <después>`. Clasifica cada cambio en aclaración, ampliación, comportamiento o relajación, y la clase determina quién debe aprobarlo. Con `--fail-on-relaxation` termina con código 1 si algún cambio relaja el contrato.

---

# Lista de adopción para equipos

Criterios para decidir la adopción de StoryDD y pasos para introducirlo.

## ¿Tiene sentido para nosotros?

- [ ] Hay flujos con esperas, fallos o permisos que hoy se resuelven durante la implementación.
- [ ] Ha habido defectos del tipo «el usuario se quedó bloqueado» o «esto no es lo que se acordó».
- [ ] Alguien del equipo lee YAML, o el equipo trabaja con agentes que lo editan bajo revisión.
- [ ] La interfaz admite los atributos `data-*` del contrato de conformidad (`spec/conformance-contract.md`).

Con menos de dos casillas marcadas, no se recomienda la adopción.

## Primer mes

- [ ] Taller de 90 minutos con un flujo pequeño.
- [ ] Un flujo en StoryDD Lite de principio a fin, con su hoja de resultados.
- [ ] Decidir quién aprueba los cambios de contrato (producto) y quién vigila la conformidad (QA).
- [ ] Validador en la integración continua para ese flujo.

## Para seguir

- [ ] Segundo flujo, con más escenas. Comparar el tiempo dedicado con el primero.
- [ ] Conformidad automatizada.
- [ ] Una sesión con usuarios por flujo, con tareas que incluyan fallos.
- [ ] Revisión a los tres meses: si el contrato sigue al día, si se consulta y qué defectos evitó. Si no hay respuesta, se abandona.

## Señales para abandonar

- El contrato se actualiza después del código, para que pasen las pruebas.
- Los avisos y errores se silencian sin revisarlos.
- Nadie fuera de ingeniería lo consulta.
- El tiempo de mantenimiento supera al de los defectos que evita.
