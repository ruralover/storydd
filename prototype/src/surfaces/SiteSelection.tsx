// Superficie del caso de referencia. El mapa permanece visible en las cinco escenas; cambia el panel,
// es decir, la pregunta que la interfaz ayuda a responder.
import type { ReactElement } from 'react';
import type { SurfaceProps } from '../types';
import { siteStore, ZONES, buildDecision, type Zone } from '../domains/site';

const RESULT_LABEL = { compatible: 'Compatible', conditioned: 'Viable con condiciones', excluded: 'Excluida', incomplete: 'Datos incompletos' };

function Map({ zones, selectedId, shortlist }: { zones: Zone[]; selectedId: string | null; shortlist: string[] }) {
  const visible = new Set(zones.map((z) => z.id));
  return (
    <figure className="map">
      <svg viewBox="0 0 380 210" role="img" aria-label={`Mapa esquemático con ${zones.length} zonas candidatas. La misma información está en la lista de zonas.`}>
        <rect x="0" y="0" width="380" height="210" fill="#f3f1ea" />
        <path d="M0 105 C 90 95, 180 118, 380 100" stroke="#8a8a8a" strokeWidth="3" fill="none" />
        {ZONES.map((z) => {
          const on = visible.has(z.id);
          const selected = z.id === selectedId;
          return (
            <g key={z.id} opacity={on ? 1 : 0.25}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} fill={selected ? '#cfe6d8' : '#ffffff'} stroke="#134e3a" strokeWidth={selected ? 4 : 1.5} strokeDasharray={shortlist.includes(z.id) ? undefined : '5 3'} />
              <text x={z.x + 6} y={z.y + 18} fontSize="11" fill="#1a1a1a">{z.name.split(' — ')[0]}{selected ? ' ●' : ''}</text>
              {shortlist.includes(z.id) && <text x={z.x + 6} y={z.y + 32} fontSize="9" fill="#1a1a1a">candidata</text>}
            </g>
          );
        })}
      </svg>
      <figcaption>Datos sintéticos de demostración. No representan ningún territorio real.</figcaption>
    </figure>
  );
}

function Reasons({ zone }: { zone: Zone }) {
  return (
    <ul data-testid="reasons">
      {zone.reasons.map((r, i) => (<li key={i}>{r.text} <span className="source">Fuente: {r.source}</span></li>))}
    </ul>
  );
}

export function SiteSelection({ scene, state, send }: SurfaceProps) {
  const s = siteStore.use();
  const selected = ZONES.find((z) => z.id === s.selectedId) ?? null;
  const num = (v: string) => (v === '' ? '' : Number(v));

  let panel: ReactElement | null = null;
  if (scene === 'criteria') {
    panel = (
      <form className="surface" noValidate onSubmit={(e) => { e.preventDefault(); send('CONFIRM_CRITERIA'); }}>
        <div className="field">
          <label htmlFor="minArea">Superficie mínima (ha)</label>
          <input id="minArea" data-field="minArea" type="number" min="0" value={s.minArea} onChange={(e) => { siteStore.update((d) => { d.minArea = num(e.target.value); }); if (state === 'incomplete') send('EDIT_CRITERIA'); }} />
        </div>
        <div className="field">
          <label htmlFor="maxRoad">Distancia máxima a carretera (km)</label>
          <input id="maxRoad" data-field="maxRoadKm" type="number" min="0" value={s.maxRoadKm} onChange={(e) => { siteStore.update((d) => { d.maxRoadKm = num(e.target.value); }); if (state === 'incomplete') send('EDIT_CRITERIA'); }} />
        </div>
        <button type="submit" data-event="CONFIRM_CRITERIA">Confirmar criterios</button>
      </form>
    );
  } else if (scene === 'explore' && (state === 'browsing' || state === 'zoneFocused')) {
    panel = (
      <div className="surface">
        <h3 id="zone-list-title">Zonas que cumplen tus criterios ({s.zones.length})</h3>
        <ul aria-labelledby="zone-list-title" data-testid="zone-list" className="zone-list">
          {s.zones.map((z) => (
            <li key={z.id}>
              <button type="button" className="secondary" data-event="SELECT_ZONE" data-zone={z.id} aria-pressed={z.id === s.selectedId} onClick={() => { siteStore.update((d) => { d.selectedId = z.id; }); send('SELECT_ZONE'); }}>
                {z.name}
              </button>{' '}
              {z.areaHa} ha · a {z.roadKm} km de carretera{s.evaluated[z.id] ? ` · evaluada: ${RESULT_LABEL[s.evaluated[z.id]]}` : ''}
            </li>
          ))}
        </ul>
      </div>
    );
  } else if (scene === 'evaluate' && selected) {
    panel = (
      <div className="surface">
        <h3>{selected.name}</h3>
        {['compatible', 'conditioned', 'excluded', 'incomplete'].includes(state) && (<><p>Resultado: <strong>{RESULT_LABEL[selected.result]}</strong></p><Reasons zone={selected} /></>)}
      </div>
    );
  } else if (scene === 'compare') {
    const list = s.shortlist.map((id) => ZONES.find((z) => z.id === id)!);
    panel = (
      <div className="surface">
        <table data-testid="compare-table">
          <caption>Comparación de candidatas</caption>
          <thead><tr><th scope="col">Criterio</th>{list.map((z) => <th key={z.id} scope="col">{z.name}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Superficie</th>{list.map((z) => <td key={z.id}>{z.areaHa} ha</td>)}</tr>
            <tr><th scope="row">Distancia a carretera</th>{list.map((z) => <td key={z.id}>{z.roadKm} km</td>)}</tr>
            <tr><th scope="row">Evaluación</th>{list.map((z) => <td key={z.id}>{RESULT_LABEL[z.result]}{z.result === 'incomplete' ? ' (incertidumbre asumida)' : ''}</td>)}</tr>
            <tr><th scope="row">Motivo y fuente</th>{list.map((z) => <td key={z.id}>{z.reasons[0].text} <span className="source">Fuente: {z.reasons[0].source}</span></td>)}</tr>
            {state === 'comparing' && (
              <tr><th scope="row">Acciones</th>{list.map((z) => (
                <td key={z.id}>
                  <button type="button" data-event="CHOOSE_SITE" data-zone={z.id} onClick={() => { siteStore.update((d) => { d.chosenId = z.id; }); send('CHOOSE_SITE'); }}>Elegir {z.name.split(' — ')[0]}</button>{' '}
                  <button type="button" className="secondary" data-event="REMOVE_CANDIDATE" data-zone={z.id} onClick={() => { siteStore.update((d) => { d.removeTarget = z.id; }); send('REMOVE_CANDIDATE'); }}>Quitar {z.name.split(' — ')[0]}</button>
                </td>
              ))}</tr>
            )}
          </tbody>
        </table>
      </div>
    );
  } else if (scene === 'resolve' && s.chosenId) {
    const d = s.decision ?? buildDecision();
    panel = (
      <div className="surface" data-testid="decision">
        <h3>{state === 'saved' ? 'Decisión guardada' : 'Decisión propuesta'}</h3>
        <p>Emplazamiento elegido: <strong>{d.chosen}</strong></p>
        <h4>Condiciones y fuentes</h4>
        <ul>{d.conditions.map((r, i) => <li key={i}>{r.text} <span className="source">Fuente: {r.source}</span></li>)}</ul>
        <h4>Alternativas descartadas</h4>
        <ul data-testid="discarded">{d.discarded.map((x) => <li key={x.name}>{x.name}: {x.why} <span className="source">Fuente: {x.source}</span></li>)}</ul>
        {state === 'saved' && <button type="button" data-event="START_NEW" onClick={() => { siteStore.reset(); send('START_NEW'); }}>Empezar otro análisis</button>}
        {state === 'reviewing' && (
          <fieldset className="demo-control" data-storydd-ignore>
            <legend>Control de la demostración</legend>
            <label><input type="checkbox" data-testid="fail-first-save" checked={s.failFirstSave} onChange={(e) => siteStore.update((x) => { x.failFirstSave = e.target.checked; x.saveAttempts = 0; })} /> Hacer fallar el primer guardado</label>
          </fieldset>
        )}
      </div>
    );
  }

  return (
    <div className="site">
      <Map zones={scene === 'criteria' ? ZONES : s.zones} selectedId={s.selectedId} shortlist={s.shortlist} />
      {panel}
    </div>
  );
}
