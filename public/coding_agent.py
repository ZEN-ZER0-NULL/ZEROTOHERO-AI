"""Kleiner Coding-Agent: repariert einen Fehler, bis die Tests grün sind.

Cloud:   python coding_agent.py
Lokal:   python coding_agent.py --lokal          (Ollama auf diesem Rechner)
         python coding_agent.py --lokal qwen3.5:9b
Einrichtung: siehe Lektion 11 im Kurs 0 to Hero – AI.
"""
import json
import subprocess
import sys
import time
from pathlib import Path

import anthropic

LOKAL = "--lokal" in sys.argv[1:]
NAMEN = [a for a in sys.argv[1:] if not a.startswith("--")]
MODELL = NAMEN[0] if NAMEN else ("qwen3.5:4b" if LOKAL else "claude-opus-5-6")
MAX_AUSGABE = 6_000 if LOKAL else 16_000
MAX_SCHRITTE = 15
MAX_TOKENS_GESAMT = 100_000          # Notbremse für Kosten und Laufzeit
ORDNER = Path("werkstatt").resolve()  # Nur hier darf der Agent arbeiten
TRACE = Path("trace.jsonl")


def verbinde():
    if LOKAL:  # Ollama versteht dieselbe Schnittstelle. Der Schlüssel wird nicht geprüft.
        return anthropic.Anthropic(base_url="http://localhost:11434", api_key="ollama")
    return anthropic.Anthropic()


# --- Übungsprojekt mit eingebautem Fehler ---------------------------------
def lege_projekt_an():
    if ORDNER.exists():
        return
    ORDNER.mkdir()
    (ORDNER / "rechner.py").write_text(
        "def mittelwert(zahlen):\n    return sum(zahlen) / (len(zahlen) - 1)\n", encoding="utf-8")
    (ORDNER / "test_rechner.py").write_text(
        "import unittest\nfrom rechner import mittelwert\n\n"
        "class T(unittest.TestCase):\n"
        "    def test_normal(self):\n        self.assertEqual(mittelwert([2, 4, 6]), 4)\n"
        "    def test_leer(self):\n        self.assertEqual(mittelwert([]), 0)\n", encoding="utf-8")


# --- Werkzeuge ------------------------------------------------------------
def pfad(name):
    p = (ORDNER / name).resolve()
    if not p.is_relative_to(ORDNER):
        raise PermissionError("Pfad liegt außerhalb der Werkstatt")
    return p


def lies_datei(datei):
    return pfad(datei).read_text(encoding="utf-8")


def schreibe_datei(datei, inhalt):
    p = pfad(datei)
    if p.name.startswith("test_"):
        raise PermissionError("Testdateien sind geschützt")
    p.write_text(inhalt, encoding="utf-8")
    return f"{datei} gespeichert"


def starte_tests():
    # Führt Code aus, den das Modell geschrieben hat. Für mehr als dieses
    # Übungsprojekt gehört das in einen Container.
    try:
        r = subprocess.run([sys.executable, "-B", "-m", "unittest", "-v"], cwd=ORDNER,
                           capture_output=True, text=True, timeout=30)
    except subprocess.TimeoutExpired:
        return "FEHLGESCHLAGEN\nTests nach 30 Sekunden abgebrochen"
    return ("BESTANDEN\n" if r.returncode == 0 else "FEHLGESCHLAGEN\n") + r.stderr[-4000:]


def schema(**felder):
    return {"type": "object", "additionalProperties": False, "required": list(felder),
            "properties": {k: {"type": "string", "description": v} for k, v in felder.items()}}


TOOLS = {
    "lies_datei": (lies_datei, "erlauben", "Liest eine Textdatei aus dem Projekt.",
                   schema(datei="Pfad relativ zum Projekt")),
    "schreibe_datei": (schreibe_datei, "fragen", "Überschreibt eine Datei vollständig. Testdateien sind geschützt.",
                       schema(datei="Pfad relativ zum Projekt", inhalt="Neuer Inhalt der ganzen Datei")),
    "starte_tests": (starte_tests, "erlauben", "Startet alle Tests und liefert die Ausgabe.", schema()),
}


# --- Agent Harness: alles, was den Agenten steuert --------------------------
def notiere(**ereignis):
    with TRACE.open("a", encoding="utf-8") as f:
        f.write(json.dumps({"zeit": round(time.time(), 2), **ereignis}, ensure_ascii=False) + "\n")


def mensch_erlaubt(name, eingabe):
    print(f"\nDer Agent möchte {name} ausführen:")
    for k, v in eingabe.items():
        print(f"--- {k}\n{v}")
    return input("Erlauben? [j/N] ").strip().lower() == "j"


def fuehre_aus(block):
    fehler = False
    try:
        if block.name not in TOOLS:
            raise KeyError(f"Unbekanntes Tool {block.name}")
        fn, regel, _, _ = TOOLS[block.name]
        if regel == "fragen" and not mensch_erlaubt(block.name, block.input):
            raise PermissionError("Vom Menschen abgelehnt")
        text = str(fn(**block.input))
    except Exception as e:
        text, fehler = f"{type(e).__name__}: {e}", True
    notiere(art="tool", name=block.name, ok=not fehler)
    print(f"  {'FEHLER' if fehler else 'ok    '} {block.name}")
    return {"type": "tool_result", "tool_use_id": block.id, "content": text, "is_error": fehler}


def coding_agent(aufgabe):
    client = verbinde()
    tools = [{"name": n, "description": b, "input_schema": s} for n, (_, _, b, s) in TOOLS.items()]
    messages = [{"role": "user", "content": aufgabe}]
    verbraucht = 0
    for schritt in range(1, MAX_SCHRITTE + 1):
        antwort = client.messages.create(model=MODELL, max_tokens=MAX_AUSGABE, tools=tools, messages=messages)
        u = antwort.usage
        verbraucht += u.input_tokens + u.output_tokens
        notiere(art="modell", schritt=schritt, stop=antwort.stop_reason,
                eingabe=u.input_tokens, ausgabe=u.output_tokens)
        print(f"Schritt {schritt}: {antwort.stop_reason}, bisher {verbraucht} Tokens")
        messages.append({"role": "assistant", "content": antwort.content})  # vollständig anhängen

        if antwort.stop_reason == "tool_use":
            messages.append({"role": "user", "content": [
                fuehre_aus(b) for b in antwort.content if b.type == "tool_use"]})
        elif antwort.stop_reason == "end_turn":
            pruefung = starte_tests()          # Der Code prüft, nicht das Modell
            if pruefung.startswith("BESTANDEN"):
                return "fertig"
            messages.append({"role": "user", "content": f"Die Tests schlagen noch fehl:\n{pruefung}"})
        else:                                  # max_tokens, refusal und andere
            return f"abgebrochen ({antwort.stop_reason})"
        if verbraucht > MAX_TOKENS_GESAMT:
            return "Budget erreicht"
    return "Schrittlimit erreicht"


if __name__ == "__main__":
    lege_projekt_an()
    print(f"Modell: {MODELL}")
    print("Ergebnis:", coding_agent(
        "Im Projekt liegen rechner.py und test_rechner.py. Die Tests schlagen fehl. "
        "Finde die Ursache und repariere rechner.py."))
