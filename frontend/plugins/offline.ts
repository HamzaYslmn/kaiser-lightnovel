// MARK: - Vite plugin: sw.js, the service worker (offline.sw.js) with the names of this build's files

import { readFileSync } from 'fs';
import type { Plugin } from 'vite';

export default function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => /\.(js|css|woff2)$/.test(f));
      const worker = readFileSync(new URL('./offline.sw.js', import.meta.url), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const FILES = ${JSON.stringify(files)};\n${worker}` });
    },
  };
}
