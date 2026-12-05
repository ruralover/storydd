# 5. Proceso

StoryDD consta de cinco actividades iterativas. Se ejecutan a dos velocidades:

- **Rápida y desechable** (Encuadrar, Guionizar): texto en borrador, barato de cambiar. Decide qué se construye.
- **Lenta y comprobada** (Formalizar, Construir y comprobar): solo para lo que se va a construir.

La quinta actividad, **Aprender**, es la única que produce evidencia con usuarios.

```mermaid
flowchart LR
  E[1 Encuadrar] --> G[2 Guionizar]
  G --> F[3 Formalizar]
  F --> C[4 Construir y comprobar]
  C --> A[5 Aprender]
  A -->|la necesidad era otra| E
  A -->|falta o sobra una escena| G
  C -->|el contrato no describe lo que hace falta| F
  F -->|el validador revela un hueco del guion| G
  G -->|no sabemos lo suficiente| E
```

Las actividades no son fases cerradas. Las «condiciones para avanzar» indican cuándo el trabajo de la actividad siguiente tiene base suficiente.

**Cuándo formalizar.** El contrato cierra y protege un comportamiento ya decidido; no sirve para descubrirlo.

| Todavía no | Ahora |
|---|---|
| El recorrido cambia en cada iteración. | Dos iteraciones seguidas sin cambios en las escenas ni en las decisiones. |
| Se discute qué percibe el usuario. | El flujo se entrega a otro equipo o a un agente, o se va a mantener. |
| Nadie más va a construirlo ni a mantenerlo. | Hay esperas, fallos, permisos o datos guardados cuyo tratamiento no está decidido. |
| | Un prototipo con decisiones que abren caminos se considera terminado. |

Hasta entonces bastan la ficha, el boceto y el prototipo. Formalizar antes añade coste de cambio. No formalizar deja sin decidir el comportamiento por omisión del prototipo.

**Punto de entrada.** El orden del diagrama es el de las dependencias entre artefactos, no el de la conversación con los interesados. Si la discusión trata de lo que el usuario percibe, se parte de un boceto, una historia o un ejemplo. El contrato se presenta cuando hay un comportamiento que acordar.

## Modalidades

| | **StoryDD Lite** | **StoryDD Full** |
|---|---|---|
| Para | Un flujo de 1–3 escenas, con sus esperas y fallos, a cargo de una persona o un equipo pequeño | Producto o flujo con 4 o más escenas, o construido por varios equipos o agentes |
| Encuadrar | Brief de cinco líneas, que puede escribirse en el propio contrato | Brief completo con evidencia y métricas |
| Guionizar | Scene Cards de pocas líneas y lectura cruzada (puede hacerla el mismo autor en una segunda pasada) | Scene Cards, boceto de storyflow y lectura cruzada por otra persona |
| Formalizar | SceneSpec; validador sin errores; recorrido del diagrama generado o del guion ejecutable | Lo anterior, más revisión del contrato y guion ejecutable con producto |
| Construir y comprobar | Ejecución manual de los recorridos generados, anotada | Pruebas de conformidad y axe-core en integración continua |
| Aprender | Al menos una sesión con un usuario, o riesgo declarado | Estudio con usuarios representativos; revisión de accesibilidad con tecnologías de apoyo |

Lite mantiene los siete requisitos normativos (`08-quality-gates.md`) en su forma mínima.

---

## 1. Encuadrar

**Propósito.** Determinar de quién es el problema y qué desenlace le sirve, antes de diseñar la interfaz.

**Preguntas.** Quién actúa y con qué pericia. En qué situación. Qué le impide hoy lograrlo. Qué puede hacer o decidir al terminar. Qué queda fuera. Qué es evidencia y qué es supuesto.

**Acciones.**
1. Reunir el material disponible: investigación, datos de uso, tickets de soporte, entrevistas.
2. Escribir el Story Brief (`templates/story-brief.md`).
3. Marcar cada afirmación como evidencia o como supuesto.
4. Redactar los requisitos como enunciados sobre el usuario, no sobre el sistema.

**Información mínima.** Un protagonista concreto, un desenlace y al menos una fuente distinta de la intuición del equipo. Si no existe, se declara (`kind: assumption`).

**Artefacto.** Story Brief. *Consumidor:* todo el equipo. *Decisión que habilita:* qué queda fuera.

**Responsable sugerido.** Producto, con investigación de usuarios. Ingeniería aporta las restricciones.

**Colaboración.** QA formula cómo se sabrá que el desenlace se ha logrado; de ahí salen las métricas. Un agente de IA puede resumir material y proponer un borrador; no decide cuál es la necesidad.

**Errores frecuentes.** Describir una función («el sistema permitirá…»). Protagonista genérico. Desenlace que es una pantalla («llega al panel»). Supuestos presentados como hechos.

**Condición para avanzar.** Un lector ajeno al equipo puede decir, a partir del brief, qué intenta el usuario y qué no se va a hacer.

**Cuándo volver aquí.** Cuando al guionizar aparece una escena cuyo propósito no puede justificarse, o cuando una sesión con usuarios muestra que el problema era otro.

---

## 2. Guionizar

**Propósito.** Determinar el recorrido: qué escenas hay, en qué orden pueden ocurrir y qué puede fallar.

**Preguntas.** Qué avances necesita el usuario para llegar al desenlace. Qué sabe al entrar en cada escena. Qué decide. Qué ocurre si espera, si no hay datos, si falla. Cómo vuelve atrás. Cómo sale.

**Acciones.**
1. Escribir el camino principal como una historia breve en prosa.
2. Dividirla en escenas con el criterio de frontera (`03-glossary.md`).
3. Rellenar una Scene Card por escena (`templates/scene-card.md`).
4. Dibujar el storyflow a mano: cajas, flechas y, diferenciado, todo lo que no es el camino principal.
5. Para cada elección que cambia lo que viene después, rellenar el bloque «Decisiones que abren caminos» de la ficha: diferencia observable, alcance, reversibilidad, plazo, incertidumbre, vigencia y retorno (`06-patterns.md`, patrón 5).
6. Si una misma superficie permanece mientras cambia la pregunta, dibujar el «antes y después» de cada cambio (`06-patterns.md`, patrón 6).
7. **Lectura cruzada.** Otra persona lee las fichas en el papel de sistema que falla. En cada escena pregunta qué ocurre si la operación tarda, si no hay datos, si falta permiso, si el usuario quiere salir y si la operación se ejecutó pero la respuesta no llegó. En cada decisión que abre caminos recorre las dos opciones desde el mismo punto de partida.

**Información mínima.** El brief. No se requiere diseño visual acabado. Un boceto de antes y después es útil cuando la superficie persiste.

**Artefacto.** Scene Cards y boceto de storyflow. *Consumidor:* quien formaliza. *Decisión que habilita:* qué escenas se construyen ahora. Las fichas se desechan al formalizar y no se mantienen.

**Responsable sugerido.** Diseño de experiencia, con producto.

**Colaboración.** Ingeniería señala dónde habrá esperas y fallos (llamadas a servicios, permisos). QA participa en la lectura cruzada. Un agente puede proponer fichas y buscar discontinuidades (`prompts/02-generate-scene-cards.md`, `prompts/03-detect-discontinuities.md`).

**Errores frecuentes.** Una escena por pantalla. Escenas sin tensión. Solo camino principal. Diseñar pantallas completas (el boceto de antes y después son dos dibujos, no una maqueta). Pulir las fichas. Ofrecer elecciones que no cambian nada posterior. Tratar igual una preferencia de presentación y una decisión que cierra una vía.

**Condición para avanzar.** Cada escena que se va a construir tiene respondido qué ocurre con éxito, error, espera, vacío, datos incompletos y falta de permiso, aunque la respuesta sea «no aplica» con su motivo. Cada decisión que abre caminos tiene escrita su diferencia observable.

**Cuándo volver aquí.** Cuando el validador revela un hueco de diseño y no de sintaxis (por ejemplo, una espera sin salida prevista).

---

## 3. Formalizar

**Propósito.** Expresar las escenas que se van a construir en un contrato comprobable por máquina.

**Preguntas.** Qué estados tiene cada escena y de qué tipo. Quién emite cada evento. Qué condiciones son de experiencia y cuáles de negocio. Qué criterio verifica cada requisito.

**Acciones.**
1. Partir de `templates/scenespec-starter.yaml`.
2. Trasladar brief, requisitos y escenas. Asignar tipo a cada estado.
3. Declarar los eventos con su origen. Nombrar las guardas y acciones de negocio sin implementarlas.
4. Escribir al menos un criterio por requisito. `node tools/scenespec/cli.mjs criteria <archivo>` propone un borrador con las transiciones sin criterio; a cada criterio propuesto se le asigna el requisito que verifica y se eliminan los que no verifican ninguno.
5. Ejecutar el validador y corregir hasta que no haya errores. Revisar los avisos.
6. Trasladar cada decisión que abre caminos: sus opciones como eventos, sus condiciones como guardas y su resultado observable como criterio. Lo que debe sobrevivir a un retorno (nombres, valores, selección) se escribe como criterio `observe` con `method: automatic` y se prueba sobre la interfaz, porque `resume: last` restaura el estado de la escena y no sus datos.
7. Generar el diagrama y recorrer el guion ejecutable con producto: un participante emite los eventos de usuario y otro los de sistema. `npm run play -- <archivo>` abre el reproductor sobre cualquier contrato del disco. En StoryDD Lite el recorrido puede hacerse sobre el diagrama generado (`mermaid`).

**Información mínima.** Scene Cards de lo que se construye.

**Artefacto.** Documento SceneSpec. *Consumidores:* el validador, el generador de pruebas y quien implementa (persona o agente). *Decisión que habilita:* empezar a construir con comportamiento acordado.

**Responsable sugerido.** Diseño de experiencia e ingeniería, conjuntamente. Producto aprueba.

**Colaboración.** Un agente puede traducir fichas a SceneSpec (`prompts/04-derive-states.md`) e iterar con el validador. No define reglas de negocio ni aprueba el contrato.

**Errores frecuentes.** Presentar el contrato a quien aún decide la experiencia. Dar por conservados los datos porque la transición usa `resume: last`. Formalizar escenas no decididas. Reglas de negocio en guardas `ux`. Estados por componente. Cambiar el tipo de un estado para eliminar un error del validador.

**Condición para avanzar.** Validador sin errores; avisos revisados; producto ha recorrido el guion ejecutable (en Lite, al menos el diagrama generado) y aprueba el comportamiento, incluidos los fallos.

**Cuándo volver aquí.** Cada vez que cambie el comportamiento. Un comportamiento nuevo modifica contrato, derivados y pruebas en la misma revisión de código.

---

## 4. Construir y comprobar

**Propósito.** Implementar la interfaz y verificar automáticamente que cumple el contrato.

**Preguntas.** Si la interfaz muestra la escena y el estado que el contrato predice ante cada evento. Si comunica lo declarado. Si las recuperaciones están disponibles. Si hay comportamiento que el contrato no describe.

**Acciones.**
1. Generar los derivados con la CLI: `node tools/scenespec/cli.mjs xstate|mermaid|gherkin|paths|trace <archivo>` (máquina XState, diagrama, Gherkin, plan de pruebas, trazabilidad). `npm run generate` regenera únicamente los del caso de referencia del repositorio.
2. Diseñar e implementar la interfaz. El contrato no restringe la presentación.
3. Implementar la lógica de negocio que el contrato solo nombra, con sus propias pruebas.
4. Exponer escena, estado, acciones y mensaje según el contrato de conformidad (`spec/conformance-contract.md`): `data-testid="scene"` con `data-scene` y `data-state`, un control `data-event` por acción, el mensaje en `data-testid="feedback"` y, en modo de prueba, el gancho `window.__storydd`.
5. Ejecutar la conformidad (`node tools/conformance/cli.mjs --spec <archivo> --url <url>`) y axe-core en todos los estados alcanzables.
6. Escribir pruebas específicas para los criterios observacionales marcados `automatic`.

El diseño visual se realiza en esta actividad, en paralelo. La dirección visual, si existe, es una extensión opcional (`x-visual`).

**Información mínima.** SceneSpec aprobado.

**Artefactos.** Implementación, informe de pruebas, matriz de trazabilidad. *Consumidor:* quien decide la publicación. *Decisión que habilita:* pasar a usuarios.

**Responsable sugerido.** Ingeniería y diseño. QA es responsable de la conformidad.

**Colaboración.** Un agente puede implementar y ejecutar el bucle de pruebas (`prompts/05-generate-tests.md`, `prompts/06-audit-implementation.md`). Si la única forma de pasar las pruebas es cambiar el contrato, se detiene y consulta.

**Errores frecuentes.** Generar la interfaz copiando la tabla de transiciones del contrato y tomar la conformidad como prueba del diseño: en ese caso solo se verifica la copia. Debilitar una prueba para que pase. Añadir un control que el contrato no contempla. Tratar la conformidad como validación de experiencia: verifica que se construyó lo acordado, y solo en lo que pasa por estados, eventos, mensajes y campos declarados.

**Condición para avanzar.** Conformidad completa; axe-core sin infracciones; criterios automáticos superados; divergencias resueltas en el código o, con aprobación, en el contrato.

**Cuándo volver aquí.** Siempre que falle una prueba de conformidad tras un cambio.

---

## 5. Aprender

**Propósito.** Determinar con usuarios reales si lo construido sirve. Es la única actividad que produce evidencia de experiencia.

**Preguntas.** Si logran el desenlace. Si entienden lo que ocurre en cada estado. Si se recuperan de los fallos. Si pueden usarlo con teclado y lector de pantalla. Qué escena sobra o falta.

**Acciones.**
1. Preparar tareas que incluyan fallos (estados `error`, `empty`, `blocked` y `partial`). Si hay decisiones que abren caminos, incluir la **prueba de lectura**: antes de actuar, el usuario dice qué elige, qué camino queda abierto y qué podrá deshacer; después, señala en la pantalla dónde se ve esa consecuencia.
2. Observar a usuarios representativos. Registrar por escena y estado.
3. Revisión de accesibilidad con tecnologías de apoyo, por un revisor humano.
4. Resolver los criterios `method: people`.
5. Sustituir los supuestos del brief por lo observado.
6. Anotar el resultado (`templates/project-scorecard.md`).

**Información mínima.** Un prototipo que pase la conformidad.

**Artefacto.** Hallazgos por escena. *Consumidor:* producto y diseño. *Decisión que habilita:* publicar, cambiar el guion o replantear el brief.

**Responsable sugerido.** Investigación de usuarios o diseño.

**Colaboración.** Un agente puede ayudar a preparar guiones o a transcribir. Los usuarios simulados no cuentan como evidencia.

**Errores frecuentes.** Probar solo el camino principal. Dar por validada la experiencia porque las pruebas automáticas pasan. Considerar validado un producto con una sola sesión.

**Condición para cerrar la iteración.** Los criterios `people` tienen resultado registrado, o el riesgo de no tenerlo está aceptado por escrito por quien decide la publicación.
