// Kopiert Brython (Python im Browser) aus node_modules nach public/python/, damit die Seite nichts von fremden Servern lädt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['brython.min.js', 'brython_stdlib.js']) {
  fs.copyFileSync(path.join(wurzel, 'node_modules/brython', f), path.join(wurzel, 'public/python', f));
}
