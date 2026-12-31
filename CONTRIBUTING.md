# Mitmachen

Danke, dass du helfen willst.

## Regeln für Inhalte

1. **Erst das Warum.** Jede Lektion beginnt damit, welches Problem die Technik löst, und zeigt im Kasten `ImBeruf`, wo sie vorkommt. Code kommt danach.
2. **Belege.** Zahlen brauchen Quelle, Jahr und Grenzen. Reihenfolge: Meta-Analysen, begutachtete Studien, Assessments, amtliche Statistik, Preprints (gekennzeichnet). Keine Blogs, Nachrichtenseiten oder Wikipedia. Kennzeichnung: `[Belegt]`, `[Trainingswissen]`, `[Nicht verifizierbar]`.
3. **Widersprüche zeigen.** Widersprechen sich Studien, stehen beide da, mit Stichprobe und Methode.
4. **Erst zeigen, dann üben.** Neue Lektionen beginnen mit einem Fall aus dem Beruf und enthalten eine Karte „Gelöstes Beispiel“, bevor selbst geübt wird. Ausgedachte Zahlen in Beispielen sind als ausgedacht oder angenommen erkennbar.
5. **Sprache.** Kurze Sätze, übliche Fachbegriffe, jeder beim ersten Auftreten erklärt.

## Eine Lektion

1. Eintrag in `src/data/kurs.ts`. IDs ändern sich **nie**, weil der gespeicherte Fortschritt daran hängt.
2. Fragen in `src/data/fragen.ts`, Übungen in `src/data/uebungen.ts`, Quellen in `src/data/quellen.ts`.
3. Text in `src/lektionen/<id>.mdx`:

```mdx
---
checks: [q1, ue1]          # alle Prüfungen in der Reihenfolge im Text
spick:                     # Spickzettel neben der Lektion
  - { t: "Begriff", v: "Kurzform" }
---
<Karte titel="Warum es das gibt">
Höchstens etwa 120 Wörter, ein Gedanke. <Beleg id="destatis" />
</Karte>
<ImBeruf>Wo es im Beruf vorkommt.</ImBeruf>
<Merke>Ein Satz.</Merke>
<Quiz id="q1" fragen={['q-xx-1']} />
<Python id="ue1" />
```

Die Bausteine sind ohne `import` verfügbar: `Karte`, `Merke`, `Hinweis`, `ImBeruf`, `Beleg`, `Quiz`, `Python`, `Versuch`, `Balken`, `Skript`, `KiAntwort` (nachgestellte KI-Antwort mit Fehler, danach folgt die Frage dazu), `Ringe`. Jede Karte, jede `##`-Überschrift und jede weitere Prüfung wird im Modus „Schritt für Schritt“ ein eigener Bildschirm. Geschweifte Klammern im Fließtext gehören in Backticks, sonst hält MDX sie für Code.

## Ein neues Modul

Einen Eintrag in `MODULE` in `src/data/kurs.ts` ergänzen. Startseite, Modulseite, Fortschritt und Sprungliste folgen von selbst.

## Vor dem Commit

`npm test` und `npm run build` müssen durchlaufen.
