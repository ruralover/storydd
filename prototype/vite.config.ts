import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));

// Solo en desarrollo: compila un SceneSpec cualquiera del disco para el reproductor (`?file=<ruta>`).
// Así un equipo recorre su propio contrato sin registrarlo en el prototipo. Se relee en cada petición.
function specFromDisk(): Plugin {
  return {
    name: 'storydd-spec-from-disk',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__storydd/spec', async (req, res) => {
        const send = (status: number, body: unknown) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); };
        try {
          const path = new URL(req.url ?? '', 'http://localhost').searchParams.get('path') ?? '';
          const file = resolve(repoRoot, path);
          if (!/\.ya?ml$/i.test(file)) return send(400, { ok: false, error: 'Solo se cargan archivos .yaml o .yml.' });
          if (!existsSync(file)) return send(404, { ok: false, error: `No existe el archivo ${file}.` });
          // @ts-expect-error módulos JS de las herramientas
          const { loadSpec } = await import('../tools/scenespec/load.mjs');
          // @ts-expect-error módulos JS de las herramientas
          const { toXState, testPlan } = await import('../tools/scenespec/generate.mjs');
          const result = loadSpec(file);
          if (!result.ok) return send(200, { ok: false, file, diagnostics: result.diagnostics });
          send(200, { ok: true, file, diagnostics: result.diagnostics, bundle: { doc: result.doc, machine: toXState(result.model), plan: testPlan(result.model) } });
        } catch (err) {
          send(500, { ok: false, error: String((err as Error).message) });
        }
      });
    },
  };
}

// El prototipo importa la semántica de referencia desde ../tools/scenespec (módulos puros).
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react(), specFromDisk()],
  resolve: { dedupe: ['xstate', 'react', 'react-dom'] },
  server: { port: 5199, strictPort: true, fs: { allow: ['..'] } },
  preview: { port: 5199, strictPort: true },
});
