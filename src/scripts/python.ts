// Führt Lernercode in einem Web Worker aus (public/python/runner.js). Endlosschleifen werden nach 6 Sekunden abgebrochen.
import { url } from '../config';
export interface Ergebnis { out: string; err: string | null; tests: [string, boolean, string][]; }

const ZEITLIMIT = 6000;
let arbeiter: Worker | null = null;
let bereit: Promise<void> | null = null;

export function starten(): Promise<void> {
  if (arbeiter && bereit) return bereit;
  const w = new Worker(url('python/runner.js'));
  arbeiter = w;
  bereit = new Promise<void>((ok, nein) => {
    w.onmessage = (e) => { if (e.data === 'bereit') ok(); };
    w.onerror = () => { arbeiter = null; nein(new Error('Python konnte nicht geladen werden. Lade die Seite neu.')); };
  });
  bereit.catch(() => {});
  return bereit;
}

let kette: Promise<unknown> = Promise.resolve();
/** Läufe nacheinander, auch wenn zwei Übungen auf einer Seite gleichzeitig gestartet werden. */
export function ausfuehren(code: string, tests: [string, string][]): Promise<Ergebnis> {
  const lauf = kette.then(() => einzeln(code, tests));
  kette = lauf.catch(() => {});
  return lauf;
}
async function einzeln(code: string, tests: [string, string][]): Promise<Ergebnis> {
  await starten();
  const w = arbeiter!;
  return new Promise((ok) => {
    const t = setTimeout(() => {
      w.terminate(); arbeiter = null; void starten();
      ok({ out: '', err: 'Nach 6 Sekunden abgebrochen. Vermutlich endet eine Schleife nie.', tests: [] });
    }, ZEITLIMIT);
    w.onmessage = (e) => { clearTimeout(t); ok(e.data); };
    w.postMessage({ code, tests });
  });
}
