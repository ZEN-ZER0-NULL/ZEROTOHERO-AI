// Läuft im Web Worker: führt Lernercode mit Brython aus und meldet Testergebnisse.
importScripts('brython.min.js', 'brython_stdlib.js');
brython({ debug: 1 });
const PY = `
import sys, json, traceback
from browser import self as win
job = json.loads(win.job)
out = []
class O:
    def write(self, s): out.append(str(s))
    def flush(self): pass
sys.stdout = sys.stderr = O()
def text(e):
    zeile = ""
    if isinstance(e, SyntaxError):
        zeile = f" (Zeile {e.lineno})" if e.lineno else ""
    return f"{type(e).__name__}: {e}{zeile}"
ns = {"__name__": "__main__"}
err = None
tests = []
try:
    exec(job["code"], ns)
except BaseException as e:
    err = text(e)
gezeigt = "".join(out)
if err is None:
    for name, code in job["tests"]:
        try:
            exec(code, dict(ns))
            tests.append([name, True, ""])
        except AssertionError as e:
            tests.append([name, False, str(e) or "Das Ergebnis stimmt noch nicht."])
        except BaseException as e:
            tests.append([name, False, text(e)])
win.fertig(json.dumps({"out": gezeigt[:6000], "err": err, "tests": tests}))
`;
self.fertig = s => postMessage(JSON.parse(s));
let n = 0;
onmessage = e => {
  self.job = JSON.stringify(e.data);
  try { __BRYTHON__.runPythonSource(PY, 'lauf' + n++); }
  catch (x) { postMessage({ out: '', err: 'Interner Fehler: ' + (x.message || x), tests: [] }); }
};
postMessage('bereit');
