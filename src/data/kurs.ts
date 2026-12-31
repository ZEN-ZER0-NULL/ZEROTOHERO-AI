// Der ganze Kurs: Module → Teile → Lektionen. Reihenfolge = Lernreihenfolge.
// IDs ändern sich nie (gespeicherter Fortschritt hängt daran).
// Ein neues Modul: hier einen Eintrag in MODULE ergänzen und je Lektion eine Datei src/lektionen/<id>.mdx anlegen.

export interface Lektion {
  id: string;
  nr: string;
  titel: string;
  kurz: string;        // ein Satz: was man danach kann
  minuten: number;     // Planungswert, nicht gemessen
  xp: number;
  projekt?: boolean;   // Abschlussprojekt eines Moduls
}

export interface Teil {
  nr: number;
  titel: string;
  themen: string;      // Fachbegriffe, die der Teil abdeckt
  ziel: string;
  lektionen: Lektion[];
}

export interface Modul {
  id: string;
  nr: number;
  titel: string;
  kurz: string;
  voraussetzung?: string;
  ueberschrift: string;
  einstieg: string;
  teile: Teil[];
}

const l = (id: string, nr: string, titel: string, kurz: string, minuten: number, extra: Partial<Lektion> = {}): Lektion =>
  ({ id, nr, titel, kurz, minuten, xp: extra.projekt ? 100 : 50, ...extra });

const AGENTIC: Teil[] = [
  {
    nr: 1, titel: 'Grundlagen', themen: 'Python, JSON, LLM-APIs, Tokens',
    ziel: 'Das Python beherrschen, aus dem Agenten bestehen, und verstehen, was ein Modellaufruf ist.',
    lektionen: [
      l('ag-1', '1', 'Python für Agentic AI', 'Mit Dictionaries, Listen, JSON und Ausnahmen sicher umgehen.', 25),
      l('ag-2', '2', 'LLM-Grundlagen: Nachrichten, Tokens, Zustandslosigkeit', 'Verstehen, warum jeder Modellaufruf den ganzen Verlauf braucht.', 20),
    ],
  },
  {
    nr: 2, titel: 'Agentenarchitektur', themen: 'Tool Use, Function Calling, Agent Loop, Orchestrierung',
    ziel: 'Aus einem Sprachmodell und Werkzeugen einen Agenten bauen.',
    lektionen: [
      l('ag-3', '3', 'Tool Use und Function Calling', 'Tool Calls ausführen und Fehler als Rückmeldung an das Modell geben.', 30),
      l('ag-4', '4', 'Agent Loop und Orchestrierung', 'Modell und Werkzeuge in einer kontrollierten Schleife verbinden.', 35),
    ],
  },
  {
    nr: 3, titel: 'Kontext, Wissen und Zustand', themen: 'Context Engineering, RAG, State Management',
    ziel: 'Steuern, was das Modell sieht, Wissen nachladen und lange Aufgaben zu Ende bringen.',
    lektionen: [
      l('ag-5', '5', 'Context Engineering', 'Den Kontext klein halten, ohne den Verlauf zu beschädigen.', 30),
      l('ag-6', '6', 'Retrieval-Augmented Generation (RAG)', 'Passende Textstellen finden und mit Quelle antworten lassen.', 35),
      l('ag-7', '7', 'Long-Running Agents: Zustand und Verifikation', 'Fortschritt speichern und Ergebnisse unabhängig prüfen.', 35),
    ],
  },
  {
    nr: 4, titel: 'Qualität, Sicherheit und Integration', themen: 'Evals, Guardrails, MCP, Observability',
    ziel: 'Agenten messen, absichern, anbinden und im Betrieb nachvollziehen.',
    lektionen: [
      l('ag-8', '8', 'LLM-Evaluation (Evals)', 'Die Erfolgsquote eines Agenten belastbar messen.', 40),
      l('ag-9', '9', 'AI Security und Guardrails', 'Schaden im Code verhindern, nicht nur im Prompt.', 35),
      l('ag-10', '10', 'Model Context Protocol (MCP) und Observability', 'Werkzeuge standardisiert anbieten und Läufe nachvollziehen.', 35),
    ],
  },
  {
    nr: 5, titel: 'Abschlussprojekt', themen: 'Agent Harness, Coding-Agent',
    ziel: 'Alle Bausteine zu einem Agenten zusammensetzen und mit einem echten Modell laufen lassen.',
    lektionen: [
      l('ag-11', '11', 'Abschlussprojekt: ein vollständiger Coding-Agent', 'Schleife, Werkzeuge, Rechte, Verifikation und Trace zusammensetzen.', 90, { projekt: true }),
    ],
  },
];

const UEBERBLICK: Teil[] = [
  {
    nr: 1, titel: 'Beruf und Einsatz', themen: 'Berufsbild, Abgrenzung, Verbreitung in Unternehmen',
    ziel: 'Einordnen, was AI Engineers tun und wo Unternehmen KI wirklich einsetzen.',
    lektionen: [
      l('ae-1', '1', 'Das Berufsbild AI Engineer', 'Aufgaben kennen und den Beruf von Data Science und ML Engineering abgrenzen.', 15),
      l('ae-2', '2', 'Wo Unternehmen KI einsetzen', 'Statistiken zur KI-Nutzung lesen und verstehen, warum sie sich unterscheiden.', 15),
    ],
  },
  {
    nr: 2, titel: 'Technik im Überblick', themen: 'Prompting, RAG, Tool Use, Fine-Tuning, Modellwahl, lokale Modelle, LLMOps',
    ziel: 'Für ein Problem die passende Technik, das passende Modell und den passenden Betrieb wählen.',
    lektionen: [
      l('ae-3', '3', 'Der Baukasten: Prompting, RAG, Agenten, Fine-Tuning', 'Zu einem Problem die einfachste passende Technik wählen.', 20),
      l('ae-4', '4', 'Modellwahl: Cloud, Open-Weight und lokal', 'Entscheiden, wo ein Modell laufen soll und was das kostet.', 25),
      l('ae-5', '5', 'Vom Prototyp in den Betrieb (LLMOps)', 'Wissen, was zwischen einer Demo und einem verlässlichen System fehlt.', 20),
    ],
  },
  {
    nr: 3, titel: 'Wirkung und Verantwortung', themen: 'Produktivität, Arbeitsmarkt, Datenschutz, EU AI Act',
    ziel: 'Versprechen an der Studienlage messen und rechtliche Grenzen früh erkennen.',
    lektionen: [
      l('ae-6', '6', 'Was KI bei der Arbeit bringt: die Studienlage', 'Aussagen über Produktivität und Arbeitsplätze richtig einordnen.', 20),
      l('ae-7', '7', 'Datenschutz, AI Act und Verantwortung', 'Die Fragen kennen, die vor jedem Einsatz geklärt sein müssen.', 20),
    ],
  },
  {
    nr: 4, titel: 'Abschluss', themen: 'Anwendungsfall, Machbarkeit, Projektsteckbrief',
    ziel: 'Einen KI-Einsatz von der Idee bis zum Betrieb durchdenken.',
    lektionen: [
      l('ae-8', '8', 'Abschlussprojekt: einen KI-Einsatz planen', 'Einen Projektsteckbrief schreiben, der Nutzen, Technik, Betrieb und Risiken klärt.', 45, { projekt: true }),
    ],
  },
];

export const MODULE: Modul[] = [
  {
    id: 'ai-engineering-ueberblick', nr: 1, titel: 'AI Engineering im Überblick',
    kurz: 'Ein grober Abriss des Berufs: Aufgaben, Techniken, Modellwahl mit lokalen Modellen, Betrieb, Studienlage und Recht.',
    voraussetzung: 'Keine. Du musst in diesem Modul nichts programmieren und nichts installieren.',
    ueberschrift: 'Verstehe, was AI Engineers tun, bevor du selbst baust.',
    einstieg: 'AI Engineers bauen aus fertigen Sprachmodellen verlässliche Anwendungen. Dieses Modul geht in die Breite: Was gehört zum Beruf, welche Technik löst welches Problem, wann lohnt sich ein lokales Modell, und was ist über die Wirkung belegt? Die Tiefe folgt in Modul 2.',
    teile: UEBERBLICK,
  },
  {
    id: 'agentic-ai-engineering', nr: 2, titel: 'Agentic AI Engineering',
    kurz: 'KI-Agenten entwickeln, evaluieren und absichern: Tool Use, Agent Loop, Context Engineering, RAG, Evals, Guardrails und MCP.',
    voraussetzung: 'Python-Grundkenntnisse: Variablen, Funktionen, if und for. Installieren musst du erst im Abschlussprojekt etwas.',
    ueberschrift: 'Entwickle KI-Agenten, die ihre Aufgabe nachweisbar erledigen.',
    einstieg: 'Ein Sprachmodell allein erzeugt nur Text. Zum Agenten wird es durch die Software drumherum, in der Fachsprache Agent Harness: Sie führt Werkzeuge aus, steuert den Kontext, prüft Ergebnisse und setzt Grenzen. In elf Lektionen programmierst du jeden dieser Bausteine selbst.',
    teile: AGENTIC,
  },
];

export const lektionenVon = (m: Modul): Lektion[] => m.teile.flatMap((t) => t.lektionen);
export const ALLE_LEKTIONEN: Lektion[] = MODULE.flatMap(lektionenVon);

export function modulVon(id: string): Modul {
  return MODULE.find((m) => lektionenVon(m).some((x) => x.id === id)) ?? MODULE[0];
}
export function teilVon(id: string): Teil | undefined {
  return modulVon(id).teile.find((t) => t.lektionen.some((x) => x.id === id));
}
// Freischaltung innerhalb eines Moduls: Die erste Lektion jedes Moduls ist immer offen.
export function vorherige(id: string): Lektion | undefined {
  const liste = lektionenVon(modulVon(id));
  return liste[liste.findIndex((x) => x.id === id) - 1];
}
export function naechste(id: string): Lektion | undefined {
  const liste = lektionenVon(modulVon(id));
  const i = liste.findIndex((x) => x.id === id);
  return i < 0 ? undefined : liste[i + 1];
}

// XP zählen über alle Module (Lektion 50 XP, Abschlussprojekt 100 XP, plus 10 XP, wenn alles im ersten Versuch klappt).
export const LEVEL = [
  { ab: 0, name: 'Neuling' },
  { ab: 150, name: 'KI-Einsteiger' },
  { ab: 350, name: 'Prompt-Pilot' },
  { ab: 550, name: 'Tool-Tüftler' },
  { ab: 700, name: 'Kontext-Kurator' },
  { ab: 850, name: 'Guardrail-Wächter' },
  { ab: 1000, name: 'Agenten-Architekt' },
];
