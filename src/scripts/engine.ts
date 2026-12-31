// Fortschritt, Erfahrungspunkte, Freischaltung, Wiederholung, Export und Import.
// Alles bleibt im Browser (localStorage). Kein Server, keine Cookies.
import { LEVEL, MODULE, lektionenVon, vorherige } from '../data/kurs';

const KEY = 'zth-ai:v1';

export type Status = 'geschafft' | 'uebersprungen';
export interface Wiederholung { box: number; faellig: string; richtig: number; falsch: number; }
/** Ein Tag in der Lernhistorie: aktive Lernzeit in Sekunden, Antworten und davon richtig. */
export interface Lerntag { s: number; n: number; ok: number; }

export interface Zustand {
  v: 1;
  lektionen: Record<string, { status: Status; xp: number; am: string }>;
  checks: Record<string, Record<string, { ok: true; ersterVersuch: boolean; uebersprungen?: boolean }>>;
  fehlversuche: Record<string, number>;
  wiederholen: Record<string, Wiederholung>;   // Quizfragen im Wiederholsystem
  code: Record<string, string>;                // eigener Code je Übung
  frei: string[];                              // per Sprung-Code freigeschaltete Lektionen, '*' = alle
  tage: Record<string, Lerntag>;
}

const leer = (): Zustand => ({ v: 1, lektionen: {}, checks: {}, fehlversuche: {}, wiederholen: {}, code: {}, frei: [], tage: {} });
let cache: Zustand | null = null;

export function laden(): Zustand {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...leer(), ...JSON.parse(raw) } : leer();
  } catch { cache = leer(); }
  return cache!;
}

let schreibfehler = false;
/** Speichert den Zustand. `still` meldet keine Änderung (für Lernzeit und Code beim Tippen). */
function speichern(z: Zustand, still = false) {
  cache = z;
  try { localStorage.setItem(KEY, JSON.stringify(z)); schreibfehler = false; } catch { schreibfehler = true; }
  if (!still) window.dispatchEvent(new CustomEvent('zth-ai:change', { detail: z }));
}
/** false, wenn der Browser nichts speichern kann (etwa in manchen privaten Fenstern). */
export function speicherOk(): boolean {
  if (schreibfehler) return false;
  try { localStorage.setItem('zth-ai:probe', '1'); localStorage.removeItem('zth-ai:probe'); return true; } catch { return false; }
}
export function beiAenderung(cb: (z: Zustand) => void) {
  window.addEventListener('zth-ai:change', (e) => cb((e as CustomEvent).detail));
}
if (typeof window !== 'undefined') {
  // Ein anderer Tab hat gespeichert: neu lesen, damit dieser Tab den Stand nicht überschreibt.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    cache = null;
    window.dispatchEvent(new CustomEvent('zth-ai:change', { detail: laden() }));
  });
}

// ---------- Lektionen ----------
interface LektionMeta { id: string; xp: number; checks: string[]; }
const registry = new Map<string, LektionMeta>();
export function lektionRegistrieren(meta: LektionMeta) { registry.set(meta.id, meta); }

export function istFertig(id: string): boolean { return !!laden().lektionen[id]; }
export function istFreigeschaltet(id: string): boolean {
  const v = vorherige(id);
  const frei = laden().frei;
  return !v || istFertig(v.id) || istFertig(id) || frei.includes(id) || frei.includes('*');
}
export function checkBestanden(lid: string, cid: string): boolean { return !!laden().checks[lid]?.[cid]; }
export function checkUebersprungen(lid: string, cid: string): boolean { return !!laden().checks[lid]?.[cid]?.uebersprungen; }

export function fehlversuch(lid: string, cid: string) {
  const z = laden(); const k = `${lid}/${cid}`;
  z.fehlversuche[k] = (z.fehlversuche[k] || 0) + 1;
  speichern(z);
}
export function checkUeberspringen(lid: string, cid: string) {
  const z = laden();
  z.checks[lid] ??= {};
  z.checks[lid][cid] ??= { ok: true, ersterVersuch: false, uebersprungen: true };
  speichern(z);
  auswerten(lid);
}
export function checkBestehen(lid: string, cid: string) {
  const z = laden();
  z.checks[lid] ??= {};
  const alt = z.checks[lid][cid];
  if (!alt || alt.uebersprungen) z.checks[lid][cid] = { ok: true, ersterVersuch: !alt && !z.fehlversuche[`${lid}/${cid}`] };
  speichern(z);
  auswerten(lid);
}

/** Prüft, ob eine Lektion jetzt fertig ist, und vergibt Punkte. Übersprungene Lektionen geben keine XP. */
function auswerten(lid: string) {
  const meta = registry.get(lid);
  if (!meta) return;
  const z = laden();
  const c = meta.checks.map((id) => z.checks[lid]?.[id]);
  if (!c.every(Boolean)) return;
  const status: Status = c.some((x) => x.uebersprungen) ? 'uebersprungen' : 'geschafft';
  const vorher = z.lektionen[lid];
  if (vorher && (vorher.status === 'geschafft' || status === 'uebersprungen')) return;
  const ersterVersuch = c.every((x) => x.ersterVersuch);
  const xp = status === 'geschafft' ? meta.xp + (ersterVersuch ? 10 : 0) : 0;
  z.lektionen[lid] = { status, xp, am: new Date().toISOString() };
  speichern(z);
  window.dispatchEvent(new CustomEvent('zth-ai:lektion-fertig', { detail: { id: lid, status, xp, ersterVersuch } }));
}

export function xpGesamt(z = laden()): number { return Object.values(z.lektionen).reduce((s, x) => s + x.xp, 0); }
export function level(xp: number) {
  let i = 0;
  LEVEL.forEach((l, j) => { if (xp >= l.ab) i = j; });
  const n = LEVEL[i + 1];
  return { nr: i + 1, name: LEVEL[i].name, naechstesAb: n?.ab, naechsterName: n?.name };
}
/** Erste offene Lektion eines Moduls, sonst die letzte. */
export function aktuelleLektion(modulId = MODULE[0].id) {
  const liste = lektionenVon(MODULE.find((m) => m.id === modulId) ?? MODULE[0]);
  return liste.find((x) => !istFertig(x.id)) ?? liste[liste.length - 1];
}

// ---------- Sprung-Codes ----------
// Jede Lektion hat einen festen Code. Er schaltet nur diese Lektion frei: keine Punkte, die Lektionen davor bleiben offen.
export const ALLE_FREI = 'ALLE-FREI';
export function sprungCode(id: string): string { return `${id.toUpperCase()}-${pruefsumme('sprung:' + id).slice(-3).toUpperCase()}`; }
export function sprungEinloesen(code: string, ids: string[]): { ok: boolean; id?: string; fehler?: string } {
  const c = code.trim().toUpperCase().replace(/\s+/g, '');
  const z = laden();
  if (c === ALLE_FREI) { speichern({ ...z, frei: ['*'] }); return { ok: true, id: '*' }; }
  const id = ids.find((x) => sprungCode(x) === c);
  if (!id) return { ok: false, fehler: `Diesen Code gibt es nicht. Er sieht aus wie ${sprungCode(ids[2] ?? ids[0])}.` };
  speichern({ ...z, frei: [...new Set([...z.frei, id])] });
  return { ok: true, id };
}
export function freiZuruecknehmen() { speichern({ ...laden(), frei: [] }); }

// ---------- Eigener Code ----------
export function codeVon(uid: string): string | undefined { return laden().code[uid]; }
export function codeMerken(uid: string, code: string | undefined) {
  const z = laden();
  if (code === undefined) delete z.code[uid]; else z.code[uid] = code;
  speichern(z, true);
}

// ---------- Wiederholen (verteiltes Abrufen) ----------
// Leitner-System: Jede richtige Antwort schiebt die Frage eine Box weiter, der Abstand wächst.
// Eine falsche Antwort holt sie zurück in Box 0. Die Abstände sind ein üblicher Richtwert, kein Studienergebnis.
export const ABSTAENDE = [1, 3, 7, 14, 30, 60];

export function heute(d = new Date()): string {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
export function plusTage(tag: string, n: number): string {
  const d = new Date(tag + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return heute(d);
}
export function wiederholungen(): Record<string, Wiederholung> { return laden().wiederholen; }
/** Fragen abgeschlossener Lektionen aufnehmen: fällig am Tag nach dem Abschluss. */
export function fragenAufnehmen(fragen: { id: string; lektion: string }[]) {
  const z = laden(); let neu = false;
  for (const f of fragen) {
    const l = z.lektionen[f.lektion];
    if (l && !z.wiederholen[f.id]) { z.wiederholen[f.id] = { box: 0, faellig: plusTage(heute(new Date(l.am)), 1), richtig: 0, falsch: 0 }; neu = true; }
  }
  if (neu) speichern(z);
}
export function faelligeIds(z = laden()): string[] {
  const t = heute();
  return Object.entries(z.wiederholen).filter(([, e]) => e.faellig <= t).map(([id]) => id);
}
export function bewerten(id: string, richtig: boolean) {
  const z = laden();
  const e = z.wiederholen[id] ?? { box: 0, faellig: heute(), richtig: 0, falsch: 0 };
  if (richtig) { e.box = Math.min(e.box + 1, ABSTAENDE.length - 1); e.richtig++; e.faellig = plusTage(heute(), ABSTAENDE[e.box]); }
  else { e.box = 0; e.falsch++; e.faellig = plusTage(heute(), 1); }
  z.wiederholen[id] = e;
  speichern(z);
}

// ---------- Lernhistorie ----------
const lerntag = (z: Zustand) => (z.tage[heute()] ??= { s: 0, n: 0, ok: 0 });
export function antwortMerken(ok: boolean) { const z = laden(); const t = lerntag(z); t.n++; if (ok) t.ok++; speichern(z, true); }
export function lernzeitAddieren(sekunden: number) { const z = laden(); lerntag(z).s += Math.round(sekunden); speichern(z, true); }

// ---------- Sicherung ----------
function pruefsumme(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
const APP = 'zerotohero-ai';
export function sicherungsDatei(): string { return JSON.stringify({ app: APP, format: 1, erstellt: new Date().toISOString(), zustand: laden() }); }
export function sicherungLaden(text: string): { ok: boolean; fehler?: string } {
  try {
    const d = JSON.parse(text);
    const z = d?.zustand;
    const objekt = (x: unknown) => x === undefined || (typeof x === 'object' && x !== null);
    if (d?.app !== APP || z?.v !== 1 || !(['lektionen', 'checks', 'fehlversuche', 'wiederholen', 'code', 'frei', 'tage'] as const).every((k) => objekt(z[k]))) throw new Error();
    speichern({ ...leer(), ...z });
    return { ok: true };
  } catch {
    return { ok: false, fehler: 'Die Datei ist keine Sicherung von dieser Seite. Nimm die Datei, die du unter „Fortschritt sichern“ heruntergeladen hast.' };
  }
}
export function zuruecksetzen() {
  speichern(leer());
  try { localStorage.removeItem('zth-ai:schritte'); } catch { /* egal */ }
}
