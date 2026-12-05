// Tipos mínimos del documento SceneSpec que usa el prototipo.
export type Kind = 'interactive' | 'waiting' | 'empty' | 'partial' | 'error' | 'blocked' | 'success';

export interface SpecEvent { id: string; source: 'user' | 'system'; label?: string; description?: string }
export interface SpecGuard { id: string; kind: 'ux' | 'business'; description: string }
export interface SpecState {
  kind: Kind;
  resolves?: boolean;
  feedback?: { message: string; announce?: 'off' | 'polite' | 'assertive'; detail?: string };
  recovery?: string[];
  inputs?: { id: string; label: string }[];
  on?: Record<string, unknown>;
}
export interface SpecCriterion { id: string; covers: string[]; given?: { state: string }; when?: string; then?: { scene?: string; state: string }; observe?: string; method?: string }
export interface SpecScene {
  id: string; arc: string; title: string; purpose: string; situation?: string; tension?: string;
  initial: string; states: Record<string, SpecState>; on?: Record<string, unknown>;
  accessibility: { focusOnEnter: string; keyboard?: string; nonVisualAlternative?: string };
  acceptance: SpecCriterion[];
}
export interface SpecDoc {
  id: string; title: string;
  brief: { protagonist: string; context: string; problem: string; outcome: string };
  events: SpecEvent[]; guards?: SpecGuard[]; scenes: SpecScene[];
  global?: { on?: Record<string, unknown> };
}
export interface PlanStep { event: string; source: 'user' | 'system'; guards: Record<string, boolean>; expect: { scene: string; state: string } }
export interface Bundle { doc: SpecDoc; machine: Record<string, unknown>; plan: { start: { scene: string; state: string }; paths: { id: string; steps: PlanStep[] }[] } }

/** Lo que una superficie de dominio recibe del reproductor. */
export interface SurfaceProps {
  scene: string;
  state: string;
  send: (event: string) => void;
}

/** Lógica de negocio de un caso en modo demostración. Determinista y sin red. */
export interface Domain {
  guard: (id: string) => boolean;
  action: (id: string) => void;
  /** Servicio simulado asociado a un estado de espera: devuelve el evento de sistema resultante. */
  services: Record<string, () => Promise<string>>;
  reset: () => void;
}
