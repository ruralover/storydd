// Lógica de negocio simulada del caso de referencia (selección de emplazamiento).
// DATOS SINTÉTICOS: zonas, restricciones y fuentes son inventadas para la demostración.
// No representan ningún territorio ni análisis real.
import type { Domain } from '../types';
import { createStore, delay } from './store';

export type Result = 'compatible' | 'conditioned' | 'excluded' | 'incomplete';
export interface Reason { text: string; source: string }
export interface Zone { id: string; name: string; areaHa: number; roadKm: number; x: number; y: number; w: number; h: number; result: Result; reasons: Reason[] }

export const ZONES: Zone[] = [
  { id: 'z1', name: 'Zona A — Vega Alta', areaHa: 12, roadKm: 2, x: 20, y: 20, w: 110, h: 70, result: 'compatible', reasons: [{ text: 'Suelo de uso industrial compatible.', source: 'Capa sintética «Planeamiento demo»' }] },
  { id: 'z2', name: 'Zona B — Llano del Sur', areaHa: 8, roadKm: 6, x: 150, y: 30, w: 90, h: 60, result: 'conditioned', reasons: [{ text: 'Requiere estudio de inundabilidad: parte de la zona está en franja de precaución.', source: 'Capa sintética «Hidrología demo»' }] },
  { id: 'z3', name: 'Zona C — Ribera', areaHa: 20, roadKm: 1, x: 260, y: 20, w: 100, h: 90, result: 'excluded', reasons: [{ text: 'Solapa con un espacio protegido: uso industrial no permitido.', source: 'Capa sintética «Espacios protegidos demo»' }] },
  { id: 'z4', name: 'Zona D — Cerro Norte', areaHa: 6, roadKm: 9, x: 40, y: 120, w: 90, h: 70, result: 'incomplete', reasons: [{ text: 'No hay dato de capacidad de la red eléctrica en esta zona.', source: 'Capa sintética «Red eléctrica demo» (sin cobertura)' }] },
  { id: 'z5', name: 'Zona E — Polígono Este', areaHa: 15, roadKm: 3, x: 160, y: 120, w: 110, h: 70, result: 'compatible', reasons: [{ text: 'Suelo industrial con acceso rodado directo.', source: 'Capa sintética «Planeamiento demo»' }] },
  { id: 'z6', name: 'Zona F — Dehesa', areaHa: 3, roadKm: 14, x: 290, y: 130, w: 70, h: 60, result: 'conditioned', reasons: [{ text: 'Acceso por camino sin asfaltar: requiere mejora del acceso.', source: 'Capa sintética «Viario demo»' }] },
];

export const DEFAULTS = { minArea: 5, maxRoadKm: 10 };
const zone = (id: string | null) => ZONES.find((z) => z.id === id) ?? null;

export const siteStore = createStore(() => ({
  minArea: '' as number | '',
  maxRoadKm: '' as number | '',
  zones: [] as Zone[],
  selectedId: null as string | null,
  evaluated: {} as Record<string, Result>,
  acceptedGaps: [] as string[],
  shortlist: [] as string[],
  removeTarget: null as string | null,
  chosenId: null as string | null,
  failFirstSave: false,
  saveAttempts: 0,
  decision: null as null | { chosen: string; discarded: { name: string; why: string; source: string }[]; conditions: Reason[]; savedAt: string },
}));

export function buildDecision() {
  const s = siteStore.get();
  const chosen = zone(s.chosenId)!;
  const discarded = Object.keys(s.evaluated)
    .filter((id) => id !== chosen.id)
    .map((id) => zone(id)!)
    .map((z) => ({ name: z.name, why: s.evaluated[z.id] === 'excluded' ? z.reasons[0].text : 'Candidata no elegida en la comparación.', source: z.reasons[0].source }));
  return { chosen: chosen.name, discarded, conditions: chosen.reasons, savedAt: 'sesión de demostración' };
}

export const siteDomain: Domain = {
  guard: (id) => {
    const s = siteStore.get();
    if (id === 'criteriaComplete') return s.minArea !== '' && s.maxRoadKm !== '';
    if (id === 'canCompare') return s.shortlist.length >= 2;
    if (id === 'stillComparable') return s.shortlist.length - 1 >= 2;
    return false;
  },
  action: (id) => {
    siteStore.update((s) => {
      if (id === 'addCandidate' && s.selectedId && !s.shortlist.includes(s.selectedId)) s.shortlist.push(s.selectedId);
      if (id === 'removeCandidate') s.shortlist = s.shortlist.filter((z) => z !== s.removeTarget);
    });
  },
  services: {
    'explore/loading': async () => {
      await delay(250);
      const s = siteStore.get();
      const minArea = s.minArea === '' ? DEFAULTS.minArea : s.minArea;
      const maxRoad = s.maxRoadKm === '' ? DEFAULTS.maxRoadKm : s.maxRoadKm;
      const zones = ZONES.filter((z) => z.areaHa >= minArea && z.roadKm <= maxRoad);
      siteStore.update((d) => { d.zones = zones; d.minArea = minArea; d.maxRoadKm = maxRoad; if (!zones.some((z) => z.id === d.selectedId)) d.selectedId = null; });
      return zones.length ? 'ZONES_LOADED' : 'ZONES_EMPTY';
    },
    'evaluate/evaluating': async () => {
      await delay(250);
      const z = zone(siteStore.get().selectedId)!;
      siteStore.update((d) => { d.evaluated[z.id] = z.result; });
      return { compatible: 'RESULT_COMPATIBLE', conditioned: 'RESULT_CONDITIONED', excluded: 'RESULT_EXCLUDED', incomplete: 'RESULT_INCOMPLETE' }[z.result];
    },
    'resolve/saving': async () => {
      await delay(250);
      const s = siteStore.get();
      s.saveAttempts++;
      if (s.failFirstSave && s.saveAttempts === 1) return 'SAVE_FAILED';
      siteStore.update((d) => { d.decision = buildDecision(); });
      return 'DECISION_SAVED';
    },
    // El usuario dejó de esperar: en esta simulación el guardado abandonado no se hizo.
    'resolve/checking': async () => { await delay(250); return 'NOT_SAVED'; },
  },
  reset: () => siteStore.reset(),
};
