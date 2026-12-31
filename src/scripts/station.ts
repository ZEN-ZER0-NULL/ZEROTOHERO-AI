// Gemeinsame Logik für alle Prüfungs-Stationen auf einer Lektionsseite.
import { antwortMerken, beiAenderung, checkBestanden, checkBestehen, checkUebersprungen, checkUeberspringen, fehlversuch, istFreigeschaltet } from './engine';
import { vorherige } from '../data/kurs';

export interface Station {
  el: HTMLElement;
  lid: string;
  cid: string;
  bestanden(): boolean;
  bestehen(text?: string): void;
  fehl(text: string): void;
  melden(text: string, art?: 'gut' | 'fehler' | 'warnung' | ''): void;
  darf(): boolean;
  /** Meldet die Sperre und gibt true zurück, wenn die Lektion noch gesperrt ist. */
  gesperrt(): boolean;
}

export function station(el: HTMLElement): Station {
  const lid = el.closest<HTMLElement>('[data-lektion]')?.dataset.lektion ?? '';
  const cid = el.dataset.kwCheck ?? '';
  const meldungEl = el.querySelector<HTMLElement>('[data-kw-meldung]');
  const s: Station = {
    el, lid, cid,
    bestanden: () => checkBestanden(lid, cid),
    melden(text, art = '') {
      if (!meldungEl) return;
      meldungEl.textContent = text;
      meldungEl.className = `meldung ${art}`;
    },
    bestehen(text = 'Bestanden.') {
      if (s.gesperrt()) return;
      checkBestehen(lid, cid);
      antwortMerken(true);
      s.melden(text, 'gut');
      markieren(el);
    },
    fehl(text) {
      if (!s.bestanden()) fehlversuch(lid, cid);
      antwortMerken(false);
      s.melden(text, 'fehler');
    },
    darf: () => !lid || istFreigeschaltet(lid),
    gesperrt() {
      if (s.darf()) return false;
      const v = vorherige(lid);
      s.melden(v
        ? `Das zählt noch nicht: Schließe zuerst Lektion ${v.nr} „${v.titel}“ ab. Kennst du den Stoff schon, hilft ein Sprung-Code (Link ganz unten auf der Seite).`
        : 'Diese Lektion ist noch gesperrt.', 'warnung');
      return true;
    },
  };
  return s;
}

export function markieren(el: HTMLElement) {
  const s = station(el);
  const status = el.querySelector<HTMLElement>('[data-kw-status]');
  const ok = s.bestanden();
  const geskippt = ok && checkUebersprungen(s.lid, s.cid);
  const knopf = el.querySelector<HTMLButtonElement>('[data-kw-skip]');
  if (knopf) {
    knopf.hidden = ok || !s.darf();
    if (knopf.hidden) { knopf.dataset.sicher = ''; knopf.textContent = 'Hängt hier etwas? Prüfung überspringen'; }
  }
  el.classList.toggle('bestanden', ok);
  el.classList.toggle('uebersprungen', geskippt);
  el.classList.toggle('gesperrt', !ok && !s.darf());
  if (status) {
    status.textContent = geskippt ? 'Übersprungen'
      : ok ? 'Bestanden'
      : !s.darf() ? 'Gesperrt'
      : (status.dataset.art ?? 'Prüfung');
  }
}

export function alleMarkieren() {
  document.querySelectorAll<HTMLElement>('[data-kw-check]').forEach(markieren);
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alleMarkieren);
  else queueMicrotask(alleMarkieren);
  beiAenderung(alleMarkieren);
  // Überspringen in zwei Schritten, damit niemand aus Versehen tippt.
  document.addEventListener('click', (e) => {
    const knopf = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-kw-skip]');
    if (!knopf) return;
    const el = knopf.closest<HTMLElement>('[data-kw-check]')!;
    const s = station(el);
    if (s.gesperrt()) return;
    if (knopf.dataset.sicher !== '1') {
      knopf.dataset.sicher = '1';
      knopf.textContent = 'Wirklich überspringen? Noch einmal tippen.';
      return;
    }
    checkUeberspringen(s.lid, s.cid);
    s.melden('Übersprungen. Für übersprungene Lektionen gibt es keine XP. Du kannst die Prüfung jederzeit nachholen.', 'warnung');
  });
}

export function mischen<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export function fmt(n: number, stellen = 2): string {
  return n.toLocaleString('de-DE', { maximumFractionDigits: stellen });
}
