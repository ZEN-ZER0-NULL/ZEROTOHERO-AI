// Bündelt TypeScript-Module des Projekts für Node, damit Tests den echten Daten benutzen.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Bündelt <eingang> (relativ zur Projektwurzel) im Speicher und lädt es. */
export async function laden(eingang) {
  const r = await build({ entryPoints: [path.join(WURZEL, eingang)], bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error' });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].contents).toString('base64')}`);
}
