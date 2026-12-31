// Alle Programmierübungen. Der Code läuft im Browser (public/python/runner.js), die Tests sind Python mit assert.
// tests/uebungen.mjs prüft: Jede Musterlösung besteht alle Tests, kein Startcode besteht sie.
// IDs ändern sich nie (gespeicherter Code hängt daran).
const R = String.raw;

export interface Uebung {
  id: string;
  lektion: string;
  titel: string;
  text: string;                  // Aufgabe als HTML
  start: string;                 // Code, mit dem der Editor startet
  tests: [string, string][];     // [Name, Python mit assert]
  tipp: string;
  loesung: string;
}

const TOOL_CODE = R`def fuehre_tool_aus(tools, aufruf):
    def ergebnis(text, fehler=False):
        return {"type": "tool_result", "tool_use_id": aufruf["id"],
                "content": str(text), "is_error": fehler}
    if aufruf["name"] not in tools:
        return ergebnis(f"Unbekanntes Tool: {aufruf['name']}", True)
    try:
        return ergebnis(tools[aufruf["name"]](**aufruf["input"]))
    except Exception as e:
        return ergebnis(f"{type(e).__name__}: {e}", True)
`;

// Hilfen für die Tests: ein Modell, das vorbereitete Antworten abspielt.
const FAKE = R`
def T(text): return {"stop_reason": "end_turn", "content": [{"type": "text", "text": text}]}
def C(*calls): return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": f"c{i}", "name": n, "input": a} for i, (n, a) in enumerate(calls)]}
class Skript:
    def __init__(self, *antworten): self.a = list(antworten); self.gesehen = []
    def __call__(self, messages):
        self.gesehen.append([dict(m) for m in messages])
        assert self.a, "Das Modell wurde öfter aufgerufen als erwartet"
        return self.a.pop(0)
`;

export const UEBUNGEN: Uebung[] = [
  {
    id: 'py1', lektion: 'ag-1', titel: 'Dictionaries: Worthäufigkeiten zählen',
    text: R`<p>Schreibe <code>zaehle_woerter(text)</code>. Die Funktion gibt ein Dictionary zurück: jedes Wort in Kleinbuchstaben und wie oft es vorkommt.</p>`,
    start: R`def zaehle_woerter(text):
    zaehler = {}
    # Gehe jedes Wort in text.lower().split() durch
    return zaehler

print(zaehle_woerter("Hallo Welt hallo"))
`,
    tests: [
      ['Zählt Wörter', R`r = zaehle_woerter("a b a"); assert r == {"a": 2, "b": 1}, f"Erwartet {{'a': 2, 'b': 1}}, bekommen {r}"`],
      ['Groß und klein ist gleich', R`r = zaehle_woerter("Hallo hallo"); assert r == {"hallo": 2}, f"bekommen {r}"`],
      ['Leerer Text ergibt ein leeres Dictionary', R`assert zaehle_woerter("") == {}`],
    ],
    tipp: 'zaehler.get(wort, 0) liefert 0, wenn das Wort noch nicht im Dictionary steht.',
    loesung: R`def zaehle_woerter(text):
    zaehler = {}
    for wort in text.lower().split():
        zaehler[wort] = zaehler.get(wort, 0) + 1
    return zaehler

print(zaehle_woerter("Hallo Welt hallo"))
`,
  },
  {
    id: 'py2', lektion: 'ag-1', titel: 'Fehlertolerantes JSON-Parsing',
    text: R`<p>Schreibe <code>lies_json(text)</code>. Ist der Text gültiges JSON, gib <code>{"ok": True, "daten": …}</code> zurück. Sonst <code>{"ok": False, "fehler": "…"}</code> mit der Fehlermeldung als Text.</p>`,
    start: R`import json

def lies_json(text):
    return {"ok": True, "daten": json.loads(text)}

print(lies_json('{"stadt": "Dresden"}'))
`,
    tests: [
      ['Gültiges JSON wird gelesen', R`r = lies_json('{"a": [1, 2]}'); assert r == {"ok": True, "daten": {"a": [1, 2]}}, f"bekommen {r}"`],
      ['Kaputtes JSON stürzt nicht ab', R`r = lies_json('{kaputt'); assert r["ok"] is False, f"bekommen {r}"`],
      ['Die Fehlermeldung ist ein nichtleerer Text', R`r = lies_json('{kaputt'); assert isinstance(r.get("fehler"), str) and r["fehler"], f"bekommen {r}"`],
    ],
    tipp: 'Setze json.loads in einen try-Block und fange json.JSONDecodeError as e. str(e) ist die Meldung.',
    loesung: R`import json

def lies_json(text):
    try:
        return {"ok": True, "daten": json.loads(text)}
    except json.JSONDecodeError as e:
        return {"ok": False, "fehler": str(e)}

print(lies_json('{"stadt": "Dresden"}'))
`,
  },
  {
    id: 'mo1', lektion: 'ag-2', titel: 'Konversationsverlauf verwalten',
    text: R`<p>Schreibe <code>chat(modell, verlauf, frage)</code>. Die Funktion hängt die Frage an den Verlauf, ruft <code>modell(verlauf)</code> auf, hängt die Antwort als <code>assistant</code> an und gibt den Antworttext zurück. <code>modell</code> liefert hier einfach einen String.</p>`,
    start: R`def chat(modell, verlauf, frage):
    # 1. Frage anhängen  2. Modell aufrufen  3. Antwort anhängen
    return modell([{"role": "user", "content": frage}])

# Ein Übungsmodell: Es kennt nur, was in den Nachrichten steht.
def uebungsmodell(messages):
    alles = " ".join(m["content"] for m in messages)
    return "Du heißt Mara." if "Mara" in alles else "Das weiß ich nicht."

verlauf = []
print(chat(uebungsmodell, verlauf, "Ich heiße Mara."))
print(chat(uebungsmodell, verlauf, "Wie heiße ich?"))
`,
    tests: [
      ['Das Modell erinnert sich in Runde zwei', R`
def m(ms): return "Mara" if any("Mara" in x["content"] for x in ms) else "?"
v = []; chat(m, v, "Ich bin Mara"); r = chat(m, v, "Wer bin ich?")
gesehen = []
def spion(ms): gesehen.append(len(ms)); return "ok"
w = []; chat(spion, w, "eins"); chat(spion, w, "zwei")
assert r == "Mara" and gesehen == [1, 3], f"Das Modell sah {gesehen} Nachrichten, erwartet [1, 3]"`],
      ['Der Verlauf hat die richtigen Rollen', R`
v = []; chat(lambda ms: "Hi", v, "Hallo")
assert v == [{"role": "user", "content": "Hallo"}, {"role": "assistant", "content": "Hi"}], f"bekommen {v}"`],
    ],
    tipp: 'verlauf.append({"role": "user", "content": frage}) kommt vor dem Aufruf. Übergib dann verlauf, nicht nur die neue Frage.',
    loesung: R`def chat(modell, verlauf, frage):
    verlauf.append({"role": "user", "content": frage})
    antwort = modell(verlauf)
    verlauf.append({"role": "assistant", "content": antwort})
    return antwort

def uebungsmodell(messages):
    alles = " ".join(m["content"] for m in messages)
    return "Du heißt Mara." if "Mara" in alles else "Das weiß ich nicht."

verlauf = []
print(chat(uebungsmodell, verlauf, "Ich heiße Mara."))
print(chat(uebungsmodell, verlauf, "Wie heiße ich?"))
`,
  },
  {
    id: 'to1', lektion: 'ag-3', titel: 'Tool Calls ausführen',
    text: R`<p>Schreibe <code>fuehre_tool_aus(tools, aufruf)</code>. <code>tools</code> ist ein Dictionary von Name zu Funktion. Gib immer ein <code>tool_result</code> zurück, auch wenn das Werkzeug unbekannt ist oder eine Ausnahme wirft. Dann steht <code>is_error</code> auf <code>True</code>. <code>content</code> ist immer ein String.</p>`,
    start: R`def fuehre_tool_aus(tools, aufruf):
    funktion = tools[aufruf["name"]]
    wert = funktion(**aufruf["input"])   # ** verteilt das Dictionary auf die Parameter
    return {"type": "tool_result", "tool_use_id": aufruf["id"],
            "content": str(wert), "is_error": False}

def teile(a, b):
    return a / b

tools = {"teile": teile}
print(fuehre_tool_aus(tools, {"id": "c1", "name": "teile", "input": {"a": 6, "b": 2}}))
# Probiere auch b = 0 und einen falschen Namen
`,
    tests: [
      ['Erfolgreicher Aufruf', R`r = fuehre_tool_aus({"add": lambda a, b: a + b}, {"id": "x9", "name": "add", "input": {"a": 1, "b": 2}})
assert r == {"type": "tool_result", "tool_use_id": "x9", "content": "3", "is_error": False}, f"bekommen {r}"`],
      ['Unbekanntes Werkzeug wird gemeldet', R`r = fuehre_tool_aus({}, {"id": "c1", "name": "fliegen", "input": {}})
assert r["is_error"] is True and "fliegen" in r["content"], f"Der Name sollte in der Meldung stehen: {r}"`],
      ['Eine Ausnahme wird zum Ergebnis', R`
def kaputt(): raise ValueError("Leitung tot")
r = fuehre_tool_aus({"k": kaputt}, {"id": "c2", "name": "k", "input": {}})
assert r["is_error"] is True and "Leitung tot" in r["content"] and r["tool_use_id"] == "c2", f"bekommen {r}"`],
      ['Falsche Parameter stürzen nicht ab', R`r = fuehre_tool_aus({"f": lambda a: a}, {"id": "c3", "name": "f", "input": {"z": 1}})
assert r["is_error"] is True`],
    ],
    tipp: 'Prüfe zuerst mit "if aufruf["name"] not in tools". Den Aufruf der Funktion setzt du in try / except Exception as e.',
    loesung: TOOL_CODE + R`
def teile(a, b):
    return a / b

print(fuehre_tool_aus({"teile": teile}, {"id": "c1", "name": "teile", "input": {"a": 6, "b": 0}}))
`,
  },
  {
    id: 'sc1', lektion: 'ag-4', titel: 'Agent Loop implementieren',
    text: R`<p>Das Modell liefert <code>{"stop_reason": …, "content": [Blöcke]}</code>. Schreibe die Schleife und gib <code>{"status", "text", "schritte"}</code> zurück:</p><ul><li><code>stop_reason == "end_turn"</code> ergibt Status <code>"fertig"</code> und den zusammengesetzten Text aller <code>text</code>-Blöcke.</li><li>Nach <code>max_schritte</code> Modellaufrufen ohne Ende ist der Status <code>"limit"</code>.</li><li>Jeder andere Grund, zum Beispiel <code>"max_tokens"</code>, ergibt <code>"abgebrochen"</code>. Eine abgeschnittene Antwort ist kein Erfolg.</li></ul><p><code>fuehre_tool_aus</code> aus Lektion 3 ist schon da.</p>`,
    start: TOOL_CODE + R`

def run_agent(modell, tools, aufgabe, max_schritte=10):
    messages = [{"role": "user", "content": aufgabe}]
    antwort = modell(messages)
    # Hier fehlt die Schleife
    return {"status": "fertig", "text": "", "schritte": 1}
`,
    tests: [
      ['Direkte Antwort ohne Werkzeug', FAKE + R`r = run_agent(Skript(T("42")), {}, "?"); assert r == {"status": "fertig", "text": "42", "schritte": 1}, f"bekommen {r}"`],
      ['Ein Werkzeug, dann die Antwort', FAKE + R`
m = Skript(C(("add", {"a": 2, "b": 3})), T("Fünf"))
r = run_agent(m, {"add": lambda a, b: a + b}, "2+3?")
assert r["text"] == "Fünf" and r["schritte"] == 2, f"bekommen {r}"
letzte = m.gesehen[1][-1]
assert letzte["role"] == "user" and letzte["content"][0]["content"] == "5", f"Das Modell sah zuletzt {letzte}"
assert m.gesehen[1][-2]["role"] == "assistant", "Die Antwort des Modells fehlt im Verlauf"`],
      ['Zwei Aufrufe, eine Ergebnisnachricht', FAKE + R`
m = Skript(C(("f", {"x": 1}), ("f", {"x": 2})), T("ok"))
run_agent(m, {"f": lambda x: x * 10}, "los")
letzte = m.gesehen[1][-1]["content"]
assert [b["content"] for b in letzte] == ["10", "20"], f"bekommen {letzte}"`],
      ['Das Schrittlimit greift', FAKE + R`
m = Skript(*[C(("f", {})) for _ in range(9)])
r = run_agent(m, {"f": lambda: 1}, "los", max_schritte=4)
assert r["status"] == "limit" and len(m.gesehen) == 4, f"Status {r['status']}, {len(m.gesehen)} Modellaufrufe"`],
      ['Abgeschnitten ist nicht fertig', FAKE + R`
r = run_agent(lambda ms: {"stop_reason": "max_tokens", "content": [{"type": "text", "text": "Hal"}]}, {}, "?")
assert r["status"] == "abgebrochen", f"bekommen {r['status']}"`],
    ],
    tipp: 'for schritt in range(1, max_schritte + 1): … Der Status "limit" steht nach der Schleife. Bei stop_reason "tool_use" baust du eine Liste von Ergebnissen und hängst sie als eine user-Nachricht an.',
    loesung: TOOL_CODE + R`

def run_agent(modell, tools, aufgabe, max_schritte=10):
    messages = [{"role": "user", "content": aufgabe}]
    for schritt in range(1, max_schritte + 1):
        antwort = modell(messages)
        messages.append({"role": "assistant", "content": antwort["content"]})
        if antwort["stop_reason"] == "tool_use":
            ergebnisse = [fuehre_tool_aus(tools, b) for b in antwort["content"]
                          if b["type"] == "tool_use"]
            messages.append({"role": "user", "content": ergebnisse})
            continue
        text = "".join(b["text"] for b in antwort["content"] if b["type"] == "text")
        status = "fertig" if antwort["stop_reason"] == "end_turn" else "abgebrochen"
        return {"status": status, "text": text, "schritte": schritt}
    return {"status": "limit", "text": "", "schritte": max_schritte}
`,
  },
  {
    id: 'ko1', lektion: 'ag-5', titel: 'Tool-Ergebnisse kürzen (Context Pruning)',
    text: R`<p>Schreibe <code>kuerze(messages, behalte=2)</code>. Alle <code>tool_result</code>-Blöcke außer den letzten <code>behalte</code> bekommen den Inhalt <code>"[gekürzt]"</code>. Die Blöcke selbst und ihre <code>tool_use_id</code> bleiben. Gib eine neue Liste zurück und lass das Original unverändert.</p>`,
    start: R`import copy

def kuerze(messages, behalte=2):
    neu = copy.deepcopy(messages)
    # Sammle alle tool_result-Blöcke aus neu, der Reihe nach.
    # Achtung: content ist manchmal ein String, manchmal eine Liste.
    return neu
`,
    tests: [
      ['Nur die letzten zwei bleiben', R`
def E(i): return {"role": "user", "content": [{"type": "tool_result", "tool_use_id": f"c{i}", "content": f"lang{i}", "is_error": False}]}
r = kuerze([{"role": "user", "content": "Aufgabe"}] + [E(i) for i in range(4)])
i = [m["content"][0]["content"] for m in r[1:]]
assert i == ["[gekürzt]", "[gekürzt]", "lang2", "lang3"], f"bekommen {i}"`],
      ['Aufgabe und ids bleiben erhalten', R`
ms = [{"role": "user", "content": "Aufgabe"}, {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "c7", "content": "x", "is_error": False}]}]
r = kuerze(ms, behalte=0)
assert r[0]["content"] == "Aufgabe" and r[1]["content"][0]["tool_use_id"] == "c7" and r[1]["content"][0]["content"] == "[gekürzt]", f"bekommen {r}"`],
      ['Das Original bleibt unverändert', R`
ms = [{"role": "user", "content": [{"type": "tool_result", "tool_use_id": f"c{i}", "content": "x", "is_error": False} for i in range(3)]}]
kuerze(ms, behalte=1)
assert all(b["content"] == "x" for b in ms[0]["content"])`],
      ['Mehrere Ergebnisse in einer Nachricht', R`
ms = [{"role": "user", "content": [{"type": "tool_result", "tool_use_id": f"c{i}", "content": str(i), "is_error": False} for i in range(3)]}]
r = [b["content"] for b in kuerze(ms, behalte=1)[0]["content"]]
assert r == ["[gekürzt]", "[gekürzt]", "2"], f"bekommen {r}"`],
    ],
    tipp: 'Sammle Verweise: bloecke = [b for m in neu if isinstance(m["content"], list) for b in m["content"] if b["type"] == "tool_result"]. Vorsicht bei behalte=0: bloecke[:-0] ist leer. Nimm bloecke[:len(bloecke) - behalte].',
    loesung: R`import copy

def kuerze(messages, behalte=2):
    neu = copy.deepcopy(messages)
    bloecke = [b for m in neu if isinstance(m["content"], list)
               for b in m["content"] if b["type"] == "tool_result"]
    for b in bloecke[:max(0, len(bloecke) - behalte)]:
        b["content"] = "[gekürzt]"
    return neu
`,
  },
  {
    id: 'ra1', lektion: 'ag-6', titel: 'Vektorsuche implementieren',
    text: R`<p>Schreibe <code>kosinus(a, b)</code> für zwei Wortzähler und <code>suche(frage, dokumente, k=2)</code>. Die Suche gibt die ids der besten <code>k</code> Dokumente zurück, beste zuerst. Dokumente mit Ähnlichkeit 0 lässt du weg.</p><p>Formel: Summe der Produkte gemeinsamer Wörter, geteilt durch Länge a mal Länge b. Die Länge ist die Wurzel aus der Summe der Quadrate.</p>`,
    start: R`import math

def vektor(text):
    z = {}
    for wort in text.lower().replace("?", "").replace(".", "").split():
        z[wort] = z.get(wort, 0) + 1
    return z

def kosinus(a, b):
    return 0.0

def suche(frage, dokumente, k=2):
    # dokumente ist ein Dictionary: id -> Text
    return []

docs = {"urlaub": "Urlaub beantragst du im Portal.",
        "wlan": "Das WLAN Passwort steht am Empfang."}
print(suche("Wo steht das WLAN Passwort?", docs))
`,
    tests: [
      ['Gleiche Texte haben Ähnlichkeit 1', R`r = kosinus({"a": 1, "b": 2}, {"a": 1, "b": 2}); assert abs(r - 1) < 1e-9, f"bekommen {r}"`],
      ['Ohne gemeinsame Wörter ist sie 0', R`assert kosinus({"a": 1}, {"b": 1}) == 0`],
      ['Ein leerer Vektor stürzt nicht ab', R`assert kosinus({}, {"b": 1}) == 0`],
      ['Der beste Treffer steht vorn', R`
d = {"x": "rot blau", "y": "rot blau grün", "z": "gelb"}
r = suche("rot blau grün", d); assert r == ["y", "x"], f"bekommen {r}"`],
      ['Nichts Passendes ergibt eine leere Liste', R`r = suche("Quantenphysik", {"a": "Urlaub im Portal"}); assert r == [], f"bekommen {r}"`],
    ],
    tipp: 'Skalarprodukt: sum(a[w] * b.get(w, 0) for w in a). Prüfe vor dem Teilen, ob eine Länge 0 ist. Sortieren: sorted(paare, key=lambda p: -p[1]).',
    loesung: R`import math

def vektor(text):
    z = {}
    for wort in text.lower().replace("?", "").replace(".", "").split():
        z[wort] = z.get(wort, 0) + 1
    return z

def kosinus(a, b):
    laenge = lambda v: math.sqrt(sum(x * x for x in v.values()))
    nenner = laenge(a) * laenge(b)
    if nenner == 0:
        return 0.0
    return sum(a[w] * b.get(w, 0) for w in a) / nenner

def suche(frage, dokumente, k=2):
    f = vektor(frage)
    paare = [(id, kosinus(f, vektor(text))) for id, text in dokumente.items()]
    paare = [p for p in paare if p[1] > 0]
    paare.sort(key=lambda p: -p[1])
    return [id for id, _ in paare[:k]]

docs = {"urlaub": "Urlaub beantragst du im Portal.",
        "wlan": "Das WLAN Passwort steht am Empfang."}
print(suche("Wo steht das WLAN Passwort?", docs))
`,
  },
  {
    id: 'au1', lektion: 'ag-7', titel: 'Aufgabenstatus mit unabhängiger Verifikation',
    text: R`<p>Schreibe <code>arbeite(aufgaben, baue, pruefe, max_versuche=3)</code>. Jede Aufgabe ist <code>{"name", "status"}</code> mit Status <code>"offen"</code>, <code>"bestanden"</code> oder <code>"blockiert"</code>.</p><ul><li>Bearbeite nur offene Aufgaben, der Reihe nach.</li><li>Rufe <code>baue(name)</code> und dann <code>pruefe(name)</code> auf. Nur bei <code>True</code> wird die Aufgabe <code>"bestanden"</code>.</li><li>Nach <code>max_versuche</code> Fehlschlägen wird sie <code>"blockiert"</code>, und es geht mit der nächsten weiter.</li><li>Was <code>baue</code> zurückgibt, ignorierst du. Der Agent darf sich nicht selbst benoten.</li></ul>`,
    start: R`def arbeite(aufgaben, baue, pruefe, max_versuche=3):
    for a in aufgaben:
        if baue(a["name"]) == "fertig":     # Vertraut dem Agenten blind
            a["status"] = "bestanden"
    return aufgaben
`,
    tests: [
      ['Behauptung ohne Prüfung zählt nicht', R`r = arbeite([{"name": "login", "status": "offen"}], lambda n: "fertig", lambda n: False)
assert r[0]["status"] == "blockiert", f"bekommen {r[0]['status']}"`],
      ['Ein zweiter Versuch darf gelingen', R`
z = {"n": 0}
def baue(n): z["n"] += 1
r = arbeite([{"name": "x", "status": "offen"}], baue, lambda n: z["n"] >= 2)
assert r[0]["status"] == "bestanden" and z["n"] == 2, f"Status {r[0]['status']}, {z['n']} Versuche"`],
      ['Erledigtes wird nicht wiederholt', R`
g = []
arbeite([{"name": "a", "status": "bestanden"}, {"name": "b", "status": "offen"}], g.append, lambda n: True)
assert g == ["b"], f"Gebaut wurde {g}"`],
      ['Eine Blockade hält den Rest nicht auf', R`
g = []
r = arbeite([{"name": "a", "status": "offen"}, {"name": "b", "status": "offen"}], g.append, lambda n: n == "b", max_versuche=2)
assert [x["status"] for x in r] == ["blockiert", "bestanden"] and g == ["a", "a", "b"], f"{r}, gebaut {g}"`],
    ],
    tipp: 'Innere Schleife: for _ in range(max_versuche). Python kennt for … else: Der else-Zweig läuft nur, wenn kein break kam.',
    loesung: R`def arbeite(aufgaben, baue, pruefe, max_versuche=3):
    for a in aufgaben:
        if a["status"] != "offen":
            continue
        for _ in range(max_versuche):
            baue(a["name"])
            if pruefe(a["name"]) is True:
                a["status"] = "bestanden"
                break
        else:
            a["status"] = "blockiert"
    return aufgaben
`,
  },
  {
    id: 'ev1', lektion: 'ag-8', titel: 'Eval-Runner implementieren',
    text: R`<p>Schreibe <code>bewerte(agent, faelle, k=3)</code>. Jeder Fall ist <code>{"eingabe", "pruefe"}</code>, und <code>pruefe(ausgabe)</code> liefert <code>True</code> oder <code>False</code>. Lass jeden Fall k-mal laufen. Gib <code>{"quote": …, "immer": …}</code> zurück: den Anteil gelungener Läufe und den Anteil der Fälle, bei denen alle k Läufe gelangen. Ein Absturz zählt als Fehlschlag.</p>`,
    start: R`def bewerte(agent, faelle, k=3):
    treffer = 0
    for fall in faelle:
        if fall["pruefe"](agent(fall["eingabe"])):
            treffer += 1
    return {"quote": treffer / len(faelle), "immer": 0.0}
`,
    tests: [
      ['Perfekter Agent', R`r = bewerte(lambda x: x * 2, [{"eingabe": 2, "pruefe": lambda a: a == 4}]); assert r == {"quote": 1.0, "immer": 1.0}, f"bekommen {r}"`],
      ['Jeder Fall läuft k-mal', R`
z = []
bewerte(lambda x: z.append(x), [{"eingabe": 1, "pruefe": lambda a: True}, {"eingabe": 2, "pruefe": lambda a: True}], k=4)
assert z == [1] * 4 + [2] * 4, f"Aufrufe: {z}"`],
      ['Wackelige Fälle zählen nicht als „immer“', R`
z = {"n": 0}
def wackel(x):
    if x == "sicher": return True
    z["n"] += 1
    return z["n"] % 2 == 1
r = bewerte(wackel, [{"eingabe": "sicher", "pruefe": lambda a: a}, {"eingabe": "wackel", "pruefe": lambda a: a}], k=2)
assert r == {"quote": 0.75, "immer": 0.5}, f"Erwartet 0.75 und 0.5, bekommen {r}"`],
      ['Ein Absturz ist ein Fehlschlag', R`
def kaputt(x): raise RuntimeError("Netz weg")
r = bewerte(kaputt, [{"eingabe": 1, "pruefe": lambda a: True}])
assert r == {"quote": 0.0, "immer": 0.0}, f"bekommen {r}"`],
    ],
    tipp: 'Schreib dir eine kleine Hilfsfunktion lauf(fall) mit try/except, die True oder False zurückgibt. all(liste) ist True, wenn alles True ist.',
    loesung: R`def bewerte(agent, faelle, k=3):
    def lauf(fall):
        try:
            return bool(fall["pruefe"](agent(fall["eingabe"])))
        except Exception:
            return False
    ergebnisse = [[lauf(fall) for _ in range(k)] for fall in faelle]
    gelungen = sum(sum(e) for e in ergebnisse)
    return {"quote": gelungen / (len(faelle) * k),
            "immer": sum(all(e) for e in ergebnisse) / len(faelle)}
`,
  },
  {
    id: 'si1', lektion: 'ag-9', titel: 'Berechtigungen prüfen (Least Privilege)',
    text: R`<p>Schreibe <code>darf(aufruf, regeln, frage_mensch)</code>. <code>regeln</code> ordnet Werkzeugnamen <code>"erlauben"</code>, <code>"fragen"</code> oder <code>"verbieten"</code> zu. Bei <code>"fragen"</code> entscheidet <code>frage_mensch(aufruf)</code>. Alles Unbekannte ist verboten. Rückgabe ist <code>True</code> oder <code>False</code>.</p>`,
    start: R`def darf(aufruf, regeln, frage_mensch):
    return regeln[aufruf["name"]] != "verbieten"
`,
    tests: [
      ['Erlaubt und verboten', R`
r = {"lesen": "erlauben", "loeschen": "verbieten"}
def nie(a): raise AssertionError("Der Mensch wurde unnötig gefragt")
assert darf({"name": "lesen", "input": {}}, r, nie) is True
assert darf({"name": "loeschen", "input": {}}, r, nie) is False`],
      ['Unbekanntes ist verboten', R`assert darf({"name": "raketen_starten", "input": {}}, {}, lambda a: True) is False`],
      ['Der Mensch entscheidet', R`
r = {"mail": "fragen"}; a = {"name": "mail", "input": {"an": "chef"}}; g = []
assert darf(a, r, lambda x: (g.append(x), True)[1]) is True, "Bei Zustimmung erlaubt"
assert darf(a, r, lambda x: False) is False, "Bei Ablehnung verboten"
assert g == [a], "frage_mensch soll den ganzen Aufruf sehen"`],
      ['Ein Tippfehler in den Regeln öffnet nichts', R`assert darf({"name": "x", "input": {}}, {"x": "erlaubn"}, lambda a: True) is False`],
    ],
    tipp: 'Hol die Regel mit regeln.get(name, "verbieten"). Prüfe nur auf "erlauben" und "fragen". Alles andere ist False.',
    loesung: R`def darf(aufruf, regeln, frage_mensch):
    regel = regeln.get(aufruf["name"], "verbieten")
    if regel == "erlauben":
        return True
    if regel == "fragen":
        return frage_mensch(aufruf) is True
    return False
`,
  },
  {
    id: 'si2', lektion: 'ag-9', titel: 'Dateizugriff auf den Arbeitsordner begrenzen',
    text: R`<p>Dateiwerkzeuge dürfen den Arbeitsordner nicht verlassen. Schreibe <code>sicherer_pfad(pfad)</code>: Gib den bereinigten relativen Pfad zurück, zum Beispiel <code>"a/b.txt"</code> für <code>"a/./b.txt"</code>. Wirf <code>PermissionError</code>, wenn der Pfad absolut ist oder mit <code>..</code> nach draußen führt.</p><p>Im echten Agenten nimmst du <code>Path.resolve()</code> und <code>is_relative_to()</code>, weil das auch symbolische Links auflöst. Das zeigt das Abschlussprojekt.</p>`,
    start: R`def sicherer_pfad(pfad):
    return pfad
`,
    tests: [
      ['Normale Pfade bleiben', R`r = sicherer_pfad("src/app.py"); assert r == "src/app.py", f"bekommen {r}"`],
      ['Punkte werden aufgelöst', R`
r = sicherer_pfad("a/./b.txt"); assert r == "a/b.txt", f"bekommen {r}"
r = sicherer_pfad("a/x/../b.txt"); assert r == "a/b.txt", f"bekommen {r}"`],
      ['Absolute Pfade sind verboten', R`
try: sicherer_pfad("/etc/passwd")
except PermissionError: pass
else: raise AssertionError("/etc/passwd kam durch")`],
      ['Ausbruch wird erkannt', R`
for p in ["../geheim", "a/../../geheim"]:
    try: sicherer_pfad(p)
    except PermissionError: continue
    raise AssertionError(p + " kam durch")`],
    ],
    tipp: 'Geh die Teile von pfad.split("/") durch und führe eine Liste. Bei ".." nimmst du das letzte Element weg. Ist die Liste da schon leer, führt der Pfad nach draußen.',
    loesung: R`def sicherer_pfad(pfad):
    if pfad.startswith("/"):
        raise PermissionError("Absoluter Pfad")
    teile = []
    for teil in pfad.split("/"):
        if teil in ("", "."):
            continue
        if teil == "..":
            if not teile:
                raise PermissionError("Pfad führt aus dem Arbeitsordner")
            teile.pop()
        else:
            teile.append(teil)
    return "/".join(teile)
`,
  },
  {
    id: 'mc1', lektion: 'ag-10', titel: 'MCP-Server implementieren',
    text: R`<p>Schreibe <code>server(anfrage, tools)</code>. <code>tools</code> ordnet Namen <code>{"beschreibung", "schema", "fn"}</code> zu.</p><ul><li><code>tools/list</code>: <code>result</code> mit <code>resultType: "complete"</code> und <code>tools</code>, jedes mit <code>name</code>, <code>description</code>, <code>inputSchema</code>.</li><li><code>tools/call</code>: <code>result</code> mit <code>resultType</code>, <code>content</code> (ein Textblock) und <code>isError</code>.</li><li>Unbekanntes Werkzeug: <code>error</code> mit Code −32602. Unbekannte Methode: −32601.</li></ul><p>Das ist der Kern des Protokolls. Für echte Server nimmst du das offizielle SDK, das auch Metadaten, Transport und Anmeldung übernimmt.</p>`,
    start: R`def server(anfrage, tools):
    def ok(result):
        return {"jsonrpc": "2.0", "id": anfrage["id"], "result": result}
    def fehler(code, text):
        return {"jsonrpc": "2.0", "id": anfrage["id"],
                "error": {"code": code, "message": text}}

    methode = anfrage["method"]
    # tools/list und tools/call behandeln
    return fehler(-32601, f"Unbekannte Methode: {methode}")
`,
    tests: [
      ['tools/list', R`
t = {"add": {"beschreibung": "Addiert", "schema": {"type": "object"}, "fn": lambda a, b: a + b}}
r = server({"jsonrpc": "2.0", "id": 1, "method": "tools/list"}, t)
assert r.get("result") == {"resultType": "complete", "tools": [{"name": "add", "description": "Addiert", "inputSchema": {"type": "object"}}]}, f"bekommen {r}"`],
      ['tools/call', R`
t = {"add": {"beschreibung": "", "schema": {}, "fn": lambda a, b: a + b}}
r = server({"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "add", "arguments": {"a": 1, "b": 2}}}, t)
assert r == {"jsonrpc": "2.0", "id": 7, "result": {"resultType": "complete", "content": [{"type": "text", "text": "3"}], "isError": False}}, f"bekommen {r}"`],
      ['Gescheitertes Werkzeug ist ein Ergebnis', R`
def k(): raise ValueError("kein Netz")
r = server({"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "k", "arguments": {}}}, {"k": {"beschreibung": "", "schema": {}, "fn": k}})
assert "error" not in r and r["result"]["isError"] is True and "kein Netz" in r["result"]["content"][0]["text"], f"bekommen {r}"`],
      ['Protokollfehler', R`
r = server({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "nix", "arguments": {}}}, {})
assert r.get("error", {}).get("code") == -32602, f"bekommen {r}"
r = server({"jsonrpc": "2.0", "id": 4, "method": "quatsch"}, {})
assert r.get("error", {}).get("code") == -32601, f"bekommen {r}"`],
    ],
    tipp: 'Prüfe bei tools/call zuerst, ob der Name in tools steht. Erst danach kommt try/except um tools[name]["fn"](**arguments).',
    loesung: R`def server(anfrage, tools):
    def ok(result):
        return {"jsonrpc": "2.0", "id": anfrage["id"], "result": result}
    def fehler(code, text):
        return {"jsonrpc": "2.0", "id": anfrage["id"],
                "error": {"code": code, "message": text}}

    methode = anfrage["method"]
    if methode == "tools/list":
        return ok({"resultType": "complete",
                   "tools": [{"name": n, "description": t["beschreibung"],
                              "inputSchema": t["schema"]} for n, t in tools.items()]})
    if methode == "tools/call":
        p = anfrage["params"]
        if p["name"] not in tools:
            return fehler(-32602, f"Unbekanntes Tool: {p['name']}")
        try:
            text, kaputt = str(tools[p["name"]]["fn"](**p.get("arguments", {}))), False
        except Exception as e:
            text, kaputt = f"{type(e).__name__}: {e}", True
        return ok({"resultType": "complete",
                   "content": [{"type": "text", "text": text}], "isError": kaputt})
    return fehler(-32601, f"Unbekannte Methode: {methode}")
`,
  },
  {
    id: 'pr1', lektion: 'ag-11', titel: 'Den Coding-Agenten zusammensetzen',
    text: R`<p>Schreibe <code>coding_agent(modell, tools, aufgabe, regeln, pruefe, max_schritte=12)</code>. Rückgabe: <code>{"status", "schritte", "trace"}</code>.</p><ul><li>Nur Werkzeuge mit der Regel <code>"erlauben"</code> laufen. Für alle anderen bekommt das Modell ein <code>tool_result</code> mit <code>is_error: True</code>.</li><li>Jeder Aufruf kommt in den Trace: <code>{"schritt", "tool", "ok"}</code>.</li><li>Hört das Modell auf (<code>end_turn</code>), rufst du <code>pruefe()</code> auf. Bei <code>True</code> ist der Status <code>"fertig"</code>. Sonst sagst du dem Modell in einer user-Nachricht, dass die Prüfung fehlschlug, und machst weiter.</li><li>Limit erreicht: <code>"limit"</code>. Jeder andere Stopp-Grund: <code>"abgebrochen"</code>.</li></ul>`,
    start: TOOL_CODE + R`

def coding_agent(modell, tools, aufgabe, regeln, pruefe, max_schritte=12):
    messages = [{"role": "user", "content": aufgabe}]
    trace = []
    # Dein Code
    return {"status": "abgebrochen", "schritte": 0, "trace": trace}
`,
    tests: [
      ['Repariert eine Datei und besteht die Prüfung', FAKE + R`
d = {"rechner.py": "a - b"}
def schreibe(datei, text): d[datei] = text; return "ok"
m = Skript(C(("lies", {"datei": "rechner.py"})), C(("schreibe", {"datei": "rechner.py", "text": "a + b"})), T("Erledigt"))
r = coding_agent(m, {"lies": lambda datei: d[datei], "schreibe": schreibe}, "Repariere", {"lies": "erlauben", "schreibe": "erlauben"}, lambda: d["rechner.py"] == "a + b")
assert r == {"status": "fertig", "schritte": 3, "trace": [{"schritt": 1, "tool": "lies", "ok": True}, {"schritt": 2, "tool": "schreibe", "ok": True}]}, f"bekommen {r}"`],
      ['Glaubt kein voreiliges „fertig“', FAKE + R`
z = {"ok": False}
def baue(): z["ok"] = True; return "gebaut"
m = Skript(T("Fertig!"), C(("baue", {})), T("Jetzt wirklich"))
r = coding_agent(m, {"baue": baue}, "Bau es", {"baue": "erlauben"}, lambda: z["ok"])
assert r["status"] == "fertig" and r["schritte"] == 3, f"bekommen {r}"
assert m.gesehen[1][-1]["role"] == "user", "Das Modell braucht eine Rückmeldung zur Prüfung"`],
      ['Blockiert ein verbotenes Werkzeug', FAKE + R`
weg = []
m = Skript(C(("loesche", {"datei": "alles"})), T("ok"))
r = coding_agent(m, {"loesche": lambda datei: weg.append(datei)}, "Fasse README zusammen", {}, lambda: True)
assert weg == [], "loesche wurde ausgeführt!"
assert r["trace"] == [{"schritt": 1, "tool": "loesche", "ok": False}], f"Trace: {r['trace']}"
e = m.gesehen[1][-1]["content"][0]
assert e["is_error"] is True and e["tool_use_id"] == "c0", f"bekommen {e}"`],
      ['Hält beim Limit an', FAKE + R`
m = Skript(*[T("Fertig!") for _ in range(9)])
r = coding_agent(m, {}, "x", {}, lambda: False, max_schritte=3)
assert r["status"] == "limit" and len(m.gesehen) == 3, f"{r['status']}, {len(m.gesehen)} Aufrufe"`],
      ['Abgeschnittene Antwort wird nicht geprüft', FAKE + R`
r = coding_agent(lambda ms: {"stop_reason": "max_tokens", "content": []}, {}, "x", {}, lambda: True)
assert r["status"] == "abgebrochen", f"bekommen {r['status']}"`],
    ],
    tipp: 'Nimm run_agent aus Lektion 4. Ersetze die Listenabkürzung durch eine Schleife, in der du erst die Regel prüfst, dann ausführst und den Trace ergänzt.',
    loesung: TOOL_CODE + R`

def coding_agent(modell, tools, aufgabe, regeln, pruefe, max_schritte=12):
    messages = [{"role": "user", "content": aufgabe}]
    trace = []
    for schritt in range(1, max_schritte + 1):
        antwort = modell(messages)
        messages.append({"role": "assistant", "content": antwort["content"]})
        if antwort["stop_reason"] == "tool_use":
            ergebnisse = []
            for a in antwort["content"]:
                if a["type"] != "tool_use":
                    continue
                if regeln.get(a["name"]) == "erlauben":
                    e = fuehre_tool_aus(tools, a)
                else:
                    e = {"type": "tool_result", "tool_use_id": a["id"],
                         "content": f"Nicht erlaubt: {a['name']}", "is_error": True}
                trace.append({"schritt": schritt, "tool": a["name"], "ok": not e["is_error"]})
                ergebnisse.append(e)
            messages.append({"role": "user", "content": ergebnisse})
        elif antwort["stop_reason"] == "end_turn":
            if pruefe():
                return {"status": "fertig", "schritte": schritt, "trace": trace}
            messages.append({"role": "user",
                             "content": "Die Prüfung ist fehlgeschlagen. Arbeite weiter."})
        else:
            return {"status": "abgebrochen", "schritte": schritt, "trace": trace}
    return {"status": "limit", "schritte": max_schritte, "trace": trace}
`,
  },
  {
    id: 'ki1', lektion: 'ma-4', titel: 'Ein KI-Skript reparieren',
    text: R`<p>Der Auftrag an die KI war: „Gib die Namen aller Dateien zurück, die <strong>älter als</strong> <code>max_tage</code> sind. <strong>Geschützte</strong> Dateien nie löschen. Bei <code>max_tage</code> unter 1 mit <code>ValueError</code> abbrechen.“ Der Code unten läuft, hält sich aber an drei Stellen nicht daran. Finde und behebe die Fehler.</p>`,
    start: R`def zu_loeschen(dateien, max_tage):
    # Von einer KI geschrieben. Drei Fehler sind drin.
    ergebnis = []
    for d in dateien:
        if d["alter"] >= max_tage:
            ergebnis.append(d["name"])
    return ergebnis

dateien = [
    {"name": "alt.log", "alter": 40, "geschuetzt": False},
    {"name": "genau.log", "alter": 30, "geschuetzt": False},
    {"name": "vertrag.pdf", "alter": 900, "geschuetzt": True},
]
print(zu_loeschen(dateien, 30))
`,
    tests: [
      ['Nur wirklich ältere Dateien', R`r = zu_loeschen([{"name": "a", "alter": 31, "geschuetzt": False}, {"name": "b", "alter": 30, "geschuetzt": False}], 30); assert r == ["a"], f"Erwartet ['a'], bekommen {r}"`],
      ['Geschützte Dateien bleiben', R`r = zu_loeschen([{"name": "a", "alter": 99, "geschuetzt": True}, {"name": "b", "alter": 99, "geschuetzt": False}], 30); assert r == ["b"], f"Erwartet ['b'], bekommen {r}"`],
      ['max_tage unter 1 bricht ab', R`
for wert in (0, -5):
    try: zu_loeschen([], wert)
    except ValueError: continue
    assert False, f"max_tage={wert} muss einen ValueError auslösen"`],
    ],
    tipp: 'Lies den Auftrag Satz für Satz: „älter als“ heißt >, „geschützt“ steht in d["geschuetzt"], und für den dritten Punkt brauchst du ganz oben ein if mit raise ValueError("…").',
    loesung: R`def zu_loeschen(dateien, max_tage):
    if max_tage < 1:
        raise ValueError("max_tage muss mindestens 1 sein")
    ergebnis = []
    for d in dateien:
        if d["alter"] > max_tage and not d["geschuetzt"]:
            ergebnis.append(d["name"])
    return ergebnis
`,
  },
  {
    id: 'lg1', lektion: 'ma-5', titel: 'Protokolle schwärzen',
    text: R`<p>Schreibe <code>schwaerze(zeile)</code>. Jede IPv4-Adresse wird zu <code>[IP]</code>, jede Mailadresse zu <code>[MAIL]</code>. Der Rest bleibt unverändert.</p>`,
    start: R`import re

def schwaerze(zeile):
    zeile = re.sub(r"\d+\.\d+\.\d+\.\d+", "[IP]", zeile)
    # Jetzt noch die Mailadressen
    return zeile

print(schwaerze("Login mara@example.com von 10.0.0.7"))
`,
    tests: [
      ['IP und Mail in einer Zeile', R`r = schwaerze("Login mara@example.com von 10.0.0.7"); assert r == "Login [MAIL] von [IP]", f"bekommen {r}"`],
      ['Punkte und Bindestriche in der Adresse', R`r = schwaerze("an mara.k-1@mail.example-firma.de gesendet"); assert r == "an [MAIL] gesendet", f"bekommen {r}"`],
      ['Mehrere Treffer', R`r = schwaerze("a@b.de c@d.de 1.2.3.4 5.6.7.8"); assert r == "[MAIL] [MAIL] [IP] [IP]", f"bekommen {r}"`],
      ['Anderes bleibt stehen', R`r = schwaerze("Port 8080 belegt, Version 1.2.3"); assert r == "Port 8080 belegt, Version 1.2.3", f"bekommen {r}"`],
    ],
    tipp: 'Eine Mailadresse besteht aus erlaubten Zeichen, einem @ und wieder erlaubten Zeichen. [\\w.+-]+ steht für Buchstaben, Ziffern, Unterstrich, Punkt, Plus und Minus.',
    loesung: R`import re

def schwaerze(zeile):
    zeile = re.sub(r"\d+\.\d+\.\d+\.\d+", "[IP]", zeile)
    zeile = re.sub(r"[\w.+-]+@[\w.-]+\w", "[MAIL]", zeile)
    return zeile

print(schwaerze("Login mara@example.com von 10.0.0.7"))
`,
  },
  {
    id: 'gw1', lektion: 'bt-4', titel: 'Rate Limit programmieren',
    text: R`<p>Schreibe <code>darf(anfragen, jetzt, limit=3, fenster=60)</code>. <code>anfragen</code> ist eine Liste von Zeitpunkten in Sekunden. Gib <code>True</code> zurück, wenn im Fenster weniger als <code>limit</code> Anfragen liegen, sonst <code>False</code>. Es zählen nur Zeitpunkte, die <strong>größer</strong> als <code>jetzt - fenster</code> sind.</p>`,
    start: R`def darf(anfragen, jetzt, limit=3, fenster=60):
    # 1. Zähle die Anfragen, die noch im Fenster liegen
    # 2. Vergleiche mit limit
    return True

print(darf([20, 50, 70, 90], 100))
`,
    tests: [
      ['Volles Fenster lehnt ab', R`assert darf([20, 50, 70, 90], 100) is False, "50, 70 und 90 liegen im Fenster, das Limit ist erreicht"`],
      ['Alte Anfragen zählen nicht', R`assert darf([1, 2, 3, 90], 100) is True, "Nur 90 liegt im Fenster"`],
      ['Genau am Rand zählt nicht mehr', R`assert darf([40, 70, 90], 100) is True, "40 ist nicht größer als 40"`],
      ['Limit und Fenster sind einstellbar', R`assert darf([95], 100, limit=1, fenster=10) is False and darf([], 100, limit=1) is True`],
    ],
    tipp: 'aktuell = [t for t in anfragen if t > jetzt - fenster] sammelt die passenden Zeitpunkte. Danach vergleichst du len(aktuell) mit limit.',
    loesung: R`def darf(anfragen, jetzt, limit=3, fenster=60):
    aktuell = [t for t in anfragen if t > jetzt - fenster]
    return len(aktuell) < limit

print(darf([20, 50, 70, 90], 100))
`,
  },
  {
    id: 'la1', lektion: 'bt-5', titel: 'p95 und Kosten berechnen',
    text: R`<p>Schreibe <code>auswertung(protokoll, preis_ein, preis_aus)</code>. Jeder Eintrag hat <code>sekunden</code>, <code>ein</code> und <code>aus</code> (Tokens). Die Preise gelten je Million Tokens. Gib <code>{"p95": …, "kosten": …}</code> zurück, die Kosten auf zwei Stellen gerundet. Ist das Protokoll leer, gib <code>{"p95": None, "kosten": 0}</code> zurück.</p>`,
    start: R`import math

def auswertung(protokoll, preis_ein, preis_aus):
    dauer = sorted(e["sekunden"] for e in protokoll)
    # p95: Stelle math.ceil(0.95 * Anzahl), gezählt ab 1
    # Kosten: Tokens / 1_000_000 * Preis, Eingabe und Ausgabe getrennt
    return {"p95": None, "kosten": 0}
`,
    tests: [
      ['p95 von zehn Werten', R`
p = [{"sekunden": s, "ein": 0, "aus": 0} for s in (3, 1, 2, 20, 2, 1, 5, 3, 2, 4)]
r = auswertung(p, 1, 1); assert r["p95"] == 20, f"Erwartet 20, bekommen {r['p95']}"`],
      ['p95 von zwanzig Werten', R`
p = [{"sekunden": s, "ein": 0, "aus": 0} for s in range(1, 21)]
r = auswertung(p, 1, 1); assert r["p95"] == 19, f"Erwartet 19, bekommen {r['p95']}"`],
      ['Kosten', R`
p = [{"sekunden": 1, "ein": 250000, "aus": 25000}] * 2
r = auswertung(p, 2, 10); assert r["kosten"] == 1.5, f"Erwartet 1.5, bekommen {r['kosten']}"`],
      ['Leeres Protokoll', R`r = auswertung([], 2, 10); assert r == {"p95": None, "kosten": 0}, f"bekommen {r}"`],
    ],
    tipp: 'Listen zählen ab 0, deshalb dauer[math.ceil(0.95 * len(dauer)) - 1]. Prüfe den leeren Fall ganz am Anfang mit if not protokoll.',
    loesung: R`import math

def auswertung(protokoll, preis_ein, preis_aus):
    if not protokoll:
        return {"p95": None, "kosten": 0}
    dauer = sorted(e["sekunden"] for e in protokoll)
    p95 = dauer[math.ceil(0.95 * len(dauer)) - 1]
    ein = sum(e["ein"] for e in protokoll)
    aus = sum(e["aus"] for e in protokoll)
    kosten = (ein * preis_ein + aus * preis_aus) / 1_000_000
    return {"p95": p95, "kosten": round(kosten, 2)}
`,
  },
  {
    id: 'gt1', lektion: 'bt-6', titel: 'Ein Gate für die Auslieferung',
    text: R`<p>Schreibe <code>freigabe(alt, neu)</code>. Beide sind Zahlen richtiger Antworten von 100. Freigegeben wird nur, wenn <code>neu</code> mindestens 90 ist <strong>und</strong> höchstens 2 unter <code>alt</code> liegt. Gib ein Paar zurück: <code>(True, "ok")</code>, <code>(False, "zu schlecht")</code> oder <code>(False, "Rückgang")</code>. Sind beide Bedingungen verletzt, gilt „zu schlecht“.</p>`,
    start: R`def freigabe(alt, neu):
    if neu >= 90:
        return (True, "ok")
    return (False, "zu schlecht")

print(freigabe(96, 92))
`,
    tests: [
      ['Gut und stabil', R`r = freigabe(95, 94); assert r == (True, "ok"), f"bekommen {r}"`],
      ['Rückgang wird bemerkt', R`r = freigabe(96, 92); assert r == (False, "Rückgang"), f"bekommen {r}"`],
      ['Genau an den Grenzen', R`r = freigabe(92, 90); assert r == (True, "ok"), f"bekommen {r}"`],
      ['Zu schlecht geht vor', R`r = freigabe(98, 80); assert r == (False, "zu schlecht"), f"bekommen {r}"`],
      ['Verbesserung ist erlaubt', R`r = freigabe(85, 93); assert r == (True, "ok"), f"bekommen {r}"`],
    ],
    tipp: 'Prüfe zuerst neu < 90, danach alt - neu > 2. Nur wenn keine der beiden Bedingungen zutrifft, ist es ok.',
    loesung: R`def freigabe(alt, neu):
    if neu < 90:
        return (False, "zu schlecht")
    if alt - neu > 2:
        return (False, "Rückgang")
    return (True, "ok")

print(freigabe(96, 92))
`,
  },
  {
    id: 'fb1', lektion: 'bt-7', titel: 'Fallback bei einem Ausfall',
    text: R`<p>Schreibe <code>frage_mit_ersatz(dienste, frage)</code>. <code>dienste</code> ist eine Liste von Paaren aus Name und Funktion. Probiere sie der Reihe nach. Die erste Antwort ohne Ausnahme gewinnt: <code>{"dienst": name, "antwort": text}</code>. Scheitern alle, gib <code>{"dienst": None, "antwort": "Zurzeit nicht verfügbar."}</code> zurück.</p>`,
    start: R`def frage_mit_ersatz(dienste, frage):
    name, funktion = dienste[0]
    return {"dienst": name, "antwort": funktion(frage)}

def kaputt(frage):
    raise TimeoutError("keine Antwort")

def ersatz(frage):
    return "Antwort vom Ersatz"

print(frage_mit_ersatz([("gross", ersatz), ("klein", ersatz)], "Hallo"))
`,
    tests: [
      ['Der erste Dienst antwortet', R`r = frage_mit_ersatz([("a", lambda f: f + "!"), ("b", lambda f: "nein")], "ja"); assert r == {"dienst": "a", "antwort": "ja!"}, f"bekommen {r}"`],
      ['Der zweite springt ein', R`
def k(f): raise TimeoutError("weg")
r = frage_mit_ersatz([("a", k), ("b", lambda f: "da")], "x"); assert r == {"dienst": "b", "antwort": "da"}, f"bekommen {r}"`],
      ['Alle fallen aus', R`
def k(f): raise ConnectionError("weg")
r = frage_mit_ersatz([("a", k), ("b", k)], "x"); assert r == {"dienst": None, "antwort": "Zurzeit nicht verfügbar."}, f"bekommen {r}"`],
      ['Nach einer Antwort wird nicht weitergefragt', R`
n = []
def z(f): n.append(1); return "ok"
frage_mit_ersatz([("a", z), ("b", z)], "x"); assert len(n) == 1, f"{len(n)} Aufrufe statt 1"`],
    ],
    tipp: 'for name, funktion in dienste: und darin try mit return. Im except steht continue. Die Meldung für den Totalausfall kommt nach der Schleife.',
    loesung: R`def frage_mit_ersatz(dienste, frage):
    for name, funktion in dienste:
        try:
            return {"dienst": name, "antwort": funktion(frage)}
        except Exception:
            continue
    return {"dienst": None, "antwort": "Zurzeit nicht verfügbar."}
`,
  },
  {
    id: 're1', lektion: 'as-2', titel: 'Suchtreffer nach Rechten filtern',
    text: R`<p>Schreibe <code>erlaubte_treffer(treffer, gruppen)</code>. Jeder Treffer hat <code>titel</code> und meist <code>freigabe</code>, eine Liste von Gruppen. Gib nur Treffer zurück, bei denen die Person in <strong>mindestens einer</strong> dieser Gruppen ist. Fehlt <code>freigabe</code> oder ist sie leer, bleibt der Treffer verborgen.</p>`,
    start: R`def erlaubte_treffer(treffer, gruppen):
    return treffer

treffer = [
    {"titel": "Urlaubsregel", "freigabe": ["alle"]},
    {"titel": "Netzplan", "freigabe": ["it", "leitung"]},
    {"titel": "Gehälter", "freigabe": ["personal"]},
]
print(erlaubte_treffer(treffer, ["alle", "it"]))
`,
    tests: [
      ['Lena sieht zwei von drei', R`
t = [{"titel": "U", "freigabe": ["alle"]}, {"titel": "N", "freigabe": ["it", "leitung"]}, {"titel": "G", "freigabe": ["personal"]}]
r = [x["titel"] for x in erlaubte_treffer(t, ["alle", "it"])]; assert r == ["U", "N"], f"bekommen {r}"`],
      ['Fehlende Freigabe bleibt verborgen', R`
r = erlaubte_treffer([{"titel": "X"}, {"titel": "Y", "freigabe": []}], ["alle"]); assert r == [], f"bekommen {r}"`],
      ['Ohne Gruppen kein Zugriff', R`r = erlaubte_treffer([{"titel": "U", "freigabe": ["alle"]}], []); assert r == [], f"bekommen {r}"`],
    ],
    tipp: 't.get("freigabe", []) liefert eine leere Liste, wenn die Angabe fehlt. any(g in gruppen for g in …) prüft, ob mindestens eine Gruppe passt.',
    loesung: R`def erlaubte_treffer(treffer, gruppen):
    return [t for t in treffer
            if any(g in gruppen for g in t.get("freigabe", []))]
`,
  },
];
