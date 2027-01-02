# 0 to Hero – AI

Statischer Kurs mit Astro und MDX, Deutsch. Aufbau und Regeln für Inhalte: CONTRIBUTING.md.

- Der Kurs heißt wie das Repository. Er besteht aus Modulen, Module aus Teilen und Lektionen.
- Professionelle Fachbegriffe in Titeln. „Agent Harness“ nur als erklärter Begriff.
- Keine Zahl ohne Quelle in `src/data/quellen.ts`. Nichts als gemessen ausgeben, was nur geplant oder empfohlen ist.
- Hardware immer als Klasse beschreiben (z. B. 8 GB VRAM, 16 GB RAM), nie den Rechner einer Person.
- IDs von Lektionen, Fragen und Übungen nie ändern, Speicherschlüssel beginnen mit `zth-ai:`.
- Vor dem Commit: `npm test`, `BASE_PATH=/zerotohero-ai npm run build`, bei Änderungen an Oberfläche oder Skripten `npm run test:e2e`.
