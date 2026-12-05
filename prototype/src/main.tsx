import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type SurfaceDef } from './Player';
import { FileCase } from './FileCase';
import type { Bundle, Domain } from './types';
import siteSelection from './generated/site-selection.json';
import { siteDomain } from './domains/site';
import { SiteSelection } from './surfaces/SiteSelection';
import './styles.css';

const CASES: Record<string, { bundle: Bundle; domain?: Domain; surface?: SurfaceDef; note: string }> = {
  'site-selection': {
    bundle: siteSelection as unknown as Bundle, domain: siteDomain,
    surface: { component: SiteSelection, handles: ['CONFIRM_CRITERIA', 'SELECT_ZONE', 'CHOOSE_SITE', 'REMOVE_CANDIDATE', 'START_NEW'] },
    note: 'Selección de emplazamiento con datos sintéticos: cinco escenas sobre un mismo mapa.',
  },
};

function App() {
  const params = new URLSearchParams(location.search);
  const id = params.get('spec');
  const file = params.get('file');
  if (file) {
    return (
      <main>
        <p data-storydd-ignore><a href="?">← Inicio</a></p>
        <FileCase path={file} testMode={params.get('test') === '1'} />
      </main>
    );
  }
  const entry = id ? CASES[id] : undefined;
  if (!entry) {
    return (
      <main>
        <h1>StoryDD — Reproductor de SceneSpec</h1>
        <p>Cada caso se ejecuta directamente desde su especificación. El <strong>guion ejecutable</strong> no necesita interfaz diseñada: sirve para recorrer y discutir el comportamiento antes de dibujar nada. La <strong>demostración</strong> añade una interfaz y una lógica de negocio simulada.</p>
        <ul className="cases">
          {Object.entries(CASES).map(([key, c]) => (
            <li key={key}>
              <h2>{c.bundle.doc.title}</h2>
              <p>{c.note}</p>
              <a href={`?spec=${key}&mode=player`}>Guion ejecutable</a>
              {c.domain && <> · <a href={`?spec=${key}&mode=demo`}>Demostración</a></>}
            </li>
          ))}
        </ul>
        <h2>Tu propio contrato</h2>
        <p>Con el servidor de desarrollo, cualquier SceneSpec del disco se recorre sin registrarlo: <code>npm run play -- ruta/a/mi-flujo.scenespec.yaml</code>, o añade <code>?file=ruta/relativa/al/repositorio.yaml</code> a esta dirección.</p>
      </main>
    );
  }
  const mode = params.get('mode') === 'demo' && entry.domain ? 'demo' : 'player';
  if (mode === 'demo') entry.domain!.reset();
  return (
    <main>
      <p data-storydd-ignore><a href="?">← Inicio</a></p>
      <h1>{entry.bundle.doc.title}</h1>
      <p className="mode">{mode === 'demo' ? 'Demostración con lógica de negocio simulada.' : 'Guion ejecutable: tú haces de persona usuaria y, con el simulador, de sistema.'}</p>
      <Player bundle={entry.bundle} mode={mode} domain={mode === 'demo' ? entry.domain : undefined} surface={entry.surface} testMode={params.get('test') === '1'} />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
