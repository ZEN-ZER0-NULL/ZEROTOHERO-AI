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

const VERSTEHEN: Teil[] = [
  {
    nr: 1, titel: 'Wie ein Modell antwortet', themen: 'Tokens, Temperatur, Vortraining, Nachtraining, Embeddings',
    ziel: 'Erklären können, wie eine Antwort entsteht und woher das Wissen darin kommt.',
    lektionen: [
      l('sv-1', '1', 'Tokens und Wahrscheinlichkeiten', 'Erklären, warum dieselbe Frage verschiedene Antworten bekommt.', 15),
      l('sv-2', '2', 'Training, Nachtraining und Wissensstand', 'Einschätzen, was ein Modell wissen kann und was nicht.', 15),
      l('sv-3', '3', 'Embeddings: Bedeutung als Zahlen', 'Verstehen, wie eine Suche nach Sinn funktioniert und wo sie versagt.', 15),
    ],
  },
  {
    nr: 2, titel: 'Grenzen erkennen', themen: 'Kontextfenster, Halluzinationen, Benchmarks',
    ziel: 'Typische Fehler vorhersehen und Versprechen der Anbieter prüfen.',
    lektionen: [
      l('sv-4', '4', 'Das Kontextfenster', 'Wissen, warum lange Chats Anweisungen verlieren und was dagegen hilft.', 15),
      l('sv-5', '5', 'Halluzinationen und Unsicherheit', 'Erfundene Angaben erkennen und gezielt prüfen.', 20),
      l('sv-6', '6', 'Benchmarks richtig lesen', 'Beurteilen, ob ein Modell für die eigene Aufgabe wirklich besser ist.', 20),
    ],
  },
];

const ARBEITEN: Teil[] = [
  {
    nr: 1, titel: 'Auswählen, anweisen, prüfen', themen: 'Aufgabenwahl, Prompting, Verifikation',
    ziel: 'KI dort einsetzen, wo sie hilft, und Ergebnisse zuverlässig prüfen.',
    lektionen: [
      l('ma-1', '1', 'Aufgaben für KI auswählen', 'Entscheiden, was man der KI gibt und was man selbst macht.', 15),
      l('ma-2', '2', 'Anweisungen schreiben (Prompting)', 'Eine Aufgabe so beschreiben, dass das Ergebnis brauchbar ist.', 20),
      l('ma-3', '3', 'Ergebnisse prüfen', 'Für jede Art von Ergebnis die passende Prüfung kennen.', 15),
    ],
  },
  {
    nr: 2, titel: 'KI in der IT-Arbeit', themen: 'Skripte, Protokolle, Fehlersuche, Coding-Agenten',
    ziel: 'Skripte, Protokolle und Coding-Agenten sicher mit KI bearbeiten.',
    lektionen: [
      l('ma-4', '4', 'Skripte und Konfigurationen erzeugen lassen', 'Gefährliche Stellen in KI-Code finden, bevor er läuft.', 30),
      l('ma-5', '5', 'Fehlersuche mit Protokollen', 'Protokolle schwärzen und Vermutungen gezielt prüfen.', 30),
      l('ma-6', '6', 'Coding-Agenten sicher einsetzen', 'Aufträge, Rechte und Kontrolle für Coding-Agenten festlegen.', 20),
    ],
  },
  {
    nr: 3, titel: 'Abschluss', themen: 'Messung, Vergleich, Entscheidung',
    ziel: 'An einer eigenen Aufgabe messen, ob KI wirklich hilft.',
    lektionen: [
      l('ma-7', '7', 'Abschlussprojekt: mit und ohne KI vergleichen', 'Eine eigene Routineaufgabe messen und begründet entscheiden.', 45, { projekt: true }),
    ],
  },
];

const BETREIBEN: Teil[] = [
  {
    nr: 1, titel: 'Bereitstellen', themen: 'Inferenzserver, VRAM, KV-Cache, Container',
    ziel: 'Ein Modell als verlässlichen Dienst unter Linux bereitstellen.',
    lektionen: [
      l('bt-1', '1', 'Ein Modell als Dienst bereitstellen', 'Einen Inferenzserver auswählen, starten und nicht versehentlich öffnen.', 20),
      l('bt-2', '2', 'Hardware und Kontext planen', 'Den Speicherbedarf mit mehreren Nutzern überschlagen.', 20),
      l('bt-3', '3', 'Container für KI-Dienste', 'Einen Dienst wiederholbar starten und zurückrollen.', 20),
    ],
  },
  {
    nr: 2, titel: 'Steuern und beobachten', themen: 'API-Gateway, Rate Limit, Monitoring, Kosten',
    ziel: 'Zugriffe begrenzen und sehen, was der Dienst leistet und kostet.',
    lektionen: [
      l('bt-4', '4', 'Zugang über ein API-Gateway', 'Schlüssel, Grenzen und Weiterleitung an einer Stelle durchsetzen.', 30),
      l('bt-5', '5', 'Monitoring und Kosten', 'Wartezeit, Fehler, Kosten und Qualität messen.', 35),
    ],
  },
  {
    nr: 3, titel: 'Verändern ohne Schrecken', themen: 'Evals, CI/CD, Fallback, Modellwechsel',
    ziel: 'Änderungen testen, ausliefern und Ausfälle überstehen.',
    lektionen: [
      l('bt-6', '6', 'Evals in der CI/CD-Kette', 'Verschlechterungen vor der Auslieferung abfangen.', 30),
      l('bt-7', '7', 'Störungen und Modellwechsel', 'Ausfälle einplanen und Modelle kontrolliert austauschen.', 30),
    ],
  },
  {
    nr: 4, titel: 'Abschlussprojekt', themen: 'Gateway, Ollama, Runbook',
    ziel: 'Einen kleinen KI-Dienst auf dem eigenen Rechner betreiben.',
    lektionen: [
      l('bt-8', '8', 'Abschlussprojekt: ein eigener KI-Dienst', 'Modell, Gateway, Grenzen und Messwerte zusammensetzen.', 90, { projekt: true }),
    ],
  },
];

const ABSICHERN: Teil[] = [
  {
    nr: 1, titel: 'Angriffe und Rechte', themen: 'Bedrohungsmodell, Prompt Injection, Zugriffsrechte, Shadow AI',
    ziel: 'Angriffswege erkennen und den Zugriff wirksam begrenzen.',
    lektionen: [
      l('as-1', '1', 'Bedrohungsmodell und Prompt Injection', 'Gefährliche Kombinationen in einem KI-System erkennen.', 20),
      l('as-2', '2', 'Rechte und Identitäten', 'Verhindern, dass ein Assistent mehr zeigt, als die Person sehen darf.', 30),
      l('as-3', '3', 'Shadow AI im Betrieb', 'Mit nicht freigegebener KI-Nutzung vernünftig umgehen.', 15),
    ],
  },
  {
    nr: 2, titel: 'Recht und Vorfälle', themen: 'DSGVO, EU AI Act, KI-Kompetenz, Incident Response',
    ziel: 'Pflichten kennen und im Ernstfall richtig handeln.',
    lektionen: [
      l('as-4', '4', 'Datenschutz in KI-Systemen', 'Den Weg der Daten zeichnen und unnötige Kopien vermeiden.', 20),
      l('as-5', '5', 'EU AI Act: Rollen und Pflichten', 'Die eigene Rolle bestimmen und ein KI-Verzeichnis führen.', 20),
      l('as-6', '6', 'Sicherheitsvorfälle behandeln', 'Bei einem KI-Vorfall in der richtigen Reihenfolge handeln.', 20),
    ],
  },
  {
    nr: 3, titel: 'Abschluss', themen: 'Freigabekonzept, Restrisiko',
    ziel: 'Begründet entscheiden, ob ein KI-System starten darf.',
    lektionen: [
      l('as-7', '7', 'Abschlussprojekt: ein Freigabekonzept', 'Risiken, Maßnahmen und Restrisiko eines KI-Systems festhalten.', 60, { projekt: true }),
    ],
  },
];

export const MODULE: Modul[] = [
  {
    id: 'ai-engineering-ueberblick', nr: 1, titel: 'AI Engineering im Überblick',
    kurz: 'Ein grober Abriss des Berufs: Aufgaben, Techniken, Modellwahl mit lokalen Modellen, Betrieb, Studienlage und Recht.',
    voraussetzung: 'Keine. Du musst in diesem Modul nichts programmieren und nichts installieren.',
    ueberschrift: 'Verstehe, was AI Engineers tun, bevor du selbst baust.',
    einstieg: 'AI Engineers bauen aus fertigen Sprachmodellen verlässliche Anwendungen. Dieses Modul geht in die Breite: Was gehört zum Beruf, welche Technik löst welches Problem, wann lohnt sich ein lokales Modell, und was ist über die Wirkung belegt? Die Tiefe folgt in den Modulen danach.',
    teile: UEBERBLICK,
  },
  {
    id: 'sprachmodelle-verstehen', nr: 2, titel: 'Sprachmodelle verstehen',
    kurz: 'Wie Antworten entstehen, warum Modelle Fehler machen und wie man Versprechen der Anbieter prüft.',
    voraussetzung: 'Keine. Jede Lektion hat einen Versuch zum Anfassen, programmiert wird nicht.',
    ueberschrift: 'Verstehe, was im Modell passiert, und sag Fehler voraus.',
    einstieg: 'Wer weiß, wie ein Sprachmodell arbeitet, kann seine Fehler vorhersehen. In sechs Lektionen geht es um Tokens, Training, Embeddings, Kontext, Halluzinationen und Benchmarks, ohne Formeln und mit Versuchen im Browser.',
    teile: VERSTEHEN,
  },
  {
    id: 'mit-ki-arbeiten', nr: 3, titel: 'Mit KI arbeiten',
    kurz: 'Aufgaben auswählen, Anweisungen schreiben, Ergebnisse prüfen, Skripte und Fehlersuche mit KI, Coding-Agenten sicher einsetzen.',
    voraussetzung: 'Modul 2 empfohlen. Zwei kurze Übungen brauchen Python-Grundkenntnisse.',
    ueberschrift: 'Setz KI im Alltag so ein, dass du dem Ergebnis trauen kannst.',
    einstieg: 'Die Technik ist schnell bedient, das Urteil braucht Übung. In diesem Modul lernst du an Fällen aus der IT, welche Aufgaben sich eignen, wie du sie beschreibst und wie du Fehler findest, bevor sie Schaden anrichten.',
    teile: ARBEITEN,
  },
  {
    id: 'agentic-ai-engineering', nr: 4, titel: 'Agentic AI Engineering',
    kurz: 'KI-Agenten entwickeln, evaluieren und absichern: Tool Use, Agent Loop, Context Engineering, RAG, Evals, Guardrails und MCP.',
    voraussetzung: 'Python-Grundkenntnisse: Variablen, Funktionen, if und for. Installieren musst du erst im Abschlussprojekt etwas.',
    ueberschrift: 'Entwickle KI-Agenten, die ihre Aufgabe nachweisbar erledigen.',
    einstieg: 'Ein Sprachmodell allein erzeugt nur Text. Zum Agenten wird es durch die Software drumherum, in der Fachsprache Agent Harness: Sie führt Werkzeuge aus, steuert den Kontext, prüft Ergebnisse und setzt Grenzen. In elf Lektionen programmierst du jeden dieser Bausteine selbst.',
    teile: AGENTIC,
  },
  {
    id: 'ki-systeme-betreiben', nr: 5, titel: 'KI-Systeme betreiben (LLMOps)',
    kurz: 'Modelle unter Linux bereitstellen, Hardware planen, Container, API-Gateway, Monitoring, Evals in CI/CD und Störungen.',
    voraussetzung: 'Linux-Kommandozeile und Python-Grundkenntnisse. Modul 4 ist nicht nötig.',
    ueberschrift: 'Mach aus einem Modell einen Dienst, auf den sich andere verlassen können.',
    einstieg: 'Ein Modell zu starten, dauert Minuten. Es verlässlich zu betreiben, ist ein Beruf. Dieses Modul führt vom Inferenzserver über Gateway und Monitoring bis zum Notfallplan, am Ende läuft ein eigener kleiner KI-Dienst.',
    teile: BETREIBEN,
  },
  {
    id: 'ki-systeme-absichern', nr: 6, titel: 'KI-Systeme absichern (AI Security und Governance)',
    kurz: 'Bedrohungsmodell, Rechte, Shadow AI, Datenschutz, EU AI Act, Sicherheitsvorfälle und Freigabe.',
    voraussetzung: 'Modul 2 empfohlen. Eine kurze Übung braucht Python-Grundkenntnisse. Modul 4 ist nicht nötig.',
    ueberschrift: 'Sag begründet, unter welchen Bedingungen ein KI-System starten darf.',
    einstieg: 'Ein Sprachmodell lässt sich täuschen. Deshalb muss das System darum herum den Schaden begrenzen. Dieses Modul verbindet Technik, Datenschutz und Recht und endet mit einem Freigabekonzept, das du im Betrieb verwenden kannst.',
    teile: ABSICHERN,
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
  { ab: 1500, name: 'Betriebs-Profi' },
  { ab: 2000, name: 'Sicherheits-Stratege' },
  { ab: 2600, name: 'KI-Allrounder' },
];
