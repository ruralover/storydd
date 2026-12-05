// Traduce la ruta lógica de un diagnóstico (p. ej. `scenes[evaluate].states.loading.on.RETRY[0]`
// o el puntero `/scenes/2/states/loading`) a la línea del archivo YAML.
import YAML, { LineCounter, isMap, isSeq } from 'yaml';

/** Devuelve una función ruta → número de línea (o null). */
export function createLocator(text) {
  const lineCounter = new LineCounter();
  let ydoc;
  try { ydoc = YAML.parseDocument(text, { lineCounter }); } catch { return () => null; }
  if (!ydoc.contents) return () => null;

  const tokens = (path) => {
    if (path.startsWith('/')) return path.split('/').filter(Boolean).map((t) => ({ key: t }));
    const out = [];
    for (const part of path.split('.')) {
      const m = /^([^[\]]*)((?:\[[^\]]*\])*)$/.exec(part);
      if (!m) { out.push({ key: part }); continue; }
      if (m[1]) out.push({ key: m[1] });
      for (const sel of m[2].matchAll(/\[([^\]]*)\]/g)) out.push({ select: sel[1] });
    }
    return out;
  };

  const child = (node, token) => {
    if (isMap(node)) {
      const key = token.key ?? token.select;
      const pair = node.items.find((p) => String(p.key?.value ?? p.key) === key);
      return pair ? (pair.value ?? pair.key) : null;
    }
    if (isSeq(node)) {
      const sel = token.select ?? token.key;
      const byId = node.items.find((item) => isMap(item) && item.items.some((p) => String(p.key?.value) === 'id' && String(p.value?.value) === sel));
      if (byId) return byId;
      return /^\d+$/.test(sel) ? (node.items[Number(sel)] ?? null) : null;
    }
    return null;
  };

  const lineOfNode = (node) => (node?.range ? lineCounter.linePos(node.range[0]).line : null);

  // `acceptance[AC-1]` sin escena: se busca en todas.
  const findCriterion = (id) => {
    const scenes = child(ydoc.contents, { key: 'scenes' });
    if (!isSeq(scenes)) return null;
    for (const scene of scenes.items) {
      const list = child(scene, { key: 'acceptance' });
      const hit = list && child(list, { select: id });
      if (hit) return hit;
    }
    return null;
  };

  return (path) => {
    if (!path) return null;
    const toks = tokens(path);
    let node = ydoc.contents;
    if (toks[0]?.key === 'acceptance' && toks[1]?.select) {
      const hit = findCriterion(toks[1].select);
      if (hit) { node = hit; toks.splice(0, 2); }
    }
    let last = null;
    for (const t of toks) {
      const next = child(node, t);
      if (!next) break; // se devuelve el antecesor más profundo que exista
      node = next;
      last = node;
    }
    return lineOfNode(last);
  };
}
