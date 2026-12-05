# language: es
# Generado desde SceneSpec «site-selection». No editar a mano: corrige la especificación.
Característica: Elegir emplazamiento para una planta agroindustrial
  Una decisión de emplazamiento guardada, con las alternativas descartadas y el motivo y la fuente de cada restricción.

  @AC-S21 @REQ-S1 @escena-criteria @observacional @automatic
  Escenario: AC-S21 — Al volver a los criterios desde el mapa, la superficie mínima y la distancia máxima introducidas siguen en sus campos.
    Dado que la persona está en la escena "Definir criterios"
    Entonces se constata: Al volver a los criterios desde el mapa, la superficie mínima y la distancia máxima introducidas siguen en sus campos.

  @AC-S1 @REQ-S1 @escena-criteria
  Escenario: AC-S1 — Definir criterios: CONFIRM_CRITERIA desde editing
    Dado que la escena "criteria" está en el estado "editing"
    Y la condición "Los criterios obligatorios del proyecto están informados" se cumple
    Cuando la persona elige "Confirmar criterios"
    Entonces la escena "explore" queda en el estado "loading"
    Y se comunica: "Buscando zonas que cumplan tus criterios…"

  @AC-S2 @REQ-S1 @escena-criteria
  Escenario: AC-S2 — Definir criterios: CONFIRM_CRITERIA desde editing
    Dado que la escena "criteria" está en el estado "editing"
    Y la condición "Los criterios obligatorios del proyecto están informados" no se cumple
    Cuando la persona elige "Confirmar criterios"
    Entonces la escena "criteria" queda en el estado "incomplete"
    Y se comunica: "Faltan criterios obligatorios. Complétalos o usa los valores por defecto."

  @AC-S3 @REQ-S1 @escena-criteria
  Escenario: AC-S3 — Definir criterios: USE_DEFAULTS desde incomplete
    Dado que la escena "criteria" está en el estado "incomplete"
    Cuando la persona elige "Usar criterios por defecto"
    Entonces la escena "explore" queda en el estado "loading"
    Y se comunica: "Buscando zonas que cumplan tus criterios…"

  @AC-S4 @REQ-S2 @escena-explore
  Escenario: AC-S4 — Explorar zonas: SELECT_ZONE desde browsing
    Dado que la escena "explore" está en el estado "browsing"
    Cuando la persona elige "Seleccionar zona"
    Entonces la escena "explore" queda en el estado "zoneFocused"

  @AC-S5 @REQ-S7 @escena-explore
  Escenario: AC-S5 — Explorar zonas: GO_CRITERIA desde loading
    Dado que la escena "explore" está en el estado "loading"
    Cuando la persona elige "Ir a los criterios"
    Entonces la escena "criteria" queda en el estado "editing"

  @AC-S6 @REQ-S7 @escena-explore
  Escenario: AC-S6 — Explorar zonas: ZONES_FAILED desde loading
    Dado que la escena "explore" está en el estado "loading"
    Cuando el sistema emite ZONES_FAILED
    Entonces la escena "explore" queda en el estado "loadError"
    Y se comunica: "No se han podido cargar las zonas. Tus criterios siguen guardados."

  @AC-S7 @REQ-S8 @escena-explore @observacional @automatic
  Escenario: AC-S7 — Todas las zonas visibles en el mapa aparecen en la lista con la misma información y pueden seleccionarse con teclado.
    Dado que la persona está en la escena "Explorar zonas"
    Entonces se constata: Todas las zonas visibles en el mapa aparecen en la lista con la misma información y pueden seleccionarse con teclado.

  @AC-S8 @REQ-S3 @escena-evaluate
  Escenario: AC-S8 — Evaluar restricciones: RESULT_EXCLUDED desde evaluating
    Dado que la escena "evaluate" está en el estado "evaluating"
    Cuando el sistema emite RESULT_EXCLUDED
    Entonces la escena "evaluate" queda en el estado "excluded"
    Y se comunica: "La zona queda excluida por un criterio que no admite excepciones."

  @AC-S9 @REQ-S4 @escena-evaluate
  Escenario: AC-S9 — Evaluar restricciones: RESULT_INCOMPLETE desde evaluating
    Dado que la escena "evaluate" está en el estado "evaluating"
    Cuando el sistema emite RESULT_INCOMPLETE
    Entonces la escena "evaluate" queda en el estado "incomplete"
    Y se comunica: "Faltan datos para evaluar esta zona."

  @AC-S10 @REQ-S4 @escena-evaluate
  Escenario: AC-S10 — Evaluar restricciones: CONTINUE_WITH_GAPS desde incomplete
    Dado que la escena "evaluate" está en el estado "incomplete"
    Cuando la persona elige "Continuar asumiendo la incertidumbre"
    Entonces la escena "evaluate" queda en el estado "conditioned"
    Y se comunica: "La zona es viable con condiciones. Revisa cada condición y su fuente."

  @AC-S11 @REQ-S7 @REQ-S2 @escena-evaluate
  Escenario: AC-S11 — Evaluar restricciones: BACK_TO_MAP desde evaluating
    Dado que la escena "evaluate" está en el estado "evaluating"
    Cuando la persona elige "Volver al mapa"
    Entonces la escena "explore" queda en el estado "zoneFocused"

  @AC-S12 @REQ-S5 @escena-evaluate
  Escenario: AC-S12 — Evaluar restricciones: COMPARE desde shortlisted
    Dado que la escena "evaluate" está en el estado "shortlisted"
    Y la condición "Hay al menos dos zonas candidatas guardadas" no se cumple
    Cuando la persona elige "Comparar candidatas"
    Entonces la escena "evaluate" queda en el estado "needMore"
    Y se comunica: "Para comparar necesitas al menos dos candidatas. Vuelve al mapa y evalúa otra zona."

  @AC-S13 @REQ-S3 @escena-evaluate @observacional @people
  Escenario: AC-S13 — En una zona excluida o condicionada, la persona identifica el motivo y la fuente sin ayuda.
    Dado que la persona está en la escena "Evaluar restricciones"
    Entonces se constata: En una zona excluida o condicionada, la persona identifica el motivo y la fuente sin ayuda.

  @AC-S14 @REQ-S5 @escena-compare
  Escenario: AC-S14 — Comparar candidatas: CHOOSE_SITE desde comparing
    Dado que la escena "compare" está en el estado "comparing"
    Cuando la persona elige "Elegir este emplazamiento"
    Entonces la escena "resolve" queda en el estado "reviewing"

  @AC-S15 @REQ-S5 @escena-compare
  Escenario: AC-S15 — Comparar candidatas: REMOVE_CANDIDATE desde comparing
    Dado que la escena "compare" está en el estado "comparing"
    Y la condición "Tras quitar la candidata seguirán quedando al menos dos" no se cumple
    Cuando la persona elige "Quitar una candidata"
    Entonces la escena "compare" queda en el estado "tooFew"
    Y se comunica: "Queda una sola candidata. Añade otra desde el mapa para comparar."

  @AC-S16 @REQ-S6 @escena-resolve
  Escenario: AC-S16 — Resolver: DECISION_SAVED desde saving
    Dado que la escena "resolve" está en el estado "saving"
    Cuando el sistema emite DECISION_SAVED
    Entonces la escena "resolve" queda en el estado "saved"
    Y se comunica: "Decisión guardada con su justificación y las alternativas descartadas."

  @AC-S17 @REQ-S6 @escena-resolve
  Escenario: AC-S17 — Resolver: EXPORT_LOCAL desde saveError
    Dado que la escena "resolve" está en el estado "saveError"
    Cuando la persona elige "Exportar la decisión a un archivo"
    Entonces la escena "resolve" queda en el estado "savedLocally"
    Y se comunica: "Decisión exportada a un archivo. Aún no está guardada en el servidor."

  @AC-S18 @REQ-S7 @escena-resolve
  Escenario: AC-S18 — Resolver: STOP_WAITING desde saving
    Dado que la escena "resolve" está en el estado "saving"
    Cuando la persona elige "Dejar de esperar"
    Entonces la escena "resolve" queda en el estado "uncertain"
    Y se comunica: "No sabemos si la decisión se guardó. Compruébalo antes de guardarla otra vez."

  @AC-S20 @REQ-S7 @escena-resolve
  Escenario: AC-S20 — Resolver: NOT_SAVED desde checking
    Dado que la escena "resolve" está en el estado "checking"
    Cuando el sistema emite NOT_SAVED
    Entonces la escena "resolve" queda en el estado "reviewing"

  @AC-S19 @REQ-S6 @escena-resolve @observacional @automatic
  Escenario: AC-S19 — La decisión guardada incluye la zona elegida, las descartadas y, para cada restricción, motivo y fuente.
    Dado que la persona está en la escena "Resolver"
    Entonces se constata: La decisión guardada incluye la zona elegida, las descartadas y, para cada restricción, motivo y fuente.
