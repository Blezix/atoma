import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  platform: 'neutral',
  // One output file per source file, so "use client" stays on the file that declares it.
  unbundle: true,
  dts: true,
  sourcemap: true,
});
