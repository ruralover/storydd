// Puente entre un SceneSpec y XState v5: implementa guardas y acciones a partir de la especificación.
// Módulo puro (sin dependencias de Node): lo usan las pruebas de conformidad y el prototipo web.
import { assign } from 'xstate';
import { evalExpr } from './model.mjs';
import { HISTORY } from './constants.mjs';

/**
 * @param model  modelo de buildModel()
 * @param businessGuard  (id, context) => boolean — decide las guardas de negocio (lógica real o simulador)
 * @param businessAction (id, context, event) => objeto parcial de contexto | void — efectos de negocio
 */
export function implementations(model, { businessGuard = () => false, businessAction = () => undefined } = {}) {
  const guards = {};
  for (const g of model.doc.guards ?? []) {
    const fn = g.kind === 'ux' ? ({ context }) => evalExpr(g.expr, context) : ({ context }) => Boolean(businessGuard(g.id, context));
    guards[g.id] = fn;
    guards[`!${g.id}`] = (args) => !fn(args);
  }
  const actions = {};
  for (const a of model.doc.actions ?? []) {
    actions[a.id] = a.kind === 'ux'
      ? assign(() => ({ ...(a.set ?? {}) }))
      : assign(({ context, event }) => businessAction(a.id, context, event) ?? {});
  }
  return { guards, actions };
}

/** Extrae { scene, state } del valor de estado de la máquina generada. */
export function position(snapshot) {
  const value = snapshot.value;
  const scene = Object.keys(value)[0];
  return { scene, state: value[scene] };
}

export { HISTORY };
