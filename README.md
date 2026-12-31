<p align="center">
  <img src="docs/banner.svg" alt="ZEROTOHERO-AI: vom Überblick über das AI Engineering zum eigenen KI-Agenten" width="100%">
</p>

<p align="center">
  <a href="https://zen-zer0-null.github.io/ZEROTOHERO-AI/"><img src="https://img.shields.io/badge/Zum_Kurs-starten-cba6f7?style=for-the-badge&labelColor=1a1a1a" alt="Zum Kurs"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Beta-2_Module,_19_Lektionen-a6e3a1?labelColor=2a2a2a" alt="Beta: 2 Module, 19 Lektionen">
  <img src="https://img.shields.io/badge/kostenlos-ohne_Anmeldung-cba6f7?labelColor=2a2a2a" alt="Kostenlos, ohne Anmeldung">
  <img src="https://img.shields.io/badge/Inhalte-CC_BY--SA_4.0-a0a0a0?labelColor=2a2a2a" alt="Inhalte: CC BY-SA 4.0">
  <img src="https://img.shields.io/badge/Code-MIT-a0a0a0?labelColor=2a2a2a" alt="Code: MIT">
</p>

<p align="center">
  <em>Ein kostenloser Kurs für alle, die verstehen wollen, wie KI im Beruf eingesetzt wird, und selbst bauen wollen.</em>
</p>

---

**ZEROTOHERO-AI** führt vom groben Überblick über das Berufsfeld AI Engineering bis zum eigenen KI-Agenten. Jede Lektion beginnt mit dem Warum und dem Einsatz im Beruf, erst danach kommt die Technik. Programmiert wird in echtem Python direkt im Browser. Zahlen haben eine Quelle, und ihre Grenzen stehen dabei.

## Die Module

### Modul 1: AI Engineering im Überblick

Ein grober Abriss des Berufs, ohne Programmieren.

| Lektion | Inhalt |
| :---: | --- |
| 1 | Berufsbild AI Engineer, Abgrenzung zu Data Science und ML Engineering |
| 2 | Wo Unternehmen KI einsetzen: amtliche Statistik richtig lesen |
| 3 | Der Baukasten: Prompting, RAG, Agenten, Fine-Tuning |
| 4 | Modellwahl: Cloud, Open-Weight und lokal |
| 5 | Vom Prototyp in den Betrieb (LLMOps) |
| 6 | Was KI bei der Arbeit bringt: die Studienlage |
| 7 | Datenschutz, EU AI Act und Verantwortung |
| 8 | Abschlussprojekt: einen KI-Einsatz planen |

### Modul 2: Agentic AI Engineering

KI-Agenten selbst programmieren. Voraussetzung: Python-Grundkenntnisse.

| Lektion | Inhalt |
| :---: | --- |
| 1 | Python für Agentic AI |
| 2 | LLM-Grundlagen: Nachrichten, Tokens, Zustandslosigkeit |
| 3 | Tool Use und Function Calling |
| 4 | Agent Loop und Orchestrierung |
| 5 | Context Engineering |
| 6 | Retrieval-Augmented Generation (RAG) |
| 7 | Long-Running Agents: Zustand und Verifikation |
| 8 | LLM-Evaluation (Evals) |
| 9 | AI Security und Guardrails |
| 10 | Model Context Protocol (MCP) und Observability |
| 11 | Abschlussprojekt: ein vollständiger Coding-Agent |

> [!IMPORTANT]
> **Betaphase:** Die Zeiten in den Lektionen sind Planungswerte. Wenn dir ein Fehler oder eine unklare Erklärung auffällt, [öffne ein Issue](https://github.com/ZEN-ZER0-NULL/ZEROTOHERO-AI/issues).

## Was du brauchst

- Für den Kurs: einen aktuellen Browser. Mehr nicht.
- Für den letzten Schritt von Modul 2: Python auf dem eigenen Rechner und **entweder** einen Zugang zu einer Cloud-Schnittstelle (kostenpflichtig) **oder** ein lokales Modell mit [Ollama](https://ollama.com). Als Einstieg empfiehlt der Kurs für 8 GB Grafikspeicher und 16 GB Arbeitsspeicher `qwen3.5:4b`.

> [!NOTE]
> Das Skript [`coding_agent.py`](public/coding_agent.py) ist bisher nur gegen eine nachgestellte Schnittstelle getestet, nicht mit einem echten Modell. Rückmeldungen dazu helfen besonders.

## Mitmachen

Wie eine Lektion aufgebaut ist und welche Regeln für Inhalte gelten, steht in [CONTRIBUTING.md](CONTRIBUTING.md).

## Entstehung

> [!NOTE]
> Dieser Kurs entsteht mit Unterstützung von **Claude**, einer KI von Anthropic.

**ZEN-ZER0-NULL** ([@ZEN-ZER0-NULL](https://github.com/ZEN-ZER0-NULL)) leitet das Projekt und entscheidet über Ziele, Konzept und Inhalte, auch bei Fragen und Übungen. Die Inhalte sind von ZEN-ZER0-NULL kuratiert und von Claude recherchiert und verarbeitet. Auch den Code erstellt Claude nach diesen Vorgaben. In der Git-Historie steht ZEN-ZER0-NULL als Autor, Claude als Co-Autor. Auch so können Fehler drinstecken. Hinweise mit Quelle helfen am meisten.

## Für Entwickler

<details>
<summary><strong>Lokal starten</strong></summary>

Voraussetzung: Node.js 22.23.4 oder neuer, für die Tests zusätzlich Python 3.

```bash
npm install
npm run dev
```

Die Seite läuft dann unter http://localhost:4321.

```bash
npm test                                      # Inhalte und Übungen prüfen
npm install --no-save playwright
npx playwright install chromium
BASE_PATH=/ZEROTOHERO-AI npm run build
npm run test:e2e                              # ganzen Kurs im Browser durchspielen
```
</details>

<details>
<summary><strong>Technik</strong></summary>

Statische Seite mit [Astro](https://astro.build) und MDX, ohne Server und ohne externe Dienste. Python läuft mit [Brython](https://brython.info) in einem Web Worker. Design und Lern-Engine stammen aus [zerotohero-linux](https://github.com/ZEN-ZER0-NULL/zerotohero-linux).

| Pfad | Inhalt |
| --- | --- |
| `src/data/kurs.ts` | Module, Teile, Lektionen, Ränge |
| `src/lektionen/` | eine MDX-Datei pro Lektion |
| `src/data/fragen.ts`, `uebungen.ts` | Quizfragen, Programmieraufgaben mit Tests |
| `src/data/quellen.ts`, `markt.ts` | Quellen mit Grenzen, Auszählung der Stellenanzeigen |
| `src/scripts/engine.ts` | Fortschritt, Punkte, Wiederholen, Sicherung |
| `src/components/` | Bausteine der Lektionen |
| `public/coding_agent.py` | der Agent für den eigenen Rechner |
</details>

<details>
<summary><strong>Auf GitHub Pages veröffentlichen</strong></summary>

Unter **Settings → Pages** als Quelle **GitHub Actions** wählen und den Workflow einmal neu starten. Er setzt den Pfad der Seite selbst. Ohne diese Einstellung laufen nur Tests und Bau.
</details>

## Lizenz

| Was | Lizenz |
| --- | --- |
| Inhalte (Lektionen, Fragen, Übungen) | [CC BY-SA 4.0](LICENSE-INHALTE.md) |
| Code | [MIT](LICENSE) |
| Brython | [BSD-3-Clause](public/python/LICENSE-brython.txt) |
| Schrift | Atkinson Hyperlegible, SIL Open Font License |
