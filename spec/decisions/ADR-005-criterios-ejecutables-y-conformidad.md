# ADR-005 · Criterios dentro del contrato y conformidad por convención de atributos

Estado: aceptada

## Contexto

Los criterios de aceptación suelen mantenerse fuera del modelo (historias, archivos `.feature`) y se desincronizan de él. Además, probar una interfaz contra un modelo requiere un modo de actuar sobre ella y de leer su estado.

## Decisión

1. Los criterios se declaran en cada escena. Los de comportamiento son datos (`given` / `when` / `then`) que el validador ejecuta sobre el modelo (E013). Los no reducibles a una transición se declaran como `observe` con un `method`.
2. El Gherkin se genera; no se escribe.
3. La conformidad de la implementación se basa en una convención mínima de atributos, definida en `spec/conformance-contract.md`:
   - un elemento `data-testid="scene"` con `data-scene` y `data-state`;
   - un control con `data-event="<EVENTO>"` por cada acción disponible;
   - el mensaje del estado en `data-testid="feedback"`;
   - los campos de entrada con `data-field="<id>"`.
   Con esa convención, un único arnés (`tools/conformance/`) recorre cualquier interfaz con el plan generado.

## Motivos

- Evita la duplicación y el coste de mantenimiento descritos para BDD (Binamungu et al., 2018).
- La incoherencia entre criterio y modelo se detecta antes de programar.
- La convención de atributos no condiciona el diseño visual y es independiente del framework.

## Consecuencias

- Los atributos `data-*` llegan al HTML de producción. No afectan al comportamiento, pero acoplan la implementación al contrato.
- La conformidad solo observa estados, eventos, mensajes y campos declarados. Un botón o enlace sin `data-event` produce un aviso (`untracked-control`); datos, atajos de teclado, gestos y temporizadores no son observables para el arnés. Su detección corresponde a la auditoría (`prompts/06-audit-implementation.md`).
- Probar eventos de sistema y guardas de negocio requiere poder provocarlos. La interfaz expone, solo en modo de prueba, el gancho `window.__storydd` (`setGuards`, `emit`), descrito en `spec/conformance-contract.md`; mientras está activo, los servicios no emiten por su cuenta. Es código de prueba dentro de la aplicación y debe excluirse de las compilaciones de producción. En el guion ejecutable, el simulador cumple la misma función.
- Los criterios `observe` no tienen comprobación derivada. W105 avisa cuando un requisito solo está cubierto por criterios de ese tipo.

## Alternativas descartadas

- **Gherkin como fuente:** legible, pero ambiguo y duplicado respecto al modelo.
- **Localizadores por rol y nombre accesible** en lugar de `data-event`: más próximos a lo que percibe el usuario y preferibles en pruebas escritas a mano, pero el contrato tendría que fijar textos de interfaz. Evolución posible: derivar el nombre accesible de `label`.
