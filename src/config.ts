// Zentrale Einstellungen. Hier Name und Texte der Seite ändern.
export const SEITE = {
  name: '0 to Hero – AI',
  untertitel: 'Dein Weg ins AI Engineering',
  mission: 'Ein kostenloser Kurs für alle, die verstehen wollen, wie KI im Beruf eingesetzt wird, selbst bauen und sicher betreiben wollen: vom Überblick über das Berufsfeld bis zum eigenen KI-Agenten und KI-Dienst.',
  repo: 'https://github.com/ZEN-ZER0-NULL/zerotohero-ai', // Link zum GitHub-Repository
};

/** Pfad relativ zur Basis der Seite (wichtig für GitHub Pages unter /repo-name/). */
export function url(pfad = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = pfad.replace(/^\//, '');
  return `${base}/${p}`;
}
