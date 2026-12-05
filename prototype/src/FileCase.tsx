// Carga un SceneSpec cualquiera del disco (solo con el servidor de desarrollo) y lo ejecuta en el
// reproductor. Si el contrato no es válido, muestra los diagnósticos del validador en su lugar.
import { useCallback, useEffect, useState } from 'react';
import { Player } from './Player';
import type { Bundle } from './types';

interface Diagnostic { code: string; severity: 'error' | 'warning'; rule: string; path: string; message: string; hint?: string; line?: number }
interface Loaded { ok: boolean; file?: string; error?: string; diagnostics?: Diagnostic[]; bundle?: Bundle }

export function FileCase({ path, testMode }: { path: string; testMode: boolean }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [version, setVersion] = useState(0);
  const load = useCallback(() => {
    fetch(`/__storydd/spec?path=${encodeURIComponent(path)}`)
      .then((r) => r.json() as Promise<Loaded>)
      .catch(() => ({ ok: false, error: 'No se ha podido leer el contrato. Esta función solo existe con el servidor de desarrollo (npm run play).' }))
      .then((d) => setData(d));
  }, [path]);
  useEffect(load, [load]);
  // El reproductor solo se reinicia cuando el usuario pide releer el archivo: la carga inicial puede
  // resolverse dos veces (modo estricto de React) y reiniciarlo entonces borraría lo ya recorrido.
  const reload = () => { setVersion((v) => v + 1); load(); };

  if (!data) return <p role="status">Cargando el contrato…</p>;
  const diagnostics = data.diagnostics ?? [];
  const errors = diagnostics.filter((d) => d.severity === 'error');
  const warnings = diagnostics.filter((d) => d.severity === 'warning');
  return (
    <>
      <p data-storydd-ignore className="mode">
        <code>{data.file ?? path}</code>{' '}
        <button type="button" className="secondary" onClick={reload}>Volver a leer el archivo</button>
      </p>
      {data.error && <div role="alert" className="feedback"><p><strong>{data.error}</strong></p></div>}
      {errors.length > 0 && (
        <section aria-labelledby="diag-title" data-testid="diagnostics">
          <h2 id="diag-title">El contrato no es válido: {errors.length} error(es)</h2>
          <p>Corrige el archivo y vuelve a leerlo. El recorrido no puede ejecutarse hasta que el contrato sea válido.</p>
          <ul>
            {errors.map((d, i) => (
              <li key={i}>
                <strong>{d.code} {d.rule}</strong>{d.line ? ` — línea ${d.line}` : ''} (<code>{d.path}</code>)
                <br />{d.message}{d.hint && <><br /><em>{d.hint}</em></>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.ok && data.bundle && (
        <>
          <h1>{data.bundle.doc.title}</h1>
          <p className="mode">Guion ejecutable: tú haces de persona usuaria y, con el simulador, de sistema.</p>
          <Player key={version} bundle={data.bundle} mode="player" testMode={testMode} />
        </>
      )}
      {warnings.length > 0 && (
        <details data-storydd-ignore>
          <summary>{warnings.length} aviso(s) del validador</summary>
          <ul>{warnings.map((d, i) => <li key={i}><strong>{d.code}</strong>{d.line ? ` (línea ${d.line})` : ''}: {d.message}</li>)}</ul>
        </details>
      )}
    </>
  );
}
