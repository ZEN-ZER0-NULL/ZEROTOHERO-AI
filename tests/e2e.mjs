// Spielt den ganzen Kurs im Browser durch: jede Frage, jede Übung, dazu Links und schmale Bildschirme.
// Voraussetzung: gebaute Seite (BASE_PATH=/zerotohero-ai npm run build) und Playwright (npm install --no-save playwright).
// Bilder: SCHNAPPSCHUSS=/pfad node tests/e2e.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { WURZEL, laden } from './lib/bauen.mjs';
const { chromium } = createRequire(process.env.PLAYWRIGHT_PFAD ?? import.meta.url)('playwright');
const { ALLE_LEKTIONEN, MODULE } = await laden('src/data/kurs.ts');
const { FRAGEN } = await laden('src/data/fragen.ts');
const { UEBUNGEN } = await laden('src/data/uebungen.ts');
const BASIS = '/zerotohero-ai/'; const dist = path.join(WURZEL, 'dist');
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
const server = http.createServer((q, a) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  let d = path.join(dist, p.startsWith(BASIS) ? p.slice(BASIS.length) : '../fehlt');
  if (fs.existsSync(d) && fs.statSync(d).isDirectory()) d = path.join(d, 'index.html');
  if (!fs.existsSync(d)) { a.writeHead(404); return a.end(); }
  a.writeHead(200, { 'content-type': typ[path.extname(d)] ?? 'text/plain' }); a.end(fs.readFileSync(d));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const start = `http://127.0.0.1:${server.address().port}${BASIS}`;
const teil = process.argv[2]; // „kurs“ oder „schmal“, ohne Angabe beides. „kurs as“ spielt nur die Lektionen as-…
const nur = process.argv[3] ?? '';
const fehler = []; const bild = process.env.SCHNAPPSCHUSS;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
p.on('pageerror', (e) => fehler.push(`${p.url()}: ${e.message}`));
p.on('console', (m) => m.type() === 'error' && fehler.push(`${p.url()}: ${m.text()}`));
p.on('response', (r) => r.status() >= 400 && fehler.push(`${r.status()} ${r.url()} auf ${p.url()}`));
const foto = async (name) => { if (bild) await p.screenshot({ path: `${bild}/${name}.png`, fullPage: true }); };
try {
  if (teil !== 'schmal') {
  await p.goto(start); await foto('start');

  for (const l of ALLE_LEKTIONEN.filter((x) => x.id.startsWith(nur))) {
    await p.goto(`${start}lektion/${l.id}/`);
    if (await p.locator('[data-kw-sperre]').isVisible()) fehler.push(`${l.id} ist gesperrt`);
    await foto(l.id);
    let schritte = 0;
    for (;;) {
      schritte++;
      if (await p.locator('[data-kw-ringe]').isVisible()) {
        for (const k of ['rights', 'check', 'limit']) await p.click(`[data-k=${k}]`);
        if (!(await p.locator('[data-r-ergebnis].ok').count())) fehler.push('Ringe: Lauf gelingt nicht');
      }
      // Jeder Versuch: alle Knöpfe drücken, alle Regler an beide Enden. Die Ausgabe darf nie leer oder kaputt sein.
      for (const v of await p.locator('.schritt:not([hidden]) [data-kw-versuch]').all()) {
        const pruefe = async () => { const t = await v.innerText(); if (/NaN|undefined|Infinity/.test(t) || !(await v.locator('[data-o]').first().innerText()).trim()) fehler.push(`${l.id}: Versuch kaputt: ${t.slice(0, 200)}`); };
        await pruefe();
        for (const k of await v.locator('button').all()) if (await k.isEnabled()) { await k.click(); await pruefe(); }
        for (const g of await v.locator('input[type=range]').all()) for (const ende of ['min', 'max']) { await g.evaluate((x, a) => { x.value = x[a]; x.dispatchEvent(new Event('input', { bubbles: true })); }, ende); await pruefe(); }
      }
      for (const st of await p.locator('.schritt:not([hidden]) [data-kw-check]').all()) {
        if (await st.locator('[data-kw-quiz]').count()) {
          for (const fs2 of await st.locator('fieldset').all()) {
            const text = (await fs2.locator('legend').textContent()).replace(/^\d+\. /, '');
            const f = FRAGEN.find((x) => x.frage === text);
            await fs2.locator('input').evaluateAll((els, r) => els.find((e) => e.value === r).click(), f.richtig);
          }
          await st.locator('button[type=submit]').click();
        } else {
          const id = await st.getAttribute('data-kw-check'); const u = UEBUNGEN.find((x) => x.id === id);
          await st.locator('textarea').fill(u.loesung); await st.locator('[data-py-los]').click();
        }
        await st.and(p.locator('.bestanden')).waitFor({ timeout: 20000 }).catch(async () => fehler.push(`${l.id}: ${await st.innerText()}`));
      }
      const w = p.locator('[data-sn-weiter]');
      if (!(await w.isVisible())) break;
      await w.click();
    }
    if (!(await p.locator('[data-kw-belohnung]').isVisible())) fehler.push(`${l.id}: nicht abgeschlossen`);
    process.stdout.write(`${l.id} (${schritte} Schritte) `);
  }
  await p.goto(`${start}fortschritt/`); await foto('fortschritt');
  console.log('\nRang am Ende:', (await p.locator('[data-kw-rang]').innerText()).replace(/\s+/g, ' '));
  }

  if (teil !== 'kurs') {
  // Links und schmaler Bildschirm
  await p.goto(start);
  await p.setViewportSize({ width: 380, height: 800 });
  await p.evaluate(() => localStorage.setItem('zth-ai:einstellungen', JSON.stringify({ schritte: false })));
  const seiten = ['', 'markt/', 'quellen/', 'ueber/', 'fortschritt/', 'wiederholen/', 'sprung/', ...MODULE.map((m) => `modul/${m.id}/`), ...ALLE_LEKTIONEN.map((l) => `lektion/${l.id}/`)];
  const links = new Set();
  for (const s of seiten) {
    await p.goto(start + s);
    const breit = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth ? [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('pre,svg,textarea')).slice(0, 2).map((e) => e.outerHTML.slice(0, 100)) : null);
    if (breit) fehler.push(`${s} ist bei 380 px zu breit: ${breit}`);
    for (const h of await p.locator('a[href]').evaluateAll((a) => a.map((x) => x.href))) if (h.startsWith(start)) links.add(h);
    if (['', 'markt/', 'lektion/ae-1/', 'lektion/ag-11/', 'lektion/bt-2/', 'lektion/ma-6/'].includes(s)) await foto(`schmal-${s.replace(/\W/g, '')}`);
  }
  for (const h of links) {
    const u = new URL(h); const r = await fetch(h); const t = await r.text();
    if (!r.ok) fehler.push(`Toter Link: ${h}`); else if (u.hash && !t.includes(`id="${u.hash.slice(1)}"`)) fehler.push(`Anker fehlt: ${h}`);
  }
  console.log(`${seiten.length} Seiten bei 380 px, ${links.size} interne Links geprüft.`);
  }
} finally { await b.close(); server.close(); }
if (fehler.length) { console.error([...new Set(fehler)].join('\n')); process.exit(1); }
console.log('Durchlauf in Ordnung.');
