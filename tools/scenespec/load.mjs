// Carga un documento SceneSpec (YAML o JSON) y lo valida en dos pasos:
// 1) estructura, con JSON Schema; 2) invariantes semánticos.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import YAML from 'yaml';
import Ajv2020 from 'ajv/dist/2020.js';
import { checkSemantics } from './semantics.mjs';
import { createLocator } from './locate.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const SCHEMA_PATH = resolve(here, '../../spec/scenespec.schema.json');

let validateFn;
function schemaValidator() {
  if (!validateFn) {
    const schema = JSON.parse(readFileSync(SCHEMA_PATH, 'utf8'));
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    validateFn = ajv.compile(schema);
  }
  return validateFn;
}

export function parseSpec(text, file = '<texto>') {
  try {
    return { doc: YAML.parse(text, { uniqueKeys: true }) };
  } catch (err) {
    return { error: { code: 'S000', severity: 'error', rule: 'Sintaxis', path: file, message: `No se puede leer el documento: ${err.message}`, hint: 'Revisa la sangría y los caracteres especiales del YAML.' } };
  }
}

// Formatos de identificador, dichos en palabras y con un ejemplo.
const FORMATS = [
  [/^\^REQ-/, 'un identificador de requisito: «REQ-» seguido de mayúsculas, cifras o guiones (REQ-1, REQ-PAGO-2)'],
  [/^\^AC-/, 'un identificador de criterio: «AC-» seguido de mayúsculas, cifras o guiones (AC-1)'],
  [/^\^EV-/, 'un identificador de evidencia: «EV-» seguido de mayúsculas, cifras o guiones (EV-1)'],
  [/^\^M-/, 'un identificador de métrica: «M-» seguido de mayúsculas, cifras o guiones (M-1)'],
  [/^\^\[A-Z\]/, 'un evento: MAYÚSCULAS con guiones bajos (SEND_OK)'],
  [/^\^!\?\[a-z\]/, 'una guarda en camelCase, sin guiones ni guiones bajos, con «!» delante si se niega (formValid, !formValid)'],
  [/\(-\[a-z0-9\]\+\)\*\$$/, 'un identificador en minúsculas con guiones (enviar-mensaje)'],
  [/^\^\[a-z\]\[a-zA-Z0-9\]\*\$$/, 'un identificador en camelCase, sin guiones ni guiones bajos (sinReserva, no sin_reserva)'],
];
const describeFormat = (pattern) => FORMATS.find(([re]) => re.test(pattern))?.[1] ?? `el formato ${pattern}`;

const SCHEMA_HINTS = {
  required: (e) => `Falta el campo obligatorio «${e.params.missingProperty}».`,
  additionalProperties: (e) => (/\s/.test(e.params.additionalProperty)
    ? `Aparece un campo llamado «${e.params.additionalProperty}»: parece un texto partido por una coma dentro de un mapa en línea { … }. Pon el valor entre comillas.`
    : `El campo «${e.params.additionalProperty}» no pertenece a SceneSpec 0.2 (las extensiones deben empezar por «x-»).`),
  enum: (e) => `Valor no permitido. Valores válidos: ${e.params.allowedValues.join(', ')}.`,
  const: (e) => `El valor debe ser ${JSON.stringify(e.params.allowedValue)}.`,
  pattern: (e) => `Se esperaba ${describeFormat(e.params.pattern)}.`,
  type: (e) => `Tipo incorrecto: se esperaba ${e.params.type}.`,
  minItems: (e) => `Se necesitan al menos ${e.params.limit} elemento(s).`,
  minProperties: (e) => `Se necesita al menos ${e.params.limit} entrada(s).`,
  minLength: () => 'El texto no puede estar vacío.',
  propertyNames: (e) => `El nombre «${e.params.propertyName}» no es un identificador válido aquí: usa camelCase o el formato del campo, sin guiones bajos ni espacios.`,
  not: () => 'Combinación de campos no permitida aquí (p. ej. `expr` o `set` en un elemento kind: business, o `to` junto a `toScene`).',
};

function schemaDiagnostics(errors) {
  const out = [];
  const seen = new Set();
  const all = errors ?? [];
  const paths = all.map((e) => e.instancePath || '/');
  const named = new Set(all.filter((e) => e.keyword === 'propertyNames').map((e) => e.instancePath || '/'));
  for (const e of all) {
    // oneOf/if/anyOf son envoltorios: los errores útiles son los de sus ramas.
    if (['if', 'oneOf', 'anyOf'].includes(e.keyword)) continue;
    const here = e.instancePath || '/';
    // Ruido de las ramas descartadas: si hay un error más concreto por debajo, ese es el que importa.
    if (['not', 'type'].includes(e.keyword) && paths.some((q) => q.startsWith(`${here}/`))) continue;
    // El error de formato sobre el nombre de una clave ya lo cuenta, con el nombre, el de propertyNames.
    if (e.keyword === 'pattern' && named.has(here) && e.propertyName !== undefined) continue;
    const fmt = SCHEMA_HINTS[e.keyword];
    const message = fmt ? fmt(e) : e.message;
    const path = e.instancePath || '/';
    const key = `${path}|${message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ code: 'S001', severity: 'error', rule: 'Estructura', path, message, hint: 'Consulta spec/specification.md, sección «Modelo de datos».' });
  }
  if (!out.length && errors?.length) out.push({ code: 'S001', severity: 'error', rule: 'Estructura', path: errors[0].instancePath || '/', message: 'El elemento no encaja con ninguna de las formas permitidas.', hint: 'Una transición necesita `to` o `toScene` (no ambos); un criterio es given/when/then u observe/method.' });
  return out;
}

/** Valida un documento ya interpretado. */
export function validateDoc(doc) {
  const validate = schemaValidator();
  if (!validate(doc)) return { ok: false, diagnostics: schemaDiagnostics(validate.errors), model: null };
  const { diagnostics, model } = checkSemantics(doc);
  return { ok: !diagnostics.some((d) => d.severity === 'error'), diagnostics, model };
}

/** Lee y valida un archivo. */
export function loadSpec(file) {
  let text;
  try { text = readFileSync(file, 'utf8'); } catch (err) {
    return { ok: false, doc: null, model: null, diagnostics: [{ code: 'S000', severity: 'error', rule: 'Sintaxis', path: file, message: `No se puede abrir el archivo: ${err.message}`, hint: 'Comprueba la ruta.' }] };
  }
  const { doc, error } = parseSpec(text, file);
  if (error) return { ok: false, doc: null, model: null, diagnostics: [error] };
  const result = validateDoc(doc);
  // Línea del YAML en la que está el elemento señalado, cuando puede localizarse.
  const lineOf = createLocator(text);
  for (const d of result.diagnostics) { const line = lineOf(d.path); if (line) d.line = line; }
  return { doc, ...result };
}

export function formatDiagnostics(file, diagnostics) {
  if (!diagnostics.length) return `✔ ${file}: válido, sin avisos.`;
  const lines = diagnostics.map((d) => `  ${d.severity === 'error' ? '✖' : '⚠'} ${d.code} ${d.rule} — ${d.path}${d.line ? ` (línea ${d.line})` : ''}\n      ${d.message}\n      → ${d.hint}`);
  const errors = diagnostics.filter((d) => d.severity === 'error').length;
  const warnings = diagnostics.length - errors;
  const head = errors ? `✖ ${file}: ${errors} error(es), ${warnings} aviso(s).` : `✔ ${file}: válido, con ${warnings} aviso(s).`;
  return [head, ...lines].join('\n');
}
