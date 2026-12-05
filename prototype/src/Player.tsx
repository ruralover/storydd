// Reproductor de SceneSpec: ejecuta la máquina generada desde la especificación y presenta
// cada escena con sus acciones, su feedback y su recuperación. No contiene lógica de ningún caso.
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { createMachine } from 'xstate';
import { useMachine } from '@xstate/react';
// @ts-expect-error módulo JS compartido con las herramientas
import { buildModel, candidates, handledEvents, businessGuardsFor } from '../../tools/scenespec/model.mjs';
// @ts-expect-error módulo JS compartido con las herramientas
import { implementations, position } from '../../tools/scenespec/runtime.mjs';
import type { Bundle, Domain, SpecEvent, SurfaceProps } from './types';

const KIND_LABEL: Record<string, string> = {
  interactive: 'Esperando tu decisión', waiting: 'En curso', empty: 'Sin resultados', partial: 'Incompleto',
  error: 'Error', blocked: 'No se puede continuar por aquí', success: 'Hecho',
};

export interface SurfaceDef { component: (p: SurfaceProps) => ReactElement | null; handles: string[] }

export function Player({ bundle, mode, domain, surface, testMode = false }: { bundle: Bundle; mode: 'player' | 'demo'; domain?: Domain; surface?: SurfaceDef; testMode?: boolean }) {
  const { doc } = bundle;
  const model = useMemo(() => buildModel(doc), [doc]);
  const simGuards = useRef<Record<string, boolean>>({});
  // Modo de prueba (?test=1): el arnés de conformidad fija las guardas de negocio y emite los eventos de sistema.
  const forced = useRef<Record<string, boolean>>({});
  const [, rerender] = useState(0);
  const machine = useMemo(
    () => createMachine(bundle.machine as never).provide(
      implementations(model, {
        businessGuard: (id: string) => (testMode ? Boolean(forced.current[id]) : domain ? domain.guard(id) : Boolean(simGuards.current[id])),
        businessAction: (id: string) => { domain?.action(id); return {}; },
      }),
    ),
    [bundle, model, domain, testMode],
  );
  const [snapshot, sendRaw, actor] = useMachine(machine);
  const pos = position(snapshot) as { scene: string; state: string };
  const scene = doc.scenes.find((s) => s.id === pos.scene)!;
  const state = scene.states[pos.state];
  const [log, setLog] = useState<string[]>([]);
  // Valores de los campos declarados (`inputs`) en el guion ejecutable: se conservan entre estados.
  const [values, setValues] = useState<Record<string, string>>({});

  const send = (event: string) => {
    const before = position(actor.getSnapshot());
    sendRaw({ type: event });
    const after = position(actor.getSnapshot());
    const moved = before.scene !== after.scene || before.state !== after.state;
    setLog((l) => [...l, `${before.scene}/${before.state} — ${event} → ${moved ? `${after.scene}/${after.state}` : '(mismo estado)'}`]);
  };

  // Servicios simulados del modo demostración: resuelven los estados de espera.
  useEffect(() => {
    const service = domain?.services[`${pos.scene}/${pos.state}`];
    if (!service) return;
    let cancelled = false;
    // En modo de prueba el servicio se ejecuta por sus efectos (cargar datos), pero el resultado lo dicta el arnés.
    service().then((event) => { if (!cancelled && !testMode) send(event); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos.scene, pos.state, domain]);

  const sendRef = useRef(send);
  sendRef.current = send;
  useEffect(() => {
    if (!testMode) return;
    (window as unknown as { __storydd?: unknown }).__storydd = {
      setGuards: (g: Record<string, boolean>) => { forced.current = { ...g }; },
      emit: (event: string) => sendRef.current(event),
    };
    return () => { delete (window as unknown as { __storydd?: unknown }).__storydd; };
  }, [testMode]);

  // Foco: al cambiar de escena, al título; al cambiar a un estado con mensaje, al mensaje.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const lastScene = useRef(pos.scene);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (state.feedback) feedbackRef.current?.focus();
    else if (lastScene.current !== pos.scene) headingRef.current?.focus();
    lastScene.current = pos.scene;
  }, [pos.scene, pos.state, state.feedback]);

  const eventById = (id: string) => doc.events.find((e) => e.id === id)!;
  const handled: SpecEvent[] = (handledEvents(model, pos.scene, pos.state) as string[]).map(eventById);
  const isGlobalOnly = (id: string) => (candidates(model, pos.scene, pos.state, id) as { level: string }[]).every((c) => c.level === 'global');
  const userEvents = handled.filter((e) => e.source === 'user' && !(mode === 'demo' && surface?.handles.includes(e.id)));
  const local = userEvents.filter((e) => !isGlobalOnly(e.id));
  const recovery = new Set(state.recovery ?? []);
  local.sort((a, b) => Number(recovery.has(b.id)) - Number(recovery.has(a.id)));
  const globals = userEvents.filter((e) => isGlobalOnly(e.id));
  const systemEvents = handled.filter((e) => e.source === 'system');
  const guardIds = [...new Set(handled.flatMap((e) => businessGuardsFor(model, pos.scene, pos.state, e.id) as string[]))];
  const Surface = mode === 'demo' ? surface?.component : undefined;

  return (
    <div className="player">
      <nav aria-label="Escenas del recorrido" className="storyflow">
        <ol>
          {doc.scenes.map((s) => (
            <li key={s.id} aria-current={s.id === pos.scene ? 'step' : undefined}>{s.title}</li>
          ))}
        </ol>
      </nav>

      <section data-testid="scene" data-scene={pos.scene} data-state={pos.state} data-kind={state.kind} aria-labelledby="scene-title" className="scene">
        <h2 id="scene-title" tabIndex={-1} ref={headingRef}>{scene.title}</h2>
        <p className="purpose">{scene.purpose}</p>
        <p className="badge" data-kind={state.kind}>
          <span className="visually-hidden">Estado: </span>{KIND_LABEL[state.kind]}{state.resolves ? ' · objetivo cumplido' : ''}
        </p>
        <div ref={feedbackRef} tabIndex={-1} role="status" aria-live={state.feedback?.announce === 'assertive' ? 'assertive' : 'polite'} data-testid="feedback" className={state.feedback ? 'feedback' : 'feedback empty'}>
          {state.feedback && <p><strong>{state.feedback.message}</strong></p>}
          {state.feedback?.detail && <p>{state.feedback.detail}</p>}
        </div>

        {Surface && <Surface scene={pos.scene} state={pos.state} send={send} />}

        {!Surface && (state.inputs?.length ?? 0) > 0 && (
          <div className="surface">
            {state.inputs!.map((i) => (
              <div key={i.id} className="field">
                <label htmlFor={`field-${i.id}`}>{i.label}</label>
                <input id={`field-${i.id}`} type="text" data-field={i.id} value={values[i.id] ?? ''} onChange={(ev) => setValues((v) => ({ ...v, [i.id]: ev.target.value }))} />
              </div>
            ))}
          </div>
        )}

        {local.length > 0 && (
          <div role="group" aria-label="Acciones" className="actions">
            {local.map((e) => (
              <button key={e.id} type="button" data-event={e.id} className={recovery.has(e.id) ? 'recovery' : undefined} onClick={() => send(e.id)}>{e.label}</button>
            ))}
          </div>
        )}
        {globals.length > 0 && (
          <div role="group" aria-label="Ir a otra parte del recorrido" className="actions global">
            {globals.map((e) => (
              <button key={e.id} type="button" data-event={e.id} className="secondary" onClick={() => send(e.id)}>{e.label}</button>
            ))}
          </div>
        )}
      </section>

      {mode === 'player' && (systemEvents.length > 0 || guardIds.length > 0) && (
        <aside aria-label="Simulador" className="simulator" data-storydd-ignore>
          <h3>Simulador</h3>
          <p>Sustituye al sistema y a las reglas de negocio, que la especificación no decide.</p>
          {guardIds.map((id) => (
            <label key={id}>
              <input type="checkbox" data-guard={id} checked={Boolean(simGuards.current[id])} onChange={(ev) => { simGuards.current[id] = ev.target.checked; rerender((n) => n + 1); }} />{' '}
              {doc.guards!.find((g) => g.id === id)!.description}
            </label>
          ))}
          {systemEvents.length > 0 && (
            <div role="group" aria-label="Respuestas del sistema" className="actions">
              {systemEvents.map((e) => (
                <button key={e.id} type="button" data-event={e.id} data-source="system" className="secondary" onClick={() => send(e.id)}>
                  El sistema responde: {e.id}
                </button>
              ))}
            </div>
          )}
        </aside>
      )}

      <details className="trace">
        <summary>Contrato de esta escena y traza</summary>
        <h3>Criterios de aceptación</h3>
        <ul>
          {scene.acceptance.map((c) => (
            <li key={c.id}>
              <code>{c.id}</code>{' '}
              {c.given ? `En «${c.given.state}», ${c.when} lleva a «${c.then!.scene ?? scene.id}/${c.then!.state}».` : `${c.observe} (${c.method})`}
            </li>
          ))}
        </ul>
        <h3>Accesibilidad declarada</h3>
        <p>Foco al entrar: {scene.accessibility.focusOnEnter}</p>
        <h3>Traza de la sesión</h3>
        <ol data-testid="log">{log.map((l, i) => <li key={i}><code>{l}</code></li>)}</ol>
      </details>
    </div>
  );
}
