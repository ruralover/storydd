import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: [['list']],
  // Plazo ampliado: el primer arranque del servidor de desarrollo
  // puede tardar más que el plazo por defecto de las aserciones (5 s).
  expect: { timeout: 15_000 },
  retries: 0,
  use: { baseURL: 'http://localhost:5199', trace: 'off' },
  webServer: {
    command: 'npx vite --config prototype/vite.config.ts',
    cwd: '..',
    url: 'http://localhost:5199',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
