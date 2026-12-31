// Auszählung von 268 deutschen Stellenanzeigen mit KI-Kern (Arbeitsagentur, 31.12.2026). Methode: src/data/quellen.ts, ba-stellen.
export const N_ANZEIGEN = 268;
export const MARKT: { name: string; n: number; lektion?: string }[] = [
  { name: 'Automatisierung', n: 151, lektion: 'ma-4' },
  { name: 'Schnittstellen (APIs)', n: 130, lektion: 'ag-2' },
  { name: 'Python', n: 110, lektion: 'ag-1' },
  { name: 'RAG und Suche', n: 76, lektion: 'ag-6' },
  { name: 'Cloud (AWS, Azure, GCP)', n: 72 },
  { name: 'AI Act und Governance', n: 64, lektion: 'as-5' },
  { name: 'Evaluation', n: 62, lektion: 'ag-8' },
  { name: 'Monitoring und Tracing', n: 56, lektion: 'bt-5' },
  { name: 'CI/CD', n: 56, lektion: 'bt-6' },
  { name: 'Prompting', n: 52, lektion: 'ma-2' },
  { name: 'Docker, Kubernetes', n: 47, lektion: 'bt-3' },
  { name: 'Datenschutz, DSGVO', n: 44, lektion: 'as-4' },
  { name: 'Orchestrierung', n: 42, lektion: 'ag-4' },
  { name: 'MCP', n: 34, lektion: 'ag-10' },
  { name: 'MLOps, LLMOps', n: 31, lektion: 'bt-1' },
  { name: 'Agenten-Frameworks', n: 30, lektion: 'ag-4' },
  { name: 'Coding-Agenten (z. B. Claude Code, Cursor)', n: 24, lektion: 'ag-11' },
  { name: 'Context Engineering', n: 22, lektion: 'ag-5' },
  { name: 'PyTorch, TensorFlow', n: 22 },
  { name: 'Guardrails, KI-Sicherheit', n: 13, lektion: 'ag-9' },
  { name: 'Fine-Tuning', n: 11 },
];
/** 95-%-Konfidenzintervall eines Anteils nach Wilson. */
export function wilson(k: number, n: number): [number, number] {
  const z = 1.96, p = k / n, d = 1 + (z * z) / n, m = p + (z * z) / (2 * n);
  const h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (m - h) / d), Math.min(1, (m + h) / d)];
}
