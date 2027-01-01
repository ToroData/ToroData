// Bundles the 3D home page into ../home.js.  Use --dev to keep the test hooks.
import { build } from 'esbuild';
const dev = process.argv.includes('--dev');
await build({
  entryPoints: ['src/main.js'], outfile: process.env.OUT || '../home.js',
  bundle: true, minify: true, format: 'iife', target: 'es2022',
  define: { DEV: String(dev) }, legalComments: 'inline',
});
