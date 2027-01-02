"""Kleines KI-Gateway zum Lernen: Schlüssel, Rate Limit, Timeout, Messwerte.

Start:   KI_SCHLUESSEL=... python3 ki_dienst.py
Modell:  KI_MODELL=qwen3.5:9b (Voreinstellung qwen3.5:4b, über Ollama auf diesem Rechner)
Einrichtung: siehe Modul 5, Lektion 8 im Kurs 0 to Hero – AI.
Nicht ins Netz stellen: Verschlüsselung und Benutzerverwaltung fehlen.
"""
import hmac
import json
import os
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SCHLUESSEL = os.environ.get("KI_SCHLUESSEL", "")
MODELL = os.environ.get("KI_MODELL", "qwen3.5:4b")
OLLAMA = os.environ.get("KI_OLLAMA", "http://127.0.0.1:11434")
PORT = int(os.environ.get("KI_PORT", "8080"))
TIMEOUT = float(os.environ.get("KI_TIMEOUT", "120"))   # Sekunden, das erste Laden dauert
LIMIT, FENSTER = 5, 60           # höchstens 5 Anfragen in 60 Sekunden
MAX_BYTES = 20_000               # größere Anfragen werden abgelehnt
MESSWERTE = "messwerte.jsonl"

sperre = threading.Lock()        # mehrere Anfragen laufen gleichzeitig
anfragen = []


def darf():
    """Rate Limit: zählt die Anfragen im gleitenden Zeitfenster."""
    jetzt = time.monotonic()
    with sperre:
        anfragen[:] = [t for t in anfragen if t > jetzt - FENSTER]
        if len(anfragen) >= LIMIT:
            return False
        anfragen.append(jetzt)
        return True


def messe(**werte):
    """Schreibt Messwerte, aber nie den Inhalt der Anfrage."""
    zeile = json.dumps({"zeit": time.strftime("%Y-%m-%dT%H:%M:%S"), "modell": MODELL, **werte})
    with sperre, open(MESSWERTE, "a", encoding="utf-8") as datei:
        datei.write(zeile + "\n")


def frage_modell(text):
    daten = json.dumps({"model": MODELL, "stream": False,
                        "messages": [{"role": "user", "content": text}]}).encode()
    anfrage = urllib.request.Request(f"{OLLAMA}/api/chat", daten, {"Content-Type": "application/json"})
    with urllib.request.urlopen(anfrage, timeout=TIMEOUT) as antwort:
        return json.load(antwort)


class Gateway(BaseHTTPRequestHandler):
    timeout = 30                 # hängende Verbindungen beenden

    def antworte(self, status, inhalt):
        daten = json.dumps(inhalt, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(daten)))
        self.end_headers()
        self.wfile.write(daten)

    def do_POST(self):
        beginn = time.monotonic()
        status, inhalt, werte = self.bearbeite()
        messe(status=status, sekunden=round(time.monotonic() - beginn, 2), **werte)
        self.antworte(status, inhalt)

    def bearbeite(self):
        erwartet = f"Bearer {SCHLUESSEL}".encode()
        if not hmac.compare_digest(self.headers.get("Authorization", "").encode(), erwartet):
            return 401, {"fehler": "Schlüssel fehlt oder ist falsch."}, {}
        if self.path != "/frage":
            return 404, {"fehler": "Es gibt nur POST /frage."}, {}
        if not darf():
            return 429, {"fehler": f"Höchstens {LIMIT} Anfragen in {FENSTER} Sekunden."}, {}
        try:
            laenge = int(self.headers.get("Content-Length", 0))
            if not 0 < laenge <= MAX_BYTES:
                return 413, {"fehler": f"Die Anfrage muss 1 bis {MAX_BYTES} Bytes haben."}, {}
            frage = json.loads(self.rfile.read(laenge))["frage"]
            if not isinstance(frage, str) or not frage.strip():
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return 400, {"fehler": 'Erwartet wird {"frage": "..."}.'}, {}
        try:
            r = frage_modell(frage)
            text = r["message"]["content"]
        except (OSError, ValueError, KeyError, TypeError) as e:   # nicht erreichbar, zu langsam, unerwartete Antwort
            return 503, {"fehler": "Das Modell ist gerade nicht verfügbar. Bitte später erneut versuchen."}, {"grund": type(e).__name__}
        return 200, {"antwort": text}, {"tokens_ein": r.get("prompt_eval_count"), "tokens_aus": r.get("eval_count")}

    def log_message(self, *_):   # keine Ausgabe je Anfrage, dafür gibt es messwerte.jsonl
        pass


if __name__ == "__main__":
    if len(SCHLUESSEL) < 16:
        sys.exit("Setz KI_SCHLUESSEL auf mindestens 16 Zeichen.")
    print(f"Gateway auf http://127.0.0.1:{PORT}/frage, Modell {MODELL}")
    ThreadingHTTPServer(("127.0.0.1", PORT), Gateway).serve_forever()
