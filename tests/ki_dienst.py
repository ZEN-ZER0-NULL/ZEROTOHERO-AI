"""Prüft public/ki_dienst.py gegen ein nachgestelltes Ollama: Schlüssel, Eingaben, Limit, Ausfall, Messwerte."""
import json, os, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

class Ollama(BaseHTTPRequestHandler):
    def do_POST(self):
        frage = json.loads(self.rfile.read(int(self.headers["Content-Length"])))["messages"][0]["content"]
        d = json.dumps({"message": {"content": "Echo: " + frage}, "prompt_eval_count": 7, "eval_count": 3}).encode()
        self.send_response(200); self.send_header("Content-Length", str(len(d))); self.end_headers(); self.wfile.write(d)
    def log_message(self, *_): pass

skript = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "ki_dienst.py")
modell = HTTPServer(("127.0.0.1", 0), Ollama); threading.Thread(target=modell.serve_forever, daemon=True).start()
frei = HTTPServer(("127.0.0.1", 0), Ollama); port = frei.server_port; frei.server_close()
S = "geheim-geheim-geheim"

def frage(daten, schluessel=S, pfad="/frage"):
    r = urllib.request.Request(f"http://127.0.0.1:{port}{pfad}", daten.encode(), {"Authorization": f"Bearer {schluessel}"})
    try:
        with urllib.request.urlopen(r, timeout=10) as a: return a.status, json.load(a)
    except urllib.error.HTTPError as e: return e.code, json.load(e)

with tempfile.TemporaryDirectory() as ordner:
    umgebung = {**os.environ, "KI_SCHLUESSEL": S, "KI_PORT": str(port), "KI_OLLAMA": f"http://127.0.0.1:{modell.server_port}"}
    p = subprocess.Popen([sys.executable, skript], cwd=ordner, env=umgebung, stdout=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try: assert frage("{}", "falsch")[0] == 401; break
            except urllib.error.URLError: time.sleep(0.1)
        else: raise SystemExit("Gateway startet nicht")
        assert frage('{"frage": "x"}', pfad="/anders")[0] == 404
        assert frage('{"frage": "Käse streng geheim"}') == (200, {"antwort": "Echo: Käse streng geheim"})
        assert frage("kaputt")[0] == 400
        assert frage("[1]")[0] == 400
        modell.shutdown(); modell.server_close()
        assert frage('{"frage": "x"}')[0] == 503
        assert frage('{"frage": "' + "x" * 20_001 + '"}')[0] == 413
        assert frage('{"frage": "x"}')[0] == 429
        log = open(os.path.join(ordner, "messwerte.jsonl"), encoding="utf-8").read()
        assert "geheim" not in log and '"tokens_ein": 7' in log and '"status": 429' in log
    finally: p.terminate(); p.wait()
    ohne = subprocess.run([sys.executable, skript], env={**umgebung, "KI_SCHLUESSEL": ""}, capture_output=True, text=True, timeout=10)
    assert ohne.returncode and "KI_SCHLUESSEL" in ohne.stderr
print("KI-Dienst in Ordnung.")
