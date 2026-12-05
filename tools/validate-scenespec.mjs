#!/usr/bin/env node
// Atajo: node tools/validate-scenespec.mjs <archivo...>  ≡  node tools/scenespec/cli.mjs validate <archivo...>
process.argv.splice(2, 0, 'validate');
await import('./scenespec/cli.mjs');
