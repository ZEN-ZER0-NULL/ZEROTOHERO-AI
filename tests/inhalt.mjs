// Prüft die Inhalte: Prüfungen im Frontmatter = Prüfungen im Text, alle IDs vorhanden, jede Frage wird benutzt.
import fs from 'node:fs';
import path from 'node:path';
import { WURZEL, laden } from './lib/bauen.mjs';
const { ALLE_LEKTIONEN } = await laden('src/data/kurs.ts');
const { FRAGEN } = await laden('src/data/fragen.ts');
const { UEBUNGEN } = await laden('src/data/uebungen.ts');
const { QUELLEN } = await laden('src/data/quellen.ts');
const { MARKT } = await laden('src/data/markt.ts');
const fehler = []; const f = (t) => fehler.push(t);
const doppelt = (liste, was) => liste.filter((x, i) => liste.indexOf(x) !== i).forEach((x) => f(`${was} doppelt: ${x}`));
doppelt(ALLE_LEKTIONEN.map((x) => x.id), 'Lektion'); doppelt(FRAGEN.map((x) => x.id), 'Frage'); doppelt(FRAGEN.map((x) => x.frage), 'Fragetext'); doppelt(UEBUNGEN.map((x) => x.id), 'Übung'); doppelt(QUELLEN.map((x) => x.id), 'Quelle');
const ids = new Set(ALLE_LEKTIONEN.map((x) => x.id)); const quellen = new Set(QUELLEN.map((q) => q.id));
const benutzt = new Set(); const belegt = new Set();
for (const datei of fs.readdirSync(path.join(WURZEL, 'src/lektionen'))) if (!ids.has(datei.replace('.mdx', ''))) f(`${datei} steht nicht in kurs.ts`);
for (const { id } of ALLE_LEKTIONEN) {
  const text = fs.readFileSync(path.join(WURZEL, `src/lektionen/${id}.mdx`), 'utf8');
  const checks = (text.match(/^checks: \[(.*)\]/m)?.[1] ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const da = [...text.matchAll(/<(?:Quiz|Python) id="([^"]+)"/g)].map((m) => m[1]);
  if (checks.join() !== da.join()) f(`${id}: checks [${checks}] passen nicht zu [${da}]`);
  for (const m of text.matchAll(/fragen=\{\[([^\]]*)\]\}/g)) for (const q of m[1].match(/q-[\w-]+/g) ?? []) {
    const frage = FRAGEN.find((x) => x.id === q); benutzt.add(q);
    if (!frage) f(`${id}: Frage ${q} fehlt`); else if (frage.lektion !== id) f(`${q} gehört laut Daten zu ${frage.lektion}, steht aber in ${id}`);
  }
  for (const m of text.matchAll(/<Python id="([^"]+)"/g)) if (UEBUNGEN.find((u) => u.id === m[1])?.lektion !== id) f(`${id}: Übung ${m[1]} fehlt oder gehört woanders hin`);
  for (const m of text.matchAll(/<Beleg id="([^"]+)"/g)) { belegt.add(m[1]); if (!quellen.has(m[1])) f(`${id}: Quelle ${m[1]} fehlt`); }
  if (!text.includes('<ImBeruf>')) f(`${id}: „Im Beruf“ fehlt`);
  for (const m of text.matchAll(/<Karte titel="([^"]+)">([\s\S]*?)<\/Karte>/g)) {
    const w = m[2].replace(/```[\s\S]*?```/g, '').replace(/^\|.*$/gm, '').replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
    if (w > 130) f(`${id}: Karte „${m[1]}“ hat ${w} Wörter (höchstens 130)`);
  }
}
for (const q of FRAGEN) { if (!benutzt.has(q.id)) f(`Frage ${q.id} wird nirgends benutzt`); if (q.falsch.includes(q.richtig) || new Set(q.falsch).size !== q.falsch.length) f(`Frage ${q.id}: Antworten doppelt`); }
for (const m of MARKT) if (m.lektion && !ids.has(m.lektion)) f(`Markt: Lektion ${m.lektion} fehlt`);
const seiten = fs.readdirSync(path.join(WURZEL, 'src/pages')).filter((x) => x.endsWith('.astro')).map((x) => fs.readFileSync(path.join(WURZEL, 'src/pages', x), 'utf8')).join();
for (const q of quellen) if (!belegt.has(q) && !seiten.includes(`Beleg id="${q}"`)) f(`Quelle ${q} wird nirgends zitiert`);
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
console.log(`Inhalte in Ordnung: ${ALLE_LEKTIONEN.length} Lektionen, ${FRAGEN.length} Fragen, ${UEBUNGEN.length} Übungen, ${QUELLEN.length} Quellen.`);
