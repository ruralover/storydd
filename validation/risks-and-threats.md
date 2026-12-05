# Riesgos y amenazas a la validez

Amenazas a la validez de los estudios definidos en `research-protocol.md` y mitigación prevista para cada una. Las métricas citadas (M01–M17) se definen en `metrics.md`.

## 1. Marco

Las amenazas se clasifican en cuatro tipos (Wohlin et al., 2012, *Experimentation in Software Engineering*):

- **De constructo:** las medidas no reflejan lo que se pretende medir.
- **Interna:** la diferencia observada se debe a un factor distinto del método.
- **Externa:** el resultado no es válido fuera del estudio.
- **De conclusión:** el análisis no permite sostener lo que se afirma.

Los experimentos que comparan métodos son especialmente sensibles a estas amenazas (Gray y Salzman, 1998).

## 2. Validez de constructo

| Amenaza | Efecto | Mitigación |
|---|---|---|
| **El catálogo de H1 reproduce las reglas de StoryDD** | Si el catálogo de referencia se deriva de los tipos de estado de SceneSpec o de las reglas del validador, M15 favorece a la condición StoryDD por construcción. | El catálogo lo elabora un panel independiente, a partir del enunciado y del contrato del servicio, sin acceso a SceneSpec ni al validador. Se añaden como secundarias las situaciones que el validador no detecta. Se evalúa el prototipo en ejecución. |
| **Tratado no equivale a bien tratado** | Un estado con mensaje y acción de recuperación puntúa como tratado aunque el mensaje no se comprenda. | Rúbrica de tres niveles en M15. La comprensión y la recuperación se miden en H2. H1 no sostiene conclusiones sobre experiencia de uso. |
| **Sondas de comprensión sin validación propia** | Las sondas adaptadas de SAGAT miden lo que el participante recuerda y verbaliza (Endsley, 1995; de Winter et al., 2019). | Triangulación con conducta: éxito y tiempo de recuperación, errores tras el fallo. Clave de corrección preregistrada; dos codificadores ciegos. |
| **Oráculo derivado del mismo modelo** | Las pruebas de conformidad se derivan del SceneSpec, que es la especificación de los brazos B y C. Las pruebas derivadas pueden además rechazar implementaciones válidas. | Oráculo retenido que ningún brazo ve; pruebas adicionales escritas a mano desde el enunciado; revisión previa del oráculo; revisión humana ciega como parte de M16. |
| **Percepción tomada por resultado** | El autoinforme puede divergir del rendimiento (Becker et al., 2025) y el atractivo de un artefacto narrativo altera su valoración sin alterar el resultado de la tarea (Salminen et al., 2023). | Los cuestionarios (M07, M09, M10a, M10b) son secundarios o exploratorios y no deciden ninguna hipótesis. |
| **Animaciones y estética** | Una variante con mejor acabado o con transiciones puede recibir mejor valoración por ese motivo (Tversky et al., 2002). | Misma biblioteca de componentes; ninguna animación diferencial; lista de equivalencia revisada por dos personas independientes; el enunciado prohíbe estilos propios. |
| **Coste mal delimitado** | Medir solo el tiempo de producción inicial excluye aprendizaje y mantenimiento. | Registro por actividad; fase de cambio; tiempo del equipo receptor; el coste de aprendizaje se informa aparte; el alcance de H4 se declara parcial. |
| **Operacionalización única** | Una sola tarea o un solo instrumento por constructo confunde el constructo con la particularidad de la tarea. | Varias tareas con fallo por caso; dos casos; dos fuentes para la deriva. |

## 3. Validez interna

| Amenaza | Efecto | Mitigación |
|---|---|---|
| **Efecto novedad** | Un método nuevo recibe más atención; el efecto puede no mantenerse con el uso. | Formación de igual duración; fase de cambio a una semana; las conclusiones no se extienden al uso sostenido. |
| **Umbral de aprendizaje** | Los equipos StoryDD usan una herramienta recién aprendida; los del control, su práctica habitual. Puede ocultar un efecto. | Se informan ambos sesgos; se registra el tiempo dedicado a la herramienta; el Estudio 0 verifica la suficiencia de la formación. |
| **Esfuerzo de diseño desigual** | Si una condición dedica más horas, el efecto puede deberse al esfuerzo. | Tiempo fijo e igual. La información sobre respuestas del servicio se entrega a todos en el mismo documento. Brazo opcional: control con lista de comprobación de estados problemáticos. |
| **Sesgo del experimentador** | Si los autores del método eligen tareas, redactan guiones, construyen prototipos, moderan y codifican, cada decisión puede inclinar el resultado. | Tareas elegidas por terceros; moderación y codificación independientes; evaluadores ciegos; guiones literales; preregistro; datos y materiales públicos; declaración de conflicto de intereses; etiqueta «pendiente de réplica independiente». |
| **Control débil** | Un control mal ejecutado o un prototipo convencional implementado con menos cuidado sesga la comparación. | El control lo ejecutan equipos competentes con su práctica real. Regla única para lo no especificado, aplicada por un implementador que no conoce las hipótesis. Estímulos del Estudio 2 elegidos por regla preregistrada. |
| **Efecto Hawthorne** | Equipos y participantes se comportan de forma distinta al saberse observados. | Observación idéntica en ambas condiciones; tarea cronometrada en silencio. Se interpretan las diferencias, no las tasas absolutas. |
| **Sesgos de participantes** | Deseabilidad social, adivinación de la hipótesis, tolerancia hacia un prototipo. | Variantes con nombres neutrales; propósito comparativo revelado en el cierre; moderador que no reacciona; medidas de conducta como primarias; pregunta sobre diferencias percibidas solo al final. |
| **Diferencias entre equipos** | Con pocos equipos, uno atípico decide el resultado. | Asignación aleatoria estratificada por experiencia; experiencia como covariable; datos por equipo publicados; análisis de sensibilidad retirando cada equipo. |
| **Aprendizaje entre condiciones** | En el diseño intra-sujeto, la segunda aplicación se beneficia de lo aprendido en la primera. | Un caso distinto por variante; cuadrado latino; orden y caso como factores; si existe interacción variante × orden, se analiza solo el primer caso como entre sujetos. |
| **Las sondas alteran la tarea** | La interrupción modifica el comportamiento posterior y los tiempos. | Sin sondas en la tarea cronometrada; mismos puntos de congelación en ambas variantes. |
| **Información desigual entre formas de especificación** | Si la prosa del Estudio 3 contiene menos o más que el SceneSpec, se compara cantidad de información además de formato. | La diferencia se mide con una lista cláusula a cláusula, publicada, y entra en el análisis como covariable. Se declara que el diseño no separa formato de completitud. |
| **Formato confundido con bucle de comprobación** | El brazo C difiere del A en dos factores. | Brazo B (SceneSpec sin arnés). |
| **Efecto techo** | Si la tarea es trivial para el modelo, todos los brazos quedan en cero desviaciones. | Tareas de varias escenas con ambigüedad real; cambios sucesivos sobre una implementación existente; modelos de distinta capacidad. Un resultado con todos los brazos en cero se informa como «no discrimina». |
| **Cobertura parcial del arnés** | El arnés solo observa estados, eventos, mensajes y controles declarados. | Revisión ciega de campos, datos, reglas y atajos de teclado añadidos, como parte de M16. |
| **No determinismo de los agentes** | La misma entrada produce implementaciones distintas (Böckeler, 2025). | N ejecuciones por celda; se informa la distribución; sesión nueva por ejecución; orden aleatorizado. |
| **Deriva dentro de la sesión** | La adherencia a las instrucciones decae con la longitud de la sesión (McMillan, 2026). | Mismo límite de iteraciones y tokens; longitud registrada y usada como covariable. |
| **Abandono diferencial** | Si abandonan más equipos de una condición, los restantes no son comparables. | Análisis por intención de tratar; abandonos informados por condición y motivo. |

## 4. Validez externa

| Amenaza | Efecto | Mitigación |
|---|---|---|
| **Tareas favorables al método** | StoryDD se orienta a flujos con esperas y fallos. Un estudio limitado a ellos no informa sobre el resto. | Tareas elegidas por terceros o sorteadas; flujo distinto del caso de referencia en el Estudio 1; al menos un flujo desfavorable a priori, informado aparte. Las conclusiones se limitan a la clase de flujos evaluada. |
| **Fallos inyectados a medida** | Inyectar los fallos que contempla el SceneSpec favorece a la variante StoryDD. | Los fallos proceden del contrato del servicio, fijado antes de que exista ninguna especificación. |
| **Datos sintéticos** | El caso `site-selection` usa zonas y restricciones sintéticas; las decisiones no tienen consecuencias. | Se declara. Se recluta el perfil del protagonista cuando es posible. No se extrapola a decisiones con consecuencias reales. |
| **Prototipo frente a producto** | Un prototipo carece de latencias reales, volumen de datos, sesiones de varios días e integración (Greenberg y Buxton, 2008). | Las conclusiones se limitan a prototipos equivalentes en laboratorio. La hoja de resultados de proyecto recoge datos observacionales de proyectos reales. |
| **Muestra de participantes** | Profesionales voluntarios, público general en lugar del protagonista real, estudiantes. | Reclutamiento por terceros; registro de experiencia y actitud previa; composición declarada. |
| **Usuarios expertos y uso repetido** | Todas las sesiones son de primer uso (Cockburn et al., 2014). | Fuera de alcance. La no inferioridad en el camino feliz se refiere al primer uso. |
| **Accesibilidad** | Una submuestra de 6–8 participantes y axe-core no permiten afirmar accesibilidad. | Análisis descriptivo; revisión experta manual (M08b); sin usuarios simulados. |
| **Cambio de versiones de modelo** | El resultado del Estudio 3 es válido para un modelo y una fecha (Agarwal et al., 2026). | Versión exacta fijada y publicada; réplica en dos modelos; procedimiento automatizado y repetible. |
| **Un solo agente y un solo kit** | Otro agente, otra biblioteca u otro lenguaje pueden alterar el resultado. | Se declara; la automatización permite la repetición con otra configuración. |
| **Líneas base no incluidas** | La comparación con prosa o con wireflows no cubre a equipos que usan otras herramientas de modelado de estados o de desarrollo dirigido por especificación. | Se declara; requiere estudios adicionales. |

## 5. Validez de conclusión

| Amenaza | Efecto | Mitigación |
|---|---|---|
| **Tamaño muestral** | Con pocas unidades por condición solo se detectan efectos grandes, y un resultado nulo no implica ausencia de efecto. | Análisis de potencia con la dispersión del Estudio 0 antes del preregistro. Regla de decisión con efecto mínimo de interés. Si la muestra necesaria no es alcanzable, el estudio se declara exploratorio. |
| **Comparaciones múltiples** | Con el número de métricas de `metrics.md`, alguna alcanza significación por azar. | Una variable primaria, o un conjunto que debe cumplirse entero, por hipótesis; Holm para las secundarias; el resto, exploratorio. |
| **Flexibilidad analítica** | Elección de exclusiones, transformaciones o umbrales tras ver los datos. | Preregistro de umbrales, exclusiones y análisis; código de análisis público; desviaciones documentadas en la hoja de resultados. |
| **Fiabilidad de las medidas codificadas** | Rúbricas, sondas y clasificación de desviaciones dependen del juicio. | Doble codificación independiente; κ ≥ 0,70 como condición; κ informado antes de conciliar. |
| **Supuestos de los contrastes** | Proporciones y recuentos no son normales; las observaciones de un mismo participante o equipo no son independientes. | Modelos de efectos mixtos, modelos de recuento, bootstrap y permutación. |
| **Estímulo único** | Con un solo prototipo por condición en el Estudio 2, la diferencia puede deberse al prototipo. | Varias especificaciones por condición; en caso contrario, el resultado se declara referido a esos dos prototipos. |
| **Sesgo de publicación** | Publicación condicionada al signo del resultado (Majuri, Koivisto y Hamari, 2018). | Preregistro público; publicación de resultados nulos y contrarios. |
| **Repetición selectiva de ejecuciones** | Repetir ejecuciones del agente hasta obtener una diferencia. | N preregistrado; todas las ejecuciones publicadas, incluidas las fallidas. |
